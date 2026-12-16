import { rgb, type RGB } from 'pdf-lib'
import { getVenue } from '@/content/venues'
import { site } from '@/content/site'
import { rupeesInWords } from '@/lib/amount-in-words'
import type { Booking, BookingStatus, PaymentStatus } from './bookings'

/**
 * What the Hall Booking Confirmation says, as plain data. Built from the stored
 * booking only. Anything the booking does not hold (designation, seating, bank
 * details, policy terms...) becomes a [BRACKETED] placeholder for ACDRI to fill
 * in - nothing is invented. Drawing lives in booking-pdf.ts.
 */

/** Light grey used for every highlight; the status banner is the only coloured element. */
export const HIGHLIGHT = rgb(0.93, 0.93, 0.93)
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
  /** Takes the whole width of a multi-column section. */
  wide?: boolean
}
/** Label/value rows laid out in `columns` columns. */
export type Pane = { rows: Row[]; columns: 1 | 2 | 3 }
/** A bordered, titled box holding one pane, or several side by side (`weights` share the width). */
export type Section = { title: string; panes: Pane[]; weights: number[] }
/** Sections drawn side by side; `weights` say how the width is shared. */
export type Band = { sections: Section[]; weights: number[] }
export type SummaryItem = { label: string; value: string }

export type DocumentStatus = 'tentative' | 'awaiting-payment' | 'confirmed' | 'cancelled'

export type DocumentContent = {
  status: DocumentStatus
  title: string
  note: string
  summary: SummaryItem[]
  bands: Band[]
  /** Under the institute name: address, then the institute's GSTIN. */
  headerLines: string[]
  closing: string
  footer: string
}

/** `title` is the document heading: only a confirmed booking is headed "Confirmation". */
export const STATUS_VIEW: Record<DocumentStatus, { label: string; title: string; fill: RGB; tint: RGB }> = {
  tentative: { label: 'Tentative / On Hold', title: 'Provisional Booking', fill: rgb(0.85, 0.55, 0.02), tint: TINT_AMBER },
  'awaiting-payment': { label: 'Awaiting Payment', title: 'Payment Request', fill: rgb(0.12, 0.39, 0.71), tint: TINT_BLUE },
  confirmed: { label: 'Confirmed', title: 'Booking Confirmation', fill: rgb(0x2e / 255, 0x7d / 255, 0x32 / 255), tint: TINT_GREEN },
  cancelled: { label: 'Cancelled', title: 'Cancellation Notice', fill: rgb(0.78, 0.16, 0.16), tint: TINT_RED },
}

/** Maps the stored booking status onto the four customer-facing statuses. */
export function documentStatus(status: BookingStatus): DocumentStatus {
  if (status === 'pencil') return 'tentative'
  if (status === 'pending-payment') return 'awaiting-payment'
  if (status === 'confirmed') return 'confirmed'
  return 'cancelled'
}

const SITE_DISPLAY = site.url.replace(/^https?:\/\//, '')
const GST_PERCENT = 18
const IST = 'Asia/Kolkata'
const HOME_STATE = 'maharashtra'

/** The institute's address line, as given for this document. */
const INSTITUTE_ADDRESS = 'H-Block, Plot No. C-181, Chinchwad East, Mumbai–Pune Road, Pune 411019'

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

/** A value ACDRI still has to supply, written so it is obvious on the printed page. */
function placeholder(name: string): string {
  return `[${name.toUpperCase()}]`
}

export function isPlaceholder(value: string): boolean {
  return /^\[[^\]]+\]$/.test(value)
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

function balanceOf(booking: Booking): number {
  return Math.max(booking.totalAmount - booking.amountPaid, 0)
}

/** The one-line explanation in the status banner. */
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
  if (status === 'confirmed') return 'Your booking is confirmed for the hall and date shown below.'
  return 'This booking is cancelled. The dates are no longer reserved under this booking.'
}

function timingOf(booking: Booking): string {
  if (!booking.startTime || !booking.endTime) return 'Full day'
  return `${clockFromStored(booking.startTime)} to ${clockFromStored(booking.endTime)}`
}

function eventDateOf(booking: Booking): string {
  const start = calendarDay(booking.eventStartDate)
  return booking.eventStartDate === booking.eventEndDate ? start : `${start} to ${calendarDay(booking.eventEndDate)}`
}

/** The amount that matters for each status, shown in the summary strip. */
function summaryAmount(booking: Booking, status: DocumentStatus): SummaryItem {
  if (status === 'confirmed') return { label: 'AMOUNT RECEIVED', value: rupees(booking.amountPaid) }
  if (status === 'cancelled') return { label: 'AMOUNT PAID', value: rupees(booking.amountPaid) }
  const label = status === 'tentative' ? 'AMOUNT TO CONFIRM' : 'AMOUNT DUE'
  return { label, value: rupees(balanceOf(booking)) }
}

