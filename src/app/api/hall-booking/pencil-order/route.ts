import { NextResponse } from 'next/server'
import { pencilBookingSchema, fieldErrors } from '@/lib/validation'
import { getHallBySlug } from '@/server/halls'
import { HallNotBookableError, SlotUnavailableError, InvalidTierError } from '@/server/bookings'
import {
  createPencilBooking,
  createFullPaymentBooking,
  InvalidDateRangeError,
  PastDateError,
  PencilNotAllowedForHallError,
} from '@/server/pencil-bookings'
import { RazorpayNotConfiguredError } from '@/server/razorpay'

/**
 * POST /api/hall-booking/pencil-order
 *
 * Creates a pencil booking ("later"/"part") or a pencil-takeover-aware
 * full-payment booking ("full"), for any of the 6 bookable halls. Same
 * rate-limit shape as /api/hall-booking/order.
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

  const parsed = pencilBookingSchema.safeParse(body)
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
    const result =
      parsed.data.paymentChoice === 'full'
        ? await createFullPaymentBooking(parsed.data, hall)
        : await createPencilBooking(parsed.data, hall)

    return NextResponse.json({
      bookingId: result.booking.id,
      referenceCode: result.booking.referenceCode,
      bookingStatus: result.booking.status,
      razorpayOrderId: result.razorpayOrderId,
      subtotal: result.booking.subtotal,
      gstAmount: result.booking.gstAmount,
      totalAmount: result.booking.totalAmount,
      amount: result.amount,
      keyId: result.keyId,
      blockedStartDate: result.booking.blockedStartDate,
      blockedEndDate: result.booking.blockedEndDate,
      bookingType: result.booking.bookingType,
      pencilExpiresAt: result.booking.pencilExpiresAt,
    })
  } catch (error) {
    if (error instanceof RazorpayNotConfiguredError) {
      return NextResponse.json(
        { message: 'Online payment is not configured. Choose Pay Later or contact us to book.' },
        { status: 503 },
      )
    }
    if (
      error instanceof SlotUnavailableError ||
      error instanceof HallNotBookableError ||
      error instanceof InvalidTierError ||
      error instanceof InvalidDateRangeError ||
      error instanceof PastDateError ||
      error instanceof PencilNotAllowedForHallError
    ) {
      return NextResponse.json({ message: error.message }, { status: 409 })
    }
    console.error('[hall-booking/pencil-order] failed', error)
    return NextResponse.json(
      { message: 'We could not start this booking. Try again, or call +91 20 6633 3700.' },
      { status: 500 },
    )
  }
}
