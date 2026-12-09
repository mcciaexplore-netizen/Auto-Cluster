import { randomUUID } from 'node:crypto'
import { gstAmountFor } from '@/content/rates'
import {
  PENCIL_MIN_DEPOSIT_PCT,
  PENCIL_PAY_LATER_EXPIRY_HOURS,
  PENCIL_BALANCE_DUE_DAYS_BEFORE,
} from '@/content/booking-policy'
import type { PencilBookingInput } from '@/lib/validation'
import {
  sendPencilConfirmation,
  sendPencilReleased,
  sendPencilExpiring,
  sendBalanceReminder,
  sendBookingConfirmation,
} from '@/lib/email'
import { sendSms } from '@/lib/sms'
import { findAll, findById, insertWithId, update, transaction } from './store'
import { generateUniqueReferenceCode } from './ids'
import { logAudit } from './audit'
import { razorpayClient, publicKeyId, refundPayment } from './razorpay'
import { FULL_DAY_START, FULL_DAY_END, type Slot } from './slots'
import { addDays, datesInRange, daysBetweenInclusive, todayISODate } from './dates'
import {
  SlotUnavailableError,
  HallNotBookableError,
  InvalidTierError,
  resolveHourlyBooking,
  releaseExpiredHolds,
  type Booking,
  type BookingPayment,
} from './bookings'
import { getConflictingHallIds, type Hall } from './halls'

/**
 * Pencil bookings - tentative holds (pay later / pay a deposit) that can be
 * taken over by a later full-payment booking, with automatic release and
 * refund. Lives alongside src/server/bookings.ts rather than inside it:
 * the single-date, full-payment-only flow there is untouched and still
 * works exactly as before for any caller that still uses it directly.
 *
 * Exhibition-type halls automatically block (and charge, at the Set-up day
 * rate) one day before and after the event - see `blockedRangeFor`. Every
 * other hall type blocks exactly its event dates, same as today.
 */

const BOOKINGS_COLLECTION = 'bookings'
const SLOTS_COLLECTION = 'slots'
const HOLD_MINUTES = 15

export class InvalidDateRangeError extends Error {
  constructor(message = 'Choose a valid date range.') {
    super(message)
  }
}

export class PastDateError extends Error {
  constructor() {
    super('The first blocked day cannot be in the past.')
  }
}

/** Tentative holds are an Exhibition Centre-only feature - every other hall only offers full payment. */
export class PencilNotAllowedForHallError extends Error {
  constructor() {
    super('Tentative (pencil) booking is only available for the Exhibition Centre.')
  }
}

export type RangeAvailabilityStatus = 'available' | 'pencilled' | 'booked'

/** Exhibition-type halls block one extra day before and after the event; every other hall type blocks exactly the event dates. */
function blockedRangeFor(
  hall: Hall,
  eventStartDate: string,
  eventEndDate: string,
): { blockedStartDate: string; blockedEndDate: string } {
  if (hall.hallType !== 'exhibition') return { blockedStartDate: eventStartDate, blockedEndDate: eventEndDate }
  return {
    blockedStartDate: addDays(eventStartDate, -1),
    blockedEndDate: addDays(eventEndDate, 1),
  }
}

function assertValidRange(hall: Hall, eventStartDate: string, eventEndDate: string): void {
  if (eventEndDate < eventStartDate) {
    throw new InvalidDateRangeError('The end date must be on or after the start date.')
  }
  const { blockedStartDate } = blockedRangeFor(hall, eventStartDate, eventEndDate)
  if (blockedStartDate < todayISODate()) {
    throw new PastDateError()
  }
}

/**
 * The price due before GST. Exhibition-type halls charge the Event day rate
 * per event day plus the Set-up day rate for both the pre- and post-day
 * (confirmed with the user - setup and teardown are charged the same).
 * Every other day-priced hall charges its flat `basePricePerDay` per event
 * day. Hourly halls charge their chosen duration tier, unchanged from today.
 */
