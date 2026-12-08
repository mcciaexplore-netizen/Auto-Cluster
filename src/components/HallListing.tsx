'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { formatRupees, type HallRateLine } from '@/content/rates'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'
import type { ImageRef, RoomType, Venue } from '@/lib/types'

export interface HallListingItem {
  venue: Venue
  photo?: ImageRef
  rates: HallRateLine[]
}

const ALL = 'All' as const

/**
 * Room-type filter, built from the venues actually present rather than a
 * fixed list — stays correct if a venue's roomType ever changes without a
 * second place to update.
 */
function roomTypesPresent(items: HallListingItem[]): (RoomType | typeof ALL)[] {
  const seen = new Set<RoomType>()
  for (const { venue } of items) seen.add(venue.roomType)
  return [ALL, ...seen]
}

/**
 * The Hall Booking listing — modelled on MCCIA's own hall-booking page
 * (stacked cards, a room-type filter, a per-hall rate table), with ACDRI's
 * existing live-calendar + online-payment flow kept as the "Book" action
 * rather than MCCIA's enquiry-only redirect.
 */
export function HallListing({ items }: { items: HallListingItem[] }) {
  const roomTypes = roomTypesPresent(items)
  const [roomType, setRoomType] = useState<(typeof roomTypes)[number]>(ALL)

  const visible = roomType === ALL ? items : items.filter((i) => i.venue.roomType === roomType)

  return (
    <div className="flex flex-col gap-8">
      <div
        className="flex flex-wrap gap-2.5"
        role="group"
        aria-label="Filter by room type"
      >
        {roomTypes.map((t) => {
          const active = roomType === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => setRoomType(t)}
              aria-pressed={active}
              className={cn(
                'font-mono text-[13px] tracking-[0.08em] uppercase px-5 py-2.5 rounded-full',
                'transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out',
                'active:translate-y-px motion-reduce:active:translate-y-0',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
                active
                  ? 'gradient-edge text-white shadow-[var(--shadow-card)] [--edge-fill:var(--color-logo-indigo)]'
                  : 'bg-white text-ink-700 border border-rule hover:border-rule-strong hover:bg-paper-2 hover:-translate-y-px',
              )}
            >
              {t}
            </button>
          )
        })}
      </div>

      <ul className="flex flex-col gap-7 list-none m-0 p-0">
        {visible.map((item) => (
          <li key={item.venue.slug}>
            <HallListingCard {...item} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The one headline figure for the card's top-right corner.
 *
 * Most venues have exactly one highlight with a value (capacity, area) and
 * the rest are plain facility bullets — picking "the first highlight with a
 * value" works for those. Exhibition Centre breaks that: it has three area
 * figures (Hall A, Hall B, Open display area) as highlights, none of which
 * is "the" headline, so it uses its own `specs` "Total" figure instead and
 * keeps all three areas in the facility chips below rather than losing two
 * of them to whichever happened to be first in the array.
 */
function pickHeadline(venue: Venue): { label: string; value: string } | undefined {
  const totalSpec = venue.specs.find((s) => s.label === 'Total' && s.value)
  if (totalSpec) return { label: 'Total area', value: totalSpec.value as string }
  const highlight = venue.highlights.find((h) => h.value)
  return highlight ? { label: highlight.label, value: highlight.value as string } : undefined
}

/**
 * A small outline icon for a facility chip, chosen by matching keywords in
 * the facility's own label — there is no icon field in the venue data, and
 * adding one would mean hand-tagging every `highlights` entry across all
 * three venues for a purely decorative glyph. Unmatched labels (e.g. "Hall
 * A — 2,000 sq m") fall back to a generic check mark rather than guessing.
 */
function FacilityIcon({ label, className }: { label: string; className?: string }) {
  const l = label.toLowerCase()
  const common = { className, viewBox: '0 0 24 24', fill: 'none' as const, 'aria-hidden': true as const }
  const stroke = { stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  if (l.includes('parking')) {
    return (
      <svg {...common}>
        <rect x="4" y="4" width="16" height="16" rx="3" {...stroke} />
        <path d="M9.5 16V8h3a2.5 2.5 0 0 1 0 5h-3" {...stroke} />
      </svg>
    )
  }
  if (l.includes('air condition') || l.includes('a/c') || l === 'ac') {
    return (
      <svg {...common}>
        <path d="M12 3v18M4.5 6.5l15 11M19.5 6.5l-15 11" {...stroke} />
        <circle cx="12" cy="12" r="9" {...stroke} />
      </svg>
    )
  }
  if (l.includes('cafeteria')) {
    return (
      <svg {...common}>
        <path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" {...stroke} />
        <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" {...stroke} />
        <path d="M8 4.5v2M11 4.5v2" {...stroke} />
      </svg>
    )
  }
  if (l.includes('vip')) {
    return (
      <svg {...common}>
        <path d="m12 4 2.3 4.8 5.2.8-3.8 3.7.9 5.3L12 16.2l-4.6 2.4.9-5.3-3.8-3.7 5.2-.8L12 4Z" {...stroke} />
      </svg>
    )
  }
  if (l.includes('power')) {
    return (
      <svg {...common}>
        <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" {...stroke} />
      </svg>
    )
  }
  if (l.includes('mic') || l.includes('pa system') || l.includes('audio')) {
    return (
      <svg {...common}>
        <rect x="9" y="3" width="6" height="11" rx="3" {...stroke} />
        <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" {...stroke} />
      </svg>
    )
  }
  if (l.includes('projector') || l.includes('screen')) {
    return (
      <svg {...common}>
        <rect x="3" y="6" width="18" height="11" rx="2" {...stroke} />
        <path d="M8 21h8M12 17v4" {...stroke} />
      </svg>
    )
  }
  if (l.includes('podium') || l.includes('whiteboard')) {
    return (
      <svg {...common}>
        <path d="M5 20 9 6h6l4 14" {...stroke} />
        <path d="M7.2 13h9.6" {...stroke} />
      </svg>
    )
  }
  if (l.includes('sq m') || l.includes('sq ft') || l.includes('area') || l.includes('display')) {
    return (
      <svg {...common}>
        <path d="M9 4H4v5M20 9V4h-5M4 15v5h5M15 20h5v-5" {...stroke} />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" {...stroke} />
      <path d="m8.5 12.5 2.3 2.3L15.5 9" {...stroke} />
    </svg>
  )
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

/** People glyph for a headcount badge, an area/footprint glyph otherwise — chosen from the headline's own label rather than hard-coded per venue. */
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

/** Every tier label that appears across a venue's rate lines, in first-seen order — the rate table's shared column set. */
function rateColumns(rates: HallRateLine[]): string[] {
  const seen: string[] = []
  for (const line of rates) {
    for (const t of line.tiers) {
      if (!seen.includes(t.label)) seen.push(t.label)
    }
  }
  return seen
}

function RateTable({ rates }: { rates: HallRateLine[] }) {
  const columns = rateColumns(rates)

  return (
    <div className="overflow-x-auto rounded-md border border-rule">
      <table className="w-full min-w-[420px] border-collapse text-[14px]">
        <thead>
          <tr className="bg-paper-2">
            <th className="text-left font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500 px-4 py-2.5">
              Rental
            </th>
            {columns.map((c) => (
              <th
                key={c}
                className="text-right font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500 px-4 py-2.5 whitespace-nowrap"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rates.map((line) => (
            <tr key={line.facility} className="border-t border-rule">
              <td className="px-4 py-2.5 font-semibold text-ink-900 whitespace-nowrap">{line.facility}</td>
              {columns.map((c) => {
                const tier = line.tiers.find((t) => t.label === c)
                return (
                  <td key={c} className="px-4 py-2.5 text-right tabular-nums font-semibold text-brand-700 whitespace-nowrap">
                    {tier ? formatRupees(tier.rate) : '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function HallListingCard({ venue, photo, rates }: HallListingItem) {
  const headline = pickHeadline(venue)
  const includedTags = venue.includedFacilityTags ?? []

  return (
    <article
      className={cn(
        'group/card bg-paper rounded-lg border border-rule overflow-hidden',
        'shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-hover)]',
        'p-6 sm:p-8',
      )}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start">
        {/* Photo, with the room type pinned top-left and the headline figure
            (capacity or total area) overlapping its bottom-right corner as a
            badge — matching the reference hall-booking card rather than the
            card's own flat top-right stat box this replaced. */}
        <div className="relative min-w-0">
          <div className="relative aspect-[3/2] w-full rounded-md overflow-hidden bg-paper-2 border border-rule">
            {photo ? (
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className={cn(
                  'object-cover transition-transform duration-500 ease-out',
                  'group-hover/card:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100',
                )}
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-400">
                  Photo pending
                </span>
              </div>
            )}
            <span className="absolute top-3 left-3 font-mono text-[11px] tracking-[0.1em] uppercase bg-white text-ink-700 rounded px-3 py-1.5 shadow-sm">
              {venue.roomType}
            </span>
          </div>
          {headline && (
            <div
              className={cn(
                'absolute -bottom-6 right-6 size-[92px] rounded-full bg-brand-700 text-white shadow-lg',
                'flex flex-col items-center justify-center gap-0.5 text-center px-1',
              )}
            >
              <HeadlineIcon label={headline.label} className="size-[18px]" />
              <span className="font-display font-bold text-[18px] leading-none tabular-nums">{headline.value}</span>
              <span className="font-mono text-[8.5px] uppercase tracking-[0.06em] leading-tight">{headline.label}</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex flex-col gap-6 pt-1 lg:pt-6">
          <div>
            <Link href={`/hall-booking/${venue.slug}`} className="no-underline">
              <h3 className="text-[25px] m-0 text-ink-900 group-hover/card:text-brand-700 transition-colors">
                {venue.name}
              </h3>
            </Link>
            {venue.address && (
              <p className="mt-2 flex items-start gap-1.5 text-[14px] text-ink-500 m-0 max-w-[48ch]">
                <PinIcon className="size-4 shrink-0 mt-[0.15em] text-brand-600" />
                <span>{venue.address}</span>
              </p>
            )}
          </div>

          {includedTags.length > 0 && (
            <div>
              <h4 className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-brand-700">
                Included facilities
              </h4>
              <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-3">
                {includedTags.map((tag) => (
                  <div key={tag} className="flex flex-col items-center gap-1.5 w-[4.5rem] text-center">
                    <FacilityIcon label={tag} className="size-6 shrink-0 text-ink-700" />
                    <span className="text-[12px] leading-tight text-ink-600">{tag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rates.length > 0 && (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-3">
                <h4 className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-brand-700">
                  Facilities on additional payment
                </h4>
                <span className="text-[13px] text-ink-500">GST additional</span>
              </div>
              <RateTable rates={rates} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-5 border-t border-rule text-[14px] text-ink-600">
            <a href={site.phone.href} className="flex items-center gap-1.5 hover:text-brand-700">
              <PhoneIcon className="size-4 text-brand-600" />
              {site.phone.display}
            </a>
            <a href={`mailto:${site.email.admin2}`} className="flex items-center gap-1.5 hover:text-brand-700 break-all">
              <MailIcon className="size-4 text-brand-600" />
              {site.email.admin2}
            </a>
          </div>

          <ButtonLink href={`/hall-booking/book?venue=${venue.slug}`} className="self-center px-10">
            Book Now
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}
