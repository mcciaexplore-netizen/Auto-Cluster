import Link from 'next/link'
import type { Equipment } from '@/lib/types'
import { categories } from '@/content/equipment'
import { formatRupees } from '@/content/rates'
import { site } from '@/content/site'
import { Container, Section } from '@/components/ui/Section'
import { SpecTable, StandardList } from '@/components/ui/SpecTable'
import { Figure } from '@/components/ui/Figure'
import { ButtonLink } from '@/components/ui/Button'

/**
 * The equipment-kind half of `/services/[slug]` — formerly
 * `equipment/[slug]/page.tsx`.
 *
 * The spec table shows its correction trail: corrected values lead, the
 * published value is cited beneath. See DESIGN_DIRECTION.md §4.
 */
export function EquipmentDetail({ item }: { item: Equipment }) {
  const category = categories.find((c) => c.id === item.category)

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description: item.summary,
    ...(item.make && { brand: { '@type': 'Brand', name: item.make } }),
    ...(item.model && { model: item.model }),
    category: category?.label,
  }

  return (
    <>
      <div className="bg-white border-b border-rule">
        <Container className="py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap list-none m-0 p-0 font-mono text-[11px] tracking-[0.08em] text-ink-400">
              <li>
                <Link href="/services" className="text-ink-400 no-underline hover:text-brand-800 hover:underline">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/services?category=${item.category}`}
                  className="text-ink-400 no-underline hover:text-brand-800 hover:underline"
                >
                  {category?.label}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink-700">
                {item.name}
              </li>
            </ol>
          </nav>

          {/* Large uncropped photograph, with all machine details alongside it. */}
          <div className={item.image ? 'grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-start' : 'min-w-0'}>
            {item.image && (
              <Figure
                image={item.image}
                className="w-full min-w-0"
                sizes="(min-width: 1024px) 60vw, 100vw"
                priority
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-start gap-3 mb-2">
                {item.isAccredited && (
                  <span className="font-mono text-[10.5px] tracking-[0.08em] text-brand-600 border border-brand-600 rounded-sm px-2 py-1">
                    {site.accreditation.nabl}
                  </span>
                )}
              </div>

              <h1 className="text-[clamp(32px,3.4vw,56px)] [overflow-wrap:anywhere]">{item.name}</h1>

              {(item.make || item.model) && (
                <p className="mt-2 font-mono text-[15px] text-ink-500">
                  {[item.make, item.model, item.machineType].filter(Boolean).join(' · ')}
                </p>
              )}

              <p className="mt-3 text-[18px] text-ink-500 max-w-[58ch]">{item.summary}</p>
              <div className="mt-6">
                <h2 className="sr-only">Specification</h2>
                <SpecTable
                  specs={item.specs}
                  caption="Specification · as verified against source"
                  className="[&_th]:py-2.5 [&_td]:py-2.5 [&>div]:mt-4 [&>div]:pt-3"
                />
              </div>
            </div>
          </div>
          {item.rate && (
            <div className="mt-6 border border-rule rounded-md bg-white p-6 shadow-[var(--shadow-card)]">
              <h3 className="text-[19px] m-0">Rate</h3>
              <p className="mt-2 text-[28px] font-display font-semibold text-brand-800 tabular-nums">
                {formatRupees(item.rate.min)} – {formatRupees(item.rate.max)}
                <span className="ml-2 text-[14px] font-normal text-ink-500">{item.rate.uom}</span>
              </p>
              <p className="mt-2 text-[14px] text-ink-500 m-0">
                MSME rate to OEM / Tier 1-2 rate — MCCIA members receive a further 10% discount.
                See the <Link href="/hall-booking/rate-card" className="text-brand-800 underline underline-offset-2">rate card</Link> for conditions.
              </p>
              <div className="mt-4">
                <ButtonLink href={`/contact?machine=${item.slug}`}>Enquire</ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </div>

      {(item.applications.length > 0 || item.standards.length > 0) && (
        <Section tone="white" compact>
          <div className={item.standards.length > 0 ? 'grid gap-10 md:grid-cols-2' : 'grid gap-10'}>
            {item.applications.length > 0 && (
              <div>
                <h2 className="text-[24px]">Applications</h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 list-none m-0 p-0">
                  {item.applications.map((a) => (
                    <li
                      key={a}
                      className="min-w-0 border border-rule rounded-md p-4 font-poppins text-[16px] font-medium leading-relaxed text-brand-800"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.standards.length > 0 && (
              <div>
                <h2 className="text-[24px]">Test standards</h2>
                <div className="mt-4">
                  <StandardList standards={item.standards} />
                </div>
              </div>
            )}
          </div>
        </Section>
      )}

      <Section tone="accent" compact>
        <h2 className="text-[26px]">Enquire about the {item.name}</h2>
        <p className="mt-3 text-[16px] text-ink-700">
          Tell us about your sample or part and we will confirm suitability, turnaround and
          cost.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/contact?machine=${item.slug}`}>Enquire about this machine</ButtonLink>
          {item.isAccredited && (
            <ButtonLink href="/services/nabl-scope" variant="secondary">
              Download NABL scope
            </ButtonLink>
          )}
        </div>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </>
  )
}
