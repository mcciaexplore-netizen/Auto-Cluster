import { NextResponse } from 'next/server'
import { verifyWebhookSignature } from '@/server/razorpay'
import { confirmBooking, failBooking, getBooking } from '@/server/bookings'
import { confirmPencilPayment } from '@/server/pencil-bookings'
import { sendBookingConfirmation } from '@/lib/email'

/**
 * POST /api/hall-booking/webhook - Razorpay calls this directly, not a
 * browser. Source of truth for payment state: a visitor who closes the tab
 * right after paying never calls /verify, so this is what actually confirms
 * (or fails) their booking. Idempotent against /verify having already run.
 *
 * `notes.purpose` distinguishes a pencil-flow order (set at order-creation
 * time in src/server/pencil-bookings.ts: 'deposit' | 'balance' | 'full')
 * from the legacy /api/hall-booking/order flow (no `purpose` note at all) -
 * routes to `confirmPencilPayment` or `confirmBooking` accordingly.
 * `confirmPencilPayment` sends its own notifications, so this route only
 * sends one for the legacy path.
 */
export async function POST(request: Request) {
  const signature = request.headers.get('x-razorpay-signature')
  const rawBody = await request.text()

  if (!signature || !verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ message: 'Invalid signature.' }, { status: 400 })
  }

  let payload: {
    event?: string
    payload?: {
      payment?: {
        entity?: { id?: string; order_id?: string; notes?: { bookingId?: string; purpose?: string } }
      }
    }
  }
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ message: 'Malformed payload.' }, { status: 400 })
  }

  const entity = payload.payload?.payment?.entity
  const bookingId = entity?.notes?.bookingId
  if (!bookingId) {
    // Not a payment event this route cares about - acknowledge so Razorpay doesn't retry.
    return NextResponse.json({ ok: true })
  }

  const booking = await getBooking(bookingId)
  if (!booking) return NextResponse.json({ ok: true })

  const purpose = entity?.notes?.purpose
  const isPencilFlow = purpose === 'deposit' || purpose === 'balance' || purpose === 'full'

  if (payload.event === 'payment.captured' && entity?.id) {
    if (isPencilFlow) {
      await confirmPencilPayment(bookingId, entity.id, purpose as 'deposit' | 'balance' | 'full')
    } else {
      const confirmed = await confirmBooking(bookingId, entity.id)
      if (confirmed && confirmed.paymentStatus === 'paid') {
        try {
          await sendBookingConfirmation(confirmed)
        } catch (error) {
          console.error('[hall-booking/webhook] confirmation email failed', error)
        }
      }
    }
  } else if (payload.event === 'payment.failed') {
    await failBooking(bookingId)
  }

  return NextResponse.json({ ok: true })
}
