import type { RateLine } from '@/lib/types'

/**
 * Core operation rates.
 *
 * Base list from the signed "Core Operation Rate On Web" sheet (ACDRI_Rate_2026.pdf,
 * prepared by HOD Testing / HOD Proto, approved by the Managing Director,
 * effective 16 Oct 2026) - supersedes the prior transcription from
 * `Core-Operation-Rates-1.jpg`. Two figures changed from that prior source:
 * SLA - local resin (₹25 → ₹30 minimum) and Figure 4 Standalone Pro, black
 * (₹70–100 → ₹100–120).
 *
 * Extended with the fuller revision of the same signed sheet (ACDRI_Rate_2026_1.pdf,
 * same 16 Oct 2026 effective date and signatories) - adds the EV department in
 * full, 2 more Environmental tests, ~18 more Rubber & Polymer line items, 2 more
 * Rapid Prototyping items, and 3 Prototype Production Facility items. Added
 * additively alongside the base list rather than replacing it: none of the new
 * line items share an exact name with an existing one (e.g. "DSC" vs "DSC at
 * Low Temp." are a plain test and a low-temperature variant, not the same line
 * renamed), so nothing already published is removed.
 */

export const rateCardEffectiveFrom = '2026-10-16'

export const rates: RateLine[] = [
  // Environmental testing
  { department: 'environmental', process: 'Thermal shock chamber', uom: 'Per hour', min: 190, max: 220 },
  { department: 'environmental', process: 'Water spray chamber', uom: 'Per hour', min: 400, max: 500 },
  { department: 'environmental', process: 'Dust spray chamber', uom: 'Per hour', min: 450, max: 550 },
  { department: 'environmental', process: 'High-low chamber', uom: 'Per hour', min: 275, max: 320 },
  { department: 'environmental', process: 'Mini salt spray chamber', uom: 'Per hour', min: 40, max: 50 },
  { department: 'environmental', process: 'Drop test', uom: 'Per sample', min: 650, max: 750 },
  { department: 'environmental', process: 'Water immersion', uom: 'Per sample', min: 1000, max: 1200 },

  // EV / battery testing
  { department: 'ev', process: 'Battery charge & discharge', uom: 'Per channel / per hour', min: 600, max: 700 },
  { department: 'ev', process: 'Cell tester', uom: 'Per channel / per hour', min: 140, max: 160 },
  { department: 'ev', process: 'Battery drop test', uom: 'Per sample', min: 2000, max: 2500 },
  { department: 'ev', process: 'Water immersion test', uom: 'Per sample', min: 2000, max: 2000 },
  { department: 'ev', process: 'IPX5 / IPX6', uom: 'Per sample', min: 1500, max: 2000 },
  { department: 'ev', process: '2D data acquisition with rider', uom: 'Per day', min: 50000, max: 50000 },

  // Rubber and polymer testing
  { department: 'rubber-polymer', process: 'UTM', uom: 'Per sample', min: 1800, max: 2100 },
  { department: 'rubber-polymer', process: 'Ozone chamber', uom: 'Per hour', min: 200, max: 250 },
  { department: 'rubber-polymer', process: 'Hot air oven', uom: 'Per hour', min: 60, max: 80 },
  { department: 'rubber-polymer', process: 'FTIR', uom: 'Per sample', min: 2500, max: 3000 },
  { department: 'rubber-polymer', process: 'Xenon test chamber', uom: 'Per hour / per 3 samples', min: 80, max: 120 },
  { department: 'rubber-polymer', process: 'QUV Weather-Ometer', uom: 'Per hour / per 3 samples', min: 80, max: 100 },
  { department: 'rubber-polymer', process: 'DSC', uom: 'Per sample', min: 2700, max: 3200 },
  { department: 'rubber-polymer', process: 'DSC at low temperature', uom: 'Per sample', min: 7000, max: 8000 },
  { department: 'rubber-polymer', process: 'TGA', uom: 'Per sample', min: 2700, max: 3200 },
  { department: 'rubber-polymer', process: 'Xenon: full chamber', uom: 'Full chamber', min: 290, max: 290 },
  { department: 'rubber-polymer', process: 'Hyphenation + STA', uom: 'Per sample', min: 6000, max: 6500 },
  { department: 'rubber-polymer', process: 'UTM + chamber at high temperature', uom: 'Per sample', min: 4000, max: 5000 },
  { department: 'rubber-polymer', process: 'UTM + chamber at low temperature', uom: 'Per sample', min: 8000, max: 10000 },
  { department: 'rubber-polymer', process: 'Izod / Charpy impact', uom: 'Per sample', min: 1500, max: 1800 },
  { department: 'rubber-polymer', process: 'Instron actuator', uom: 'Per hour / per sample', min: 2000, max: 2500 },
  { department: 'rubber-polymer', process: 'Gloss / colour (delta E)', uom: 'Per sample', min: 600, max: 800 },
  { department: 'rubber-polymer', process: 'Moisture content', uom: 'Per sample', min: 600, max: 700 },
  { department: 'rubber-polymer', process: 'Carbon dispersion', uom: 'Per sample', min: 600, max: 700 },
  { department: 'rubber-polymer', process: 'Hardness', uom: 'Per sample', min: 300, max: 350 },
  { department: 'rubber-polymer', process: 'Density', uom: 'Per sample', min: 300, max: 350 },
  { department: 'rubber-polymer', process: 'Ball impact', uom: 'Per sample', min: 600, max: 800 },
  { department: 'rubber-polymer', process: 'Dimensions / visual inspection, etc.', uom: 'Per sample', min: 300, max: 350 },
  { department: 'rubber-polymer', process: 'Ash / filler content (furnace)', uom: 'Per sample', min: 1000, max: 1200 },
  { department: 'rubber-polymer', process: 'Chemical / oil resistance', uom: 'Per hour', min: 60, max: 80 },
  { department: 'rubber-polymer', process: 'Flammability', uom: 'Per sample', min: 2000, max: 2500 },
  { department: 'rubber-polymer', process: 'Witness charges', uom: '10% of basic amount', min: 0, max: 0 },

  // Rapid prototyping
  { department: 'rapid-prototyping', process: 'SLA: imported resin', uom: 'Per cc', min: 40, max: 80 },
  { department: 'rapid-prototyping', process: 'SLA: local resin', uom: 'Per cc', min: 30, max: 40 },
  { department: 'rapid-prototyping', process: 'Figure 4 Standalone Pro, black', uom: 'Per cc', min: 100, max: 120 },
  { department: 'rapid-prototyping', process: 'Figure 4 Standalone, rubber', uom: 'Per cc', min: 200, max: 250 },
  { department: 'rapid-prototyping', process: 'SLS', uom: 'Per cc', min: 30, max: 40 },
  { department: 'rapid-prototyping', process: 'SLS: used powder', uom: 'Per cc', min: 25, max: 30 },
  { department: 'rapid-prototyping', process: 'Origin 1 SLA', uom: 'Per cc', min: 55, max: 75 },
  { department: 'rapid-prototyping', process: 'Vacuum casting: silicon mould', uom: 'Per kg', min: 2500, max: 3000 },
  { department: 'rapid-prototyping', process: 'Vacuum casting: plastic', uom: 'Per cc', min: 5, max: 10 },
  { department: 'rapid-prototyping', process: 'Vacuum casting: rubber', uom: 'Per cc', min: 12, max: 15 },
  { department: 'rapid-prototyping', process: 'FDM', uom: 'Per cc', min: 150, max: 200 },
  { department: 'rapid-prototyping', process: 'Portable CMM', uom: 'Per month, project basis', min: 41666, max: 41666 },

  // Prototype production facility
  { department: 'prototype', process: '5-axis machining', uom: 'Per hour', min: 1800, max: 2000 },
  { department: 'prototype', process: '3+1 axis machining', uom: 'Per hour', min: 300, max: 400 },
  { department: 'prototype', process: 'Rambaudi', uom: 'Per hour', min: 700, max: 850 },
  { department: 'prototype', process: 'Hard Fort', uom: 'Per hour', min: 550, max: 750 },
  { department: 'prototype', process: 'Sand blasting', uom: 'Per hour', min: 400, max: 500 },
]

