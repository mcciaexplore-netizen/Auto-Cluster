import { NextResponse } from 'next/server'
import { hallBookingSchema, fieldErrors } from '@/lib/validation'
import { getHallBySlug } from '@/server/halls'
import { createBookingOrder, HallNotBookableError, SlotUnavailableError, InvalidTierError } from '@/server/bookings'

/**
 * POST /api/hall-booking/order
 *
 * Validates the booking request, atomically holds the requested date, opens
 * a Razorpay order for its price, and returns what the client-side Razorpay
 * Checkout widget needs. Same rate-limit shape as /api/enquiry.
 */

const hits = new Map<string, { count: number; resetAt: number }>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 8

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

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'

  if (rateLimited(ip)) {
    return NextResponse.json(
      { message: 'Too many booking attempts from this connection. Wait a few minutes.' },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }

  const parsed = hallBookingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) },
      { status: 422 },
    )
  }

  const hall = await getHallBySlug(parsed.data.hallSlug)
  if (!hall) {
    return NextResponse.json({ message: 'Unknown hall.' }, { status: 404 })
  }

  try {
    const { booking, razorpayOrderId, amount, keyId } = await createBookingOrder(parsed.data, hall)
    return NextResponse.json({
      bookingId: booking.id,
      referenceCode: booking.referenceCode,
      accessToken: booking.accessToken ?? booking.referenceCode,
      razorpayOrderId,
      subtotal: booking.subtotal,
      gstAmount: booking.gstAmount,
      amount,
      keyId,
    })
  } catch (error) {
    if (
      error instanceof SlotUnavailableError ||
      error instanceof HallNotBookableError ||
      error instanceof InvalidTierError
    ) {
      return NextResponse.json({ message: error.message }, { status: 409 })
    }
    console.error('[hall-booking/order] failed', error)
    return NextResponse.json(
      { message: 'We could not start this booking. Try again, or call +91 20 6633 3700.' },
      { status: 500 },
    )
  }
}
