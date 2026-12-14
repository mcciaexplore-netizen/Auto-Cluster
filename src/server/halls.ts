import { venues, hallTypeFor, exhibitionHallConflicts } from '@/content/venues'
import { hallRates, venueRateConfig, type HallRateLine } from '@/content/rates'
import { findAll, findOne, insert, update, type Stamped } from './store'
import { logAudit } from './audit'
import type { StaffUser } from './roles'

/**
 * Bookable halls - one record per `src/content/venues.ts` entry (every one
 * is `bookable: true`: Exhibition Centre, Auditorium, Training Hall, the two
 * Meeting Rooms and Open Space, matching the official "Exhibition Space
 * Inquiry Form" and the signed "Facility Details and Rates" sheet). Seeded
 * on first read, and backfilled for any bookable venue added since - so
 * there is nothing to run by hand before the staff calendar has something
 * to show, in a fresh environment or one that already has halls stored.
 *
 * Two pricing modes, both driven by `venueRateConfig` (src/content/rates.ts
 * - the single source the public rate table reads too):
 *   'day'    - Exhibition Centre (staff-set: the signed rate card prices
 *              Hall A / B / A+B separately by combination, which this
 *              single-hall record doesn't model yet) and Open Space (seeded
 *              from the rate card's single flat day rate, since it has no
 *              combinations to model).
 *   'hourly' - Auditorium, Training Hall, both meeting rooms. Seeded directly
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
  /** Rupees, whole-day hire. Only meaningful when pricingMode is 'day' and `hallType` is 'standard'; null until staff set a real price. */
  basePricePerDay: number | null
  /** Only meaningful when pricingMode is 'hourly'. */
  hourlyTiers: HourlyTier[]
  /**
   * 'exhibition' automatically blocks (and charges, at the "Set-up day" rate)
   * one extra day before and after the event - see src/server/pencil-bookings.ts.
   * Never customer-selectable; derived from the venue's `roomType`.
   */
  hallType: 'exhibition' | 'standard'
  /** Only meaningful when hallType is 'exhibition' - the rate for the automatically-blocked day before/after the event. */
  setupDayPrice: number | null
  /** Only meaningful when hallType is 'exhibition' - the rate charged per event day (not per blocked day). */
  eventDayPrice: number | null
  active: boolean
}

function tiersFromRateCard(facility: string): HourlyTier[] {
  const line = hallRates.find((h: HallRateLine) => h.facility.toLowerCase() === facility.toLowerCase())
  if (!line) return []
  return line.tiers.map((t) => ({ label: t.label, hours: Number.parseInt(t.label, 10) || 0, price: t.rate }))
}

/** Single flat day rate from the rate card (Open Space: one "Per day" tier, no combinations). */
function dayRateFromRateCard(facility: string): number | null {
  const line = hallRates.find((h: HallRateLine) => h.facility.toLowerCase() === facility.toLowerCase())
  return line?.tiers[0]?.rate ?? null
}

/** Set-up day / Event day rates for an exhibition-type hall (Exhibition Centre's "Hall A + B" row). */
function setupEventRatesFromRateCard(facility: string): { setupDayPrice: number | null; eventDayPrice: number | null } {
  const line = hallRates.find((h: HallRateLine) => h.facility.toLowerCase() === facility.toLowerCase())
  const setupDayPrice = line?.tiers.find((t) => t.label === 'Set-up day')?.rate ?? null
  const eventDayPrice = line?.tiers.find((t) => t.label === 'Event day')?.rate ?? null
  return { setupDayPrice, eventDayPrice }
}

/**
 * Seeds any bookable venue not yet stored as a `Hall` - on an empty
 * collection that's every bookable venue; on one already populated (an
 * existing checkout, or a venue added after the first deploy) it backfills
 * just the missing ones, so a newly-added venue like Open Space isn't stuck
 * unbookable until someone clears the store by hand. Also backfills
 * `hallType`/`setupDayPrice`/`eventDayPrice` onto any hall stored before
 * those fields existed, so an older checkout doesn't end up with `undefined`
 * where pencil-booking logic reads a real value.
 */
