import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { signedHeaders } from './erp-signing'

/**
 * The website's only door to its data: signed calls to the ERP's website API
 * (/api/public/v1/...). Enquiries, halls, availability, bookings, payments,
 * GST lookups and file uploads all live in the ERP now; this site keeps none.
 *
 *   ERP_API_URL        e.g. https://erp.autoclusterpune.org (no trailing slash)
 *   ERP_API_KEY_ID     the website's key id (the ERP's WEBSITE_API_KEY_ID)
 *   ERP_API_SECRET     the shared secret (the ERP's WEBSITE_API_SECRET), 32+ characters
 *   ERP_VERCEL_BYPASS  optional: Vercel's protection-bypass secret when the ERP copy is a
 *                      protected preview (sent as x-vercel-protection-bypass)
 *
 * Reads time out after 8 s and are retried once; writes time out after 15 s
 * and are never retried blindly (a create call carries a request key, so the
 * caller may retry it safely with the same key).
 */

export class ErpError extends Error {
  constructor(
    public status: number,
    message: string,
    public body: Record<string, unknown> = {},
  ) {
    super(message)
  }
}

export const ERP_DOWN = 'We could not reach our office system just now, so nothing was sent. Please try again in a minute, or call +91 20 6633 3700.'

function config() {
  const url = process.env.ERP_API_URL?.trim().replace(/\/+$/, '')
  const keyId = process.env.ERP_API_KEY_ID?.trim()
  const secret = process.env.ERP_API_SECRET?.trim()
  if (!url || !keyId || !secret) return null
  return { url, keyId, secret, bypass: process.env.ERP_VERCEL_BYPASS?.trim() || null }
}

export const erpConfigured = () => config() !== null

/** The visitor's IP as this server saw it (for the ERP's per-visitor limits). */
async function visitorIp(): Promise<string> {
  try {
    const h = await headers()
    return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  } catch {
    return 'unknown'
  }
}

interface CallOptions {
  body?: unknown
  /** Create calls: the same key twice makes one record. Pass one to retry safely; a new one is made otherwise. */
  idempotencyKey?: string
  create?: boolean
  /** For cached server rendering of public reads (halls list). */
  revalidate?: number
  /** The answer is a download (e.g. a PDF), not JSON. */
  file?: boolean
  /** Longer wait than the usual 8 s / 15 s (file uploads: the body is a few MB). */
  timeoutMs?: number
}

/** A download the ERP sent back. */
export interface ErpFile {
  bytes: Uint8Array
  type: string
  /** The ERP's Content-Disposition (it names the file). */
  disposition: string
}

async function once(method: 'GET' | 'POST', path: string, opts: CallOptions, ip: string) {
  const c = config()
  if (!c) throw new ErpError(503, ERP_DOWN)
  const fullPath = `/api/public/v1${path}`
  const raw = opts.body === undefined ? '' : JSON.stringify(opts.body)
  // Creates keep one request key across a retry (one record). Every other call gets a fresh one, so two
  // identical reads in the same second are signed differently (the ERP refuses a signature it has seen).
  const idempotencyKey = opts.create ? (opts.idempotencyKey ?? randomUUID().replace(/-/g, '')) : randomUUID().replace(/-/g, '')
  const h: Record<string, string> = signedHeaders(c.keyId, c.secret, {
    method,
    path: fullPath,
    timestamp: Math.floor(Date.now() / 1000),
    visitorIp: ip,
    idempotencyKey,
    body: raw,
  })
  if (c.bypass) h['x-vercel-protection-bypass'] = c.bypass
  const res = await fetch(`${c.url}${fullPath}`, {
    method,
    headers: h,
    body: raw || undefined,
    signal: AbortSignal.timeout(opts.timeoutMs ?? (method === 'GET' ? 8_000 : 15_000)),
    cache: 'no-store',
  })
  if (opts.file && res.ok) {
    return { bytes: new Uint8Array(await res.arrayBuffer()), type: res.headers.get('content-type') ?? 'application/octet-stream', disposition: res.headers.get('content-disposition') ?? '' }
  }
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) throw new ErpError(res.status, typeof json.error === 'string' ? json.error : ERP_DOWN, json)
  return json
}

/**
 * One quiet line in the server log when the ERP can't be reached (it's expected now and then,
 * and the visitor already sees a plain message). Written straight to the server's output, not
 * console.error, so it isn't replayed in the visitor's browser as an error.
 */
function logUnreachable(method: string, path: string, e: unknown) {
  const err = e as { name?: string; message?: string; cause?: { code?: string } }
  const why = err?.cause?.code ?? (err?.name === 'TimeoutError' ? 'timed out' : err?.message ?? 'unknown')
  process.stdout.write(`[erp] ${method} ${path}: could not reach the ERP (${why})\n`)
}

const isNextSignal = (e: unknown) => typeof (e as { digest?: unknown } | null)?.digest === 'string'

/** One signed call to the ERP. Throws ErpError with a message a visitor can read. */
export async function erp<T = Record<string, unknown>>(method: 'GET' | 'POST', path: string, opts: CallOptions = {}): Promise<T> {
  const ip = await visitorIp()
  // One request key for both tries, so a retried create still makes one record.
  if (opts.create && !opts.idempotencyKey) opts = { ...opts, idempotencyKey: randomUUID().replace(/-/g, '') }
  try {
    return (await once(method, path, opts, ip)) as T
  } catch (e) {
    // Next.js's own signals (render per request, redirects, not found) must pass straight through.
    if (isNextSignal(e)) throw e
    const retryable = !(e instanceof ErpError) || e.status >= 500
    // Reads are safe to repeat; a create call with a request key is too (the ERP answers the first result).
    if (retryable && (method === 'GET' || opts.create)) {
      try {
        return (await once(method, path, opts, ip)) as T
      } catch (e2) {
        if (e2 instanceof ErpError) throw e2
        logUnreachable(method, path, e2)
        throw new ErpError(503, ERP_DOWN)
      }
    }
    if (e instanceof ErpError) throw e
    logUnreachable(method, path, e)
    throw new ErpError(503, ERP_DOWN)
  }
}

/** The JSON a route returns for an ERP error: the ERP's own plain message and any field errors. */
export function erpErrorBody(e: unknown): { body: Record<string, unknown>; status: number } {
  if (e instanceof ErpError) {
    const errors = e.body.errors
    return { status: e.status === 401 ? 503 : e.status, body: { message: e.status === 401 ? ERP_DOWN : e.message, ...(errors ? { errors } : {}) } }
  }
  console.error('[erp] unexpected', e)
  return { status: 500, body: { message: ERP_DOWN } }
}
