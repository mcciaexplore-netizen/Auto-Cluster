import { findAll, type Stamped } from './store'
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
type SlotStatus = 'available' | 'blocked' | 'held' | 'pencilled' | 'booked'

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
