import type { Venue } from '@/lib/types'

/**
 * The guidelines/rules PDF every organiser agrees to when booking any hall —
 * one shared document, not per-venue (CQ-55). Self-hosted from /public since
 * it's a static asset, same as the logos.
 */
export const guidelinesDocument = {
  url: '/documents/exhibition-centre-guidelines.pdf',
  label: 'Auto Cluster Guidelines (PDF)',
}

/**
 * All twelve expo categories.
 *
 * The current booking form offers four of these. Plasto, Renewable Energy,
 * Rubber Die & Mould, Consumer, Dental, Education, Property and Jewellery are
 * advertised on the Exhibition Centre page but cannot be selected when
 * booking — the single most costly conversion defect on the site.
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
      { label: 'Cafeteria on site' },
    ],
    expoTypes: [...expoTypes],
  },

  {
    slug: 'auditorium',
    name: 'Auditorium',
    navLabel: 'Auditorium',
    h1: 'Auditorium for industrial events',
    h2: 'Seated, air-conditioned auditorium with stage and VIP room',
    bookable: true,
    roomType: 'Auditorium',
    summary:
      'A 175-seat air-conditioned auditorium with a 10.67 m stage, attached VIP room and power backup.',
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
          note: 'Confirmed by the user as 175 — the figure from "Equipment INPUT DATA01.pdf" — resolving the conflict with the other three documents.',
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
      { label: 'VIP room', value: 'Attached, with toilet' },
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
      { label: 'Attached VIP room and toilet' },
      { label: 'Power backup' },
    ],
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
          published: '30 and 15 (two halls), elsewhere 10 and 35 — both from ACDRI\'s old "Website Data" document',
          note: 'Resolved by the signed "Facility Details and Rates" sheet (hall Facility Rate Card.doc.pdf), which gives a single Training Hall with capacity 50 — supersedes the old document\'s conflicting figures (CQ-01/CQ-68).',
        },
      },
      { label: 'Seating style', value: 'Theatre' },
      { label: 'Facilities', value: 'AC system, podium, mic, projector' },
      {
        label: 'CAD/CAM workstations',
        value: '30',
        flag: {
          kind: 'corrected',
          published: 'Withheld (CQ-68) pending confirmation',
          note: 'Confirmed by fetching the current live page (autoclusterpune.org/training-seminar-hall-in-pune/) directly — it states "CAD/CAM Training Centre with 30 workstations" in its own body copy, independent of the "Website Data" document\'s unrelated hall-seating figures. Resolves CQ-68.',
        },
      },
      {
        label: 'Floor area',
        flag: {
          kind: 'missing',
          note: 'Checked the live page directly — it gives no floor area figure at all, in the body copy or the "Highlights" list. Not a capture gap; the number simply isn\'t published anywhere (CQ-67).',
        },
      },
    ],
    highlights: [
      { label: 'Capacity', value: '50' },
      { label: 'Air conditioned' },
      { label: 'Podium, mic and projector' },
    ],
  },

  {
    slug: 'meeting-room-1',
    name: 'Meeting Room 1',
    navLabel: 'Meeting Room 1',
    h1: 'Meeting Room 1 in Pune',
    h2: 'Small air-conditioned meeting room with a screen and whiteboard',
    bookable: true,
    roomType: 'Meeting Room',
    summary: 'A 10-seat air-conditioned meeting room with a screen and whiteboard.',
    intro: [
      'Meeting Room 1 is one of two smaller rooms at Auto Cluster for internal meetings, client discussions and small workshops, alongside the larger Training and Seminar Hall.',
    ],
    specs: [
      { label: 'Capacity', value: '10' },
      { label: 'Air conditioning', value: 'Yes' },
      { label: 'Facilities', value: 'Screen, whiteboard' },
    ],
    highlights: [
      { label: 'Capacity', value: '10' },
      { label: 'Air conditioned' },
      { label: 'Screen and whiteboard' },
    ],
  },

  {
    slug: 'meeting-room-2',
    name: 'Meeting Room 2',
    navLabel: 'Meeting Room 2',
    h1: 'Meeting Room 2 in Pune',
    h2: 'Small air-conditioned meeting room with a whiteboard',
    bookable: true,
    roomType: 'Meeting Room',
    summary: 'A 10-seat air-conditioned meeting room with a whiteboard.',
    intro: [
      'Meeting Room 2 is the second of Auto Cluster\'s two smaller rooms, for internal meetings, client discussions and small workshops.',
    ],
    specs: [
      { label: 'Capacity', value: '10' },
      { label: 'Air conditioning', value: 'Yes' },
      { label: 'Facilities', value: 'Whiteboard' },
    ],
    highlights: [
      { label: 'Capacity', value: '10' },
      { label: 'Air conditioned' },
      { label: 'Whiteboard' },
    ],
  },

  {
    slug: 'open-space',
    name: 'Open Space',
    navLabel: 'Open Space',
    h1: 'Open Space in Pune',
    h2: 'Outdoor display and event area alongside the Exhibition Centre',
    bookable: true,
    roomType: 'Open Space',
    summary: 'A 1,000 sq ft open display area, bookable on its own or alongside Hall A / Hall B.',
    intro: [
      'The Open Space is the same open display area attached to the Exhibition Centre, bookable as its own facility for smaller displays, stalls or outdoor event elements that don\'t need a full hall.',
    ],
    specs: [{ label: 'Area', value: '1,000 sq ft', unit: 'approx.' }],
    highlights: [{ label: 'Area', value: '1,000 sq ft' }],
  },
]

export function getVenue(slug: string): Venue | undefined {
  return venues.find((v) => v.slug === slug)
}

/**
 * Pencil-booking's pre/post (setup/teardown) day blocking applies only to
 * exhibition-type halls — never to a hall type the customer picks. The only
 * `roomType` that maps to 'exhibition' today is Exhibition Centre itself;
 * every other room type (Auditorium, Training Hall, Meeting Room, Open
 * Space) is 'standard' and never gets extra blocked days.
 */
export function hallTypeFor(roomType: Venue['roomType']): 'exhibition' | 'standard' {
  return roomType === 'Exhibition Hall' ? 'exhibition' : 'standard'
}