function summaryStrip(booking: Booking, status: DocumentStatus): SummaryItem[] {
  return [
    { label: 'HALL', value: hallName(booking.hallSlug) },
    { label: 'EVENT DATE', value: eventDateOf(booking) },
    { label: 'TIMING', value: timingOf(booking) },
    summaryAmount(booking, status),
  ]
}

function section(title: string, rows: Row[], columns: 1 | 2 | 3 = 2): Section {
  return { title, panes: [{ rows, columns }], weights: [1] }
}

function organisationSection(booking: Booking): Section {
  const { company, contact } = booking
  const address = [company.address, company.state, company.pincode].filter(Boolean).join(', ')
  return section('Booking & Organisation Details', [
    { label: 'Organisation', value: company.name, wide: true },
    { label: 'Contact Person', value: contact.name },
    { label: 'Designation', value: placeholder('Designation') },
    { label: 'Mobile', value: contact.phone },
    { label: 'Email', value: contact.email },
    { label: 'GSTIN', value: company.gstin || 'Not provided' },
    { label: 'Booking Date', value: formatDay(new Date(booking.createdAt)) },
    { label: 'Address', value: address, wide: true },
  ])
}

function eventSection(booking: Booking): Section {
  const capacity = getVenue(booking.hallSlug)?.capacity
  return section('Event & Hall Details', [
    { label: 'Event Name', value: booking.event.name },
    { label: 'Event Type', value: booking.expoType || placeholder('Event type') },
    { label: 'Hall', value: hallName(booking.hallSlug) },
    { label: 'Capacity', value: capacity ? `${capacity} persons` : placeholder('Hall capacity') },
    { label: 'Event Date', value: eventDateOf(booking) },
    { label: 'Timing', value: timingOf(booking) },
    { label: 'Seating Layout', value: placeholder('Seating layout') },
    { label: 'Expected Guests', value: placeholder('Expected guests') },
  ])
}

/** CGST + SGST for a Maharashtra hirer, IGST for anyone else, a single GST line when the state is unknown. Only one kind is ever shown. */
function taxRows(booking: Booking): Row[] {
  const state = booking.company.state.trim().toLowerCase()
  const gst = booking.gstAmount
  if (!state) return [money(`GST (${GST_PERCENT}%)`, gst)]
  if (state !== HOME_STATE) return [money(`IGST (${GST_PERCENT}%)`, gst)]
  const half = Math.round(gst / 2)
  return [money(`CGST (${GST_PERCENT / 2}%)`, half), money(`SGST (${GST_PERCENT / 2}%)`, gst - half)]
}

/** Total = Hall Rent + Additional Services + tax. */
function chargeRows(booking: Booking): Row[] {
  const additional = Math.max(booking.totalAmount - booking.subtotal - booking.gstAmount, 0)
  return [
    money('Hall Rent', booking.subtotal),
    money('Additional Services', additional),
    ...taxRows(booking),
    { label: 'Refundable Deposit', value: placeholder('Amount'), right: true },
    money('Total Amount', booking.totalAmount, { bold: true, fill: HIGHLIGHT }),
    { label: 'In Words', value: rupeesInWords(booking.totalAmount) },
    { label: 'SAC Code', value: placeholder('SAC code') },
  ]
}

function paymentStatusLabel(booking: Booking): string {
  const paid = booking.amountPaid
  if (paid > 0) return paid >= booking.totalAmount ? 'Paid' : 'Partially paid'
  return UNPAID_LABEL[booking.paymentStatus]
}

function paymentTrail(booking: Booking): Row[] {
  const last = booking.payments.at(-1)
  if (!last) return []
  return [
    { label: 'Payment Date', value: formatDay(new Date(last.paidAt)) },
    { label: 'Payment Mode', value: 'Online (Razorpay)' },
    { label: 'Transaction Ref.', value: booking.payments.map((p) => p.razorpayPaymentId).join(', ') },
  ]
}

function tentativePayment(booking: Booking): Row[] {
  return [
    { label: 'Payment Status', value: paymentStatusLabel(booking) },
    money('Amount Received', booking.amountPaid),
    money('Needed to Confirm', balanceOf(booking), { bold: true, fill: HIGHLIGHT }),
    {
      label: 'Hold Expires',
      value: booking.pencilExpiresAt ? formatDayAndTime(booking.pencilExpiresAt) : placeholder('Hold expiry'),
      bold: true,
    },
  ]
}

function awaitingPayment(booking: Booking): Row[] {
  return [
    money('Amount Due', balanceOf(booking), { bold: true, fill: HIGHLIGHT }),
    { label: 'Due By', value: formatDayAndTime(booking.holdExpiresAt), bold: true },
    { label: 'Bank Name', value: placeholder('Bank name') },
    { label: 'Account No.', value: placeholder('Account number') },
    { label: 'IFSC', value: placeholder('IFSC') },
    { label: 'UPI ID', value: placeholder('UPI ID') },
  ]
}

