import { NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyCheckoutSignature } from '@/server/razorpay'
import { confirmBooking, getBooking } from '@/server/bookings'
import { sendBookingConfirmation } from '@/lib/email'

const schema = z.object({
  bookingId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})

/**
 * POST /api/hall-booking/verify - called by the client immediately after
 * Razorpay Checkout's `handler` fires. Not the only way a booking gets
 * confirmed (the webhook is authoritative for a closed tab), but the fast
 * path for the visitor who stays on the page.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: 'Malformed verification payload.' }, { status: 422 })
  }

  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data

  const booking = await getBooking(bookingId)
  if (!booking || booking.razorpayOrderId !== razorpay_order_id) {
    return NextResponse.json({ message: 'Unknown booking.' }, { status: 404 })
  }

  const valid = verifyCheckoutSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  })
  if (!valid) {
    return NextResponse.json({ message: 'Payment signature did not verify.' }, { status: 400 })
  }

  const confirmed = await confirmBooking(bookingId, razorpay_payment_id)
  if (!confirmed) {
    return NextResponse.json({ message: 'Unknown booking.' }, { status: 404 })
  }

  try {
    await sendBookingConfirmation(confirmed)
  } catch (error) {
    console.error('[hall-booking/verify] confirmation email failed', error)
  }

  return NextResponse.json({
    ok: true,
    referenceCode: confirmed.referenceCode,
    accessToken: confirmed.accessToken ?? confirmed.referenceCode,
  })
}
