import { NextResponse } from 'next/server'
import { erpErrorBody } from '@/server/erp-client'
import { getHallBySlug, monthAvailability } from '@/server/erp-halls'

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * GET /api/hall-booking/availability?hall=<slug>&month=YYYY-MM
 * One month of dates for the booking calendar, read from the ERP.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hallSlug = searchParams.get('hall') ?? ''
  const month = searchParams.get('month') ?? ''
  if (!MONTH_RE.test(month)) {
    return NextResponse.json({ message: 'Invalid or missing month (expected YYYY-MM).' }, { status: 400 })
  }
  try {
    const hall = await getHallBySlug(hallSlug)
    if (!hall) return NextResponse.json({ message: 'Unknown hall.' }, { status: 404 })
    const days = await monthAvailability(hall.slug, month)
    return NextResponse.json({
      hall: { slug: hall.slug, name: hall.name, pricingMode: hall.pricingMode, basePricePerDay: hall.basePricePerDay, hourlyTiers: hall.hourlyTiers },
      days,
    })
  } catch (e) {
    const { body, status } = erpErrorBody(e)
    return NextResponse.json(body, { status })
  }
}
