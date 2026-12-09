import type { Metadata } from 'next'
import {
  rateCardEffectiveFrom,
  rateConditions,
  rateDepartmentLabels,
  ratesByDepartment,
  formatRupees,
  hallRates,
  hallRatesPeriod,
} from '@/content/rates'
import { PageHero, Section } from '@/components/ui/Section'
import type { RateLine } from '@/lib/types'
import { RateCardSearch } from '@/components/hall-booking/RateCardSearch'

export const metadata: Metadata = {
  title: 'Auto Cluster: Testing, Machining and 3D Printing',
  description: 'Environmental testing, rubber and polymer testing, rapid prototyping and VMC machining at Auto Cluster, Pune.',
  robots: { index: false, follow: false },
}

const departments = Object.keys(rateDepartmentLabels) as RateLine['department'][]

const rateGroups = departments
  .map((dept) => ({ key: dept, title: rateDepartmentLabels[dept], items: ratesByDepartment(dept) }))
  .filter((group) => group.items.length > 0)

/**
 * /hall-booking/k4x92pzq
 *
 * Deliberately not at a "rate-card"/"cost"-named URL, and `noindex`ed above -
 * the user's own instruction was to keep this page out of search results for
 * those terms. Linked to only from within the site (VenueSummaryCard,
 * equipment.ts's rateCardHrefFor, and the "Cost" word on the About page's
 * "Why Choose Auto Cluster?" card, which points at this page's own `#halls`
 * section); not in sitemap.ts for the same reason.
 *
 * Published figures, from the signed "Core Operation Rate On Web" sheet
 * (effective 16 Oct 2026) - not an "Enquire" placeholder. See src/content/rates.ts
 * for provenance.
 */
export default function RateCardPage() {
  return (
    <>
      <PageHero
        eyebrow="Rates"
        title="Rate Card"
        subtitle={`Published rates, effective ${new Date(rateCardEffectiveFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. MSME and OEM / Tier 1-2 pricing shown below; MCCIA members receive a further discount.`}
      />

      <Section>
        <h2 className="sr-only">Operations by Department</h2>
        <RateCardSearch groups={rateGroups} />
      </Section>

      <Section tone="white">
        <h2 className="text-[23px]">Conditions</h2>
        <ol className="mt-5 flex flex-col gap-3 list-none m-0 p-0">
          {rateConditions.map((c, i) => (
            <li key={c} className="flex gap-4 text-[16px] text-ink-700 max-w-[66ch]">
              <span className="font-mono text-[13px] text-ink-400 tabular-nums shrink-0 pt-1">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{c}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="halls">
        <h2 className="text-[23px]">Hall, Auditorium, Training Hall and Meeting Room Rates</h2>
        <p className="mt-3 text-[15px] text-ink-500">
          {`Applicable ${new Date(hallRatesPeriod.from).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} – ${new Date(hallRatesPeriod.to).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. GST additional on all rates below.`}
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {hallRates.map((h) => (
            <div key={h.facility} className="border border-rule rounded-md bg-white p-5">
              <h3 className="text-[17px] font-display font-semibold m-0">{h.facility}</h3>
              <p className="mt-1 text-[13.5px] text-ink-500">
                {[h.area, h.capacity && `Capacity ${h.capacity}`, h.features].filter(Boolean).join(' · ')}
              </p>
              <ul className="mt-3 flex flex-col gap-1.5 list-none m-0 p-0">
                {h.tiers.map((t) => (
                  <li key={t.label} className="flex items-baseline justify-between text-[15px]">
                    <span className="text-ink-700">{t.label}</span>
                    <span className="font-semibold tabular-nums">{formatRupees(t.rate)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
