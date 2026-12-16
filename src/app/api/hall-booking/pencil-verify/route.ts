import { NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyCheckoutSignature } from '@/server/razorpay'
import { getBooking } from '@/server/bookings'
import { confirmPencilPayment } from '@/server/pencil-bookings'

const schema = z.object({
  bookingId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  purpose: z.enum(['deposit', 'balance', 'full']),
})

/**
 * POST /api/hall-booking/pencil-verify - the pencil-flow equivalent of
 * /api/hall-booking/verify. `confirmPencilPayment` sends its own
 * confirmation/release notifications, so this route doesn't send a
 * second one.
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

  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature, purpose } = parsed.data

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

  const confirmed = await confirmPencilPayment(bookingId, razorpay_payment_id, purpose)
  if (!confirmed) {
    return NextResponse.json(
      { message: 'These dates were no longer available by the time payment completed. Your payment is being refunded.' },
      { status: 409 },
    )
  }

  return NextResponse.json({
    ok: true,
    referenceCode: confirmed.referenceCode,
    accessToken: confirmed.accessToken ?? confirmed.referenceCode,
    status: confirmed.status,
    bookingType: confirmed.bookingType,
    pencilExpiresAt: confirmed.pencilExpiresAt,
  })
}
