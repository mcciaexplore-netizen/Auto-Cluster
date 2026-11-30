import type { Metadata } from 'next'
import Image from 'next/image'
import { venues } from '@/content/venues'
import { exhibitionBanner, venuePhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { ServiceCard } from '@/components/ui/Card'

export const metadata: Metadata = {
  title: 'Hall Booking — Exhibition Halls, Auditorium and Training Rooms in Pune',
  description:
    '4,000 sq m of exhibition space across two air-conditioned halls and an open display area, a 174-seat auditorium, and a CAD/CAM training centre in Chinchwad, Pune.',
}

/** The Hall Booking hub. `Services` is `href="#"` on the current site. */
export default function VenuesPage() {
  return (
    <>
      <PageHero
        eyebrow="Hall Booking"
        title="Exhibition halls, auditorium and training rooms"
        subtitle="More than 100 industrial exhibitions hosted over ten years, on a permanent site designed to international guidelines."
      />

      <Section>
        <h2 className="sr-only">All halls</h2>
        <ul className="card-grid gap-5 list-none m-0 p-0">
          {venues.map((v) => (
            <li key={v.slug}>
              <ServiceCard
                href={`/hall-booking/${v.slug}`}
                title={v.name}
                description={v.summary}
                image={venuePhotos[v.slug]}
                data={v.highlights
                  .filter((h) => h.value)
                  .slice(0, 2)
                  .map((h) => ({ label: h.label, value: h.value as string }))}
                cta="View hall"
              />
            </li>
          ))}
        </ul>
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
