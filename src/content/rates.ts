import type { RateLine } from '@/lib/types'

/**
 * Core operation rates.
 *
 * Replaced with the signed "Core Operation Rate On Web" sheet (ACDRI_Rate_2026.pdf,
 * prepared by HOD Testing / HOD Proto, approved by the Managing Director,
 * effective 16 Oct 2026) — supersedes the prior transcription from
 * `Core-Operation-Rates-1.jpg`. Two figures changed from that prior source:
 * SLA — local resin (₹25 → ₹30 minimum) and Figure 4 Standalone Pro, black
 * (₹70–100 → ₹100–120).
 */

export const rateCardEffectiveFrom = '2026-10-16'

export const rates: RateLine[] = [
  // Environmental testing
  { department: 'environmental', process: 'Thermal shock chamber', uom: 'Per hour', min: 190, max: 220 },
  { department: 'environmental', process: 'Water spray chamber', uom: 'Per hour', min: 400, max: 500 },
  { department: 'environmental', process: 'Dust spray chamber', uom: 'Per hour', min: 450, max: 550 },
  { department: 'environmental', process: 'High-low chamber', uom: 'Per hour', min: 275, max: 320 },
  { department: 'environmental', process: 'Mini salt spray chamber', uom: 'Per hour', min: 40, max: 50 },

  // Rubber and polymer testing
  { department: 'rubber-polymer', process: 'UTM', uom: 'Per sample', min: 1800, max: 2100 },
  { department: 'rubber-polymer', process: 'Ozone chamber', uom: 'Per hour', min: 200, max: 250 },
  { department: 'rubber-polymer', process: 'Hot air oven', uom: 'Per hour', min: 60, max: 80 },
  { department: 'rubber-polymer', process: 'FTIR', uom: 'Per sample', min: 2500, max: 3000 },
  { department: 'rubber-polymer', process: 'Xenon test chamber', uom: 'Per hour / per 3 samples', min: 80, max: 120 },
  { department: 'rubber-polymer', process: 'Melt flow index', uom: 'Per sample', min: 1500, max: 1800 },
  { department: 'rubber-polymer', process: 'QUV Weather-Ometer', uom: 'Per hour / per 3 samples', min: 80, max: 100 },
  { department: 'rubber-polymer', process: 'DSC', uom: 'Per sample', min: 2700, max: 3200 },

  // Rapid prototyping
  { department: 'rapid-prototyping', process: 'SLA — imported resin', uom: 'Per cc', min: 40, max: 80 },
  { department: 'rapid-prototyping', process: 'SLA — local resin', uom: 'Per cc', min: 30, max: 40 },
  { department: 'rapid-prototyping', process: 'Figure 4 Standalone Pro, black', uom: 'Per cc', min: 100, max: 120 },
  { department: 'rapid-prototyping', process: 'SLS', uom: 'Per cc', min: 30, max: 40 },
  { department: 'rapid-prototyping', process: 'Origin 1 SLA', uom: 'Per cc', min: 55, max: 75 },

  // Prototype production facility
  { department: 'prototype', process: '5-axis machining', uom: 'Per hour', min: 1800, max: 2000 },
  { department: 'prototype', process: '3+1 axis machining', uom: 'Per hour', min: 300, max: 400 },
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
 * Hall / auditorium / training hall / meeting room rates — from the signed
 * "Facility Details and Rates" sheet (hall Facility Rate Card.doc.pdf),
 * applicable 1 Dec 2026 – 31 Mar 2027. A separate document from the core
 * operation rate card above, with its own validity window and a different
 * shape (set-up/event day rates for halls, hourly tiers for the rest) —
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
    capacity: '174, theatre style',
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
    features: 'AC system, whiteboard',
    tiers: [{ label: '2 hours', rate: 2600 }, { label: '4 hours', rate: 3300 }, { label: '8 hours', rate: 5200 }],
  },
]
