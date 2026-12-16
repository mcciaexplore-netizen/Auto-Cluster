import { randomUUID } from 'node:crypto'
import type { HallBookingInput } from '@/lib/validation'
import { gstAmountFor } from '@/content/rates'
import { findAll, findById, insert, transaction, update, type Stamped } from './store'
import { hallTypeCode, nextReferenceCode, newAccessToken } from './ids'
import { logAudit } from './audit'
import { razorpayClient, publicKeyId } from './razorpay'
import { FULL_DAY_START, FULL_DAY_END, type Slot } from './slots'
import { datesInRange } from './dates'
import type { Hall } from './halls'

/**
 * Hall booking orders. A booking moves `pending-payment` -> `confirmed` (via
 * /api/hall-booking/verify or the Razorpay webhook, whichever runs first -
 * both call `confirmBooking`, which is idempotent) or -> `failed`/expires
 * back to an open slot (the cron route). The matching `slots` row is the
 * thing that actually blocks a double-booking; this collection is the
 * human-facing record of who booked it and whether they paid.
 */

const COLLECTION = 'bookings'
const SLOTS_COLLECTION = 'slots'
const HOLD_MINUTES = 15

/**
 * 'pending-payment' and 'failed' are transient - a Razorpay order currently
 * open (for a deposit, a balance top-up, or a full payment), or an attempt
 * that was abandoned before paying. 'pencil', 'confirmed', 'released' and
 * 'expired' are the settled pencil-booking states - see
 * src/server/pencil-bookings.ts for the state machine between them.
 * 'cancelled' is reserved for a future manual staff cancel action; nothing
 * sets it yet.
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

/** One successful payment against a booking - a part-paid pencil can have a deposit AND a later balance entry. */
export interface BookingPayment {
  purpose: 'deposit' | 'balance' | 'full'
  amount: number
  razorpayOrderId: string
  razorpayPaymentId: string
  paidAt: string
}

export interface Booking extends Stamped {
  /** Shown to the customer, e.g. "ACDRI/EXH/2026-27/0003". */
  referenceCode: string
  /** Secret key for the manage-booking link. Absent on bookings made before tokens existed. */
  accessToken?: string
  hallId: string
  hallSlug: string
  date: string
  /** Set only for hourly-priced halls (auditorium, training hall, meeting rooms). */
  startTime: string | null
  endTime: string | null
  tierLabel: string | null
  company: { name: string; gstin: string; address: string; state: string; pincode: string }
  contact: { name: string; email: string; phone: string }
  event: { name: string; description: string }
  /** Descriptive only - the organiser's planned hours per day for a multi-day event. Never read by pricing or availability logic. */
  dailySchedule: { date: string; startTime: string; endTime: string }[] | null
  expoType: string
  /** The hall's rate card figure, before GST - see `amount` for what is actually charged. */
  subtotal: number
  /** 18%, per the rate card's own "GST additional on all rates below" note. */
  gstAmount: number
  /** `subtotal + gstAmount` - this is what Razorpay actually charges. */
  amount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  razorpayOrderId: string | null
  razorpayPaymentId: string | null
  holdExpiresAt: string

  /** What the customer is paying to use. For a single-date/hourly booking, equal to `date`. */
  eventStartDate: string
  eventEndDate: string
  /** What's actually blocked on the calendar - equal to the event dates, or ±1 day for an exhibition-type hall. */
  blockedStartDate: string
  blockedEndDate: string
  /** What the customer chose, independent of the booking's current `status`. */
  bookingType: 'pencil' | 'confirmed'
  /** Full price due (subtotal + GST) - same figure as `amount`, kept under this name for the pencil flow's partial-payment math. */
  totalAmount: number
  /** Sum of every entry in `payments` so far. */
  amountPaid: number
  payments: BookingPayment[]
  /** Deadline while `status === 'pencil'`; null once confirmed/released/expired. */
  pencilExpiresAt: string | null
  /** Set when `status === 'released'` - the id of the booking that took over these dates with full payment. */
  releasedByBookingId: string | null
  /**
   * The exact amount (rupees) the currently-open Razorpay order (if any) is
   * for - set when a deposit/balance/full order opens, read back at confirm
   * time instead of re-deriving a figure, so what gets credited always
   * matches what was actually quoted and charged, never a value computed
   * fresh (and therefore possibly different) at confirmation time.
   */
  pendingPaymentAmount: number | null
}

export class SlotUnavailableError extends Error {
  constructor() {
    super('That date is no longer available.')
  }
}

export class HallNotBookableError extends Error {
  constructor() {
    super('This hall does not have a price set yet. It cannot be booked online.')
  }
}

export class InvalidTierError extends Error {
  constructor() {
    super('Choose a valid duration and start time within business hours (08:00–20:00).')
  }
}