async function seedIfEmpty(): Promise<Hall[]> {
  const existing = await findAll<Hall>(COLLECTION)
  const existingSlugs = new Set(existing.map((h) => h.slug))
  const venueBySlug = new Map(venues.map((v) => [v.slug, v]))

  const seeded: Hall[] = []
  for (const hall of existing) {
    if (hall.hallType && hall.setupDayPrice !== undefined && hall.eventDayPrice !== undefined) {
      seeded.push(hall)
      continue
    }
    const venue = venueBySlug.get(hall.slug)
    const hallType = venue ? hallTypeFor(venue.roomType) : 'standard'
    const config = venue ? venueRateConfig[venue.slug] : undefined
    const { setupDayPrice, eventDayPrice } = config?.setupEventFacility
      ? setupEventRatesFromRateCard(config.setupEventFacility)
      : { setupDayPrice: null, eventDayPrice: null }
    const patch = { hallType, setupDayPrice, eventDayPrice }
    seeded.push((await update<Hall>(COLLECTION, hall.id, patch)) ?? { ...hall, ...patch })
  }

  for (const venue of venues) {
    if (!venue.bookable || existingSlugs.has(venue.slug)) continue
    const config = venueRateConfig[venue.slug]
    const hourlyTiers = config?.hourlyFacility ? tiersFromRateCard(config.hourlyFacility) : []
    const basePricePerDay = config?.dayRateFacility ? dayRateFromRateCard(config.dayRateFacility) : null
    const { setupDayPrice, eventDayPrice } = config?.setupEventFacility
      ? setupEventRatesFromRateCard(config.setupEventFacility)
      : { setupDayPrice: null, eventDayPrice: null }
    seeded.push(
      await insert<Hall>(COLLECTION, {
        slug: venue.slug,
        name: venue.name,
        capacity: venue.summary,
        pricingMode: hourlyTiers.length > 0 ? 'hourly' : 'day',
        basePricePerDay,
        hourlyTiers,
        hallType: hallTypeFor(venue.roomType),
        setupDayPrice,
        eventDayPrice,
        active: true,
      }),
    )
  }

  // Hall A and Hall B: two more bookable configurations of the Exhibition
  // Centre's own floor space, not separate `Venue` entries (see
  // `exhibitionHallConflicts` in content/venues.ts for why) - seeded
  // directly here instead of from the `venues` loop above, each against
  // its own `hallRates` row via `venueRateConfig`.
  for (const [slug, name] of [
    ['exhibition-hall-a', 'Exhibition Centre — Hall A'],
    ['exhibition-hall-b', 'Exhibition Centre — Hall B'],
  ] as const) {
    if (existingSlugs.has(slug)) continue
    const config = venueRateConfig[slug]
    const { setupDayPrice, eventDayPrice } = config?.setupEventFacility
      ? setupEventRatesFromRateCard(config.setupEventFacility)
      : { setupDayPrice: null, eventDayPrice: null }
    const area = hallRates.find((h) => h.facility === config?.setupEventFacility)?.area ?? ''
    seeded.push(
      await insert<Hall>(COLLECTION, {
        slug,
        name,
        capacity: area,
        pricingMode: 'day',
        basePricePerDay: null,
        hourlyTiers: [],
        hallType: 'exhibition',
        setupDayPrice,
        eventDayPrice,
        active: true,
      }),
    )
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

/**
 * The ids of every `Hall` that occupies the same floor space as `hall` -
 * `exhibitionHallConflicts` (content/venues.ts) keyed by slug, resolved to
 * real `Hall` ids here so the slot/availability logic can compare against
 * `Slot.hallId` directly. Empty for every hall with no entry there (every
 * non-Exhibition-Centre hall, today).
 */
export async function getConflictingHallIds(hall: Hall): Promise<string[]> {
  const siblingSlugs = exhibitionHallConflicts[hall.slug]
  if (!siblingSlugs || siblingSlugs.length === 0) return []
  const all = await listHalls()
  return all.filter((h) => siblingSlugs.includes(h.slug)).map((h) => h.id)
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
