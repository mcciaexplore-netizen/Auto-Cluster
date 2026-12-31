import { rgb, type RGB } from 'pdf-lib'
import { getVenue } from '@/content/venues'
import { site } from '@/content/site'
import { rupeesInWords } from '@/lib/amount-in-words'
import type { Booking, BookingStatus } from './booking-document'

/**
 * What the Hall Booking document says, as plain data, following the approved
 * design: a header, a status badge, then bordered boxes. Built from the stored
 * booking only. Anything the booking does not hold (designation, seating, bank
 * details, receipt number...) is a [BRACKETED] placeholder for ACDRI to fill in.
 * Drawing lives in booking-pdf.ts.
 */

export type DocumentStatus = 'tentative' | 'awaiting-payment' | 'confirmed' | 'cancelled'

/**
 * One line inside a box:
 *  - field: a bold "Label :" followed by its value
 *  - text: plain text
 *  - split: a label at the left and a value at the right (amounts)
 * `joined` lines continue the line above with no extra gap (a line break).
 */
export type BoxLine =
  | { kind: 'field'; label: string; value: string; joined?: boolean }
  | { kind: 'text'; value: string; joined?: boolean }
  | { kind: 'split'; label: string; value: string; bold?: boolean; large?: boolean; ruleAbove?: boolean }

/** A bordered box with a grey title strip. `wide` boxes take the full width; others sit two to a row. */
export type Box = { title: string; wide?: boolean; lines: BoxLine[] }

export type DocumentContent = {
  status: DocumentStatus
  heading: string
  statusLabel: string
  /** The one colour on the page: status badge and, when cancelled, the watermark. */
  color: RGB
  headerLines: string[]
  reference: string
  /** Under the badge, e.g. "Amount due: ₹ 17,700". */
  due: { label: string; value: string }
  /** Hold expiry or pay-by date, when the status has one. */
  deadline: { label: string; value: string } | null
  generatedOn: string
  revision: string
  confirmedOn: string | null
  boxes: Box[]
  footer: string
}

export const STATUS_VIEW: Record<DocumentStatus, { label: string; heading: string; color: RGB }> = {
  tentative: { label: 'Tentative', heading: 'Provisional Hall Booking', color: rgb(0x5b / 255, 0x3f / 255, 0xa0 / 255) },
  'awaiting-payment': { label: 'Awaiting Payment', heading: 'Hall Booking Payment Request', color: rgb(0x8a / 255, 0x4b / 255, 0) },
  confirmed: { label: 'Confirmed', heading: 'Hall Booking Confirmation', color: rgb(0x17 / 255, 0x66 / 255, 0x3a / 255) },
  cancelled: { label: 'Cancelled', heading: 'Hall Booking Cancellation Notice', color: rgb(0xa6 / 255, 0x1b / 255, 0x1b / 255) },
}

/** Maps the stored booking status onto the four customer-facing statuses. */
export function documentStatus(status: BookingStatus): DocumentStatus {
  if (status === 'pencil') return 'tentative'
  if (status === 'pending-payment') return 'awaiting-payment'
  if (status === 'confirmed') return 'confirmed'
  return 'cancelled'
}

