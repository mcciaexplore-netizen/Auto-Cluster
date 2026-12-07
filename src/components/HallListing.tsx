'use client'

import { useState } from 'react'
import Image from 'next/image'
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

function HallListingCard({ venue, photo, rates }: HallListingItem) {
  const hasTotalSpec = venue.specs.some((s) => s.label === 'Total' && s.value)
  const headline = pickHeadline(venue)
  // When the headline comes from `specs` (Exhibition Centre), every
  // highlight is still a distinct facility chip; otherwise the one
  // highlight promoted to the headline is dropped from the chip row.
  const facilities = hasTotalSpec
    ? venue.highlights
    : venue.highlights.filter((h) => !(headline && h.label === headline.label))

  return (
    <article
      className={cn(
        'group/card bg-paper rounded-lg border border-rule overflow-hidden',
        'shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-hover)]',
      )}
    >
      {/* The photo column used to stretch to match the text column's full
          height (`lg:items-stretch`, with the photo div itself `lg:h-auto`).
          A venue with a lot of content next to it — Exhibition Centre's
          three-hall pricing grid — stretches that row tall, and
          object-cover then crops the still-360px-wide box down to a narrow
          vertical sliver of a landscape photo (mostly dead floor, barely
          any of the hall). `lg:self-start` opts the photo out of that
          stretch so `lg:aspect-[4/3]` can size its height from its own
          (fixed) width instead — matching the source photos' own roughly
          4:3–3:2 shape regardless of how tall the text column gets. The
          divider between the two columns moves to a left border on the
          text column below, so it still spans that column's own full
          height even though the photo may now stop short of it. */}
      <div className="grid lg:grid-cols-[360px_1fr]">
        <div className="relative lg:self-start h-56 sm:h-72 lg:h-auto lg:aspect-[4/3] lg:min-h-[280px] overflow-hidden bg-paper-2 border-b lg:border-b-0 border-rule">
          {photo ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 1024px) 360px, 100vw"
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
          {/* Faint foot-of-image wash so the category label stays legible over any photo, without darkening the photo itself. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />
          <span className="absolute top-3 left-3 font-mono text-[11px] tracking-[0.1em] uppercase bg-white/95 text-brand-600 border border-white/60 rounded-full px-3 py-1.5 shadow-sm">
            {venue.roomType}
          </span>
        </div>

        <div className="p-6 sm:p-7 lg:p-8 lg:border-l border-rule flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-[23px] m-0">{venue.name}</h3>
              <p className="mt-1.5 text-[15.5px] text-ink-500 m-0 max-w-[52ch]">{venue.summary}</p>
            </div>
            {headline && (
              <div className="shrink-0 text-right rounded-md bg-paper-2 border border-rule px-4 py-2.5">
                <span className="block font-display font-semibold text-[27px] text-brand-800 tabular-nums leading-none">
                  {headline.value}
                </span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-ink-400 mt-1">
                  {headline.label}
                </span>
              </div>
            )}
          </div>

          {facilities.length > 0 && (
            <ul className="grid grid-cols-1 xs:grid-cols-2 gap-x-5 gap-y-2.5 list-none m-0 p-0">
              {facilities.map((f) => (
                <li
                  key={f.label}
                  className="flex items-center gap-2.5 text-[14.5px] text-ink-600"
                >
                  <FacilityIcon label={f.label} className="size-[18px] shrink-0 text-brand-600" />
                  <span className="min-w-0">{f.value ? `${f.label}: ${f.value}` : f.label}</span>
                </li>
              ))}
            </ul>
          )}

          {rates.length > 0 && (
            <div className="border-t border-rule pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-3.5">
                <h4 className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-700">
                  Pricing
                </h4>
                <span className="text-[13px] text-ink-500">GST additional</span>
              </div>
              <div
                className={cn(
                  'grid gap-3',
                  rates.length > 1 && 'sm:grid-cols-2',
                  rates.length > 2 && 'xl:grid-cols-3',
                )}
              >
                {rates.map((line) => (
                  <div key={line.facility} className="rounded-md border border-rule bg-paper-2 p-4">
                    {rates.length > 1 && (
                      <span className="block text-[15px] font-semibold text-ink-900 mb-2">
                        {line.facility}
                      </span>
                    )}
                    <ul className="flex flex-col gap-1.5 list-none m-0 p-0">
                      {line.tiers.map((t) => (
                        <li key={t.label} className="flex items-baseline justify-between gap-4 text-[14.5px]">
                          <span className="min-w-0 text-ink-600">{t.label}</span>
                          <span className="shrink-0 font-semibold tabular-nums text-brand-700">{formatRupees(t.rate)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-rule">
            <div className="flex flex-col xs:flex-row xs:items-center gap-x-4 gap-y-1 text-[14px] text-ink-500">
              <a href={site.phone.href} className="text-brand-800 underline underline-offset-2 hover:text-brand-600">
                {site.phone.display}
              </a>
              <a
                href={`mailto:${site.email.admin2}`}
                className="text-brand-800 underline underline-offset-2 hover:text-brand-600 break-all"
              >
                {site.email.admin2}
              </a>
            </div>
            <div className="flex gap-3">
              <ButtonLink href={`/hall-booking/${venue.slug}`} variant="secondary" size="sm">
                Details
              </ButtonLink>
              <ButtonLink href={`/hall-booking/book?venue=${venue.slug}`} size="sm">
                Book Now
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
