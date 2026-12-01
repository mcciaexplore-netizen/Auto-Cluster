/**
 * Shared YYYY-MM-DD date-range helpers — used by both src/server/bookings.ts
 * (whose single-date bookings are a one-day range) and
 * src/server/pencil-bookings.ts (real multi-day exhibition ranges), so the
 * two don't each carry a slightly different copy.
 */

/** UTC-safe: avoids local-timezone date-rollover bugs that `new Date(date)` + local setters can introduce. */
export function addDays(date: string, delta: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

/** Inclusive of both ends. */
export function datesInRange(start: string, end: string): string[] {
  const dates: string[] = []
  let cur = start
  while (cur <= end) {
    dates.push(cur)
    cur = addDays(cur, 1)
  }
  return dates
}

export function daysBetweenInclusive(start: string, end: string): number {
  return datesInRange(start, end).length
}

export function todayISODate(): string {
  return new Date().toISOString().slice(0, 10)
}
