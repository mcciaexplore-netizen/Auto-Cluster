import type { Metadata } from 'next'
import Link from 'next/link'
import { primaryCatalog } from '@/content/service-catalog'
import { categories, equipment, getEquipmentByCategory } from '@/content/equipment'
import { facilities as allFacilities } from '@/content/facilities'
import { serviceIdForCategory } from '@/content/services'
import { facilityPhotos, serviceTiles } from '@/content/images'
import { Container, PageHero, Section } from '@/components/ui/Section'
import { ServiceCard } from '@/components/ui/Card'
import { StandardList } from '@/components/ui/SpecTable'
import { CardImage } from '@/components/ui/Figure'
import { ServicesSearch } from '@/components/blocks/ServicesSearch'
import type { EquipmentCategory } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Services — Facilities and Equipment in Pune',
  description:
    'Environmental testing, NABL-accredited rubber and polymer testing, VMC machining, rapid prototyping, metrology, design, skill development and incubation, plus the full 30-machine equipment catalogue, at Auto Cluster, Chinchwad.',
}

/**
 * /services — the merged Facilities + Equipment hub.
 *
 * Formerly two routes (`/facilities`, `/equipment`): the facility-level
 * grid below is unchanged from the old `/facilities` hub, and the
 * machine catalogue below it is unchanged from the old `/equipment`
 * catalogue (same category filter chips, same `?category=` convention) —
 * merged onto one URL under one nav item.
 */
