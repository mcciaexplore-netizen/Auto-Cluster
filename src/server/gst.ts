/**
 * External GST (GSTIN) verification - a licensed GSP/aggregator (e.g.
 * Surepass, Cashfree Verification, KarzaApps, Signzy); GSTN does not expose
 * a public lookup API directly to third-party apps. One function to
 * implement against whichever provider is signed up: everything that calls
 * into this module (the /api/gst route, the booking form's autofill) only
 * ever sees `GstLookupResult`, so switching providers later is a change
 * contained to this one file.
 */

export interface GstLookupResult {
  gstin: string
  legalName: string
  tradeName: string
  address: string
  state: string
  pincode: string
  status: string
}

export class GstProviderNotConfiguredError extends Error {
  constructor() {
    super('GST_VERIFY_API_URL / GST_VERIFY_API_KEY are not set - no verification provider configured.')
  }
}

export class GstNotFoundError extends Error {
  constructor(gstin: string) {
    super(`No record found for GSTIN ${gstin}.`)
  }
}

/**
 * Normalises whichever shape the configured provider returns into
 * `GstLookupResult`. The field names here match a typical GSP response
 * (`lgnm`/`tradeNam`/`pradr`/`stcd`); adjust this one function, not any
 * caller, when a specific provider is wired in.
 */
function normalize(gstin: string, raw: Record<string, unknown>): GstLookupResult {
  const addr = raw.pradr as Record<string, unknown> | undefined
  const addrDetail = (addr?.addr as Record<string, unknown>) ?? {}
  return {
    gstin,
    legalName: String(raw.lgnm ?? raw.legalName ?? ''),
    tradeName: String(raw.tradeNam ?? raw.tradeName ?? raw.lgnm ?? ''),
    address: String(addr?.adr ?? raw.address ?? ''),
    state: String(addrDetail.stcd ?? raw.state ?? ''),
    pincode: String(addrDetail.pncd ?? raw.pincode ?? ''),
    status: String(raw.sts ?? raw.status ?? ''),
  }
}

export async function lookupGstin(gstin: string): Promise<GstLookupResult> {
  const baseUrl = process.env.GST_VERIFY_API_URL
  const apiKey = process.env.GST_VERIFY_API_KEY
  if (!baseUrl || !apiKey) throw new GstProviderNotConfiguredError()

  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/${encodeURIComponent(gstin)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (res.status === 404) throw new GstNotFoundError(gstin)
  if (!res.ok) {
    throw new Error(`GST verification provider responded ${res.status}: ${await res.text()}`)
  }

  const raw = (await res.json()) as Record<string, unknown>
  return normalize(gstin, raw)
}
