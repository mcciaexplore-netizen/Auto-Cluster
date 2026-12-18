import { NextResponse } from 'next/server'
import { pencilBookingSchema, fieldErrors } from '@/lib/validation'
import { erpErrorBody } from '@/server/erp-client'
import { createBooking, websiteStatus } from '@/server/erp-bookings'

/**
 * POST /api/hall-booking/pencil-order
 * Makes the booking in the ERP: pay later (a pencil), part or full payment
 * (the answer carries the Razorpay order), or a request when bookings need
 * approval. The ERP limits attempts per visitor and holds the dates.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }
  const parsed = pencilBookingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) }, { status: 422 })
  }
  try {
    // The ERP names the planned daily hours from/to (it also takes startTime/endTime).
    const { dailySchedule, ...rest } = parsed.data
    const b = await createBooking({
      ...rest,
      ...(dailySchedule ? { dailySchedule: dailySchedule.map((d) => ({ date: d.date, from: d.startTime, to: d.endTime })) } : {}),
    })
    return NextResponse.json({
      referenceCode: b.code,
      bookingNo: b.bookingNo,
      bookingStatus: websiteStatus(b.status),
      statusLabel: b.statusLabel,
      razorpayOrderId: b.payment?.orderId ?? null,
      simulated: b.payment?.simulated ?? false,
      purpose: b.payment?.purpose ?? null,
      subtotal: b.subtotalPaise / 100,
      gstAmount: b.gstPaise / 100,
      totalAmount: b.totalPaise / 100,
      amount: b.payment ? b.payment.amountPaise / 100 : 0,
      keyId: b.payment?.keyId ?? null,
      blockedStartDate: b.blockedStart,
      blockedEndDate: b.blockedEnd,
      pencilExpiresAt: b.pencilExpiresAt,
      payBy: b.payBy,
    })
  } catch (e) {
    const { body: out, status } = erpErrorBody(e)
    return NextResponse.json(out, { status })
  }
}
