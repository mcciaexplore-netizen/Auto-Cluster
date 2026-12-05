import { NextResponse } from 'next/server'
import { pencilBalanceSchema } from '@/lib/validation'
import { createBalancePaymentOrder } from '@/server/pencil-bookings'
import { SlotUnavailableError } from '@/server/bookings'
import { RazorpayNotConfiguredError } from '@/server/razorpay'

/**
 * POST /api/hall-booking/pencil-balance — opens a Razorpay order for an
 * active pencil's remaining balance. Takes a bookingId (not public/
 * guessable — see src/server/ids.ts) rather than any customer auth, since
 * no customer account system exists in this codebase; the "manage booking"
 * page is itself reached only via the booking's own reference-code link.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }

  const parsed = pencilBalanceSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 422 })
  }

  try {
    const { booking, razorpayOrderId, amount, keyId } = await createBalancePaymentOrder(parsed.data.bookingId)
    return NextResponse.json({
      bookingId: booking.id,
      referenceCode: booking.referenceCode,
      razorpayOrderId,
      amount,
      keyId,
    })
  } catch (error) {
    if (error instanceof RazorpayNotConfiguredError) {
      return NextResponse.json(
        { message: 'Online payment is not configured. Contact us to pay your balance.' },
        { status: 503 },
      )
    }
    if (error instanceof SlotUnavailableError) {
      return NextResponse.json({ message: 'This booking is not an active pencil hold.' }, { status: 409 })
    }
    console.error('[hall-booking/pencil-balance] failed', error)
    return NextResponse.json(
      { message: 'We could not start this payment. Try again, or call +91 20 6633 3700.' },
      { status: 500 },
    )
  }
}
