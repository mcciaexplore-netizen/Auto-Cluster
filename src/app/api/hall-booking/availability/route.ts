import { NextResponse } from 'next/server'
import { getHallBySlug } from '@/server/halls'
import { getMonthAvailability } from '@/server/slots'

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * GET /api/hall-booking/availability?hall=<slug>&month=YYYY-MM
 *
 * Read-only, unauthenticated — the same information a visitor would see
 * calling the front desk, surfaced for the booking calendar.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hallSlug = searchParams.get('hall') ?? ''
  const month = searchParams.get('month') ?? ''

  if (!MONTH_RE.test(month)) {
    return NextResponse.json({ message: 'Invalid or missing month (expected YYYY-MM).' }, { status: 400 })
  }

  const hall = await getHallBySlug(hallSlug)
  if (!hall) {
    return NextResponse.json({ message: 'Unknown hall.' }, { status: 404 })
  }

  const days = await getMonthAvailability(hall, month)

  return NextResponse.json({
    hall: {
      slug: hall.slug,
      name: hall.name,
      pricingMode: hall.pricingMode,
      basePricePerDay: hall.basePricePerDay,
      hourlyTiers: hall.hourlyTiers,
    },
    days,
  })
}