const SITE_DISPLAY = site.url.replace(/^https?:\/\//, '').replace(/^www\./, '')
const GST_PERCENT = 18
const IST = 'Asia/Kolkata'
const HOME_STATE = 'maharashtra'

/** The institute's address line, as given in the design. */
const INSTITUTE_ADDRESS = 'H-Block, Plot No. C-181, Chinchwad East, Mumbai–Pune Road, Pune 411019'

/** Refundable deposit taken at possession of an exhibition hall (the auditorium has none). */
const EXHIBITION_DEPOSIT = 200000

const isExhibitionHall = (slug: string): boolean => slug.startsWith('exhibition')

const HALL_NAME_OVERRIDES: Record<string, string> = {
  'exhibition-hall-a': 'Exhibition Centre - Hall A',
  'exhibition-hall-b': 'Exhibition Centre - Hall B',
  'open-space': 'Open Space',
}

export function hallName(slug: string): string {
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
export function formatDayAndTime(iso: string): string {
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

function balanceOf(booking: Booking): number {
  return Math.max(booking.totalAmount - booking.amountPaid, 0)
}

export function timingOf(booking: Booking): string {
  if (!booking.startTime || !booking.endTime) return 'Full day'
  return `${clockFromStored(booking.startTime)} – ${clockFromStored(booking.endTime)}`
}

export function eventDateOf(booking: Booking): string {
  const start = calendarDay(booking.eventStartDate)
  return booking.eventStartDate === booking.eventEndDate ? start : `${start} – ${calendarDay(booking.eventEndDate)}`
}

const field = (label: string, value: string, joined = false): BoxLine => ({ kind: 'field', label, value, joined })
const text = (value: string, joined = false): BoxLine => ({ kind: 'text', value, joined })

function organisationBox(booking: Booking): Box {
  const { company } = booking
  const address = [company.address, company.state, company.pincode].filter(Boolean).join(', ')
  return {
    title: 'Organisation',
    lines: [field('Name and Address of the Organisation', company.name), text(address, true)],
  }
}

function bookingBox(booking: Booking): Box {
  return {
    title: 'Booking',
    lines: [
      field('Booking Date', formatDay(new Date(booking.createdAt))),
      field('Organiser GSTIN', booking.company.gstin || 'Not provided'),
    ],
  }
}

/** The contact person is also the booking's coordinator, so there is no separate coordinator entry. */
function contactBox(booking: Booking): Box {
  const { contact } = booking
  return {
    title: 'Contact',
    lines: [
      field('Contact Person', `${contact.name}, [DESIGNATION]`),
      field('E-mail ID', contact.email),
      field('Mobile', contact.phone),
      field('Special Remarks', '[REMARKS]'),
    ],
  }
}

function eventBox(booking: Booking): Box {
  return {
    title: 'Event',
    lines: [
      field('Nature of Event', `${booking.event.name}, ${booking.expoType || '[EVENT TYPE]'}`),
      field('Event Date', eventDateOf(booking)),
      field('Timing', timingOf(booking)),
      field('Expected Guests', '[NUMBER]'),
    ],
  }
}

function hallBox(booking: Booking): Box {
  const capacity = getVenue(booking.hallSlug)?.capacity
  return {
    title: 'Hall',
    lines: [
      field('Hall', hallName(booking.hallSlug)),
      field('Capacity', capacity ? `${capacity} persons` : '[CAPACITY]'),
    ],
  }
}

const amountLine = (label: string, amount: number): BoxLine => ({ kind: 'split', label, value: rupees(amount) })

/** CGST + SGST for a Maharashtra hirer, IGST for anyone else, a single GST line when the state is unknown. Only one kind is ever shown. */
function taxLines(booking: Booking): BoxLine[] {
  const state = booking.company.state.trim().toLowerCase()
  const gst = booking.gstAmount
  if (!state) return [amountLine(`GST @ ${GST_PERCENT}%`, gst)]
  if (state !== HOME_STATE) return [amountLine(`IGST @ ${GST_PERCENT}%`, gst)]
  const half = Math.round(gst / 2)
  return [amountLine(`CGST @ ${GST_PERCENT / 2}%`, half), amountLine(`SGST @ ${GST_PERCENT / 2}%`, gst - half)]
}

/** The ERP's security deposit when it sends one (it wins); otherwise the guideline deposit for exhibition halls. */
function depositOf(booking: Booking): number {
  if (booking.securityDeposit !== undefined) return booking.securityDeposit
  return isExhibitionHall(booking.hallSlug) ? EXHIBITION_DEPOSIT : 0
}

/** Total = Hall rent + Additional services + tax. */
function chargesBox(booking: Booking): Box {
  // The ERP's total includes its refundable deposit; the guideline deposit is collected separately.
  const fromErp = booking.securityDeposit !== undefined
  const deposit = depositOf(booking)
  const additional = Math.max(booking.totalAmount - booking.subtotal - booking.gstAmount - (fromErp ? deposit : 0), 0)
  return {
    title: 'Charges',
    wide: true,
    lines: [
      amountLine('Hall rent', booking.subtotal),
      amountLine('Additional services', additional),
      ...(deposit > 0 ? [amountLine(fromErp ? 'Security deposit (refundable, in total)' : 'Security deposit (refundable, not in total)', deposit)] : []),
      ...taxLines(booking),
      { kind: 'split', label: 'Total Amount', value: rupees(booking.totalAmount), bold: true, large: true, ruleAbove: true },
      { kind: 'split', label: 'Total in words', value: rupeesInWords(booking.totalAmount) },
    ],
  }
}

function paidOn(booking: Booking): string {
  const last = booking.payments.at(-1)
  return last ? `Paid on: ${formatDay(new Date(last.paidAt))} by Online (Razorpay)` : 'Paid on: [DATE] by [MODE]'
}

function transactionRef(booking: Booking): string {
  const ids = booking.payments.map((payment) => payment.razorpayPaymentId).filter(Boolean)
  return `Transaction ref.: ${ids.length ? ids.join(', ') : '[REFERENCE]'}`
}

/** What happened to money already paid: only what the booking records, never an assumed refund. */
function refundStatus(booking: Booking): string {
  if (booking.paymentStatus === 'refunded') return 'Refunded'
  return booking.amountPaid > 0 ? 'Payment received - refund not recorded' : 'No payment received - no refund due'
}

function refundAmount(booking: Booking): string {
  return booking.paymentStatus === 'refunded' ? rupees(booking.amountPaid) : '₹ [AMOUNT]'
}

function paymentLines(booking: Booking, status: DocumentStatus): BoxLine[] {
  if (status === 'tentative') {
    const hold = booking.pencilExpiresAt ? formatDayAndTime(booking.pencilExpiresAt) : '[DATE, TIME]'
    return [text(`Hold valid until: ${hold}`), text(`Amount to confirm: ${rupees(balanceOf(booking))}`, true)]
  }
  if (status === 'awaiting-payment') {
    return [
      text(`Amount due: ${rupees(balanceOf(booking))}`),
      ...['NEFT / UPI', 'A/c No.: [ACCOUNT NO.]', 'IFSC: [IFSC]', 'Beneficiary: [ACCOUNT NAME]', 'Bank: [BANK, BRANCH]', 'UPI ID: [UPI ID]'].map(
        (line) => text(line, true),
      ),
    ]
  }
  if (status === 'confirmed') {
    return [
      text('Receipt No.: [RECEIPT NO.]'),
      text(paidOn(booking), true),
      text(transactionRef(booking), true),
      text(`Amount received: ${rupees(booking.amountPaid)}`, true),
      text(`Balance due: ${rupees(balanceOf(booking))}`, true),
    ]
  }
  return [
    text(`Refund amount: ${refundAmount(booking)}`),
    text(`Refund status: ${refundStatus(booking)}`, true),
    text('Refund mode and date: [MODE], [DATE]', true),
  ]
}

function datesBox(booking: Booking, status: DocumentStatus): Box {
  if (status === 'cancelled') {
    return {
      title: 'Important Dates',
      lines: [
        text('Cancellation No.: [CANCELLATION NO.]'),
        text(`Cancelled on: ${formatDay(new Date(booking.updatedAt))}`, true),
        text('Reason: [REASON]', true),
      ],
    }
  }
  const outstanding = balanceOf(booking) > 0
  const due =
    status === 'tentative' && booking.pencilExpiresAt
      ? formatDayAndTime(booking.pencilExpiresAt)
      : status === 'awaiting-payment'
        ? formatDayAndTime(booking.holdExpiresAt)
        : '[DATE]'
  return {
    title: 'Important Dates',
    // Payment Due only while something is still owed.
    lines: [
      ...(outstanding ? [text(`Payment due: ${due}`)] : []),
      text('Setup access: [DATE, TIME]', outstanding),
      text('Cancel by: [DATE]', true),
      text('Vacate by: [DATE, TIME]', true),
    ],
  }
}

/** Policies from the ACDRI hall agreement guidelines. The deposit applies to exhibition halls, the hourly rate to the auditorium. */
function termsBox(booking: Booking): Box {
  const hallSpecific = isExhibitionHall(booking.hallSlug)
    ? 'Security deposit is returned after handover and settlement of electricity charges.'
    : 'Extra hours are chargeable at ₹ 2,000 per hour, GST additional.'
  return {
    title: 'Terms',
    wide: true,
    lines: [
      text('Booking is confirmed on receipt of payment. The advance is non-refundable.'),
      text('Cancellation within one month of the event date: 100% charges.', true),
      text(hallSpecific, true),
      text('Business events only: no personal, political, religious or banquet events. No eatables inside the halls.', true),
      text('No sub-letting and no permanent structures. Organiser obtains all statutory permissions and insurance.', true),
    ],
  }
}

/** Under the badge: what is owed (or refundable), by status. */
function dueLine(booking: Booking, status: DocumentStatus): { label: string; value: string } {
  if (status === 'tentative') return { label: 'To confirm', value: rupees(balanceOf(booking)) }
  if (status === 'awaiting-payment') return { label: 'Amount due', value: rupees(balanceOf(booking)) }
  if (status === 'confirmed') return { label: 'Balance due', value: rupees(balanceOf(booking)) }
  return { label: 'Refund', value: refundAmount(booking) }
}

function deadlineLine(booking: Booking, status: DocumentStatus): { label: string; value: string } | null {
  if (status === 'tentative') {
    return { label: 'Hold expires', value: booking.pencilExpiresAt ? formatDayAndTime(booking.pencilExpiresAt) : '[DATE, TIME]' }
  }
  if (status === 'awaiting-payment') return { label: 'Pay by', value: formatDayAndTime(booking.holdExpiresAt) }
  return null
}

function confirmedOn(booking: Booking, status: DocumentStatus): string | null {
  if (status !== 'confirmed') return null
  const last = booking.payments.at(-1)
  return formatDay(new Date(last?.paidAt ?? booking.updatedAt))
}

/** The document, top to bottom. A cancelled booking drops its charges and keeps only what concerns the cancellation. */
export function buildDocument(booking: Booking, status: DocumentStatus, generatedAt: Date = new Date()): DocumentContent {
  const view = STATUS_VIEW[status]
  const boxes: Box[] = [
    organisationBox(booking),
    bookingBox(booking),
    contactBox(booking),
    eventBox(booking),
    hallBox(booking),
    ...(status === 'cancelled' ? [] : [chargesBox(booking)]),
    { title: 'Mode of Payment', lines: paymentLines(booking, status) },
    datesBox(booking, status),
    termsBox(booking),
  ]

  return {
    status,
    heading: view.heading,
    statusLabel: view.label,
    color: view.color,
    headerLines: [INSTITUTE_ADDRESS, 'GSTIN: [ACDRI GSTIN]'],
    reference: booking.referenceCode,
    due: dueLine(booking, status),
    deadline: deadlineLine(booking, status),
    generatedOn: formatDay(generatedAt),
    revision: 'Revision [NUMBER], replaces copy dated [DATE]',
    confirmedOn: confirmedOn(booking, status),
    boxes,
    footer: `${site.phone.display} · www.${SITE_DISPLAY}`,
  }
}
