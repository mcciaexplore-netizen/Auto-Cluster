import type { Venue } from '@/lib/types'
import { site } from '@/content/site'

/** "H-Block, Plot No. C-181, Chinchwad East, Mumbai Pune Road, Pune 411 019" - single campus, same address for every hall. */
const campusAddress = [...site.address.lines, `${site.address.city} ${site.address.postalCode}`].join(', ')

/** 08:00–20:00 - matches BUSINESS_HOURS_START_MIN/END_MIN in src/server/bookings.ts. */
const defaultWorkingHours = { start: '08:00', end: '20:00' }

/**
 * Exhibition Centre's Hall A, Hall B and the combined Hall A+B are three
 * separately bookable *configurations* of the same physical floor space,
 * not three different venues - there is no `Venue` entry for Hall A or
 * Hall B here, so neither gets its own `/hall-booking` listing card or
 * detail page; they only exist as extra `Hall` records (src/server/halls.ts)
 * a customer picks between inside the booking form once Exhibition Centre
 * is selected.
 *
 * Booking any one of a key's own slug blocks every slug in its value list,
 * for the same date(s), since they occupy overlapping floor space - Hall A
 * and Hall B don't conflict with *each other* (different halls), but either
 * one conflicts with the combined Hall A+B, and vice versa. Read by
 * src/server/pencil-bookings.ts and src/server/slots.ts wherever a date's
 * availability is decided, so this is the single place that relationship is
 * defined.
 */
export const exhibitionHallConflicts: Record<string, string[]> = {
  'exhibition-hall-a': ['exhibition-centre'],
  'exhibition-hall-b': ['exhibition-centre'],
  'exhibition-centre': ['exhibition-hall-a', 'exhibition-hall-b'],
}

/**
 * The guidelines/rules PDF every organiser agrees to when booking any hall -
 * one shared document, not per-venue (CQ-55). Self-hosted from /public since
 * it's a static asset, same as the logos.
 */
export const guidelinesDocument = {
  url: '/documents/exhibition-centre-guidelines.pdf',
  label: 'Auto Cluster Guidelines (PDF)',
}

/**
 * Thirteen expo categories.
 *
 * The current booking form offers four of these. Plasto, Renewable Energy,
 * Rubber Die & Mould, Consumer, Dental, Education, Property, Jewellery and
 * Defence are advertised on the Exhibition Centre page but cannot be
 * selected when booking - the single most costly conversion defect on the
 * site.
 *
 * Defence Expo: `defence.png` already sat in
 * `public/images/venues/expo/`, correctly named and sized (410x275) exactly
 * like the other twelve, but this list didn't include it - almost
 * certainly dropped from the original reconciliation by oversight.
 */
export const expoTypes = [
  'Engineering Expo',
  'Auto Ancillary Expo',
  'Automotive Engineering Expo',
  'Water Expo',
  'Plasto Expo',
  'Renewable Energy Expo',
  'Rubber, Die and Mould Expo',
  'Consumer Expo',
  'Dental Expo',
  'Education Expo',
  'Property Expo',
  'Jewellery Expo',
  'Defence Expo',
] as const

export type ExpoType = (typeof expoTypes)[number]