const BUSINESS_HOURS_START_MIN = 8 * 60
const BUSINESS_HOURS_END_MIN = 20 * 60

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function minutesToHHMM(mins: number): string {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, '0')
  const m = (mins % 60).toString().padStart(2, '0')
  return `${h}:${m}`
}

/** Resolves an hourly booking's price, tier label and time range - null if the request doesn't match a real tier or falls outside business hours. */
export function resolveHourlyBooking(
  hall: Hall,
  tierHours: number | undefined,
  startTime: string | undefined,
): { price: number; tierLabel: string; startTime: string; endTime: string } | null {
  if (!tierHours || !startTime) return null
  const tier = hall.hourlyTiers.find((t) => t.hours === tierHours)
  if (!tier) return null

  const startMin = minutesOf(startTime)
  const endMin = startMin + tier.hours * 60
  if (startMin < BUSINESS_HOURS_START_MIN || endMin > BUSINESS_HOURS_END_MIN) return null

  return { price: tier.price, tierLabel: tier.label, startTime, endTime: minutesToHHMM(endMin) }
}

/**
 * Atomically holds the date (prevents a second request from booking it
 * while this one is mid-checkout) and creates the Razorpay order. Both the
 * slot hold and the booking row are written before this returns, so a
 * request that fails after this point has something for the cron route to
 * find and release.
 */
export async function createBookingOrder(
  input: HallBookingInput,
  hall: Hall,
): Promise<{ booking: Booking; razorpayOrderId: string; amount: number; keyId: string }> {
  let dayPrice: number | null = null
  let hourly: { price: number; tierLabel: string; startTime: string; endTime: string } | null = null

  if (hall.pricingMode === 'hourly') {
    hourly = resolveHourlyBooking(hall, input.tierHours, input.startTime)
    if (!hourly) throw new InvalidTierError()
  } else {
    if (hall.basePricePerDay === null) throw new HallNotBookableError()
    dayPrice = hall.basePricePerDay
  }

  const slotStart = hourly?.startTime ?? FULL_DAY_START
  const slotEnd = hourly?.endTime ?? FULL_DAY_END

  const subtotal = await transaction<Slot, number | null>(SLOTS_COLLECTION, (records) => {
    const index = records.findIndex((s) => s.hallId === hall.id && s.date === input.date)
    const now = new Date().toISOString()
    const holdExpiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString()

    if (index === -1) {
      const row: Slot = {
        id: randomUUID(),
        hallId: hall.id,
        date: input.date,
        startTime: slotStart,
        endTime: slotEnd,
        status: 'held',
        priceOverride: null,
        note: holdExpiresAt,
        bookingId: null,
        createdAt: now,
        updatedAt: now,
      }
      return { records: [...records, row], result: hourly ? hourly.price : dayPrice }
    }

    const existing = records[index]
    if (existing.status !== 'available') return { records, result: null }

    const next = records.slice()
    next[index] = { ...existing, startTime: slotStart, endTime: slotEnd, status: 'held', note: holdExpiresAt, updatedAt: now }
    return { records: next, result: hourly ? hourly.price : (existing.priceOverride ?? dayPrice) }
  })

  if (subtotal === null) throw new SlotUnavailableError()

  const gstAmount = gstAmountFor(subtotal)
  const total = subtotal + gstAmount

  const referenceCode = await nextReferenceCode(hallTypeCode(hall.slug))

  const booking = await insert<Booking>(COLLECTION, {
    referenceCode,
    accessToken: newAccessToken(),
    hallId: hall.id,
    hallSlug: hall.slug,
    date: input.date,
    startTime: hourly?.startTime ?? null,
    endTime: hourly?.endTime ?? null,
    tierLabel: hourly?.tierLabel ?? null,
    company: {
      name: input.company.name,
      gstin: input.company.gstin || '',
      address: input.company.address || '',
      state: input.company.state || '',
      pincode: input.company.pincode || '',
    },
    contact: input.contact,
    event: { name: input.event.name, description: input.event.description || '' },
    dailySchedule: null,
    expoType: input.expoType || '',
    subtotal,
    gstAmount,
    amount: total,
    status: 'pending-payment',
    paymentStatus: 'pending',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString(),
    eventStartDate: input.date,
    eventEndDate: input.date,
    blockedStartDate: input.date,
    blockedEndDate: input.date,
    bookingType: 'confirmed',
    totalAmount: total,
    amountPaid: 0,
    payments: [],
    pencilExpiresAt: null,
    releasedByBookingId: null,
    pendingPaymentAmount: total,
  })

  const order = await razorpayClient().orders.create({
    amount: total * 100, // paise
    currency: 'INR',
    receipt: booking.referenceCode,
    notes: { bookingId: booking.id, hallSlug: hall.slug, date: input.date },
  })

  const updated = await update<Booking>(COLLECTION, booking.id, { razorpayOrderId: order.id })

  await logAudit({
    action: 'booking.status-changed',
    actorId: null,
    actorEmail: null,
    actorRole: null,
    targetCollection: COLLECTION,
    targetId: booking.id,
    summary: `Booking ${booking.referenceCode} opened for ${hall.name} on ${input.date}, held pending payment.`,
  })

  return {
    booking: updated ?? booking,
    razorpayOrderId: order.id,
    amount: total,
    keyId: publicKeyId(),
  }
}

