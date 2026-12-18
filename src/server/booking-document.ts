import { getBooking, type PublicBooking } from './erp-bookings'

/**
 * The booking as the Hall Booking PDF and the verification page read it.
 * Bookings live in the ERP; `bookingFromErp` turns the ERP's booking into
 * this shape, with the ERP's booking number as the reference and the ERP's
 * private booking code as the access token (the key in every link).
 */

export type BookingStatus =
  | 'pending-payment'
  | 'pencil'
  | 'confirmed'
  | 'released'
  | 'expired'
  | 'cancelled'
  | 'failed'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface BookingPayment {
  purpose: 'deposit' | 'balance' | 'full'
  amount: number
  razorpayOrderId: string
  razorpayPaymentId: string
  paidAt: string
}

export interface Booking {
  id: string
  createdAt: string
  updatedAt: string
  /** The ERP's booking number, e.g. "ACDRI/VB/2026-27/0003". */
  referenceCode: string
  /** The ERP's private booking code: the key in the manage, PDF and verification links. */
  accessToken?: string
  hallId: string
  hallSlug: string
  date: string
  startTime: string | null
  endTime: string | null
  tierLabel: string | null
  company: { name: string; gstin: string; address: string; state: string; pincode: string }
  contact: { name: string; email: string; phone: string }
  event: { name: string; description: string }
  dailySchedule: { date: string; startTime: string; endTime: string }[] | null
  expoType: string
  subtotal: number
  gstAmount: number
  amount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  razorpayOrderId: string | null
  razorpayPaymentId: string | null
  holdExpiresAt: string
  eventStartDate: string
  eventEndDate: string
  blockedStartDate: string
  blockedEndDate: string
  bookingType: 'pencil' | 'confirmed'
  totalAmount: number
  amountPaid: number
  payments: BookingPayment[]
  pencilExpiresAt: string | null
  releasedByBookingId: string | null
  pendingPaymentAmount: number | null
  /** The ERP's refundable security deposit (rupees, not in the total). Absent: the PDF uses the guideline figure. */
  securityDeposit?: number
}

/** The ERP's statuses, as the PDF's four document states understand them (see documentStatus). */
const STATUS: Record<string, BookingStatus> = {
  PAYING: 'pending-payment',
  PENCIL: 'pencil',
  REQUESTED: 'pencil',
  APPROVED: 'pending-payment',
  ADVANCE_PAID: 'confirmed',
  CONFIRMED: 'confirmed',
  COMPLETED: 'confirmed',
  DECLINED: 'cancelled',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  RELEASED: 'released',
  FAILED: 'failed',
}

const rupees = (paise: number) => Math.round(paise) / 100
/** A placeholder in the PDF's own [BRACKETED] style, for details an older ERP doesn't send. */
const ask = (value: string | null | undefined, placeholder: string) => (value ?? '').trim() || placeholder

export function bookingFromErp(b: PublicBooking): Booking {
  const status = STATUS[b.status] ?? 'cancelled'
  const holding = b.status === 'PENCIL' || b.status === 'REQUESTED'
  const stamp = b.updatedAt ?? b.createdAt ?? new Date().toISOString()
  const refunded = b.refunds.some((r) => r.status === 'done') && b.paidPaise > 0
  return {
    id: b.code,
    createdAt: b.createdAt ?? stamp,
    updatedAt: b.cancelledAt ?? stamp,
    referenceCode: b.bookingNo,
    accessToken: b.code,
    hallId: b.hall.slug,
    hallSlug: b.hall.slug,
    date: b.eventStart,
    startTime: b.startTime,
    endTime: b.endTime,
    tierLabel: null,
    company: {
      name: b.companyName,
      // An older ERP sends no GSTIN: a placeholder, never "Not provided" for a GSTIN we simply weren't sent.
      gstin: b.gstin === undefined ? '[GSTIN]' : (b.gstin ?? ''),
      address: ask(b.companyAddress, b.companyAddress === undefined ? '[ADDRESS]' : ''),
      state: (b.companyState ?? '').trim(),
      pincode: (b.pincode ?? '').trim(),
    },
    contact: { name: b.contactName, email: ask(b.email, '[E-MAIL]'), phone: ask(b.phone, '[MOBILE]') },
    event: { name: b.eventName, description: '' },
    dailySchedule: null,
    expoType: (b.expoType ?? '').trim(),
    subtotal: rupees(b.subtotalPaise),
    gstAmount: rupees(b.gstPaise),
    amount: rupees(b.totalPaise),
    status,
    paymentStatus: refunded ? 'refunded' : b.paidPaise > 0 ? 'paid' : 'pending',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: b.holdUntil ?? stamp,
    eventStartDate: b.eventStart,
    eventEndDate: b.eventEnd,
    blockedStartDate: b.blockedStart,
    blockedEndDate: b.blockedEnd,
    bookingType: holding ? 'pencil' : 'confirmed',
    totalAmount: rupees(b.totalPaise),
    amountPaid: rupees(b.paidPaise),
    payments: b.payments.map((p, i) => ({
      purpose: i === 0 && p.amountPaise < b.totalPaise ? 'deposit' : i === 0 ? 'full' : 'balance',
      amount: rupees(p.amountPaise),
      razorpayOrderId: '',
      razorpayPaymentId: p.reference ?? '',
      paidAt: p.paidAt,
    })),
    pencilExpiresAt: holding ? b.holdUntil : null,
    releasedByBookingId: null,
    pendingPaymentAmount: null,
    securityDeposit: rupees(b.securityDepositPaise),
  }
}

/** The booking behind a manage, PDF or verification link (the ERP's private code), or undefined. */
export async function getBookingByAccessToken(token: string): Promise<Booking | undefined> {
  const b = await getBooking(token)
  return b ? bookingFromErp(b) : undefined
}
