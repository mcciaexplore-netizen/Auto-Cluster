import { NextResponse } from 'next/server'
import { erpErrorBody } from '@/server/erp-client'
import { rangeCheck } from '@/server/erp-halls'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/**
 * GET /api/hall-booking/pencil-availability?hall=<slug>&start=YYYY-MM-DD&end=YYYY-MM-DD[&tierHours=N]
 * Available / tentatively held (full payment only) / booked, and the price, from the ERP.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hallSlug = searchParams.get('hall') ?? ''
  const start = searchParams.get('start') ?? ''
  const end = searchParams.get('end') ?? ''
  const tierHours = Number(searchParams.get('tierHours')) || undefined
  if (!/^[a-z0-9-]{1,60}$/.test(hallSlug) || !DATE_RE.test(start) || !DATE_RE.test(end) || end < start) {
    return NextResponse.json({ message: 'Invalid or missing start/end date.' }, { status: 400 })
  }
  try {
    return NextResponse.json(await rangeCheck(hallSlug, start, end, tierHours))
  } catch (e) {
    const { body, status } = erpErrorBody(e)
    return NextResponse.json(body, { status })
  }
}