export function computeSubtotal(hall: Hall, eventStartDate: string, eventEndDate: string, tierHours?: number): number {
  if (hall.pricingMode === 'hourly') {
    const tier = hall.hourlyTiers.find((t) => t.hours === tierHours)
    if (!tier) throw new InvalidTierError()
    return tier.price
  }

  const eventDays = daysBetweenInclusive(eventStartDate, eventEndDate)
  if (hall.hallType === 'exhibition') {
    if (hall.setupDayPrice === null || hall.eventDayPrice === null) throw new HallNotBookableError()
    return hall.eventDayPrice * eventDays + hall.setupDayPrice * 2
  }
  if (hall.basePricePerDay === null) throw new HallNotBookableError()
  return hall.basePricePerDay * eventDays
}

/** True if a 'pencilled' slot's owning booking is still an active pencil - a pencil whose clock ran out is treated as available right away, not just after the cron sweeps it. */
async function isPencilSlotStillActive(slot: Slot): Promise<boolean> {
  if (!slot.bookingId) return false
  const booking = await findById<Booking>(BOOKINGS_COLLECTION, slot.bookingId)
  if (!booking || booking.status !== 'pencil') return false
  if (booking.pencilExpiresAt && new Date(booking.pencilExpiresAt).getTime() <= Date.now()) return false
  return true
}

export type ConflictRole = 'preparation' | 'exhibition' | 'dismantling'

/** Which of the three reservation bands `date` falls in, for an exhibition-type hall's padded range. Every date is `'exhibition'` for a non-padded (non-exhibition) hall, since there is no separate prep/dismantling band there. */
function conflictRoleFor(date: string, eventStartDate: string, eventEndDate: string): ConflictRole {
  if (date < eventStartDate) return 'preparation'
  if (date > eventEndDate) return 'dismantling'
  return 'exhibition'
}

/**
 * Powers the frontend's 3-state availability check (Available / Tentatively
 * held / Booked), plus which specific date(s) are the problem and whether
 * each is the prep day, an exhibition day, or the dismantling day. Also
 * checks every hall that conflicts with this one (Hall A / Hall B / the
 * combined Hall A+B overlap in floor space - see `exhibitionHallConflicts`
 * in content/venues.ts), since a sibling's booked date makes this hall
 * unavailable too, even though its own `slots` row never says so.
 */
export async function checkRangeAvailability(
  hall: Hall,
  eventStartDate: string,
  eventEndDate: string,
): Promise<{
  blockedStartDate: string
  blockedEndDate: string
  status: RangeAvailabilityStatus
  conflicts: { date: string; role: ConflictRole }[]
}> {
  const { blockedStartDate, blockedEndDate } = blockedRangeFor(hall, eventStartDate, eventEndDate)
  const dates = datesInRange(blockedStartDate, blockedEndDate)
  const conflictingHallIds = await getConflictingHallIds(hall)
  const relevantHallIds = new Set([hall.id, ...conflictingHallIds])
  const slots = await findAll<Slot>(SLOTS_COLLECTION)
  const relevant = slots.filter((s) => relevantHallIds.has(s.hallId) && dates.includes(s.date))

  let status: RangeAvailabilityStatus = 'available'
  const conflicts: { date: string; role: ConflictRole }[] = []
  for (const slot of relevant) {
    if (slot.status === 'available') continue
    if (slot.status === 'blocked' || slot.status === 'held' || slot.status === 'booked') {
      status = 'booked'
      conflicts.push({ date: slot.date, role: conflictRoleFor(slot.date, eventStartDate, eventEndDate) })
      continue
    }
    if (slot.status === 'pencilled' && (await isPencilSlotStillActive(slot))) {
      if (status !== 'booked') status = 'pencilled'
    }
  }
  return { blockedStartDate, blockedEndDate, status, conflicts }
}

function notify(email: Promise<void>, phone: string, smsBody: string): Promise<void> {
  return Promise.all([email, sendSms(phone, smsBody)]).then(() => undefined)
}

