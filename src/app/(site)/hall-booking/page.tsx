import type { Metadata } from 'next'
import Image from 'next/image'
import { guidelinesDocument, venues } from '@/content/venues'
import { ratesForVenue } from '@/content/rates'
import { exhibitionBanner, venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { HallListing, type HallListingItem } from '@/components/HallListing'

export const metadata: Metadata = {
  title: 'Hall Booking — Exhibition Halls, Auditorium, Training and Meeting Rooms in Pune',
  description:
    '4,000 sq m of exhibition space across two air-conditioned halls and an open display area, a 175-seat auditorium, a CAD/CAM training centre and two meeting rooms in Chinchwad, Pune.',
}

const listingItems: HallListingItem[] = venues.map((venue) => ({
  venue,
  photo: venuePhotos[venue.slug],
  rates: ratesForVenue(venue.slug),
}))

/**
 * The Hall Booking hub — restructured on request to match MCCIA's own
 * hall-booking page (mcciapune.com/hallbookings/hall-landing-page/): a
 * room-type filter above a stack of per-hall cards, each carrying its own
 * capacity, included facilities and rate table. ACDRI's existing live
 * calendar + Razorpay payment flow is kept as the "Book" action rather than
 * MCCIA's enquiry-only redirect — see each card's own "Book" button.
 */
export default function VenuesPage() {
  return (
    <>
      <PageHero
        eyebrow="Hall Booking"
        title="Exhibition halls, auditorium and training rooms"
        subtitle="More than 100 industrial exhibitions hosted over ten years, on a permanent site designed to international guidelines."
      />

      <Section>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h2 className="text-[22px]">All halls</h2>
            <p className="mt-2 text-[14px] text-ink-500 max-w-[60ch]">
              Every booking is subject to our Guidelines, which every organiser agrees to before
              confirming a hall.
            </p>
          </div>
          <ButtonLink href={guidelinesDocument.url} variant="secondary" size="sm" download>
            {guidelinesDocument.label}
          </ButtonLink>
        </div>

        <div className="mt-8">
          <HallListing items={listingItems} />
        </div>
      </Section>

      {/* The claim in the hero subtitle, evidenced. An ACMA show in Hall A,
          and the only wide photograph in the library that is of this site
          rather than of a machine. Full-bleed rather than boxed: at 1900×600
          it is the one asset with the resolution to carry a band. Moved
          below the venue cards on request. */}
      <div className="border-b border-rule bg-paper-2">
        <Image
          src={exhibitionBanner.src}
          alt={exhibitionBanner.alt}
          width={exhibitionBanner.width}
          height={exhibitionBanner.height}
          sizes="100vw"
          className="block w-full h-auto max-h-[380px] object-cover"
        />
      </div>
    </>
  )
}
