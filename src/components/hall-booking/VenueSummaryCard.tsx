import Image from 'next/image'
import type { ReactNode } from 'react'
import { site } from '@/content/site'
import type { HallRateLine } from '@/content/rates'
import type { ImageRef } from '@/lib/types'

export interface VenueSummaryInfo {
  roomType: string
  summary: string
  facilities: string[]
  rates: HallRateLine[]
  /** Matches HallListingCard's own fields (components/HallListing.tsx) -
   * reused here, on request, so this card looks the same as the Hall
   * Booking listing's own card. */
  address?: string
  includedFacilityTags?: string[]
  headline?: { label: string; value: string }
}

const ICON_COMMON = { viewBox: '0 0 20 20', fill: 'none' as const, className: 'size-3.5 shrink-0', 'aria-hidden': true as const }
const ICON_STROKE = { stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function AreaIcon() {
  return (
    <svg {...ICON_COMMON}>
      <rect x="3" y="3" width="14" height="14" rx="1.5" {...ICON_STROKE} />
      <path d="M7 3v14M13 3v14M3 7h14M3 13h14" {...ICON_STROKE} strokeWidth={0.9} />
    </svg>
  )
}

function SnowflakeIcon() {
  return (
    <svg {...ICON_COMMON}>
      <path d="M10 2v16M4 5.5l12 9M16 5.5l-12 9" {...ICON_STROKE} />
    </svg>
  )
}

function ParkingIcon() {
  return (
    <svg {...ICON_COMMON}>
      <rect x="3" y="3" width="14" height="14" rx="2.5" {...ICON_STROKE} />
      <path d="M8 14V6h2.8a2.3 2.3 0 0 1 0 4.6H8" {...ICON_STROKE} />
    </svg>
  )
}

function CafeteriaIcon() {
  return (
    <svg {...ICON_COMMON}>
      <path d="M4 4h9v6.5a4.5 4.5 0 0 1-4.5 4.5h0A4.5 4.5 0 0 1 4 10.5V4Z" {...ICON_STROKE} />
      <path d="M13 6h1.5a2 2 0 0 1 0 4H13" {...ICON_STROKE} />
      <path d="M3.5 17.5h10" {...ICON_STROKE} />
    </svg>
  )
}

function ScreenIcon() {
  return (
    <svg {...ICON_COMMON}>
      <rect x="2.5" y="3.5" width="15" height="10" rx="1.3" {...ICON_STROKE} />
      <path d="M7 17.5h6M10 13.5v4" {...ICON_STROKE} />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg {...ICON_COMMON}>
      <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" {...ICON_STROKE} />
      <path d="M5 9.5a5 5 0 0 0 10 0M10 14.5v3M7.5 17.5h5" {...ICON_STROKE} />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg {...ICON_COMMON}>
      <path d="m4.5 10.5 3.5 3.5 7-8" {...ICON_STROKE} />
    </svg>
  )
}

/** Picks a representative icon from a facility's own label text, rather than
 * requiring every `hallInfo.facilities` string (plain, pre-formatted text
 * today - see HallBookingInfo) to carry a separate icon key of its own. A
 * generic checkmark covers whatever isn't one of the common few below. */
function iconFor(facility: string) {
  const f = facility.toLowerCase()
  if (f.includes('sq m') || f.includes('sq ft') || f.includes('area')) return <AreaIcon />
  if (f.includes('air condition') || f.includes(' ac ') || f.endsWith(' ac')) return <SnowflakeIcon />
  if (f.includes('parking')) return <ParkingIcon />
  if (f.includes('cafeteria')) return <CafeteriaIcon />
  if (f.includes('screen') || f.includes('projector') || f.includes('whiteboard')) return <ScreenIcon />
  if (f.includes('mic') || f.includes('podium')) return <MicIcon />
  return <CheckIcon />
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.5" r="2.25" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  )
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2C11.8 18.5 5.5 12.2 5 5.2A2 2 0 0 1 7 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** People glyph for a headcount badge, an area/footprint glyph otherwise -
 * the same choice HallListingCard's own `HeadlineIcon` makes. */
function HeadlineIcon({ label, className }: { label: string; className?: string }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'none' as const, 'aria-hidden': true as const }
  const stroke = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (/capacity|seat/i.test(label)) {
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3" {...stroke} />
        <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" {...stroke} />
        <circle cx="17" cy="9" r="2.4" {...stroke} />
        <path d="M15 19c0-2.4 1.8-4 4.5-4" {...stroke} />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M9 4H4v5M20 9V4h-5M4 15v5h5M15 20h5v-5" {...stroke} />
    </svg>
  )
}

/** The venue card above the calendar - matches the Hall Booking listing
 * page's own card (HallListingCard, components/HallListing.tsx), on
 * request: a photo with the room type pinned top-left and one headline
 * stat (area/capacity) overlapping its bottom-right corner, the address,
 * included facilities as a plain icon grid, and a static contact row - no
 * "Book Now" button, since this card already sits inside the booking flow
 * rather than linking out to it. `selector`, if given, renders beside the
 * title - the Hall A/B/A+B configuration picker. */
export function VenueSummaryCard({
  name,
  info,
  photo,
  selector,
}: {
  name?: string
  info: VenueSummaryInfo
  photo?: ImageRef
  selector?: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-rule bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <div className="relative min-w-0">
          {/* `max-h-[280px]`, not a bare `aspect-[3/2]`: this card's own
              column can run much wider than 360px on a full-width page, so
              a pure aspect-ratio box would still grow tall with it - a flat
              ceiling keeps the photo a sensible size at any column width,
              while `object-cover` fills it with no distortion. */}
          <div className="relative aspect-[3/2] max-h-[280px] w-full overflow-hidden rounded-md border border-rule bg-paper-2">
            {photo && (
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover" />
            )}
            <span className="absolute top-3 left-3 font-mono text-[11px] tracking-[0.1em] uppercase bg-white text-ink-700 rounded px-3 py-1.5 shadow-sm">
              {info.roomType}
            </span>
          </div>
          {info.headline && (
            <div className="absolute -bottom-6 right-6 flex size-[88px] flex-col items-center justify-center gap-0.5 rounded-full bg-brand-700 px-1 text-center text-white shadow-lg">
              <HeadlineIcon label={info.headline.label} className="size-[17px]" />
              <span className="whitespace-nowrap font-display text-[15px] font-bold leading-none tabular-nums">{info.headline.value}</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.06em] leading-tight">{info.headline.label}</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex flex-col gap-5 pt-1 lg:pt-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              {name && <h3 className="m-0 text-[22px] text-ink-900">{name}</h3>}
              {info.address && (
                <p className="mt-2 flex items-start gap-1.5 text-[14px] text-ink-500 m-0 max-w-[48ch]">
                  <PinIcon className="size-4 shrink-0 mt-[0.15em] text-brand-600" />
                  <span>{info.address}</span>
                </p>
              )}
            </div>
            {selector}
          </div>

          <p className="m-0 text-[15px] text-ink-700">{info.summary}</p>

          {info.includedFacilityTags && info.includedFacilityTags.length > 0 && (
            <div>
              <h4 className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-brand-700">
                Included Facilities
              </h4>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                {info.includedFacilityTags.map((tag) => (
                  <div key={tag} className="flex w-16 flex-col items-center gap-1.5 text-center">
                    {iconFor(tag) && <span className="text-brand-700 [&_svg]:size-7">{iconFor(tag)}</span>}
                    <span className="text-[11.5px] leading-tight text-ink-600">{tag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* The area/measurement breakdown (Hall A/B/Open display area for
              the Exhibition Centre, filtered to the active configuration
              by the parent) - distinct from `includedFacilityTags` above,
              which are short amenity tags rather than measurements. */}
          {info.facilities.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
              {info.facilities.map((f) => (
                <span key={f} className="inline-flex items-center gap-2 text-[13px] text-ink-700">
                  <span className="text-brand-600">{iconFor(f)}</span>
                  {f}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-4 text-[14px] text-ink-600">
            <a href={site.phone.href} className="flex items-center gap-1.5 hover:text-brand-700">
              <PhoneIcon className="size-4 text-brand-600" />
              {site.phone.display}
            </a>
            <a href={`mailto:${site.email.admin2}`} className="flex items-center gap-1.5 hover:text-brand-700 break-all">
              <MailIcon className="size-4 text-brand-600" />
              {site.email.admin2}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
