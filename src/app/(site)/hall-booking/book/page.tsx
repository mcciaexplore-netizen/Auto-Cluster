import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { venues, hallTypeFor, pickHeadline } from '@/content/venues'
import { ratesForVenue } from '@/content/rates'
import { venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { HallBookingForm, type HallBookingInfo } from '@/components/HallBookingForm'
import { listHalls } from '@/server/halls'
import { cn } from '@/lib/cn'

/** Widened from a local `max-w-[1360px]` cap, on request, to match the rest
 * of the site's own edge-to-edge convention (`--page-max: none`) instead of
 * this one page alone staying narrower. */
const PAGE_WIDTH = 'w-full'

const hallInfo: Record<string, HallBookingInfo> = Object.fromEntries(
  venues
    .filter((v) => v.bookable)
    .map((v) => [
      v.slug,
      {
        roomType: v.roomType,
        hallType: hallTypeFor(v.roomType),
        summary: v.summary,
        facilities: v.highlights.map((h) => (h.value ? `${h.label}: ${h.value}` : h.label)),
        rates: ratesForVenue(v.slug),
        address: v.address,
        includedFacilityTags: v.includedFacilityTags,
        headline: pickHeadline(v),
      } satisfies HallBookingInfo,
    ]),
)

/** Hall A and Hall B: two more bookable configurations of the Exhibition
 * Centre's own floor space (see `exhibitionHallConflicts`,
 * content/venues.ts), not separate `Venue` entries - so they're added here
 * by hand rather than falling out of the `venues` loop above, reusing
 * Exhibition Centre's own summary/facilities text and roomType/hallType,
 * with only `rates` differing (each against its own rate-card row). */
const exhibitionCentre = venues.find((v) => v.slug === 'exhibition-centre')!
// Each hall's own area (from its own `highlights` entry, same figures
// `ratesForVenue` already prices against) as its headline badge, rather
// than reusing the combined centre's 4,000 sq m total for both.
const hallAreaBySlug: Record<string, string> = {
  'exhibition-hall-a': exhibitionCentre.highlights.find((h) => h.label === 'Hall A')?.value ?? '',
  'exhibition-hall-b': exhibitionCentre.highlights.find((h) => h.label === 'Hall B')?.value ?? '',
}
for (const slug of ['exhibition-hall-a', 'exhibition-hall-b']) {
  hallInfo[slug] = {
    roomType: exhibitionCentre.roomType,
    hallType: hallTypeFor(exhibitionCentre.roomType),
    summary: exhibitionCentre.summary,
    facilities: exhibitionCentre.highlights.map((h) => (h.value ? `${h.label}: ${h.value}` : h.label)),
    rates: ratesForVenue(slug),
    address: exhibitionCentre.address,
    includedFacilityTags: exhibitionCentre.includedFacilityTags,
    headline: hallAreaBySlug[slug] ? { label: 'Total Area', value: hallAreaBySlug[slug] } : undefined,
  }
}

// Open Space: the outdoor display area, offered in the same selector as
// Hall A / B. Not air conditioned, so it has its own text and facilities.
const openArea = exhibitionCentre.highlights.find((h) => h.label === 'Open Display Area')?.value ?? ''
hallInfo['open-space'] = {
  roomType: 'Open Space',
  hallType: hallTypeFor('Open Space'),
  summary: 'The open display area of the Exhibition Centre, booked at a flat rate per day.',
  facilities: [`Open Display Area: ${openArea}`, 'Dedicated Visitor Parking'],
  rates: ratesForVenue('open-space'),
  address: exhibitionCentre.address,
  includedFacilityTags: ['Parking'],
  headline: openArea ? { label: 'Total Area', value: openArea } : undefined,
}

export const metadata: Metadata = {
  title: 'Hall Booking: Exhibition Centre, Auditorium, Training Hall',
  description:
    'Request a booking for the Auto Cluster Exhibition Centre, Auditorium or Training and Seminar Hall in Chinchwad, Pune. All 12 expo categories bookable.',
}

/**
 * /hall-booking/book - the unified booking flow.
 *
 * Hall selection happens via the "Halls available" cards above the form
 * (each a link to `?venue=<slug>`), not an in-form control - `key={venue}`
 * on `HallBookingForm` forces it to remount with the new `initialHallSlug`
 * whenever a different card is clicked.
 */
export default async function BookVenuePage({
  searchParams,
}: {
  searchParams: Promise<{ venue?: string; expo?: string }>
}) {
  const { venue, expo } = await searchParams
  const halls = await listHalls()

  return (
    <>
      <PageHero
        eyebrow="Hall Booking"
        title="Book Your Event Space"
        subtitle="Select your preferred dates, review your venue pricing and complete your booking securely online."
      />

      {/* Condensed from a full card grid (name + summary paragraph per
          venue) into horizontal thumbnail tabs, on request: the old grid's
          five cards took up real vertical space before the actual booking
          card below even started, on a page whose whole point is picking
          a venue and then getting straight into dates. */}
      <Section tone="white" compact>
        <div className={PAGE_WIDTH}>
          <h2 className="text-[15px] font-mono uppercase tracking-[0.08em] text-ink-500">Choose A Hall</h2>
          <ul
            className="mt-3 flex gap-2.5 overflow-x-auto pb-1 list-none m-0 p-0"
            role="tablist"
            aria-label="Choose a hall"
          >
            {venues.map((v) => {
              const photo = venuePhotos[v.slug]
              const active = v.slug === venue
              return (
                <li key={v.slug} className="shrink-0">
                  <Link
                    href={`/hall-booking/book?venue=${v.slug}`}
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      'flex items-center gap-2.5 rounded-full border px-3 py-2 no-underline transition-colors',
                      active ? 'border-brand-600 bg-brand-50' : 'border-rule bg-white hover:border-brand-400',
                    )}
                  >
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-paper-2">
                      {photo && <Image src={photo.src} alt="" fill sizes="36px" className="object-cover" />}
                    </span>
                    <span
                      className={cn(
                        'whitespace-nowrap text-[14px] font-semibold',
                        active ? 'text-brand-800' : 'text-ink-700',
                      )}
                    >
                      {v.name}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </Section>

      <Section tone="white">
        <div className={PAGE_WIDTH}>
          <div>
            <HallBookingForm
              key={venue}
              halls={halls.map((h) => ({ slug: h.slug, name: h.name }))}
              hallInfo={hallInfo}
              venuePhotos={venuePhotos}
              initialHallSlug={venue}
              initialExpoType={expo}
            />
            <p className="mt-6 text-[14.5px] text-ink-500">
              Negotiating an MSME, MCCIA-member or multi-day rate instead?{' '}
              <Link href={`/contact?department=venue`} className="text-brand-800 underline underline-offset-2">
                Send an enquiry
              </Link>{' '}
              and we will confirm cost by return.
            </p>
          </div>
        </div>
      </Section>
    </>
  )
}
