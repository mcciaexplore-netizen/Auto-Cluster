import { NextResponse } from 'next/server'
import { z } from 'zod'
import { erpErrorBody } from '@/server/erp-client'
import { paymentOrder, validCode } from '@/server/erp-bookings'

const schema = z.object({ referenceCode: z.string().refine(validCode), amount: z.number().positive().optional() })

/**
 * POST /api/hall-booking/pencil-balance
 * Opens a Razorpay order (through the ERP) for what's still due on a booking:
 * a pencil's balance, or once approved an advance of at least the minimum.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ message: 'Malformed request.' }, { status: 422 })
  try {
    const o = await paymentOrder(parsed.data.referenceCode, parsed.data.amount ? Math.round(parsed.data.amount * 100) : undefined)
    return NextResponse.json({
      referenceCode: parsed.data.referenceCode.toUpperCase(),
      razorpayOrderId: o.orderId,
      amount: o.amountPaise / 100,
      keyId: o.keyId,
      simulated: o.simulated,
      purpose: o.purpose,
    })
  } catch (e) {
    const { body: out, status } = erpErrorBody(e)
    return NextResponse.json(out, { status })
  }
}