export const venues: Venue[] = [
  {
    slug: 'exhibition-centre',
    name: 'Exhibition Centre',
    navLabel: 'Exhibition Centre',
    h1: 'Exhibition Centre in Pune',
    h2: 'Exhibition halls for engineering, consumer and trade shows',
    bookable: true,
    roomType: 'Exhibition Hall',
    summary:
      'Two permanent air-conditioned halls totalling 3,000 sq m, plus a 1,000 sq m open display area.',
    intro: [
      'The Auto Cluster Exhibition Centre was conceived and designed on international lines. The permanent exhibition centre, with its two halls and open display area, supports the display of engineering capabilities and gives visitors exposure to the latest technology trends.',
      'Over the last ten years more than 100 exhibitions have been held here by organisers including the Machine Tools Association, the Auto Components Manufacturers Association, rubber industry associations, media exhibition organisers and dental trade organisers.',
    ],
    // Specifications as structured text. On the current site every one of
    // these is baked into an image with no alt text.
    specs: [
      { label: 'Hall A', value: '2,000 sq m', unit: 'approx.' },
      { label: 'Hall B', value: '1,000 sq m', unit: 'approx.' },
      { label: 'Open display area', value: '1,000 sq m', unit: 'approx.' },
      { label: 'Total', value: '4,000 sq m' },
      {
        label: 'Rate',
        flag: {
          kind: 'missing',
          note: 'No venue hire rate is published anywhere on the current site (CQ-58).',
        },
      },
    ],
    highlights: [
      { label: 'Hall A', value: '2,000 sq m' },
      { label: 'Hall B', value: '1,000 sq m' },
      { label: 'Open display area', value: '1,000 sq m' },
      { label: 'Dedicated visitor parking' },
      { label: 'Both halls air conditioned' },
      // Client feedback item 30: the cafeteria is not included by default.
      { label: 'Not included. Additional facility as per requirement.' },
    ],
    expoTypes: [...expoTypes],
    // No person-capacity figure is published for the Exhibition Centre -
    // only floor area (see `specs` above) - so `capacity` stays unset
    // rather than guessing one from square metres.
    address: campusAddress,
    workingHours: defaultWorkingHours,
    includedFacilityTags: ['Air Conditioning', 'Parking'],
    paidFacilityTags: [],
  },

  {
    slug: 'auditorium',
    name: 'Auditorium',
    navLabel: 'Auditorium',
    h1: 'Auditorium for industrial events',
    h2: 'Seated, air-conditioned auditorium with stage and Green Room',
    bookable: true,
    roomType: 'Auditorium',
    summary:
      'A 175-seat air-conditioned auditorium with a 10.67 m stage, attached Green Room and power backup.',
    intro: [
      "Auto Cluster's auditorium has a built-in audio system and seats 175. Institutions, event managers, organisations, corporate companies and industry bodies all use this facility.",
    ],
    specs: [
      {
        label: 'Seating capacity',
        value: '175',
        flag: {
          kind: 'corrected',
          published: '170/172 (old site); 174 (ACDRI "Website Data" doc and the signed hall rate card); 173 (Exhibition Hall Agreement Guidelines)',
          note: 'Confirmed by the user as 175 - the figure from "Equipment INPUT DATA01.pdf" - resolving the conflict with the other three documents.',
        },
      },
      {
        label: 'Stage',
        value: '10.67 m × 5.06 m',
        unit: '35 ft × 16.6 ft',
        flag: {
          kind: 'corrected',
          published: '35.00 ft * 16.60 ft',
          note: 'The only imperial measurement on an otherwise metric site; metric given first.',
        },
      },
      { label: 'Air conditioning', value: 'Throughout' },
      // "VIP Room & Toilet" replaced with "Green Room" on request (client feedback item 31).
      { label: 'Green Room', value: 'Attached' },
      { label: 'Power backup', value: 'Yes' },
      { label: 'Audio system', value: 'Built in' },
      {
        label: 'Seating configurations',
        flag: {
          kind: 'missing',
          note: 'Theatre / classroom / conference variants requested from ACDRI (CQ-01).',
        },
      },
      {
        label: 'AV equipment',
        flag: {
          kind: 'missing',
          note: 'Projector, lighting and microphone inventory requested from ACDRI.',
        },
      },
    ],
    highlights: [
      { label: 'Seating capacity', value: '175' },
      { label: 'Stage', value: '10.67 m × 5.06 m' },
      { label: 'Air conditioned' },
      { label: 'Attached Green Room' },
      { label: 'Power backup' },
    ],
    capacity: 175,
    address: campusAddress,
    workingHours: defaultWorkingHours,
    includedFacilityTags: ['Podium', 'Mic / PA System', 'Air Conditioning', 'Green Room'],
    paidFacilityTags: [],
  },

  {
    slug: 'training-seminar-hall',
    name: 'Training and Seminar Hall',
    navLabel: 'Training & Seminar Hall',
    h1: 'Training and Seminar Halls in Pune',
    h2: 'Seminar rooms and a CAD/CAM training centre',
    bookable: true,
    roomType: 'Training Hall',
    summary:
      'A 50-person training hall with AC, podium, mic and projector, for industry events, alongside a CAD/CAM training centre.',
    intro: [
      'Auto Cluster has a 50-person training hall, theatre-style, with air conditioning, a podium, microphone and projector. Alongside it is a CAD/CAM training centre.',
    ],
    specs: [
      {
        label: 'Capacity',
        value: '50',
        flag: {
          kind: 'corrected',
          published: '30 and 15 (two halls), elsewhere 10 and 35 - both from ACDRI\'s old "Website Data" document',
          note: 'Resolved by the signed "Facility Details and Rates" sheet (hall Facility Rate Card.doc.pdf), which gives a single Training Hall with capacity 50 - supersedes the old document\'s conflicting figures (CQ-01/CQ-68).',
        },
      },
      { label: 'Seating style', value: 'Theatre' },
      // Client feedback item 32.
      { label: 'Facilities', value: 'Centralized A.C. with Projector, White Board & Mic' },
      {
        label: 'CAD/CAM workstations',
        value: '30',
        flag: {
          kind: 'corrected',
          published: 'Withheld (CQ-68) pending confirmation',
          note: 'Confirmed by fetching the current live page (autoclusterpune.org/training-seminar-hall-in-pune/) directly - it states "CAD/CAM Training Centre with 30 workstations" in its own body copy, independent of the "Website Data" document\'s unrelated hall-seating figures. Resolves CQ-68.',
        },
      },
      {
        label: 'Floor area',
        flag: {
          kind: 'missing',
          note: 'Checked the live page directly - it gives no floor area figure at all, in the body copy or the "Highlights" list. Not a capture gap; the number simply isn\'t published anywhere (CQ-67).',
        },
      },
    ],
    highlights: [
      { label: 'Capacity', value: '50' },
      { label: 'Air conditioned' },
      { label: 'Podium, mic and projector' },
    ],
    capacity: 50,
    address: campusAddress,
    workingHours: defaultWorkingHours,
    includedFacilityTags: ['Podium', 'Projector', 'Mic / PA System', 'Air Conditioning'],
    paidFacilityTags: [],
  },

  {
    slug: 'meeting-room-1',
    name: 'Meeting Room 1',
    navLabel: 'Meeting Room 1',
    h1: 'Meeting Room 1 in Pune',
    h2: 'A 10-seat meeting room with centralized AC, screen and whiteboard',
    bookable: true,
    roomType: 'Meeting Room',
    summary: 'A 10-person meeting room with centralized AC, a screen and a whiteboard, for client meetings and small group discussions.',
    intro: [
      'Meeting Room 1 is a space for small group meetings, client discussions and planning sessions, equipped with centralized AC, a screen and a whiteboard.',
    ],
    specs: [
      { label: 'Capacity', value: '10' },
      { label: 'Facilities', value: 'Centralized AC, screen, whiteboard' },
      {
        label: 'Floor area',
        flag: {
          kind: 'missing',
          note: 'Not published in the signed "Facility Details and Rates" sheet or anywhere else on the current site (CQ-67, same gap as Training Hall).',
        },
      },
    ],
    highlights: [
      { label: 'Capacity', value: '10' },
      { label: 'Centralized AC' },
      { label: 'Screen and whiteboard' },
    ],
    capacity: 10,
    address: campusAddress,
    workingHours: defaultWorkingHours,
    includedFacilityTags: ['Air Conditioning', 'Screen', 'Whiteboard'],
    paidFacilityTags: [],
  },

  {
    slug: 'meeting-room-2',
    name: 'Meeting Room 2',
    navLabel: 'Meeting Room 2',
    h1: 'Meeting Room 2 in Pune',
    h2: 'A 10-seat meeting room with centralized AC, screen and whiteboard',
    bookable: true,
    roomType: 'Meeting Room',
    summary: 'A 10-person meeting room with centralized AC, a screen and a whiteboard, for client meetings and small group discussions.',
    intro: [
      'Meeting Room 2 is a space for small group meetings, client discussions and planning sessions, equipped with centralized AC, a screen and a whiteboard.',
    ],
    specs: [
      { label: 'Capacity', value: '10' },
      { label: 'Facilities', value: 'Centralized AC, screen, whiteboard' },
      {
        label: 'Floor area',
        flag: {
          kind: 'missing',
          note: 'Not published in the signed "Facility Details and Rates" sheet or anywhere else on the current site (CQ-67, same gap as Training Hall).',
        },
      },
    ],
    highlights: [
      { label: 'Capacity', value: '10' },
      { label: 'Centralized AC' },
      { label: 'Screen and whiteboard' },
    ],
    capacity: 10,
    address: campusAddress,
    workingHours: defaultWorkingHours,
    includedFacilityTags: ['Air Conditioning', 'Screen', 'Whiteboard'],
    paidFacilityTags: [],
  },
]

