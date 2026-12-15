import { NextResponse } from 'next/server'
import { z } from 'zod'
import { erpErrorBody } from '@/server/erp-client'
import { getBooking, validCode, verifyPayment, websiteStatus } from '@/server/erp-bookings'

const schema = z.object({
  referenceCode: z.string().refine(validCode),
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().min(1).max(200),
})

/**
 * POST /api/hall-booking/pencil-verify
 * Razorpay Checkout's signed answer, passed to the ERP, which checks it and
 * records the payment once (Razorpay's webhook to the ERP may get there first).
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ message: 'Malformed verification payload.' }, { status: 422 })
  const { referenceCode, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data
  try {
    const v = await verifyPayment(referenceCode, { orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature })
    const b = await getBooking(referenceCode)
    return NextResponse.json({
      ok: true,
      referenceCode: referenceCode.toUpperCase(),
      status: websiteStatus(v.status),
      statusLabel: v.statusLabel,
      pencilExpiresAt: b?.holdUntil ?? null,
    })
  } catch (e) {
    const { body: out, status } = erpErrorBody(e)
    return NextResponse.json(out, { status })
  }
}
