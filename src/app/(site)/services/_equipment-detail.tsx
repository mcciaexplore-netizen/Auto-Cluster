import Link from 'next/link'
import type { Equipment } from '@/lib/types'
import { categories, rateCardHrefFor } from '@/content/equipment'
import { site } from '@/content/site'
import { Container, Section } from '@/components/ui/Section'
import { SpecTable, StandardList } from '@/components/ui/SpecTable'
import { Figure } from '@/components/ui/Figure'
import { ButtonLink } from '@/components/ui/Button'

/**
 * The equipment-kind half of `/services/[slug]` - formerly
 * `equipment/[slug]/page.tsx`.
 *
 * The spec table shows its correction trail: corrected values lead, the
 * published value is cited beneath. See DESIGN_DIRECTION.md §4.
 */
export function EquipmentDetail({ item }: { item: Equipment }) {
  const category = categories.find((c) => c.id === item.category)
  const rateCardHref = rateCardHrefFor(item.category)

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
          {/* Large uncropped photograph, with all machine details alongside it. */}
          <div className={item.image ? 'grid gap-8 lg:gap-10 lg:grid-cols-[42fr_58fr] lg:items-start' : 'min-w-0'}>
            {item.image && (
              <Figure
                image={item.image}
                className="w-full min-w-0 [&>div:first-child]:rounded-[14px]"
                imageClassName="max-h-[78vh] w-auto mx-auto object-contain rounded-[14px]"
                sizes="(min-width: 1024px) 42vw, 100vw"
                priority
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                {category && (
                  <span className="font-mono text-[11.5px] tracking-[0.1em] uppercase text-ink-400">
                    {category.label}
                  </span>
                )}
                {item.isAccredited && (
                  <span className="font-mono text-[11.5px] tracking-[0.08em] text-brand-600 border border-brand-600 rounded-sm px-2 py-1">
                    {site.accreditation.nabl}
                  </span>
                )}
              </div>

              <h1 className="text-[clamp(32px,3.2vw,48px)] [overflow-wrap:anywhere]">{item.name}</h1>

              {(item.make || item.model) && (
                <p className="mt-2 font-mono text-[16px] text-ink-500">
                  {[item.make, item.model, item.machineType].filter(Boolean).join(' · ')}
                </p>
              )}

              <p className="mt-3 text-[18px] leading-relaxed text-ink-500 max-w-[58ch]">{item.summary}</p>
              <div className="mt-7">
                <h2 className="sr-only">Specification</h2>
                <SpecTable specs={item.specs} caption="Specification · as verified against source" />
              </div>
            </div>
          </div>
        </Container>
      </div>

      {(item.applications.length > 0 || item.standards.length > 0) && (
        <Section tone="white" compact>
          <div className={item.standards.length > 0 ? 'grid gap-10 md:grid-cols-2' : 'grid gap-10'}>
            {item.applications.length > 0 && (
              <div>
                <h2 className="text-[25px]">Applications</h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 list-none m-0 p-0">
                  {item.applications.map((a) => (
                    <li
                      key={a}
                      className="min-w-0 border border-rule rounded-[14px] p-4 font-poppins text-[17px] font-medium leading-relaxed text-brand-800"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.standards.length > 0 && (
              <div>
                <h2 className="text-[25px]">Test Standards</h2>
                <div className="mt-4">
                  <StandardList standards={item.standards} />
                </div>
              </div>
            )}
          </div>
        </Section>
      )}

      <Section tone="accent" compact>
        <h2 className="text-[27px]">Enquire About the {item.name}</h2>
        <p className="mt-3 text-[17px] text-ink-700 sm:whitespace-nowrap">
          Tell us about your sample or part and we will confirm suitability, turnaround and{' '}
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
