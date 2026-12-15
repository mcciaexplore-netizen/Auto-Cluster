import type { Metadata } from 'next'
import Link from 'next/link'
import { venues, hallTypeFor } from '@/content/venues'
import { ratesForVenue } from '@/content/rates'
import { venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { HallBookingForm, type HallBookingInfo } from '@/components/HallBookingForm'
import { listHalls } from '@/server/erp-halls'
import { getBookingRules } from '@/server/erp-bookings'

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
 * Hall selection happens via the "Halls available" cards above the form
 * (each a link to `?venue=<slug>`), not an in-form control — `key={venue}`
 * on `HallBookingForm` forces it to remount with the new `initialHallSlug`
 * whenever a different card is clicked.
 */
export default async function BookVenuePage({
  searchParams,
}: {
  searchParams: Promise<{ venue?: string; expo?: string }>
}) {
  const { venue, expo } = await searchParams
  // Halls (and which are open for online booking) come from the ERP; if it can't be reached, the form says so.
  let erpDown = false
  const [halls, rules] = await Promise.all([
    listHalls().catch((e: { digest?: unknown }) => {
      if (typeof e?.digest === 'string') throw e
      erpDown = true
      return []
    }),
    // Request only (no payment now) when online payments are off in the ERP; today's flow otherwise.
    getBookingRules(),
  ])

  return (
    <>
      <PageHero
        eyebrow="Hall Booking"
        title="Book Your Event Space"
        subtitle={
          rules.requestOnly
            ? 'Select your preferred dates, review your venue pricing and send us a booking request. We hold your dates while we confirm it.'
            : 'Select your preferred dates, review your venue pricing and complete your booking securely online.'
        }
      />

      <Section tone="white" reveal={false}>
        <div className={PAGE_WIDTH}>
          <h2 className="text-[22px]">Halls available</h2>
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
                  <span className="block font-display font-semibold text-[16px] text-brand-600">
                    {v.name}
                  </span>
                  <span className="block mt-1 text-[13.5px] leading-snug text-ink-500">
                    {v.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="white" reveal={false}>
        <div className={PAGE_WIDTH}>
          <div>
            {(erpDown || halls.length === 0) && (
              <p role="alert" className="mb-6 rounded-md border border-warning/40 bg-warning/10 p-4 text-[14px] text-ink-900">
                {erpDown
                  ? 'Online booking is not available just now: we could not reach our booking system. Please try again in a few minutes, or call +91 20 6633 3700 to book.'
                  : 'No halls are open for online booking at the moment. Please call +91 20 6633 3700 to book.'}
              </p>
            )}
            {halls.length > 0 && (
              <HallBookingForm
                key={venue}
                halls={halls.map((h) => ({ slug: h.slug, name: h.name }))}
                hallInfo={hallInfo}
                venuePhotos={venuePhotos}
                initialHallSlug={venue}
                initialExpoType={expo}
                rules={rules}
              />
            )}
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
