import { NextResponse } from 'next/server'
import { z } from 'zod'
import { erpErrorBody } from '@/server/erp-client'
import { getBooking, simulatePayment, validCode, websiteStatus } from '@/server/erp-bookings'

const schema = z.object({ referenceCode: z.string().refine(validCode), orderId: z.string().min(1).max(100) })

/**
 * POST /api/hall-booking/simulate-payment
 * Test copy only: pretends Razorpay took the money. The ERP refuses unless it
 * runs without real Razorpay keys, so this does nothing on the live site.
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
    const v = await simulatePayment(parsed.data.referenceCode, parsed.data.orderId)
    const b = await getBooking(parsed.data.referenceCode)
    return NextResponse.json({
      ok: true,
      referenceCode: parsed.data.referenceCode.toUpperCase(),
      status: websiteStatus(v.status),
      statusLabel: v.statusLabel,
      pencilExpiresAt: b?.holdUntil ?? null,
    })
  } catch (e) {
    const { body: out, status } = erpErrorBody(e)
    return NextResponse.json(out, { status })
  }
}
