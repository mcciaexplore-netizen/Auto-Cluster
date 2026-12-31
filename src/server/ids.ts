import { randomBytes, randomUUID } from 'node:crypto'
import { transaction, type Stamped } from './store'

/**
 * Reference numbers shown to customers, in the form
 * `ACDRI/<type code>/<financial year>/<serial>`, e.g. "ACDRI/EXH/2026-27/0003".
 *
 *   - `<type code>` names the hall (EXH, AUD, TSH, MR1, ...) or, for an
 *     enquiry, its department (VEN, TST, ...). See `HALL_CODES` and
 *     `DEPARTMENT_CODES`.
 *   - `<financial year>` runs April to March, in India time.
 *   - `<serial>` counts up from 0001 for each type code within each
 *     financial year, so it restarts every April.
 *
 * A reference number is not a secret: it is printed on invoices and read out
 * over the phone. Access to a booking's manage page therefore uses a separate
 * random token (`newAccessToken`), never the reference number.
 */

const COUNTERS_COLLECTION = 'reference-counters'
const SERIAL_WIDTH = 4
const FY_START_MONTH = 4 // April
const IST_ZONE = 'Asia/Kolkata'
const ACCESS_TOKEN_BYTES = 24

/** Hall slug -> type code, from `src/content/venues.ts`. */
const HALL_CODES: Record<string, string> = {
  'exhibition-centre': 'EXH',
  'exhibition-hall-a': 'EXA',
  'exhibition-hall-b': 'EXB',
  'open-space': 'OPS',
  auditorium: 'AUD',
  'training-seminar-hall': 'TSH',
  'meeting-room-1': 'MR1',
  'meeting-room-2': 'MR2',
}

/** Enquiry department -> type code, from `departments` in `src/lib/validation.ts`. */
const DEPARTMENT_CODES: Record<string, string> = {
  testing: 'TST',
  prototyping: 'PRO',
  ev: 'EVB',
  venue: 'VEN',
  training: 'TRN',
  careers: 'CAR',
  incubation: 'INC',
  general: 'GEN',
}

export function hallTypeCode(hallSlug: string): string {
  return HALL_CODES[hallSlug] ?? hallSlug.replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase()
}

export function departmentTypeCode(department: string): string {
  return DEPARTMENT_CODES[department] ?? department.slice(0, 3).toUpperCase()
}

/** The financial year containing `date`, in India time: "2026-27" for 1 Apr 2026 to 31 Mar 2027. */
export function financialYear(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: IST_ZONE, year: 'numeric', month: 'numeric' })
    .formatToParts(date)
  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  const startYear = month >= FY_START_MONTH ? year : year - 1
  const endYearShort = String((startYear + 1) % 100).padStart(2, '0')
  return `${startYear}-${endYearShort}`
}

interface CounterRecord extends Stamped {
  key: string
  value: number
}

/** Returns the next serial for `key` (1, 2, 3, ...). Atomic under the store lock. */
async function nextSerial(key: string): Promise<number> {
  return transaction<CounterRecord, number>(COUNTERS_COLLECTION, (records) => {
    const now = new Date().toISOString()
    const index = records.findIndex((r) => r.key === key)
    if (index === -1) {
      const created: CounterRecord = { id: randomUUID(), key, value: 1, createdAt: now, updatedAt: now }
      return { records: [...records, created], result: 1 }
    }
    const value = records[index].value + 1
    const next = records.slice()
    next[index] = { ...records[index], value, updatedAt: now }
    return { records: next, result: value }
  })
}

/** e.g. nextReferenceCode('EXH') -> "ACDRI/EXH/2026-27/0001" on the first booking of that year. */
export async function nextReferenceCode(typeCode: string, date: Date = new Date()): Promise<string> {
  const fy = financialYear(date)
  const serial = await nextSerial(`${typeCode}/${fy}`)
  return `ACDRI/${typeCode}/${fy}/${String(serial).padStart(SERIAL_WIDTH, '0')}`
}

/** A long random token for the manage-booking link. URL-safe, not derived from anything. */
export function newAccessToken(): string {
  return randomBytes(ACCESS_TOKEN_BYTES).toString('base64url')
}