function confirmedPayment(booking: Booking): Row[] {
  return [
    { label: 'Receipt No.', value: placeholder('Receipt number') },
    ...paymentTrail(booking),
    money('Amount Received', booking.amountPaid, { bold: true, fill: HIGHLIGHT }),
    money('Balance', balanceOf(booking), { bold: true }),
  ]
}

/** What happened to money already paid: only what the booking records, never an assumed refund. */
function refundStatus(booking: Booking): string {
  if (booking.paymentStatus === 'refunded') return 'Refunded'
  return booking.amountPaid > 0 ? 'Payment received - refund not recorded' : 'No payment received - no refund due'
}

function cancelledSection(booking: Booking): Section {
  return section('Cancellation & Refund Details', [
    { label: 'Cancellation Date', value: formatDay(new Date(booking.updatedAt)) },
    { label: 'Reason', value: placeholder('Cancellation reason') },
    money('Amount Paid', booking.amountPaid),
    { label: 'Refund Status', value: refundStatus(booking) },
    { label: 'Refund Details', value: placeholder('Refund amount, mode and date'), wide: true },
  ])
}

/** Charges on the left and the payment details for the current status on the right, in one box. */
function chargesAndPaymentSection(booking: Booking, status: DocumentStatus): Section {
  const payment: Record<Exclude<DocumentStatus, 'cancelled'>, Row[]> = {
    tentative: tentativePayment(booking),
    'awaiting-payment': awaitingPayment(booking),
    confirmed: confirmedPayment(booking),
  }
  return {
    title: 'Charges & Payment Details',
    panes: [
      { rows: chargeRows(booking), columns: 1 },
      { rows: payment[status as Exclude<DocumentStatus, 'cancelled'>], columns: 1 },
    ],
    weights: [0.54, 0.46],
  }
}

/** When payment is still owed, or null once nothing is outstanding (the row is then left out). */
function paymentDueValue(booking: Booking, status: DocumentStatus): string | null {
  if (status !== 'cancelled' && balanceOf(booking) === 0) return null
  if (status === 'tentative' && booking.pencilExpiresAt) return formatDayAndTime(booking.pencilExpiresAt)
  if (status === 'awaiting-payment') return formatDayAndTime(booking.holdExpiresAt)
  return placeholder('Payment due date')
}

function datesSection(booking: Booking, status: DocumentStatus): Section {
  const due = paymentDueValue(booking, status)
  return section('Important Dates', [
    ...(due ? [{ label: 'Payment Due', value: due, bold: true }] : []),
    { label: 'Setup Access', value: placeholder('Setup access') },
    { label: 'Cancel By', value: placeholder('Cancel-by date') },
    { label: 'Vacate By', value: placeholder('Vacate-by time') },
  ])
}

function termsSection(): Section {
  return section('Terms & Conditions', [
    { label: 'Confirmation', value: 'The booking is confirmed on receipt of payment.', wide: true },
    { label: 'Cancellation', value: placeholder('Cancellation charges') },
    { label: 'Deposit Refund', value: placeholder('Deposit refund terms') },
    { label: 'Overtime', value: placeholder('Overtime charges') },
    { label: 'Premises Rules', value: placeholder('Premises rules') },
  ])
}

function coordinatorSection(): Section {
  return section(
    'Booking Coordinator',
    [
      { label: 'Name', value: placeholder('Coordinator name') },
      { label: 'Mobile', value: placeholder('Coordinator mobile') },
      { label: 'Email', value: placeholder('Coordinator email') },
    ],
    1,
  )
}

function visitorSection(): Section {
  return section(
    'Visitor Information',
    [
      { label: 'Entry Gate', value: placeholder('Entry gate') },
      { label: 'Parking', value: placeholder('Parking details') },
      { label: 'Landmark', value: 'Near D-Mart' },
    ],
    1,
  )
}

/** The document, top to bottom. A cancelled booking drops its charges and dates and keeps only what concerns the cancellation. */
export function buildDocument(booking: Booking, status: DocumentStatus): DocumentContent {
  const single = (item: Section): Band => ({ sections: [item], weights: [1] })
  const bands: Band[] = [single(organisationSection(booking)), single(eventSection(booking))]
  if (status === 'cancelled') {
    bands.push(single(cancelledSection(booking)))
  } else {
    bands.push(single(chargesAndPaymentSection(booking, status)), single(datesSection(booking, status)))
  }
  bands.push(single(termsSection()), { sections: [coordinatorSection(), visitorSection()], weights: [0.5, 0.5] })

  return {
    status,
    title: STATUS_VIEW[status].title,
    note: statusNote(booking, status),
    summary: summaryStrip(booking, status),
    bands,
    headerLines: [INSTITUTE_ADDRESS, `GSTIN: ${placeholder('ACDRI GSTIN')}`],
    closing: 'Computer-generated confirmation; no signature required.',
    footer: `${site.phone.display}  |  www.${SITE_DISPLAY.replace(/^www\./, '')}`,
  }
}
