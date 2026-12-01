'use client'

import { useState } from 'react'
import { Figure } from '@/components/ui/Figure'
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
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by room type"
      >
        {roomTypes.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setRoomType(t)}
            aria-pressed={roomType === t}
            className={cn(
              'font-mono text-[12px] tracking-[0.08em] uppercase px-4 py-2 rounded-full border transition-colors',
              roomType === t
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-ink-700 border-rule hover:border-rule-strong',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-6 list-none m-0 p-0">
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
    <article className="bg-paper rounded-lg border border-rule shadow-[var(--shadow-card)] overflow-hidden">
      <div className="grid lg:grid-cols-[280px_1fr] lg:items-stretch">
        <div className="relative min-h-[180px]">
          {photo ? (
            <Figure
              image={photo}
              fill
              sizes="(min-width: 1024px) 280px, 100vw"
              className="h-full"
            />
          ) : (
            <div className="h-full min-h-[180px] bg-paper-2 border-b lg:border-b-0 lg:border-r border-rule flex items-center justify-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-400">
                Photo pending
              </span>
            </div>
          )}
          <span className="absolute top-3 left-3 font-mono text-[10px] tracking-[0.1em] uppercase bg-white/90 text-brand-600 border border-brand-600/20 rounded-full px-2.5 py-1">
            {venue.roomType}
          </span>
        </div>

        <div className="p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-[20px] m-0">{venue.name}</h3>
              <p className="mt-1 text-[14px] text-ink-500 m-0 max-w-[48ch]">{venue.summary}</p>
            </div>
            {headline && (
              <div className="shrink-0 text-right">
                <span className="block font-display font-semibold text-[26px] text-brand-800 tabular-nums leading-none">
                  {headline.value}
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-ink-400 mt-1">
                  {headline.label}
                </span>
              </div>
            )}
          </div>

          {facilities.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 list-none m-0 p-0">
              {facilities.map((f) => (
                <li
                  key={f.label}
                  className="flex items-baseline gap-2 text-[13px] text-ink-600"
                >
                  <span aria-hidden="true" className="text-brand-600">·</span>
                  {f.value ? `${f.label} — ${f.value}` : f.label}
                </li>
              ))}
            </ul>
          )}

          {rates.length > 0 && (
            <div className="border-t border-rule pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h4 className="m-0 text-[14px] font-semibold text-ink-900">Rates</h4>
                <span className="text-[12px] text-ink-500">GST additional</span>
              </div>
              <div
                className={cn(
                  'mt-3 grid gap-x-6 gap-y-4',
                  rates.length > 1 && 'sm:grid-cols-2',
                  rates.length > 2 && 'xl:grid-cols-3',
                )}
              >
                {rates.map((line) => (
                  <div key={line.facility}>
                    {rates.length > 1 && (
                      <span className="block text-[14px] font-semibold text-ink-900 mb-1.5">
                        {line.facility}
                      </span>
                    )}
                    <ul className="flex flex-col gap-1 list-none m-0 p-0">
                      {line.tiers.map((t) => (
                        <li key={t.label} className="flex items-baseline justify-between gap-4 text-[13.5px]">
                          <span className="min-w-0 text-ink-600">{t.label}</span>
                          <span className="shrink-0 font-semibold tabular-nums text-ink-900">{formatRupees(t.rate)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-rule">
            <div className="text-[13px] text-ink-500">
              <a href={site.phone.href} className="text-brand-800 underline underline-offset-2">
                {site.phone.display}
              </a>
              {' · '}
              <a
                href={`mailto:${site.email.admin2}`}
                className="text-brand-800 underline underline-offset-2"
              >
                {site.email.admin2}
              </a>
            </div>
            <div className="flex gap-3">
              <ButtonLink href={`/hall-booking/${venue.slug}`} variant="secondary" size="sm">
                Details
              </ButtonLink>
              <ButtonLink href={`/hall-booking/book?venue=${venue.slug}`} size="sm">
                Book
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