interface CreateResult {
  booking: Booking
  razorpayOrderId: string | null
  amount: number
  keyId: string | null
}

/**
 * Creates a pencil booking - "Pay Later" (no payment, straight to `pencil`
 * status) or "Pay Part Now" (opens a Razorpay order for the deposit; the
 * booking becomes `pencil` once `confirmPencilPayment` confirms it).
 */
export async function createPencilBooking(input: PencilBookingInput, hall: Hall): Promise<CreateResult> {
  if (input.paymentChoice === 'full') {
    throw new Error('createPencilBooking only handles "later"/"part" - use createFullPaymentBooking for full payment.')
  }
  if (hall.hallType !== 'exhibition') {
    throw new PencilNotAllowedForHallError()
  }
  const keyId = input.paymentChoice === 'part' ? publicKeyId() : null

  assertValidRange(hall, input.eventStartDate, input.eventEndDate)
  const subtotal = computeSubtotal(hall, input.eventStartDate, input.eventEndDate, input.tierHours)
  const gstAmount = gstAmountFor(subtotal)
  const total = subtotal + gstAmount

  const hourly =
    hall.pricingMode === 'hourly' ? resolveHourlyBooking(hall, input.tierHours, input.startTime) : null
  if (hall.pricingMode === 'hourly' && !hourly) throw new InvalidTierError()

  const { blockedStartDate, blockedEndDate } = blockedRangeFor(hall, input.eventStartDate, input.eventEndDate)
  const dates = datesInRange(blockedStartDate, blockedEndDate)
  const bookingId = randomUUID()
  const conflictingHallIds = await getConflictingHallIds(hall)

  const held = await transaction<Slot, boolean>(SLOTS_COLLECTION, (records) => {
    for (const date of dates) {
      const existing = records.find((s) => s.hallId === hall.id && s.date === date)
      if (existing && existing.status !== 'available') return { records, result: false }
      // A sibling hall (Hall A/B/A+B overlap in floor space) with a
      // non-available slot on this date blocks this hold too - including a
      // sibling's `pencilled` slot even if it has since expired, since
      // that pencil could still be renewed/paid for mid-checkout here;
      // erring toward blocking rather than a race that double-sells the
      // same floor space.
      for (const conflictId of conflictingHallIds) {
        if (records.some((s) => s.hallId === conflictId && s.date === date && s.status !== 'available')) {
          return { records, result: false }
        }
      }
    }
    const now = new Date().toISOString()
    let next = records.slice()
    for (const date of dates) {
      const index = next.findIndex((s) => s.hallId === hall.id && s.date === date)
      const existing = index === -1 ? null : next[index]
      const row: Slot = {
        id: existing?.id ?? randomUUID(),
        hallId: hall.id,
        date,
        startTime: hourly?.startTime ?? FULL_DAY_START,
        endTime: hourly?.endTime ?? FULL_DAY_END,
        status: 'pencilled',
        priceOverride: existing?.priceOverride ?? null,
        note: '',
        bookingId,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      if (index === -1) next.push(row)
      else next[index] = row
    }
    return { records: next, result: true }
  })

  if (!held) throw new SlotUnavailableError()

  const referenceCode = await generateUniqueReferenceCode<Booking>('HB', BOOKINGS_COLLECTION, 'referenceCode')
  const now = new Date().toISOString()

  const base: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'> = {
    referenceCode,
    hallId: hall.id,
    hallSlug: hall.slug,
    date: input.eventStartDate,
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
    // Descriptive only - the organiser's own note of planned daily hours for a
    // multi-day event. Never read by pricing or slot/availability logic.
    dailySchedule: input.dailySchedule ?? null,
    expoType: input.expoType || '',
    subtotal,
    gstAmount,
    amount: total,
    paymentStatus: 'pending',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: now,
    eventStartDate: input.eventStartDate,
    eventEndDate: input.eventEndDate,
    blockedStartDate,
    blockedEndDate,
    bookingType: 'pencil',
    totalAmount: total,
    amountPaid: 0,
    payments: [],
    pencilExpiresAt: null,
    releasedByBookingId: null,
    pendingPaymentAmount: null,
    status: 'pencil',
  }

  if (input.paymentChoice === 'later') {
    const pencilExpiresAt = new Date(Date.now() + PENCIL_PAY_LATER_EXPIRY_HOURS * 60 * 60 * 1000).toISOString()
    const booking = await insertWithId<Booking>(BOOKINGS_COLLECTION, bookingId, {
      ...base,
      status: 'pencil',
      pencilExpiresAt,
    })

    await logAudit({
      action: 'booking.pencil-created',
      actorId: null,
      actorEmail: null,
      actorRole: null,
      targetCollection: BOOKINGS_COLLECTION,
      targetId: booking.id,
      summary: `Pay-later pencil ${booking.referenceCode} created for "${hall.name}", ${blockedStartDate} to ${blockedEndDate}, expires ${pencilExpiresAt}.`,
    })
    await notify(
      sendPencilConfirmation(booking),
      booking.contact.phone,
      `Your tentative booking ${booking.referenceCode} is held. Pay by ${new Date(pencilExpiresAt).toLocaleString('en-IN')} or it releases.`,
    )

    return { booking, razorpayOrderId: null, amount: 0, keyId: null }
  }

  // 'part' - minimum 50% of the total, clamped server-side; never trust a raw browser-supplied figure outright.
  const minDeposit = Math.ceil(total * PENCIL_MIN_DEPOSIT_PCT)
  const requested = input.depositAmount ? Math.round(input.depositAmount) : minDeposit
  const depositAmount = Math.min(Math.max(requested, minDeposit), total - 1)

  const booking = await insertWithId<Booking>(BOOKINGS_COLLECTION, bookingId, {
    ...base,
    status: 'pending-payment',
    holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString(),
    pendingPaymentAmount: depositAmount,
  })

  const order = await razorpayClient().orders.create({
    amount: depositAmount * 100,
    currency: 'INR',
    receipt: booking.referenceCode,
    notes: { bookingId: booking.id, hallSlug: hall.slug, purpose: 'deposit' },
  })
  const updated = await update<Booking>(BOOKINGS_COLLECTION, booking.id, { razorpayOrderId: order.id })

  return {
    booking: updated ?? booking,
    razorpayOrderId: order.id,
    amount: depositAmount,
    keyId,
  }
}