export function getVenue(slug: string): Venue | undefined {
  return venues.find((v) => v.slug === slug)
}

/**
 * Pencil-booking's pre/post (setup/teardown) day blocking applies only to
 * exhibition-type halls - never to a hall type the customer picks. The only
 * `roomType` that maps to 'exhibition' today is Exhibition Centre itself;
 * every other room type (Auditorium, Training Hall, Meeting Room, Open
 * Space) is 'standard' and never gets extra blocked days.
 */
export function hallTypeFor(roomType: Venue['roomType']): 'exhibition' | 'standard' {
  return roomType === 'Exhibition Hall' ? 'exhibition' : 'standard'
}

/**
 * The one headline figure for a venue card (capacity, or total area).
 *
 * Most venues have exactly one highlight with a value (capacity, area) and
 * the rest are plain facility bullets - picking "the first highlight with a
 * value" works for those. Exhibition Centre breaks that: it has three area
 * figures (Hall A, Hall B, Open display area) as highlights, none of which
 * is "the" headline, so it uses its own `specs` "Total" figure instead and
 * keeps all three areas in the facility chips below rather than losing two
 * of them to whichever happened to be first in the array.
 */
export function pickHeadline(venue: Venue): { label: string; value: string } | undefined {
  const totalSpec = venue.specs.find((s) => s.label === 'Total' && s.value)
  if (totalSpec) return { label: 'Total area', value: totalSpec.value as string }
  const highlight = venue.highlights.find((h) => h.value)
  return highlight ? { label: highlight.label, value: highlight.value as string } : undefined
}
