import { rgb, type RGB } from 'pdf-lib'
import { getVenue } from '@/content/venues'
import { site } from '@/content/site'
import type { Booking, BookingStatus, PaymentStatus } from './bookings'

/**
 * What the Hall Booking Confirmation says, as plain data. Built from the stored
 * booking only: nothing is invented, optional fields without a value are left
 * out, and each of the four customer-facing statuses adapts the same template.
 * Drawing lives in booking-pdf.ts.
 */

export const NAVY = rgb(0x17 / 255, 0x3d / 255, 0x60 / 255) // #173D60
export const LIGHT_BLUE = rgb(0xea / 255, 0xf1 / 255, 0xf6 / 255) // #EAF1F6
const TINT_AMBER = rgb(1, 0.95, 0.84)
const TINT_GREEN = rgb(0.9, 0.96, 0.91)
const TINT_BLUE = rgb(0.89, 0.93, 0.99)
const TINT_RED = rgb(0.99, 0.9, 0.9)

export type Row = {
  label: string
  value: string
  fill?: RGB
  color?: RGB
  bold?: boolean
  /** Right-aligned values (amounts) so figures line up in a column. */
  right?: boolean
}
/** A numbered section: label/value rows, then optional bulleted notes. */
export type Block = { title: string; rows: Row[]; notes?: string[] }

export type DocumentStatus = 'tentative' | 'awaiting-payment' | 'confirmed' | 'cancelled'

export const STATUS_VIEW: Record<DocumentStatus, { label: string; fill: RGB; tint: RGB }> = {
  tentative: { label: 'Tentative / On Hold', fill: rgb(0.85, 0.55, 0.02), tint: TINT_AMBER },
  'awaiting-payment': { label: 'Awaiting Payment', fill: rgb(0.12, 0.39, 0.71), tint: TINT_BLUE },
  confirmed: { label: 'Confirmed', fill: rgb(0x2e / 255, 0x7d / 255, 0x32 / 255), tint: TINT_GREEN },
  cancelled: { label: 'Cancelled', fill: rgb(0.78, 0.16, 0.16), tint: TINT_RED },
}

/** Maps the stored booking status onto the four customer-facing statuses. */
export function documentStatus(status: BookingStatus): DocumentStatus {
  if (status === 'pencil') return 'tentative'
  if (status === 'pending-payment') return 'awaiting-payment'
  if (status === 'confirmed') return 'confirmed'
  return 'cancelled'
}

const SITE_DISPLAY = site.url.replace(/^https?:\/\//, '')
const TERMS_DISPLAY = `${SITE_DISPLAY}/legal/terms`
const GST_PERCENT = 18
const IST = 'Asia/Kolkata'

const UNPAID_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
}

const HALL_NAME_OVERRIDES: Record<string, string> = {
  'exhibition-hall-a': 'Exhibition Centre - Hall A',
  'exhibition-hall-b': 'Exhibition Centre - Hall B',
}

function hallName(slug: string): string {
  return HALL_NAME_OVERRIDES[slug] ?? getVenue(slug)?.name ?? slug
}

/** "10 Dec 2026" for an instant, read on the India calendar. */
export function formatDay(instant: Date): string {
  return instant.toLocaleDateString('en-IN', { timeZone: IST, day: '2-digit', month: 'short', year: 'numeric' })
}

