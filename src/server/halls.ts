import { venues } from '@/content/venues'
import { hallRates, type HallRateLine } from '@/content/rates'
import { findAll, findOne, insert, update, type Stamped } from './store'
import { logAudit } from './audit'
import type { StaffUser } from './roles'

/**
 * Bookable halls — one record per `src/content/venues.ts` entry with a
 * public page (Exhibition Centre, Auditorium, Training Hall), plus two
 * meeting rooms that have no public venue page but are real, rate-carded
 * bookable facilities (per the "Exhibition Space Inquiry Form" and the
 * "Facility Details and Rates" sheet). Seeded once on first read so there is
 * nothing to run by hand before the staff calendar has something to show.
 *
 * Two pricing modes:
 *   'day'    — Exhibition Centre. One price for the whole day, staff-set
 *              (the signed rate card prices Hall A / B / A+B separately by
 *              combination, which this single-hall record doesn't model yet).
 *   'hourly' — Auditorium, Training Hall, both meeting rooms. Seeded directly
 *              from the signed rate card's duration tiers (2/4/8 hours); a
 *              booking picks one tier and a start time, still one booking
 *              per date (no intraday overlap scheduling yet).
 */

const COLLECTION = 'halls'

export interface HourlyTier {
  label: string
  hours: number
  price: number
}

export interface Hall extends Stamped {
  slug: string
  name: string
  capacity: string
  pricingMode: 'day' | 'hourly'
  /** Rupees, whole-day hire. Only meaningful when pricingMode is 'day'; null until staff set a real price. */
  basePricePerDay: number | null
  /** Only meaningful when pricingMode is 'hourly'. */
  hourlyTiers: HourlyTier[]
  active: boolean
}

function tiersFromRateCard(facility: string): HourlyTier[] {
  const line = hallRates.find((h: HallRateLine) => h.facility.toLowerCase() === facility.toLowerCase())
  if (!line) return []
  return line.tiers.map((t) => ({ label: t.label, hours: Number.parseInt(t.label, 10) || 0, price: t.rate }))
}

const EXTRA_HALLS: Omit<Hall, keyof Stamped>[] = [
  {
    slug: 'meeting-room-1',
    name: 'Meeting Room 1',
    capacity: '10, AC system, screen, whiteboard',
    pricingMode: 'hourly',
    basePricePerDay: null,
    hourlyTiers: tiersFromRateCard('Meeting room 1'),
    active: true,
  },
  {
    slug: 'meeting-room-2',
    name: 'Meeting Room 2',
    capacity: '10, AC system, whiteboard',
    pricingMode: 'hourly',
    basePricePerDay: null,
    hourlyTiers: tiersFromRateCard('Meeting room 2'),
    active: true,
  },
]

/** Venue slugs priced by the hour rather than the whole day, per the signed rate card. */
const HOURLY_VENUE_SLUGS: Record<string, string> = {
  auditorium: 'Auditorium',
  'training-seminar-hall': 'Training hall',
}

async function seedIfEmpty(): Promise<Hall[]> {
  const existing = await findAll<Hall>(COLLECTION)
  if (existing.length > 0) return existing

  const seeded: Hall[] = []
  for (const venue of venues) {
    if (!venue.bookable) continue
    const hourlyFacility = HOURLY_VENUE_SLUGS[venue.slug]
    seeded.push(
      await insert<Hall>(COLLECTION, {
        slug: venue.slug,
        name: venue.name,
        capacity: venue.summary,
        pricingMode: hourlyFacility ? 'hourly' : 'day',
        basePricePerDay: null,
        hourlyTiers: hourlyFacility ? tiersFromRateCard(hourlyFacility) : [],
        active: true,
      }),
    )
  }
  for (const extra of EXTRA_HALLS) {
    seeded.push(await insert<Hall>(COLLECTION, extra))
  }
  return seeded
}

export async function listHalls(): Promise<Hall[]> {
  return seedIfEmpty()
}

export async function getHallBySlug(slug: string): Promise<Hall | undefined> {
  await seedIfEmpty()
  return findOne<Hall>(COLLECTION, (h) => h.slug === slug)
}

export async function getHall(id: string): Promise<Hall | undefined> {
  const all = await listHalls()
  return all.find((h) => h.id === id)
}

/** Staff-set price; a day-priced hall with no price yet cannot be booked (checked in the order API). */
export async function updateHallPrice(
  id: string,
  basePricePerDay: number,
  actor: StaffUser,
): Promise<Hall | undefined> {
  const updated = await update<Hall>(COLLECTION, id, { basePricePerDay })

  await logAudit({
    action: 'booking.status-changed',
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    targetCollection: COLLECTION,
    targetId: id,
    summary: `Base price for "${updated?.name ?? id}" set to ₹${basePricePerDay}/day.`,
  })

  return updated
}

/** Staff-set override for one hourly tier's price (index into hall.hourlyTiers). */
export async function updateHallTierPrice(
  id: string,
  tierIndex: number,
  price: number,
  actor: StaffUser,
): Promise<Hall | undefined> {
  const hall = await getHall(id)
  if (!hall || !hall.hourlyTiers[tierIndex]) return undefined

  const nextTiers = hall.hourlyTiers.slice()
  nextTiers[tierIndex] = { ...nextTiers[tierIndex], price }
  const updated = await update<Hall>(COLLECTION, id, { hourlyTiers: nextTiers })

  await logAudit({
    action: 'booking.status-changed',
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    targetCollection: COLLECTION,
    targetId: id,
    summary: `"${hall.hourlyTiers[tierIndex].label}" rate for "${hall.name}" set to ₹${price}.`,
  })

  return updated
}