/**
 * Creates a full-payment booking - opens a Razorpay order for the full
 * amount. Dates that are currently `available` are briefly `held` for the
 * payment window, same as today's single-date flow; dates already
 * `pencilled` by someone else are left alone and only resolved (taken over,
 * with that pencil released and refunded) once this payment actually
 * confirms - see `confirmPencilPayment`. This is what lets two people race
 * for the same pencilled dates safely: the loser's payment, if it still
 * succeeds after the winner's, is refunded automatically rather than ever
 * silently double-booking the hall.
 */
export async function createFullPaymentBooking(input: PencilBookingInput, hall: Hall): Promise<CreateResult> {
  if (input.paymentChoice !== 'full') {
    throw new Error('createFullPaymentBooking only handles "full" - use createPencilBooking for later/part.')
  }
  const keyId = publicKeyId()

  assertValidRange(hall, input.eventStartDate, input.eventEndDate)
  const subtotal = computeSubtotal(hall, input.eventStartDate, input.eventEndDate, input.tierHours)
  const gstAmount = gstAmountFor(subtotal)
  const total = subtotal + gstAmount

  const hourly =
    hall.pricingMode === 'hourly' ? resolveHourlyBooking(hall, input.tierHours, input.startTime) : null
  if (hall.pricingMode === 'hourly' && !hourly) throw new InvalidTierError()

  const { blockedStartDate, blockedEndDate } = blockedRangeFor(hall, input.eventStartDate, input.eventEndDate)
  const dates = datesInRange(blockedStartDate, blockedEndDate)
  const bookingId = randomUUID()
  const conflictingHallIds = await getConflictingHallIds(hall)

  const held = await transaction<Slot, boolean>(SLOTS_COLLECTION, (records) => {
    for (const date of dates) {
      const existing = records.find((s) => s.hallId === hall.id && s.date === date)
      if (existing && (existing.status === 'booked' || existing.status === 'blocked')) {
        return { records, result: false }
      }
      if (existing && existing.status === 'held' && existing.bookingId !== null) {
        return { records, result: false }
      }
      // A sibling hall (Hall A/B/A+B overlap in floor space) that's
      // booked, blocked, held or still has an active pencil on this date
      // blocks this hold too - see createPencilBooking's own version of
      // this check just above for why pencil expiry isn't re-verified here.
      for (const conflictId of conflictingHallIds) {
        const siblingSlot = records.find((s) => s.hallId === conflictId && s.date === date)
        if (siblingSlot && siblingSlot.status !== 'available') return { records, result: false }
      }
    }
    const now = new Date().toISOString()
    let next = records.slice()
    for (const date of dates) {
      const index = next.findIndex((s) => s.hallId === hall.id && s.date === date)
      const existing = index === -1 ? null : next[index]
      if (existing && existing.status === 'pencilled') continue // left alone - resolved at confirm time
      const row: Slot = {
        id: existing?.id ?? randomUUID(),
        hallId: hall.id,
        date,
        startTime: hourly?.startTime ?? FULL_DAY_START,
        endTime: hourly?.endTime ?? FULL_DAY_END,
        status: 'held',
        priceOverride: existing?.priceOverride ?? null,
        note: '',
        bookingId,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      if (index === -1) next.push(row)
      else next[index] = row
    }
    return { records: next, result: true }
  })

  if (!held) throw new SlotUnavailableError()

  const referenceCode = await generateUniqueReferenceCode<Booking>('HB', BOOKINGS_COLLECTION, 'referenceCode')

  const booking = await insertWithId<Booking>(BOOKINGS_COLLECTION, bookingId, {
    referenceCode,
    hallId: hall.id,
    hallSlug: hall.slug,
    date: input.eventStartDate,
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
    // Descriptive only - the organiser's own note of planned daily hours for a
    // multi-day event. Never read by pricing or slot/availability logic.
    dailySchedule: input.dailySchedule ?? null,
    expoType: input.expoType || '',
    subtotal,
    gstAmount,
    amount: total,
    status: 'pending-payment',
    paymentStatus: 'pending',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString(),
    eventStartDate: input.eventStartDate,
    eventEndDate: input.eventEndDate,
    blockedStartDate,
    blockedEndDate,
    bookingType: 'confirmed',
    totalAmount: total,
    amountPaid: 0,
    payments: [],
    pencilExpiresAt: null,
    releasedByBookingId: null,
    pendingPaymentAmount: total,
  })

  const order = await razorpayClient().orders.create({
    amount: total * 100,
    currency: 'INR',
    receipt: booking.referenceCode,
    notes: { bookingId: booking.id, hallSlug: hall.slug, purpose: 'full' },
  })
  const updated = await update<Booking>(BOOKINGS_COLLECTION, booking.id, { razorpayOrderId: order.id })

  return {
    booking: updated ?? booking,
    razorpayOrderId: order.id,
    amount: total,
    keyId,
  }
}

/** Opens a Razorpay order for an active pencil's remaining balance - the "Pay Balance" action. */
export async function createBalancePaymentOrder(
  bookingId: string,
): Promise<{ booking: Booking; razorpayOrderId: string; amount: number; keyId: string }> {
  const keyId = publicKeyId()
  const booking = await findById<Booking>(BOOKINGS_COLLECTION, bookingId)
  if (!booking || booking.status !== 'pencil') {
    throw new SlotUnavailableError()
  }

  const balance = booking.totalAmount - booking.amountPaid
  const updated = await update<Booking>(BOOKINGS_COLLECTION, bookingId, {
    status: 'pending-payment',
    holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString(),
    pendingPaymentAmount: balance,
  })

  const order = await razorpayClient().orders.create({
    amount: balance * 100,
    currency: 'INR',
    receipt: booking.referenceCode,
    notes: { bookingId: booking.id, hallSlug: booking.hallSlug, purpose: 'balance' },
  })
  const final = await update<Booking>(BOOKINGS_COLLECTION, bookingId, { razorpayOrderId: order.id })

  return { booking: final ?? updated ?? booking, razorpayOrderId: order.id, amount: balance, keyId }
}

/**
 * Confirms a deposit, balance or full payment. Idempotent against an
 * already-settled booking: a second confirm call (verify + webhook racing)
 * on an already-`confirmed` booking is a no-op; one that arrives after the
 * booking was released/expired out from under it triggers an automatic
 * refund instead of silently double-booking the hall.
 */
export async function confirmPencilPayment(
  bookingId: string,
  razorpayPaymentId: string,
  purpose: 'deposit' | 'balance' | 'full',
): Promise<Booking | undefined> {
  const booking = await findById<Booking>(BOOKINGS_COLLECTION, bookingId)
  if (!booking) return undefined

  if (booking.status === 'confirmed') return booking

  if (booking.status === 'released' || booking.status === 'expired' || booking.status === 'cancelled') {
    await refundPayment(
      razorpayPaymentId,
      undefined,
      `Booking ${booking.referenceCode} was already ${booking.status} when this payment confirmed.`,
    )
    return undefined
  }

  if (purpose === 'full') return confirmFullPayment(booking, razorpayPaymentId)

  const amount = booking.pendingPaymentAmount ?? booking.totalAmount - booking.amountPaid
  const payment: BookingPayment = {
    purpose,
    amount,
    razorpayOrderId: booking.razorpayOrderId ?? '',
    razorpayPaymentId,
    paidAt: new Date().toISOString(),
  }
  const amountPaid = booking.amountPaid + amount

  if (purpose === 'deposit') {
    const pencilExpiresAt = new Date(
      new Date(`${booking.blockedStartDate}T00:00:00Z`).getTime() -
        PENCIL_BALANCE_DUE_DAYS_BEFORE * 24 * 60 * 60 * 1000,
    ).toISOString()
    const updated = await update<Booking>(BOOKINGS_COLLECTION, booking.id, {
      status: 'pencil',
      paymentStatus: 'pending',
      razorpayPaymentId,
      amountPaid,
      payments: [...booking.payments, payment],
      pencilExpiresAt,
      pendingPaymentAmount: null,
    })

    await logAudit({
      action: 'booking.pencil-created',
      actorId: null,
      actorEmail: null,
      actorRole: null,
      targetCollection: BOOKINGS_COLLECTION,
      targetId: booking.id,
      summary: `Deposit confirmed for pencil ${booking.referenceCode} (₹${amount}). Balance due by ${pencilExpiresAt}.`,
    })
    const final = updated ?? booking
    await notify(
      sendPencilConfirmation(final),
      final.contact.phone,
      `Deposit received for ${final.referenceCode}. Pay the balance by ${new Date(pencilExpiresAt).toLocaleString('en-IN')}.`,
    )
    return final
  }

  // 'balance' - this booking already owns these 'pencilled' slots; flip them to 'booked'.
  const dates = datesInRange(booking.blockedStartDate, booking.blockedEndDate)
  await transaction<Slot, void>(SLOTS_COLLECTION, (records) => {
    const now = new Date().toISOString()
    let next = records
    for (const date of dates) {
      const index = next.findIndex((s) => s.hallId === booking.hallId && s.date === date)
      if (index === -1) continue
      const copy = next.slice()
      copy[index] = { ...next[index], status: 'booked', bookingId: booking.id, note: '', updatedAt: now }
      next = copy
    }
    return { records: next, result: undefined }
  })

  const updated = await update<Booking>(BOOKINGS_COLLECTION, booking.id, {
    status: 'confirmed',
    paymentStatus: 'paid',
    razorpayPaymentId,
    amountPaid,
    payments: [...booking.payments, payment],
    pencilExpiresAt: null,
    pendingPaymentAmount: null,
  })

  await logAudit({
    action: 'booking.payment-confirmed',
    actorId: null,
    actorEmail: null,
    actorRole: null,
    targetCollection: BOOKINGS_COLLECTION,
    targetId: booking.id,
    summary: `Balance payment confirmed for ${booking.referenceCode} (₹${amount}) - booking now confirmed.`,
  })
  await sendBookingConfirmation(updated ?? booking)
  return updated
}

/**
 * The takeover-aware full-payment confirm: re-validates the whole blocked
 * range is still either free or only pencilled (never genuinely booked by
 * someone else) at the moment payment actually confirms, then atomically
 * books it and releases+refunds every pencil it superseded. If the dates
 * were taken in the meantime, the payment that just succeeded is refunded
 * automatically instead of double-booking the hall.
 */
async function confirmFullPayment(booking: Booking, razorpayPaymentId: string): Promise<Booking | undefined> {
  const dates = datesInRange(booking.blockedStartDate, booking.blockedEndDate)

  const result = await transaction<Slot, { ok: boolean; releasedBookingIds: string[] }>(
    SLOTS_COLLECTION,
    (records) => {
      const releasedIds = new Set<string>()
      for (const date of dates) {
        const existing = records.find((s) => s.hallId === booking.hallId && s.date === date)
        if (!existing) continue
        if (existing.status === 'booked' || existing.status === 'blocked') {
          return { records, result: { ok: false, releasedBookingIds: [] } }
        }
        if (existing.status === 'held' && existing.bookingId !== booking.id) {
          return { records, result: { ok: false, releasedBookingIds: [] } }
        }
        if (existing.status === 'pencilled' && existing.bookingId && existing.bookingId !== booking.id) {
          releasedIds.add(existing.bookingId)
        }
      }

      const now = new Date().toISOString()
      let next = records.slice()
      for (const date of dates) {
        const index = next.findIndex((s) => s.hallId === booking.hallId && s.date === date)
        const existing = index === -1 ? null : next[index]
        const row: Slot = {
          id: existing?.id ?? randomUUID(),
          hallId: booking.hallId,
          date,
          startTime: booking.startTime ?? FULL_DAY_START,
          endTime: booking.endTime ?? FULL_DAY_END,
          status: 'booked',
          priceOverride: existing?.priceOverride ?? null,
          note: '',
          bookingId: booking.id,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        }
        if (index === -1) next.push(row)
        else next[index] = row
      }
      return { records: next, result: { ok: true, releasedBookingIds: [...releasedIds] } }
    },
  )

  if (!result.ok) {
    await refundPayment(razorpayPaymentId, undefined, 'Dates were no longer available when payment completed.')
    await update<Booking>(BOOKINGS_COLLECTION, booking.id, {
      status: 'failed',
      paymentStatus: 'refunded',
      pendingPaymentAmount: null,
    })
    return undefined
  }

  const payment: BookingPayment = {
    purpose: 'full',
    amount: booking.pendingPaymentAmount ?? booking.totalAmount,
    razorpayOrderId: booking.razorpayOrderId ?? '',
    razorpayPaymentId,
    paidAt: new Date().toISOString(),
  }
  const updated = await update<Booking>(BOOKINGS_COLLECTION, booking.id, {
    status: 'confirmed',
    paymentStatus: 'paid',
    razorpayPaymentId,
    amountPaid: booking.totalAmount,
    payments: [...booking.payments, payment],
    pendingPaymentAmount: null,
  })

  for (const releasedId of result.releasedBookingIds) {
    const released = await findById<Booking>(BOOKINGS_COLLECTION, releasedId)
    if (!released || released.status !== 'pencil') continue

    await update<Booking>(BOOKINGS_COLLECTION, releasedId, {
      status: 'released',
      releasedByBookingId: booking.id,
      pencilExpiresAt: null,
    })

    for (const p of released.payments) {
      await refundPayment(p.razorpayPaymentId, p.amount, `Released by booking ${booking.referenceCode}'s full payment.`)
    }

    await logAudit({
      action: 'booking.pencil-released',
      actorId: null,
      actorEmail: null,
      actorRole: null,
      targetCollection: BOOKINGS_COLLECTION,
      targetId: released.id,
      summary: `Pencil ${released.referenceCode} released - superseded by ${booking.referenceCode}'s full payment.`,
    })
    await notify(
      sendPencilReleased({ ...released, status: 'released' }),
      released.contact.phone,
      `Your tentative booking ${released.referenceCode} was released by a full payment from another customer. Any amount you paid is being refunded.`,
    )
  }

  await logAudit({
    action: 'booking.payment-confirmed',
    actorId: null,
    actorEmail: null,
    actorRole: null,
    targetCollection: BOOKINGS_COLLECTION,
    targetId: booking.id,
    summary: `Full payment confirmed for ${booking.referenceCode}.`,
  })
  await sendBookingConfirmation(updated ?? booking)
  return updated
}

/**
 * The cron body (every 15 minutes, per policy): releases abandoned
 * payment attempts (reusing `releaseExpiredHolds`, now range- and
 * ownership-aware so it correctly handles pencil-flow holds too, not just
 * the legacy single-date flow) and expires settled pencils past their
 * deadline, refunding whatever they'd paid and notifying the customer.
 */
export async function releaseExpiredPencils(): Promise<{ holdsReleased: number; pencilsExpired: number }> {
  const holdsReleased = await releaseExpiredHolds()

  const all = await findAll<Booking>(BOOKINGS_COLLECTION)
  const now = Date.now()
  const expired = all.filter(
    (b) => b.status === 'pencil' && b.pencilExpiresAt && new Date(b.pencilExpiresAt).getTime() <= now,
  )

  for (const booking of expired) {
    const dates = datesInRange(booking.blockedStartDate, booking.blockedEndDate)
    await transaction<Slot, void>(SLOTS_COLLECTION, (records) => {
      const nowIso = new Date().toISOString()
      let next = records
      for (const date of dates) {
        const index = next.findIndex((s) => s.hallId === booking.hallId && s.date === date)
        if (index === -1) continue
        if (next[index].bookingId !== booking.id) continue
        const copy = next.slice()
        copy[index] = { ...next[index], status: 'available', bookingId: null, note: '', updatedAt: nowIso }
        next = copy
      }
      return { records: next, result: undefined }
    })

    await update<Booking>(BOOKINGS_COLLECTION, booking.id, { status: 'expired', pencilExpiresAt: null })

    for (const p of booking.payments) {
      await refundPayment(p.razorpayPaymentId, p.amount, 'Pencil booking expired unpaid.')
    }

    await logAudit({
      action: 'booking.pencil-expired',
      actorId: null,
      actorEmail: null,
      actorRole: null,
      targetCollection: BOOKINGS_COLLECTION,
      targetId: booking.id,
      summary: `Pencil ${booking.referenceCode} expired unpaid and was released.`,
    })
    await notify(
      sendPencilExpiring(booking),
      booking.contact.phone,
      `Your tentative booking ${booking.referenceCode} has expired and the dates are released.`,
    )
  }

  return { holdsReleased, pencilsExpired: expired.length }
}

/** Reminder email/SMS for a pencil nearing its balance deadline - not wired to a schedule yet; exported for a future "remind N days before" cron addition. */
export async function sendPencilBalanceReminder(booking: Booking): Promise<void> {
  await notify(
    sendBalanceReminder(booking),
    booking.contact.phone,
    `Balance of ₹${(booking.totalAmount - booking.amountPaid).toLocaleString('en-IN')} due on booking ${booking.referenceCode}.`,
  )
}
