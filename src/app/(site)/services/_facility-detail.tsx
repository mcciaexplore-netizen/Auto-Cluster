import Link from 'next/link'
import Image from 'next/image'
import type { Facility } from '@/lib/types'
import { getServiceEquipmentByCategory } from '@/content/service-catalog'
import { rateCardHrefFor } from '@/content/equipment'
import { site } from '@/content/site'
import { facilitySeniorContact, teamForFacility } from '@/content/orgChart'
import { facilityHeroImages, facilityPhotos } from '@/content/images'
import { PageHero, Prose, Section } from '@/components/ui/Section'
import { CardImage, Figure } from '@/components/ui/Figure'
import { GroupedStandardList, StandardList } from '@/components/ui/SpecTable'
import { ButtonLink } from '@/components/ui/Button'
import { BuildNote } from '@/components/blocks/BuildNote'
import { CentreShowcase } from '@/components/services/CentreShowcase'
import { NablScopeSearch } from '@/components/services/NablScopeSearch'
import { PersonList } from '@/components/people/PeopleDirectory'
import { cn } from '@/lib/cn'
import styles from './service.module.css'

/** The facility-kind half of `/services/[slug]` - formerly `facilities/[slug]/page.tsx`. */
export function FacilityDetail({ facility }: { facility: Facility }) {
  const machines = facility.category ? getServiceEquipmentByCategory(facility.category) : []
  const rateCardHref = facility.category ? rateCardHrefFor(facility.category) : undefined
  const enhanced = Boolean(facility.category)
  const photos = facilityPhotos[facility.slug] ?? []
  // Sourced from content/orgChart.ts - the same Who's Who data as
  // /about/whos-who - rather than this page's own name-only roster, so
  // every member here carries a real designation, email and phone.
  const team = teamForFacility(facility.slug)
  // Same borrowed-contact fallback /about/whos-who's table applies per
  // department, so a team member with no direct line of their own (mostly
  // technicians) shows "their head's phone/email, via <head>" here too,
  // instead of going blank the way this section used to.
  const teamFallbackContact = facilitySeniorContact(facility.slug)
  const standards = [
    ...new Set([
      ...machines.flatMap((m) => m.standards),
      ...(facility.tests?.flatMap((t) => t.standards ?? []) ?? []),
    ]),
  ].sort()

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: facility.name,
    description: facility.summary,
    areaServed: 'Pune',
    provider: { '@type': 'Organization', name: site.name },
  }

  return (
    <>
      <div className={enhanced ? styles.hero : undefined}>
        <PageHero
          eyebrow={facility.isAccredited ? site.accreditation.nabl : 'Service'}
          title={facility.h1}
          subtitle={facility.h2}
          image={facilityHeroImages[facility.slug]}
          short
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* The QR poster (client feedback items 28/29) now sits beside
                "Send an enquiry" rather than replacing it - either path should
                reach the form, not force a choice between them. When the QR's
                own destination is confirmed (`enquiryQrHref`), the card is a
                real link to it too, not just a printable image. */}
            <ButtonLink href={`/contact?facility=${facility.slug}`}>Send An Enquiry</ButtonLink>
            {facility.enquiryQr &&
              (() => {
                const qrCard = (
                  <>
                    <div className="relative size-36 shrink-0 overflow-hidden rounded bg-paper-2">
                      <Image
                        src={facility.enquiryQr.src}
                        alt={facility.enquiryQr.alt}
                        fill
                        sizes="144px"
                        className="object-contain"
                      />
                    </div>
                    <span className="flex flex-col">
                      <span className="text-[14px] font-semibold text-ink-900">Prefer to scan?</span>
                      <span className="text-[13.5px] text-ink-500 max-w-[20ch]">
                        {facility.enquiryQrCaption ?? 'Scan the code to open the same form on your phone'}
                      </span>
                    </span>
                  </>
                )
                const cardCls =
                  'flex items-center gap-3 rounded-lg border border-rule bg-white px-4 py-3'
                return facility.enquiryQrHref ? (
                  <a
                    href={facility.enquiryQrHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(cardCls, 'no-underline transition-colors hover:border-brand-400')}
                  >
                    {qrCard}
                  </a>
                ) : (
                  <div className={cardCls}>{qrCard}</div>
                )
              })()}
            {facility.registerUrl && (
              <ButtonLink href={facility.registerUrl} variant="secondary">
                Register Here
              </ButtonLink>
            )}
            {machines.length > 0 && (
              <ButtonLink href={`/services?category=${facility.category}#equipment`} variant="secondary">
                {/* A small grid glyph, so this reads as "browse a filtered list"
                    rather than as a second call-to-action competing with "Send
                    an enquiry" right next to it. */}
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
                  <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
                  <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
                  <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
                  <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
                </svg>
                {machines.length} machines
              </ButtonLink>
            )}
          </div>
        </PageHero>
      </div>

      {facility.pendingCapture && (
        <BuildNote variant="banner" question="CQ-67">
          This page is awaiting a verbatim capture from the live site and copy
          confirmation from ACDRI.
        </BuildNote>
      )}

      {facility.isShowcase && <CentreShowcase facility={facility} />}

      {!facility.isShowcase && facility.intro.length > 0 && (
        <Section tone="white">
          <h2>About Our {facility.name}</h2>
          {enhanced ? (
            <div className={cn('mt-5', styles.aboutCopy)}>
              {/* Preserve the section's original height while widening visible copy. */}
              <div aria-hidden="true" className={styles.copyMeasure}>
                <Prose paragraphs={facility.intro} />
              </div>
              <Prose wide paragraphs={facility.intro} />
            </div>
          ) : (
            <Prose className="mt-5" paragraphs={facility.intro} />
          )}
        </Section>
      )}

      {!facility.isShowcase && photos.length > 0 && (
        <Section tone="white">
          <h2 className="text-[23px]">Photos</h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 list-none m-0 p-0">
            {photos.map((photo) => (
              <li key={photo.src}>
                <Figure image={photo} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* The "Capabilities" section (chamber-type chips etc.) was removed
          from every service page on request - client feedback item 8. */}

      {machines.length > 0 && (
        <Section>
          <h2>Equipment</h2>
          <p className="mt-4 text-ink-700">
            Every machine has a full specification page with make, model, capacity and
            applicable standards.
          </p>
          {/* Fixed column tracks keep centered incomplete rows the same card size. */}
          <ul
            className={
              enhanced ? cn('mt-8', styles.equipmentGrid) : 'mt-8 flex flex-wrap justify-center gap-4 list-none m-0 p-0'
            }
          >
            {machines.map((m) => (
              <li key={m.slug} className={enhanced ? styles.equipmentCard : 'grow basis-[16.25rem] max-w-[23rem]'}>
                <Link
                  href={`/services/${m.slug}`}
                  className="group block h-full bg-white rounded-md p-5 no-underline shadow-[var(--shadow-card)] transition-shadow duration-150 hover:shadow-[var(--shadow-hover)]"
                >
                  {m.image && <CardImage image={{ ...m.image, alt: '' }} bleed="-mx-5 -mt-5 rounded-t-md" />}

                  <span className="block mt-1 font-display font-semibold text-[18px] leading-tight text-brand-600">
                    {m.name}
                  </span>
                  {m.make && (
                    <span className="block mt-1 font-mono text-[13px] text-ink-400">
                      {[m.make, m.model].filter(Boolean).join(' · ')}
                    </span>
                  )}
                  <span className="block mt-2 text-[14.5px] leading-snug text-ink-500">{m.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {!facility.isShowcase && facility.sections && facility.sections.length > 0 && (
        <Section>
          <div className="grid gap-10 md:grid-cols-2">
            {facility.sections.map((sec) => (
              <div key={sec.title}>
                <h2 className="text-[21px]">{sec.title}</h2>
                {sec.subtitle && <p className="mt-2 text-[15.5px] text-ink-600">{sec.subtitle}</p>}
                <ul className="mt-4 flex flex-col gap-2 list-none m-0 p-0">
                  {sec.items.map((item) => (
                    <li key={item} className="relative pl-6 text-ink-700 text-[16px]">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[0.62em] w-2.5 h-px bg-rule-strong"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {facility.tests && facility.tests.length > 0 && (
        <Section tone="white">
          <h2>Tests Conducted At Auto Cluster</h2>
          <p className="mt-4 text-ink-700">
            {facility.tests.reduce((n, t) => n + t.body.length, 0)} tests across{' '}
            {facility.tests.length} categories, each with the applicable standard where it is
            on record.
          </p>

          <div className="mt-8">
            <NablScopeSearch tests={facility.tests} />
          </div>
        </Section>
      )}

      {standards.length > 0 && (
        <Section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2>Standards We Test To</h2>
            <p className="text-[14.5px] text-ink-500 m-0 max-w-none">
              {standards.length} {standards.length === 1 ? 'standard' : 'standards'} on record
              {facility.isAccredited && (
                <>
                  {' '}
                  ·{' '}
                  <span className="font-mono text-[13px] text-brand-700">
                    {site.accreditation.nabl} ({site.accreditation.nablCertificate})
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="mt-5">
            {standards.length > 6 ? (
              <GroupedStandardList standards={standards} />
            ) : (
              <StandardList standards={standards} />
            )}
          </div>
          <BuildNote question="CQ-53">
            Twenty of the thirty machine records carry no standards in the source material.
            The list above is what is currently on record.
          </BuildNote>
        </Section>
      )}

      {!facility.isShowcase && facility.industries.length > 0 && (
        <Section tone="white">
          <h2 className="text-[23px]">Industries We Serve</h2>
          <ul className={enhanced ? cn('mt-5', styles.pointsGrid) : 'mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3 list-none m-0 p-0'}>
            {facility.industries.map((i) => (
              <li key={i} className="relative pl-6 text-ink-700 text-[16px]">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[0.62em] w-2.5 h-px bg-rule-strong"
                />
                {i}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {facility.projects && facility.projects.length > 0 && (
        <Section>
          <h2 className="text-[23px]">Special Projects Undertaken</h2>
          <ul className={enhanced ? cn('mt-5', styles.pointsGrid) : 'mt-5 flex flex-col gap-3 list-none m-0 p-0'}>
            {facility.projects.map((p) => (
              <li key={p} className="relative pl-6 text-ink-700 text-[16px] max-w-[66ch]">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[0.62em] w-2.5 h-px bg-rule-strong"
                />
                {p}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {team.length > 0 && (
        <Section tone="white">
          <h2 className="text-[23px]">Meet The Team</h2>
          <p className="mt-3 text-ink-700 max-w-[66ch]">
            The people behind {facility.name}, with their direct email and phone number.
          </p>
          {/* One team is one person for several facilities - a single-column
              list has nowhere to go but a narrow, left-aligned card on a
              full-width section. Two or more side by side instead, so the
              row fills the width instead of leaving it blank next to one
              narrow column. */}
          {team.length > 1 ? (
            // `sm` avatars here, not the list's own `md` default - a large
            // team (PPF's is ten) in a grid of one-person cards means ten
            // avatars on screen at once, where the default size reads as
            // needlessly heavy repeated ten times over.
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((person) => (
                <PersonList
                  key={person.name}
                  people={[person]}
                  avatarSize="sm"
                  fallbackContact={teamFallbackContact}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 max-w-[42rem]">
              <PersonList people={team} fallbackContact={teamFallbackContact} />
            </div>
          )}
        </Section>
      )}

      <Section tone="accent">
        <h2 className="text-[25px]">Talk To The {facility.name} Team</h2>
        <p className="mt-3 text-ink-700">
          Tell us about your part or sample and we will confirm suitability, turnaround and{' '}
          {rateCardHref ? (
            <Link href={rateCardHref} className="text-brand-800">
              cost
            </Link>
          ) : (
            'cost'
          )}
          .
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/contact?facility=${facility.slug}`}>Send An Enquiry</ButtonLink>
          <ButtonLink href={site.phone.href} variant="secondary">
            Call {site.phone.display}
          </ButtonLink>
        </div>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  )
}
