import type { Metadata } from 'next'
import Image from 'next/image'
import { PendingPage } from '@/components/blocks/PendingPage'
import { BuildNote } from '@/components/blocks/BuildNote'
import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { expoTypes } from '@/content/venues'
import { expoTile, puneExpo2026Logo } from '@/content/images'
import { site } from '@/content/site'
import type { ImageRef } from '@/lib/types'

function PhoneIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <path
        d="M4 3h3l1.5 4-2 1.5a9 9 0 0 0 4.5 4.5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A14 14 0 0 1 3 4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="m3.5 5.5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * No general upcoming-exhibition schedule exists anywhere else in the
 * codebase or from ACDRI yet (CQ-55, same gap as the rest of this page).
 * Pune Expo 2026 (15th edition, MCCIA Engineering Innovation Exhibition) is
 * the one listing supplied directly by the client, at the Auto Cluster
 * Premises itself - kept as real data rather than the "none scheduled yet"
 * placeholder below.
 */
const upcomingExhibitions: { name: string; dateLabel: string; organiser?: string; poster?: ImageRef }[] = [
  {
    name: 'Pune Expo 2026',
    dateLabel: '22–24 Dec 2026',
    organiser: 'MCCIA Engineering Innovation Exhibition, 15th edition, Auto Cluster Premises, Chinchwad, Pune',
    poster: puneExpo2026Logo,
  },
]

export const metadata: Metadata = {
  title: 'Events: Past and Upcoming Exhibitions',
  description:
    'Exhibitions and industry events hosted at the Auto Cluster Exhibition Centre, Chinchwad, Pune.',
}

export default function EventsPage() {
  return (
    <PendingPage
      eyebrow="Events"
      title="Exhibitions And Events"
      subtitle="More than 100 industrial exhibitions have been held here over the last ten years, by organisers including the Machine Tools Association and the Auto Components Manufacturers Association."
      reason="No event archive exists on the current site: a significant untapped asset. Past exhibition records, dates and photography have been requested from ACDRI."
      question="CQ-55"
    >
      <Section tone="white">
        <h2>Upcoming Exhibitions</h2>
        {upcomingExhibitions.length > 0 ? (
          <ul className="mt-6 flex flex-col gap-4 list-none m-0 p-0">
            {upcomingExhibitions.map((e) => (
              <li
                key={e.name}
                className="flex flex-col gap-4 border border-rule rounded-md bg-paper-2 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  {e.poster && (
                    <Image
                      src={e.poster.src}
                      alt={e.poster.alt}
                      width={e.poster.width}
                      height={e.poster.height}
                      className="h-16 w-auto shrink-0 rounded-sm bg-white object-contain p-1 ring-1 ring-rule"
                    />
                  )}
                  <div>
                    <span className="block font-display font-semibold text-[17px] text-ink-900">{e.name}</span>
                    {e.organiser && <span className="block mt-1 text-[14px] text-ink-600">{e.organiser}</span>}
                    {/* Exhibition bookings' own inbox (site.email.admin2, per
                        site.ts's own doc comment), not a per-event contact -
                        no event-specific phone/email was supplied for this
                        listing, and none is invented here. */}
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                      <a
                        href={site.phone.href}
                        className="flex items-center gap-1.5 text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
                      >
                        <PhoneIcon />
                        {site.phone.display}
                      </a>
                      <a
                        href={`mailto:${site.email.admin2}`}
                        className="flex min-w-0 items-center gap-1.5 break-all text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
                      >
                        <MailIcon />
                        {site.email.admin2}
                      </a>
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-brand-600 shrink-0">
                  {e.dateLabel}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 border border-rule rounded-md bg-paper-2 p-6">
            <p className="text-ink-700 m-0">
              No exhibitions are currently scheduled. Check back soon, or get in touch to enquire
              about hosting your own exhibition at the Exhibition Centre.
            </p>
            <div className="mt-4">
              <ButtonLink href="/contact" variant="secondary">
                Enquire About Hosting
              </ButtonLink>
            </div>
            <BuildNote question="CQ-55">
              No upcoming exhibition schedule has been supplied by ACDRI yet - dates, names and
              organisers for this section have been requested.
            </BuildNote>
          </div>
        )}
      </Section>

      <Section tone="white">
        <h2>Types Of Exhibition</h2>
        <p className="mt-4 text-ink-700">
          All {expoTypes.length} categories are bookable at the Exhibition Centre. Pick one to
          start a request with it pre-selected.
        </p>
        {/* Each category carries the live site's own illustration for it.
            They are category art, not photographs of the hall itself - the
            Dental Expo tile is a dental surgery - so they are decorative
            and the link text is the only thing announced. The image is
            inside the anchor so the whole tile is one target. */}
        <ul className="mt-8 card-grid gap-4 list-none m-0 p-0">
          {expoTypes.map((t) => {
            const tile = expoTile(t)
            return (
              <li key={t}>
                <a
                  href={`/hall-booking/book?venue=exhibition-centre&expo=${encodeURIComponent(t)}`}
                  className="group flex flex-col h-full bg-white border border-rule rounded-md overflow-hidden no-underline transition-colors duration-150 hover:border-brand-600"
                >
                  {tile && (
                    <Image
                      src={tile.src}
                      alt=""
                      width={tile.width}
                      height={tile.height}
                      sizes="(min-width: 1280px) 22vw, (min-width: 768px) 33vw, 100vw"
                      className="block w-full h-auto aspect-[3/2] object-cover border-b border-rule"
                    />
                  )}
                  <span className="flex items-center flex-1 min-h-11 px-4 py-3 text-[15.5px] text-ink-900 group-hover:text-brand-600">
                    {t}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </Section>
    </PendingPage>
  )
}
