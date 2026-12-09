import { NextResponse } from 'next/server'
import { gstinSchema } from '@/lib/validation'
import { getCachedCompany, upsertCompany } from '@/server/companies'
import { lookupGstin, GstNotFoundError, GstProviderNotConfiguredError } from '@/server/gst'

const hits = new Map<string, { count: number; resetAt: number }>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 20

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = hits.get(ip)
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > MAX_PER_WINDOW
}

/**
 * GET /api/gst/:gstin - "our own records first, external provider on a miss"
 * autofill for the booking form's company fields.
 */
export async function GET(request: Request, { params }: { params: Promise<{ gstin: string }> }) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  if (rateLimited(ip)) {
    return NextResponse.json({ message: 'Too many lookups from this connection.' }, { status: 429 })
  }

  const { gstin: raw } = await params
  const parsed = gstinSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid GSTIN format.' }, { status: 400 })
  }
  const gstin = parsed.data

  const cached = await getCachedCompany(gstin)
  if (cached) {
    return NextResponse.json({
      source: 'cache',
      legalName: cached.legalName,
      tradeName: cached.tradeName,
      address: cached.address,
      state: cached.state,
      pincode: cached.pincode,
      status: cached.status,
    })
  }

  try {
    const result = await lookupGstin(gstin)
    await upsertCompany(result)
    return NextResponse.json({ source: 'provider', ...result })
  } catch (error) {
    if (error instanceof GstNotFoundError) {
      return NextResponse.json({ message: error.message }, { status: 404 })
    }
    if (error instanceof GstProviderNotConfiguredError) {
      return NextResponse.json({ message: 'GST lookup is not configured yet.' }, { status: 503 })
    }
    console.error('[gst] lookup failed', error)
    return NextResponse.json({ message: 'Could not verify this GSTIN right now.' }, { status: 502 })
  }
}
