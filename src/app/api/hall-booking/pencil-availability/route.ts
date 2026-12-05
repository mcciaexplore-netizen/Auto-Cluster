import { NextResponse } from 'next/server'
import { getHallBySlug } from '@/server/halls'
import { checkRangeAvailability, computeSubtotal } from '@/server/pencil-bookings'
import { gstAmountFor } from '@/content/rates'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/**
 * GET /api/hall-booking/pencil-availability?hall=<slug>&start=YYYY-MM-DD&end=YYYY-MM-DD
 *
 * Read-only range-availability check powering the frontend's 3-state
 * display (Available / Tentatively held — full payment only / Booked). For
 * a day-priced hall, also returns a subtotal/GST/total quote for this exact
 * range (hourly halls need a duration tier chosen first, so no quote here).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hallSlug = searchParams.get('hall') ?? ''
  const start = searchParams.get('start') ?? ''
  const end = searchParams.get('end') ?? ''

  if (!DATE_RE.test(start) || !DATE_RE.test(end) || end < start) {
    return NextResponse.json({ message: 'Invalid or missing start/end date.' }, { status: 400 })
  }

  const hall = await getHallBySlug(hallSlug)
  if (!hall) {
    return NextResponse.json({ message: 'Unknown hall.' }, { status: 404 })
  }

  const result = await checkRangeAvailability(hall, start, end)

  let quote: { subtotal: number; gstAmount: number; totalAmount: number } | null = null
  if (hall.pricingMode === 'day') {
    try {
      const subtotal = computeSubtotal(hall, start, end)
      const gstAmount = gstAmountFor(subtotal)
      quote = { subtotal, gstAmount, totalAmount: subtotal + gstAmount }
    } catch {
      quote = null
    }
  }

  return NextResponse.json({ ...result, quote })
}