/**
 * Confirms a booking and books the slot. Idempotent: called from both the
 * client-side verify call and the webhook, whichever lands first - the
 * second call is a no-op against an already-`confirmed` booking.
 */
export async function confirmBooking(bookingId: string, razorpayPaymentId: string): Promise<Booking | undefined> {
  const booking = await findById<Booking>(COLLECTION, bookingId)
  if (!booking) return undefined
  if (booking.status === 'confirmed') return booking

  const payment: BookingPayment = {
    purpose: 'full',
    amount: booking.amount,
    razorpayOrderId: booking.razorpayOrderId ?? '',
    razorpayPaymentId,
    paidAt: new Date().toISOString(),
  }

  const updated = await update<Booking>(COLLECTION, bookingId, {
    status: 'confirmed',
    paymentStatus: 'paid',
    razorpayPaymentId,
    amountPaid: booking.amount,
    payments: [...booking.payments, payment],
    pendingPaymentAmount: null,
  })

  await transaction<Slot, void>(SLOTS_COLLECTION, (records) => {
    const index = records.findIndex((s) => s.hallId === booking.hallId && s.date === booking.date)
    if (index === -1) return { records, result: undefined }
    const next = records.slice()
    next[index] = { ...next[index], status: 'booked', note: '', updatedAt: new Date().toISOString() }
    return { records: next, result: undefined }
  })

  await logAudit({
    action: 'payment.recorded',
    actorId: null,
    actorEmail: null,
    actorRole: null,
    targetCollection: COLLECTION,
    targetId: bookingId,
    summary: `Payment confirmed for booking ${booking.referenceCode} (${razorpayPaymentId}).`,
  })

  return updated
}

/**
 * Releases every date an abandoned payment attempt was holding, back to
 * `available`. Iterates `blockedStartDate..blockedEndDate` (for an
 * old-style single-date booking that's just the one date) and only touches
 * a slot still owned by THIS booking - a date that moved on to a different
 * booking in the meantime (e.g. a pencil that was already taken over) is
 * left alone.
 */
export async function failBooking(bookingId: string): Promise<void> {
  const booking = await findById<Booking>(COLLECTION, bookingId)
  if (!booking || booking.status !== 'pending-payment') return

  await update<Booking>(COLLECTION, bookingId, { status: 'failed', paymentStatus: 'failed', pendingPaymentAmount: null })

  const dates = datesInRange(booking.blockedStartDate, booking.blockedEndDate)
  await transaction<Slot, void>(SLOTS_COLLECTION, (records) => {
    const now = new Date().toISOString()
    let next = records
    for (const date of dates) {
      const index = next.findIndex((s) => s.hallId === booking.hallId && s.date === date)
      if (index === -1) continue
      const slot = next[index]
      if (slot.bookingId !== booking.id) continue
      if (slot.status !== 'held' && slot.status !== 'pencilled') continue
      const copy = next.slice()
      copy[index] = { ...slot, status: 'available', note: '', bookingId: null, updatedAt: now }
      next = copy
    }
    return { records: next, result: undefined }
  })
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  return findById<Booking>(COLLECTION, id)
}

/**
 * For the "manage booking" page - reached only via the booking's own link, no
 * customer login exists. The link carries the secret access token, not the
 * reference number, which is printed on invoices and shared over the phone.
 * Bookings made before tokens existed fall back to their reference number, so
 * links already sent out keep working.
 */
export async function getBookingByAccessToken(token: string): Promise<Booking | undefined> {
  const all = await findAll<Booking>(COLLECTION)
  return all.find((b) => (b.accessToken ? b.accessToken === token : !b.accessToken && b.referenceCode === token))
}

export async function listBookings(): Promise<Booking[]> {
  const all = await findAll<Booking>(COLLECTION)
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** The cron route's worklist: holds past their expiry, with no payment confirmed. */
export async function releaseExpiredHolds(): Promise<number> {
  const all = await findAll<Booking>(COLLECTION)
  const now = Date.now()
  const expired = all.filter(
    (b) => b.status === 'pending-payment' && new Date(b.holdExpiresAt).getTime() <= now,
  )
  await Promise.all(expired.map((b) => failBooking(b.id)))
  return expired.length
}
