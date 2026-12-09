import Image from 'next/image'
import type { ReactNode } from 'react'
import type { HallRateLine } from '@/content/rates'
import type { ImageRef } from '@/lib/types'

export interface VenueSummaryInfo {
  roomType: string
  summary: string
  facilities: string[]
  rates: HallRateLine[]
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

/** The venue card above the calendar - real data only, from the same
 * `hallInfo` the old flat card used. `selector`, if given, renders right
 * beside the room-type eyebrow - the Hall A/B/A+B configuration picker, on
 * request, rather than sitting in its own separate block above the card. */
export function VenueSummaryCard({
  info,
  photo,
  selector,
}: {
  info: VenueSummaryInfo
  photo?: ImageRef
  selector?: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-rule bg-white shadow-[var(--shadow-card)]">
      {photo && (
        <div className="relative aspect-[16/9] w-full">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-brand-600">{info.roomType}</span>
          {selector}
        </div>
        <p className="mt-1.5 text-[15px] text-ink-700">{info.summary}</p>

        {/* A plain icon + label grid, not bordered pills: the pill shape
            read as another clickable control, easy to mistake for the
            Hall A/B/A+B selector above (an actual control) rather than
            informational specs - on request. */}
        {info.facilities.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
            {info.facilities.map((f) => (
              <span key={f} className="inline-flex items-center gap-2 text-[13.5px] text-ink-700">
                <span className="text-brand-600">{iconFor(f)}</span>
                {f}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