function formatClock(instant: Date): string {
  return instant
    .toLocaleTimeString('en-IN', { timeZone: IST, hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase()
}

/** "17 Dec 2026, 05:00 PM" for a moment where the time matters too. */
function formatDayAndTime(iso: string): string {
  const instant = new Date(iso)
  return `${formatDay(instant)}, ${formatClock(instant)}`
}

/** A calendar day stored as "2026-12-10" (a day, not an instant). */
function calendarDay(isoDate: string): string {
  return formatDay(new Date(`${isoDate}T00:00:00+05:30`))
}

/** "10:00 AM" from the stored 24-hour "10:00". */
function clockFromStored(hhmm: string): string {
  const [hours, minutes] = hhmm.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = ((hours + 11) % 12) + 1
  return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`
}

export function rupees(amount: number): string {
  return `₹ ${amount.toLocaleString('en-IN')}`
}

function money(label: string, amount: number, extra: Partial<Row> = {}): Row {
  return { label, value: rupees(amount), right: true, ...extra }
}

/** The one-line explanation under the status badge. */
export function statusNote(booking: Booking, status: DocumentStatus): string {
  const hold = booking.pencilExpiresAt ? formatDayAndTime(booking.pencilExpiresAt) : null
  if (status === 'tentative') {
    return hold
      ? `Not yet confirmed. Your dates are held until ${hold} - pay the balance to confirm.`
      : 'Not yet confirmed. Your dates are held - pay the balance to confirm.'
  }
  if (status === 'awaiting-payment') {
    return `Payment is required to confirm this booking. Please pay by ${formatDayAndTime(booking.holdExpiresAt)}.`
  }
  if (status === 'confirmed') return 'This is to confirm your booking for the ACDRI Hall as per the details below.'
  return 'This booking is cancelled. The dates are no longer reserved under this booking.'
}

function summaryRows(booking: Booking, status: DocumentStatus): Row[] {
  const lastPayment = booking.payments.at(-1)
  const view = STATUS_VIEW[status]
  const stateDate: Row =
    status === 'cancelled'
      ? { label: 'Cancellation Date', value: formatDay(new Date(booking.updatedAt)) }
      : status === 'confirmed'
        ? { label: 'Confirmation Date', value: formatDay(new Date(lastPayment?.paidAt ?? booking.updatedAt)) }
        : { label: 'Confirmation Date', value: 'Pending confirmation' }
  return [
    { label: 'Confirmation Number', value: booking.referenceCode, bold: true },
    { label: 'Booking Request Date', value: formatDay(new Date(booking.createdAt)) },
    stateDate,
    { label: 'Status', value: view.label, fill: view.tint, color: view.fill, bold: true },
  ]
}

function organisationRows(booking: Booking): Row[] {
  const { company, contact } = booking
  return [
    { label: 'Company Name', value: company.name },
    { label: 'Contact Person', value: contact.name },
    { label: 'Mobile Number', value: contact.phone },
    { label: 'Email', value: contact.email },
    { label: 'Address', value: [company.address, company.state, company.pincode].filter(Boolean).join(', ') },
    ...(company.gstin ? [{ label: 'GSTIN', value: company.gstin }] : []),
  ]
}

function eventRows(booking: Booking): Row[] {
  const sameDay = booking.eventStartDate === booking.eventEndDate
  return [
    { label: 'Hall Name', value: hallName(booking.hallSlug) },
    { label: 'Event Name', value: booking.event.name },
    {
      label: 'Event Date',
      value: sameDay
        ? calendarDay(booking.eventStartDate)
        : `${calendarDay(booking.eventStartDate)} to ${calendarDay(booking.eventEndDate)}`,
    },
    ...(booking.startTime ? [{ label: 'Booking Start Time', value: clockFromStored(booking.startTime) }] : []),
    ...(booking.endTime ? [{ label: 'Booking End Time', value: clockFromStored(booking.endTime) }] : []),
    ...(booking.startTime ? [] : [{ label: 'Booking Timings', value: 'Full day' }]),
  ]
}

function paymentStatusLabel(booking: Booking, status: DocumentStatus): string {
  const paid = booking.amountPaid
  if (status === 'cancelled') {
    if (booking.paymentStatus === 'refunded') return 'Refunded'
    return paid > 0 ? 'Payment received - refund not recorded' : 'No payment received'
  }
  if (paid > 0) return paid >= booking.totalAmount ? 'Paid' : 'Partially paid'
  return UNPAID_LABEL[booking.paymentStatus]
}

/** Amounts: Total = Hall Rent + Additional Charges + GST; Balance = Total - Amount Paid. */
function chargesRows(booking: Booking, status: DocumentStatus): Row[] {
  const total = booking.totalAmount
  const additional = Math.max(total - booking.subtotal - booking.gstAmount, 0)
  const balance = Math.max(total - booking.amountPaid, 0)
  const emphasis = { bold: true, fill: LIGHT_BLUE }
  const received =
    status === 'tentative' ? 'Advance Received' : 'Amount Received'
  const rows: Row[] = [
    money('Hall Rent', booking.subtotal),
    money('Additional Charges', additional),
    money(`GST (${GST_PERCENT}%)`, booking.gstAmount),
    money(status === 'cancelled' ? 'Original Booking Total' : 'Total Amount', total, emphasis),
    money(received, booking.amountPaid, status === 'confirmed' ? emphasis : {}),
  ]
  // A cancelled booking owes nothing: the original total is not a payable amount.
  if (status === 'tentative' || status === 'awaiting-payment') {
    rows.push(money(status === 'tentative' ? 'Balance Payable' : 'Outstanding Payment', balance, { bold: true, fill: TINT_AMBER }))
  } else if (status === 'confirmed') {
    rows.push(money('Balance Remaining', balance, emphasis))
  }
  const lastPayment = booking.payments.at(-1)
  if (lastPayment) {
    rows.push({ label: 'Payment Mode', value: 'Online (Razorpay)' })
    rows.push({ label: 'Transaction Ref.', value: booking.payments.map((p) => p.razorpayPaymentId).join(', ') })
    rows.push({ label: 'Payment Date', value: formatDay(new Date(lastPayment.paidAt)) })
  }
  rows.push({ label: 'Payment Status', value: paymentStatusLabel(booking, status) })
  return rows
}

function conditionRows(booking: Booking, status: DocumentStatus): Row[] {
  if (status === 'tentative' && booking.pencilExpiresAt) {
    return [{ label: 'Hold Expires', value: formatDayAndTime(booking.pencilExpiresAt), fill: TINT_AMBER, bold: true }]
  }
  if (status === 'awaiting-payment') {
    return [{ label: 'Payment Due By', value: formatDayAndTime(booking.holdExpiresAt), fill: TINT_BLUE, bold: true }]
  }
  return []
}

function conditionNotes(booking: Booking, status: DocumentStatus): string[] {
  // No space after the rupee sign here, so a line break can never separate it from the figure.
  const balance = `₹${Math.max(booking.totalAmount - booking.amountPaid, 0).toLocaleString('en-IN')}`
  const byStatus: Record<DocumentStatus, string> = {
    tentative: `This booking is not confirmed until the balance of ${balance} is received. If it is not received by the hold expiry, the hold lapses and the dates are released.`,
    'awaiting-payment': `Payment of ${balance} is required to confirm this booking. If it is not received by the due time, the request lapses and the dates are released.`,
    confirmed: 'The booked dates are reserved for you under this booking.',
    cancelled: 'No dates are reserved under this booking. A new booking request is needed to reserve the hall again.',
  }
  return [
    byStatus[status],
    `This booking is subject to ACDRI's Terms and Conditions, available at ${TERMS_DISPLAY}.`,
    'Please quote the confirmation number in all correspondence about this booking.',
  ]
}

/**
 * The document's sections in reading order. The layout flows them down the left
 * column and then the right, choosing the split that balances the two columns.
 * (A Facilities section would slot in before the conditions once the booking
 * form collects what the customer selects.)
 */
export function buildSections(booking: Booking, status: DocumentStatus): Block[] {
  return [
    { title: '1. Booking Summary', rows: summaryRows(booking, status) },
    { title: '2. Organisation Details', rows: organisationRows(booking) },
    { title: '3. Event & Hall Details', rows: eventRows(booking) },
    { title: '4. Charges & Payment', rows: chargesRows(booking, status) },
    {
      title: '5. Important Dates & Conditions',
      rows: conditionRows(booking, status),
      notes: conditionNotes(booking, status),
    },
  ]
}