export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const active = categories.find((c) => c.id === category)?.id as EquipmentCategory | undefined

  const shown = active
    ? equipment.filter((e) => e.category === active || e.alsoIn?.includes(active))
    : equipment

  const facilities = primaryCatalog.filter((s) => s.kind === 'facility')

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Infrastructure MSMEs cannot justify buying alone"
        subtitle="Testing, machining, prototyping and metrology under one roof in Chinchwad, with NABL ISO/IEC 17025:2017 accreditation on the laboratories — plus the full equipment catalogue, machine by machine."
      />

      <Section tone="glow">
        <h2 className="sr-only">All facilities</h2>
        <ServicesSearch
          facilities={allFacilities}
          equipment={equipment}
          categories={categories}
          extraLinks={[
            {
              key: 'venue-hire',
              href: '/hall-booking',
              label: 'Venue hire',
              meta: 'Hall booking',
              terms: [
                'exhibition centre',
                'auditorium',
                'training & seminar hall',
                'training seminar hall',
                'book a hall',
                'hall hire',
              ],
            },
          ]}
        />
        {/* Breathing room before the grid below. */}
        <div className="h-5" aria-hidden="true" />
        {/* `items-start`, against `card-grid`'s own default stretch: not
            every card below has a photo (a few still have neither an
            isometric equipment figure nor a facilityPhotos entry of their
            own). Stretched to match a row-mate that does have one, a
            photo-less card was mostly blank interior below the "View
            facility" link. Left to their own height instead, each card is
            only as tall as what it actually has to show.

            `gridAutoRows: 'auto'` overrides `card-grid`'s own `1fr` rows —
            that rule makes every row match the tallest row (by design,
            elsewhere, to avoid a short orphan card), but here it stretched
            the short image-less row's *track* to match the tall image row
            above it. `items-start` kept the cards themselves short, so that
            stretch became a large blank gap before the footer instead of a
            stretched card. */}
        <ul
          className="card-grid items-start gap-5 list-none m-0 p-0"
          style={{ gridAutoRows: 'auto' }}
        >
          {facilities.map((f) => {
            const machines = f.category ? getEquipmentByCategory(f.category) : []
            const data = [
              ...(machines.length ? [{ label: 'Machines', value: String(machines.length) }] : []),
              ...(f.tests ? [{ label: 'Test methods', value: String(f.tests.length) }] : []),
            ]
            return (
              <li key={f.slug}>
                <ServiceCard
                  href={`/services/${f.slug}`}
                  title={f.name}
                  description={f.summary}
                  eyebrow={categories.find((c) => c.id === f.category)?.label}
                  image={(f.category ? serviceTiles[f.category] : undefined) ?? facilityPhotos[f.slug]?.[0]}
                  badge={f.isAccredited ? 'NABL 17025' : undefined}
                  data={data}
                />
              </li>
            )
          })}
        </ul>
      </Section>

      {/* Filters are links, not JS — the catalogue works with scripting off.
          `id="equipment"` is the anchor nav's "Equipment catalogue" link
          (`/services#equipment`) jumps to, from both the mega menu and the
          footer. */}
      <div id="equipment" className="bg-white border-b border-rule">
        <Container className="py-5">
          <nav aria-label="Filter equipment by category">
            <ul className="flex flex-wrap gap-2 list-none m-0 p-0">
              <li>
                <FilterChip href="/services" active={!active}>
                  All {equipment.length}
                </FilterChip>
              </li>
              {categories.map((c) => {
                const count = equipment.filter(
                  (e) => e.category === c.id || e.alsoIn?.includes(c.id),
                ).length
                return (
                  <li key={c.id} className="flex items-center gap-1.5">
                    <FilterChip href={`/services?category=${c.id}`} active={active === c.id}>
                      {c.label} {count}
                    </FilterChip>
                    {/* Every category's own direct line to the enquiry form,
                        pre-scoped to its service — filtering the list still
                        just narrows what's shown; this is for the visitor
                        who already knows they want, say, rubber & polymer
                        testing and would rather not filter, scan, then find
                        the enquiry link at the bottom of the page. */}
                    <Link
                      href={`/contact?service=${serviceIdForCategory(c.id) ?? 'general'}`}
                      className="inline-flex items-center min-h-11 px-3 rounded-md border border-rule font-mono text-[11px] tracking-[0.06em] uppercase text-brand-800 no-underline hover:border-brand-600 hover:bg-paper-2"
                    >
                      Enquire
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </Container>
      </div>

      <Section>
        <h2 className="sr-only">Equipment</h2>

        {/* flex-wrap, not card-grid: the catalogue's count varies by filter
            and rarely divides evenly into a full row — `card-grid`'s auto-fit
            columns are fixed for the whole grid, so a short last row left
            empty column tracks behind it. `grow` lets a short row's cards
            widen to fill it, and `justify-center` centres whatever growth
            can't close (the max-width cap below stops a lone card from
            stretching the full row width) instead of leaving it stranded on
            the left. */}
        <ul className="flex flex-wrap justify-center gap-5 list-none m-0 p-0">
          {shown.map((item) => {
            const incomplete = item.specs.some((s) => s.flag?.kind === 'missing')
            return (
              <li key={item.slug} className="grow basis-[16.25rem] max-w-[23rem]">
                <Link
                  href={`/services/${item.slug}`}
                  className="group h-full bg-white rounded-md p-6 flex flex-col gap-3 no-underline shadow-[var(--shadow-card)] transition-shadow duration-150 hover:shadow-[var(--shadow-hover)]"
                >
                  {/* The machine, so the catalogue can be scanned by eye as
                      well as by make and model. Decorative here: the name and
                      the make sit directly beneath it, so the alt text would
                      be read out twice. */}
                  {item.image && (
                    <CardImage image={{ ...item.image, alt: '' }} bleed="-mx-6 -mt-6 rounded-t-md" />
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-ink-400">
                      {categories.find((c) => c.id === item.category)?.label}
                    </span>
                    {item.isAccredited && (
                      <span className="font-mono text-[10px] tracking-[0.08em] text-brand-600 border border-brand-600 rounded-sm px-1.5 py-0.5 shrink-0">
                        NABL
                      </span>
                    )}
                  </div>

                  <h3 className="text-[19px] leading-tight">{item.name}</h3>

                  {(item.make || item.model) && (
                    <p className="font-mono text-[12.5px] text-ink-500 m-0">
                      {[item.make, item.model].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  <p className="text-[14px] leading-snug text-ink-500 m-0">{item.summary}</p>

                  {item.standards.length > 0 && <StandardList standards={item.standards.slice(0, 3)} />}

                  {incomplete && (
                    <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-warning">
                      Specifications pending
                    </span>
                  )}

                  <span className="mt-auto pt-2 text-sm font-semibold text-brand-800 group-hover:underline underline-offset-4">
                    View specification <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>

        {shown.length === 0 && (
          <p className="text-ink-500">
            No machines in this category yet.{' '}
            <Link href="/services" className="text-brand-800">
              View all equipment
            </Link>
            .
          </p>
        )}
      </Section>
    </>
  )
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        'inline-flex items-center min-h-11 px-4 rounded-md border font-mono text-[12px] tracking-[0.06em] uppercase no-underline transition-colors duration-150 ' +
        (active
          ? 'bg-brand-600 text-white border-brand-600'
          : 'bg-white text-ink-700 border-rule hover:border-brand-600 hover:text-brand-600')
      }
    >
      {children}
    </Link>
  )
}
