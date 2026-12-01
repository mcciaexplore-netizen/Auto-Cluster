import type { Metadata } from 'next'
import Link from 'next/link'
import { expoTypes, venues, hallTypeFor } from '@/content/venues'
import { ratesForVenue } from '@/content/rates'
import { venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { HallBookingForm, type HallBookingInfo } from '@/components/HallBookingForm'
import { listHalls } from '@/server/halls'

/** Local to this page only — the rest of the site runs edge-to-edge via the global `--page-max: none`. */
const PAGE_WIDTH = 'max-w-[1360px] mx-auto w-full'

const hallInfo: Record<string, HallBookingInfo> = Object.fromEntries(
  venues
    .filter((v) => v.bookable)
    .map((v) => [
      v.slug,
      {
        roomType: v.roomType,
        hallType: hallTypeFor(v.roomType),
        summary: v.summary,
        facilities: v.highlights.map((h) => (h.value ? `${h.label} — ${h.value}` : h.label)),
        rates: ratesForVenue(v.slug),
      } satisfies HallBookingInfo,
    ]),
)

export const metadata: Metadata = {
  title: 'Hall Booking — Exhibition Centre, Auditorium, Training Hall',
  description:
    'Request a booking for the Auto Cluster Exhibition Centre, Auditorium or Training and Seminar Hall in Chinchwad, Pune. All 12 expo categories bookable.',
}

/**
 * /hall-booking/book — the unified booking flow.
 *
 * The current booking form is a modal that loads in the DOM of every page and
 * offers 4 of the 12 advertised expo categories. All 12 are selectable here.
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
          <h2 className="text-[22px]">Halls available</h2>
          <ul className="mt-5 card-grid gap-4 list-none m-0 p-0">
            {venues.map((v) => (
              <li
                key={v.slug}
                className={
                  'border rounded-md bg-white p-5 ' +
                  (v.slug === venue ? 'border-brand-600' : 'border-rule')
                }
              >
                <span className="block font-display font-semibold text-[16px] text-brand-600">
                  {v.name}
                </span>
                <span className="block mt-1 text-[13.5px] leading-snug text-ink-500">
                  {v.summary}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <div className={PAGE_WIDTH}>
          <h2 className="text-[22px]">All {expoTypes.length} expo categories are bookable</h2>
          <p className="mt-4 text-ink-700">
            From engineering and auto ancillary through to dental, education, property and
            jewellery. If your event does not fit one of these, tell us in the message and we
            will advise.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 list-none m-0 p-0">
            {expoTypes.map((t) => (
              <li
                key={t}
                className={
                  'font-mono text-[12px] px-3 py-2 rounded-md border ' +
                  (t === expo
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-ink-700 border-rule')
                }
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="white">
        <div className={PAGE_WIDTH}>
          <h2>Book and pay online</h2>
          <p className="mt-4 text-ink-700">
            Pick open dates below and choose how to pay — in full to confirm immediately, or hold
            the dates with a tentative "pencil" booking while you decide. For the Exhibition
            Centre, one setup day before and one teardown day after your event are reserved and
            shown automatically.
          </p>
          <div className="mt-8">
            <HallBookingForm
              halls={halls.map((h) => ({ slug: h.slug, name: h.name }))}
              hallInfo={hallInfo}
              venuePhotos={venuePhotos}
              initialHallSlug={venue}
              initialExpoType={expo}
            />
            <p className="mt-6 text-[13.5px] text-ink-500">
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
