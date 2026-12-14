import { randomUUID } from 'node:crypto'
import { findAll, transaction, type Stamped } from './store'
import { logAudit } from './audit'
import type { StaffUser } from './roles'
import { getConflictingHallIds, type Hall } from './halls'

/**
 * Per-date exceptions on top of a hall's default-open calendar. A date with
 * no row here is available at the hall's base price - only blocks, holds,
 * confirmed bookings and price overrides are stored, so opening a new hall
 * needs zero rows instead of pre-seeding a year of "available" placeholders.
 *
 * Whole-day granularity for now (`startTime`/`endTime` fixed at the full
 * business day): every venue on this site is hired per event/day, not by the
 * hour, and no content anywhere quotes an hourly rate. The shape still
 * carries start/end so a future partial-day slot is a value change, not a
 * schema change.
 */

const COLLECTION = 'slots'
export const FULL_DAY_START = '00:00'
export const FULL_DAY_END = '23:59'

/**
 * 'pencilled' is a long-lived tentative hold (pencil booking) - unlike
 * 'held' (a brief, non-overridable mid-checkout reservation that always
 * expires within minutes), a 'pencilled' date stays blocked for its pencil's
 * full expiry window but can still be taken over by a full-payment booking -
 * see src/server/pencil-bookings.ts.
 */
export type SlotStatus = 'available' | 'blocked' | 'held' | 'pencilled' | 'booked'

export interface Slot extends Stamped {
  hallId: string
  date: string // YYYY-MM-DD
  startTime: string
  endTime: string
  status: SlotStatus
  priceOverride: number | null
  note: string
  /** The booking currently occupying this slot - set for 'held'/'pencilled'/'booked', null otherwise. */
  bookingId: string | null
}

export type DayAvailability = {
  date: string
  status: SlotStatus
  price: number | null
}

function daysInMonth(month: string): string[] {
  const [year, mon] = month.split('-').map(Number)
  const last = new Date(year, mon, 0).getDate()
  return Array.from({ length: last }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
}

/**
 * Merges a hall's default-open calendar with its stored exceptions for one
 * month. For Exhibition Centre's Hall A / Hall B / Hall A+B, a sibling
 * hall's exception on a date counts as this hall's own too (same physical
 * space) - so the calendar shows Hall A as unavailable the moment Hall A+B
 * has that date, without waiting for a booking attempt to be rejected.
 * `hall`'s own exception wins if both it and a sibling have one, since a
 * conflicting pair should only arise from a bug elsewhere, not normal use.
 */
export async function getMonthAvailability(hall: Hall, month: string): Promise<DayAvailability[]> {
  const conflictingHallIds = await getConflictingHallIds(hall)
  const relevantHallIds = new Set([hall.id, ...conflictingHallIds])
  const all = await findAll<Slot>(COLLECTION)
  const relevant = all.filter((s) => relevantHallIds.has(s.hallId))
  const byDate = new Map<string, Slot>()
  for (const slot of relevant) {
    if (slot.hallId === hall.id || !byDate.has(slot.date)) byDate.set(slot.date, slot)
  }

  return daysInMonth(month).map((date) => {
    const exception = byDate.get(date)
    if (exception) {
      return {
        date,
        status: exception.status,
        price: exception.hallId === hall.id ? (exception.priceOverride ?? hall.basePricePerDay) : null,
      }
    }
    return { date, status: 'available', price: hall.basePricePerDay }
  })
}

export async function getSlotForDate(hallId: string, date: string): Promise<Slot | undefined> {
  const all = await findAll<Slot>(COLLECTION)
  return all.find((s) => s.hallId === hallId && s.date === date)
}

/** Staff action: block or re-open a date. Idempotent upsert, one row per hall+date. */
export async function setDayBlocked(
  hall: Hall,
  date: string,
  blocked: boolean,
  actor: StaffUser,
): Promise<void> {
  await transaction<Slot, void>(COLLECTION, (records) => {
    const index = records.findIndex((s) => s.hallId === hall.id && s.date === date)
    const now = new Date().toISOString()

    if (!blocked) {
      // Re-opening: only a 'blocked' row is ours to flip - never touch a
      // 'held' or 'booked' row, those belong to a real booking in progress.
      // The row itself is kept (not deleted) so any price override on it
      // survives the re-open.
      if (index === -1 || records[index].status !== 'blocked') {
        return { records, result: undefined }
      }
      const next = records.slice()
      next[index] = { ...next[index], status: 'available', updatedAt: now }
      return { records: next, result: undefined }
    }

    if (index === -1) {
      const row: Slot = {
        id: randomUUID(),
        hallId: hall.id,
        date,
        startTime: FULL_DAY_START,
        endTime: FULL_DAY_END,
        status: 'blocked',
        priceOverride: null,
        note: '',
        bookingId: null,
        createdAt: now,
        updatedAt: now,
      }
      return { records: [...records, row], result: undefined }
    }
    if (records[index].status === 'held' || records[index].status === 'pencilled' || records[index].status === 'booked') {
      // Already booked - a block request on a booked date is a no-op, not an overwrite.
      return { records, result: undefined }
    }
    const next = records.slice()
    next[index] = { ...next[index], status: 'blocked', updatedAt: now }
    return { records: next, result: undefined }
  })

  await logAudit({
    action: 'booking.status-changed',
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    targetCollection: COLLECTION,
    targetId: `${hall.id}:${date}`,
    summary: `${date} on "${hall.name}" ${blocked ? 'blocked' : 're-opened'}.`,
  })
}

export async function setDayPriceOverride(
  hall: Hall,
  date: string,
  price: number | null,
  actor: StaffUser,
): Promise<void> {
  await transaction<Slot, void>(COLLECTION, (records) => {
    const index = records.findIndex((s) => s.hallId === hall.id && s.date === date)
    const now = new Date().toISOString()

    if (index === -1) {
      if (price === null) return { records, result: undefined }
      const row: Slot = {
        id: randomUUID(),
        hallId: hall.id,
        date,
        startTime: FULL_DAY_START,
        endTime: FULL_DAY_END,
        status: 'available',
        priceOverride: price,
        note: '',
        bookingId: null,
        createdAt: now,
        updatedAt: now,
      }
      return { records: [...records, row], result: undefined }
    }
    const next = records.slice()
    next[index] = { ...next[index], priceOverride: price, updatedAt: now }
    return { records: next, result: undefined }
  })

  await logAudit({
    action: 'booking.status-changed',
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    targetCollection: COLLECTION,
    targetId: `${hall.id}:${date}`,
    summary: `Price override for ${date} on "${hall.name}" set to ${price === null ? '(cleared)' : `₹${price}`}.`,
  })
}
