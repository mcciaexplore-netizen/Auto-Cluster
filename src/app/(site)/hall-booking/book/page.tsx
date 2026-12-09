import type { Metadata } from 'next'
import Link from 'next/link'
import { venues, hallTypeFor } from '@/content/venues'
import { ratesForVenue } from '@/content/rates'
import { venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { HallBookingForm, type HallBookingInfo } from '@/components/HallBookingForm'
import { listHalls } from '@/server/halls'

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
for (const slug of ['exhibition-hall-a', 'exhibition-hall-b']) {
  hallInfo[slug] = {
    roomType: exhibitionCentre.roomType,
    hallType: hallTypeFor(exhibitionCentre.roomType),
    summary: exhibitionCentre.summary,
    facilities: exhibitionCentre.highlights.map((h) => (h.value ? `${h.label}: ${h.value}` : h.label)),
    rates: ratesForVenue(slug),
  }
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

      <Section tone="white">
        <div className={PAGE_WIDTH}>
          <h2 className="text-[23px]">Halls Available</h2>
          <ul className="mt-5 card-grid gap-4 list-none m-0 p-0">
            {venues.map((v) => (
              <li key={v.slug}>
                <Link
                  href={`/hall-booking/book?venue=${v.slug}`}
                  className={
                    'block border rounded-md bg-white p-5 no-underline hover:border-brand-600 ' +
                    (v.slug === venue ? 'border-brand-600' : 'border-rule')
                  }
                >
                  <span className="block font-display font-semibold text-[17px] text-brand-600">
                    {v.name}
                  </span>
                  <span className="block mt-1 text-[14.5px] leading-snug text-ink-500">
                    {v.summary}
                  </span>
                </Link>
              </li>
            ))}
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