/** Conditions, verbatim from the rate card with "Tire" corrected to "Tier". */
export const rateConditions = [
  'Minimum rates are for MSMEs.',
  'Maximum rates are for OEM, Tier 1 and Tier 2 customers.',
  'These are standard charges for a standard test; any extra operation is charged extra.',
  'A valid MSME / MCCIA certificate is required to avail the discounted rate.',
  'MSME / OEM, MCCIA members receive an additional 10% discount on the above rates.',
  'Rates may change as per market conditions.',
  'Taxes are at actual.',
]

export const rateDepartmentLabels: Record<RateLine['department'], string> = {
  environmental: 'Environmental testing',
  ev: 'EV testing',
  'rubber-polymer': 'Rubber and polymer testing',
  'rapid-prototyping': 'Rapid prototyping',
  prototype: 'Prototype production facility',
}

export function ratesByDepartment(department: RateLine['department']): RateLine[] {
  return rates.filter((r) => r.department === department)
}

/** Indian numbering, e.g. 1800 -> "1,800". */
export function formatRupees(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`
}

/**
 * The rate card's own "GST additional on all rates below" note, made real at
 * checkout - single source for both the server (src/server/bookings.ts,
 * what Razorpay actually charges) and the client (HallBookingForm's
 * pre-payment charges breakdown), so the two can't drift apart.
 */
export const GST_RATE = 0.18

export function gstAmountFor(subtotal: number): number {
  return Math.round(subtotal * GST_RATE)
}

/**
 * Hall / auditorium / training hall / meeting room rates - from the signed
 * "Facility Details and Rates" sheet (hall Facility Rate Card.doc.pdf),
 * applicable 1 Dec 2026 – 31 Mar 2027. A separate document from the core
 * operation rate card above, with its own validity window and a different
 * shape (set-up/event day rates for halls, hourly tiers for the rest) -
 * kept as its own export rather than forced into `RateLine`'s MSME/OEM
 * column shape, which these rates don't have.
 */
export const hallRatesPeriod = { from: '2026-12-01', to: '2027-03-31' }

export interface HallRateLine {
  facility: string
  area?: string
  capacity?: string
  features?: string
  tiers: { label: string; rate: number }[]
}

export const hallRates: HallRateLine[] = [
  { facility: 'Hall A', area: '2,000 sq ft', tiers: [{ label: 'Set-up day', rate: 170000 }, { label: 'Event day', rate: 400000 }] },
  { facility: 'Hall B', area: '1,000 sq ft', tiers: [{ label: 'Set-up day', rate: 80000 }, { label: 'Event day', rate: 200000 }] },
  { facility: 'Hall A + B', area: '3,000 sq ft', tiers: [{ label: 'Set-up day', rate: 220000 }, { label: 'Event day', rate: 500000 }] },
  { facility: 'Open space', area: '1,000 sq ft', tiers: [{ label: 'Per day', rate: 45000 }] },
  {
    facility: 'Auditorium',
    capacity: '175, theatre style',
    features: 'AC system, podium',
    tiers: [{ label: '4 hours', rate: 10000 }, { label: '8 hours', rate: 18000 }],
  },
  {
    facility: 'Training hall',
    capacity: '50',
    features: 'AC system, podium, mic, projector',
    tiers: [{ label: '2 hours', rate: 2600 }, { label: '4 hours', rate: 4700 }, { label: '8 hours', rate: 8600 }],
  },
  {
    facility: 'Meeting room 1',
    capacity: '10',
    features: 'AC system, screen, whiteboard',
    tiers: [{ label: '2 hours', rate: 2800 }, { label: '4 hours', rate: 3500 }, { label: '8 hours', rate: 5400 }],
  },
  {
    facility: 'Meeting room 2',
    capacity: '10',
    features: 'AC system, screen, whiteboard',
    tiers: [{ label: '2 hours', rate: 2600 }, { label: '4 hours', rate: 3300 }, { label: '8 hours', rate: 5200 }],
  },
]

/**
 * Single source of truth for how each Hall Booking venue relates to the rate
 * card - consumed both by the public listing (`ratesForVenue`, the rows
 * shown on each card) and by `src/server/halls.ts` (which `hourlyFacility`/
 * `dayRateFacility` to seed a bookable hall's price from). Previously these
 * lived as three separately hand-kept maps across two files, which let the
 * public rate table and the booking backend silently disagree about which
 * facility a venue prices against.
 */
export interface VenueRateConfig {
  /** `hallRates` rows shown on this venue's listing card - Exhibition Centre spans three (Hall A / B / A+B). */
  facilities: string[]
  /** Set when the venue's bookable price is auto-seeded from one `hallRates` row's duration tiers (2/4/8 hours). */
  hourlyFacility?: string
  /** Set when the venue's bookable price is auto-seeded from one `hallRates` row's single flat day rate. */
  dayRateFacility?: string
  /**
   * Set for an exhibition-type hall whose `hallRates` row has distinct
   * "Set-up day"/"Event day" tiers rather than one flat day rate - used by
   * pencil-booking's date-range pricing (src/server/pencil-bookings.ts).
   * Exhibition Centre's single combined `Hall` record uses the "Hall A + B"
   * row for this, rather than modelling Hall A/B as separately bookable
   * (that split remains the known, separately-tracked gap it always was).
   */
  setupEventFacility?: string
}

export const venueRateConfig: Record<string, VenueRateConfig> = {
  // Exhibition Centre's own card still shows all three rows and still
  // prices the combined "Hall A + B" row by default; Hall A and Hall B are
  // now also separately bookable (see `exhibitionHallConflicts` in
  // content/venues.ts and the two keys below), each against its own row.
  'exhibition-centre': { facilities: ['Hall A', 'Hall B', 'Hall A + B'], setupEventFacility: 'Hall A + B' },
  'exhibition-hall-a': { facilities: ['Hall A'], setupEventFacility: 'Hall A' },
  'exhibition-hall-b': { facilities: ['Hall B'], setupEventFacility: 'Hall B' },
  auditorium: { facilities: ['Auditorium'], hourlyFacility: 'Auditorium' },
  'training-seminar-hall': { facilities: ['Training hall'], hourlyFacility: 'Training hall' },
  'meeting-room-1': { facilities: ['Meeting room 1'], hourlyFacility: 'Meeting room 1' },
  'meeting-room-2': { facilities: ['Meeting room 2'], hourlyFacility: 'Meeting room 2' },
  'open-space': { facilities: ['Open space'], dayRateFacility: 'Open space' },
}

/** The rate-card rows for one venue, in the Hall Booking listing's own rate table. */
export function ratesForVenue(slug: string): HallRateLine[] {
  const facilities = venueRateConfig[slug]?.facilities ?? []
  return facilities
    .map((facility) => hallRates.find((h) => h.facility === facility))
    .filter((line): line is HallRateLine => line !== undefined)
}
