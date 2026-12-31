/**
 * Shared content types.
 *
 * These mirror the Payload collections in src/payload/collections/ so that the
 * static content modules in src/content/ can be swapped for CMS queries later
 * without touching a single component.
 */

/**
 * A link target that is guaranteed to resolve.
 *
 * The current site has `href="#"` on seven navigation items. This type makes
 * that a compile error rather than a QA finding - see docs/audit §7.
 */
export type Href =
  | `/${string}`
  | `tel:${string}`
  | `mailto:${string}`
  | `https://${string}`

export interface NavItem {
  label: string
  href: Href
  description?: string
  children?: NavItem[]
}

/**
 * Provenance flag on a specification value.
 *
 * The source material contains real technical errors (`1100 M` of crosshead
 * travel, `6000C` for 600 °C). We correct them and show the trail rather than
 * amending silently - see DESIGN_DIRECTION.md §4.
 */
export type SpecFlag =
  | { kind: 'corrected'; published: string; note?: string }
  | { kind: 'verify'; published?: string; note: string }
  | { kind: 'missing'; note: string }

export interface Spec {
  label: string
  /** Omitted when flag.kind is 'missing'. */
  value?: string
  unit?: string
  flag?: SpecFlag
}

export type EquipmentCategory =
  | 'prototype'
  | 'rapid-prototyping'
  | 'environmental'
  | 'rubber-polymer'
  | 'battery'

export interface Equipment {
  slug: string
  name: string
  category: EquipmentCategory
  /** Cross-listed categories. The Xenon chamber serves both env. and RPL. */
  alsoIn?: EquipmentCategory[]
  make?: string
  model?: string
  machineType?: string
  summary: string
  specs: Spec[]
  applications: string[]
  /** ASTM / ISO numbers. Powers the standards index and equipment filtering. */
  standards: string[]
  image?: ImageRef
  /** Within NABL ISO/IEC 17025:2017 scope. */
  isAccredited: boolean
}

export interface ImageRef {
  src: string
  /** Never a filename, never null, never empty on a meaningful image. */
  alt: string
  width?: number
  height?: number
  /** Set when the asset is missing, low-res or a stale 2020 watermark. */
  needsPhotography?: boolean
}

export interface RateLine {
  department: 'environmental' | 'ev' | 'rubber-polymer' | 'rapid-prototyping' | 'prototype'
  process: string
  uom: string
  min: number
  max: number
}

export interface TeamMember {
  name: string
  /** Nobody on the current site has one. CONTENT_QUESTIONS.md CQ-11. */
  role?: string
  facilities: string[]
}

export type CentreIcon =
  | 'factory' | 'cap' | 'briefcase' | 'target' | 'bulb' | 'cube' | 'scan'
  | 'pen' | 'wave' | 'wind' | 'bolt' | 'users' | 'desk' | 'link'

export interface FacilitySection {
  title: string
  subtitle?: string
  items: string[]
  /** How a showcase page draws this section; `checks` (a half-width panel) when omitted. */
  layout?: 'stats' | 'spotlight' | 'cards' | 'steps' | 'chips' | 'checks'
  /** One per card for `cards` and per figure for `spotlight`; the first is the panel icon for `checks`. */
  icons?: CentreIcon[]
}

export interface Facility {
  slug: string
  name: string
  navLabel: string
  h1: string
  h2: string
  summary: string
  intro: string[]
  /**
   * The facility's own "equipped with these chamber/machine types" list -
   * present in the source for every manufacturing/testing facility, but
   * only populated here where it is a clean, correctable list rather than
   * a paragraph with an unresolved accuracy problem (docs/audit §
   * Capabilities). See environmental-testing for the one currently in use.
   */
  capabilities?: string[]
  category?: EquipmentCategory
  isAccredited: boolean
  industries: string[]
  /** Verified key figures shown on the service card when no machine/test counts apply. */
  highlights?: { label: string; value: string }[]
  tests?: TestMethod[]
  projects?: string[]
  /** Structured sections for programme-style facilities (e.g. Incubation Centre). */
  sections?: FacilitySection[]
  /** Set for a "centre" page, drawn by CentreShowcase instead of the plain service layout. */
  isShowcase?: boolean
  /** Photograph shown beside the introduction on a showcase page. */
  showcaseImage?: ImageRef
  /** External registration or application link. */
  registerUrl?: string
  /** A QR code image shown alongside the "Send an enquiry" button in the
   * hero, for facilities that also have a scan-to-register poster
   * (client feedback items 28/29). */
  enquiryQr?: ImageRef
  /** Where the QR code itself links to, so it's a working link as well as a
   * printable code - the same destination a phone's camera would resolve it
   * to. Omitted (QR stays a plain image) until a facility's real link is confirmed. */
  enquiryQrHref?: string
  /** What `enquiryQrHref` actually opens, since that varies by facility - a
   * registration form for some, a plain info PDF for others. Falls back to a
   * generic "same form" caption when omitted. */
  enquiryQrCaption?: string
  /** Set when the page still needs a verbatim capture from the live site. */
  pendingCapture?: boolean
}

export interface TestMethod {
  name: string
  body: string[]
  standards?: string[]
}

/**
 * The merged Facilities + Equipment catalogue (`/services`).
 *
 * Kept as a union of the two existing record shapes, tagged with `kind`,
 * rather than a new flattened type - `facilities.ts`/`equipment.ts` stay the
 * single source of truth for their own fields, so this costs nothing to keep
 * in sync and nothing is lost from either (tests/projects on the facility
 * side, specs/standards/rate on the equipment side).
 */
export type CatalogItem = (Facility & { kind: 'facility' }) | (Equipment & { kind: 'equipment' })

/** Groups the bookable spaces for the Hall Booking listing's room-type filter. */
export type RoomType = 'Exhibition Hall' | 'Auditorium' | 'Training Hall' | 'Meeting Room' | 'Open Space'

export interface Venue {
  slug: string
  name: string
  navLabel: string
  h1: string
  h2: string
  summary: string
  intro: string[]
  specs: Spec[]
  highlights: { label: string; value?: string }[]
  bookable: boolean
  roomType: RoomType
  expoTypes?: string[]
  /** A real headcount figure only - left unset where nothing but a floor area is published (see specs' `missing` flags). */
  capacity?: number
  /** Single-line postal address shown on the booking page's location row. */
  address?: string
  /** 24-hour HH:mm. Defaults to 08:00–20:00 (src/server/bookings.ts's BUSINESS_HOURS_*) when unset. */
  workingHours?: { start: string; end: string }
  /** A true equirectangular photograph for the Pannellum 360° viewer - unset until ACDRI supplies one; the viewer falls back to a flat photo rather than stretching one that isn't equirectangular. */
  panorama360?: ImageRef
  /** Short tag + icon tiles for "Included facilities" (Podium, Projector, WiFi, ...). */
  includedFacilityTags?: string[]
  /** "Facilities on additional payment" - can be empty; no fabricated prices where none are published. */
  paidFacilityTags?: { label: string; price?: number }[]
}

export type EnquiryDepartment =
  | 'testing'
  | 'prototyping'
  | 'ev'
  | 'venue'
  | 'training'
  | 'careers'
  | 'incubation'
  | 'general'
