import { erp, type ErpFile } from './erp-client'

/**
 * Hall bookings live in the ERP. The website keeps its own status words and
 * rupees; the ERP works in paise. A booking is reached only by its code
 * (the "reference" in every email), never by an internal id.
 */

const STATUS: Record<string, string> = {
  PAYING: 'pending-payment',
  PENCIL: 'pencil',
  REQUESTED: 'requested',
  APPROVED: 'approved',
  ADVANCE_PAID: 'advance-paid',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  DECLINED: 'declined',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  RELEASED: 'released',
  FAILED: 'failed',
}
export const websiteStatus = (s: string) => STATUS[s] ?? s.toLowerCase()

const CODE_RE = /^[A-Za-z0-9]{6,20}$/
export const validCode = (c: string) => CODE_RE.test(c)

export interface PaymentOrder {
  orderId: string
  amountPaise: number
  keyId: string | null
  simulated: boolean
  purpose: string
}

export interface CreatedBooking {
  bookingNo: string
  code: string
  status: string
  statusLabel: string
  blockedStart: string
  blockedEnd: string
  subtotalPaise: number
  gstPaise: number
  securityDepositPaise: number
  totalPaise: number
  pencilExpiresAt: string | null
  payBy: string | null
  payment: PaymentOrder | null
}

export const createBooking = (input: unknown) => erp<CreatedBooking>('POST', '/hall-bookings', { body: input, create: true })

export interface PublicBooking {
  bookingNo: string
  code: string
  status: string
  statusLabel: string
  statusHelp: string
  hall: { slug: string; name: string }
  eventStart: string
  eventEnd: string
  blockedStart: string
  blockedEnd: string
  startTime: string | null
  endTime: string | null
  tierHours: number | null
  eventName: string
  companyName: string
  contactName: string
  subtotalPaise: number
  gstPct: number
  gstPaise: number
  securityDepositPaise: number
  totalPaise: number
  paidPaise: number
  duePaise: number
  holdUntil: string | null
  declinedReason: string | null
  cancelledAt: string | null
  refundDuePaise: number | null
  payments: { paidAt: string; amountPaise: number; how: string }[]
  refunds: { amountPaise: number; status: string; doneAt: string | null }[]
  canPay: boolean
  minPaymentPaise: number
  /** The confirmation PDF can be downloaded (the booking is paid: an advance or in full). */
  hasConfirmation: boolean
}

export async function getBooking(code: string): Promise<PublicBooking | null> {
  if (!validCode(code)) return null
  try {
    return await erp<PublicBooking>('GET', `/hall-bookings/${encodeURIComponent(code.toUpperCase())}`)
  } catch (e) {
    if ((e as { status?: number }).status === 404) return null
    throw e
  }
}

export const paymentOrder = (code: string, amountPaise?: number) =>
  erp<PaymentOrder>('POST', `/hall-bookings/${encodeURIComponent(code.toUpperCase())}/payment-order`, { body: amountPaise ? { amountPaise } : {}, create: true })

type Verified = { status: string; statusLabel: string; result: string }

export const verifyPayment = (code: string, v: { orderId: string; paymentId: string; signature: string }) =>
  erp<Verified>('POST', `/hall-bookings/${encodeURIComponent(code.toUpperCase())}/verify`, { body: v })

/** The test copy's "test payment" (the ERP refuses it unless it runs a simulated Razorpay). */
export const simulatePayment = (code: string, orderId: string) =>
  erp<Verified>('POST', `/hall-bookings/${encodeURIComponent(code.toUpperCase())}/simulate-payment`, { body: { orderId } })

/** The booking confirmation PDF (once the booking is paid), the same one the ERP's staff download. */
export const confirmationPdf = (code: string) =>
  erp<ErpFile>('GET', `/hall-bookings/${encodeURIComponent(code.toUpperCase())}/confirmation`, { file: true })
