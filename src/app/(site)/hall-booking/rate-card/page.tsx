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

export const metadata: Metadata = {
  title: 'Rate Card — Testing, Machining and 3D Printing',
  description:
    'Published rates for environmental testing, rubber and polymer testing, rapid prototyping and VMC machining at Auto Cluster, Pune. MSME and OEM/Tier 1-2 pricing, effective 16 October 2026.',
}

const departments = Object.keys(rateDepartmentLabels) as RateLine['department'][]

/**
 * /hall-booking/rate-card
 *
 * Published figures, from the signed "Core Operation Rate On Web" sheet
 * (effective 16 Oct 2026) — not an "Enquire" placeholder. See src/content/rates.ts
 * for provenance.
 */
export default function RateCardPage() {
  return (
    <>
      <PageHero
        eyebrow="Rates"
        title="Rate card"
        subtitle={`Published rates, effective ${new Date(rateCardEffectiveFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. MSME and OEM / Tier 1-2 pricing shown below; MCCIA members receive a further discount.`}
      />

      <Section>
        <h2 className="sr-only">Operations by department</h2>

        <div className="flex flex-col gap-12">
          {departments.map((dept) => {
            const lines = ratesByDepartment(dept)
            if (lines.length === 0) return null
            return (
              <section key={dept} id={dept}>
                <h3 className="text-[20px]">{rateDepartmentLabels[dept]}</h3>
                <div className="mt-4 overflow-x-auto border border-rule rounded-md bg-white">
                  <table className="w-full text-[13.5px] border-collapse">
                    <thead>
                      <tr className="border-b border-rule text-left">
                        <th className="px-4 py-2.5 font-semibold">Machine / process</th>
                        <th className="px-4 py-2.5 font-semibold">Unit</th>
                        <th className="px-4 py-2.5 font-semibold text-right">MSME</th>
                        <th className="px-4 py-2.5 font-semibold text-right">OEM / Tier 1-2</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line) => (
                        <tr key={line.process} className="border-b border-rule last:border-0">
                          <td className="px-4 py-2.5">{line.process}</td>
                          <td className="px-4 py-2.5 text-ink-500">{line.uom}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatRupees(line.min)}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatRupees(line.max)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )
          })}
        </div>
      </Section>

      <Section tone="white">
        <h2 className="text-[22px]">Conditions</h2>
        <ol className="mt-5 flex flex-col gap-3 list-none m-0 p-0">
          {rateConditions.map((c, i) => (
            <li key={c} className="flex gap-4 text-[15px] text-ink-700 max-w-[66ch]">
              <span className="font-mono text-[12px] text-ink-400 tabular-nums shrink-0 pt-1">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{c}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <h2 className="text-[22px]">Hall, auditorium, training hall and meeting room rates</h2>
        <p className="mt-3 text-[14px] text-ink-500">
          {`Applicable ${new Date(hallRatesPeriod.from).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} – ${new Date(hallRatesPeriod.to).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. GST additional on all rates below.`}
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {hallRates.map((h) => (
            <div key={h.facility} className="border border-rule rounded-md bg-white p-5">
              <h3 className="text-[16px] font-display font-semibold m-0">{h.facility}</h3>
              <p className="mt-1 text-[12.5px] text-ink-500">
                {[h.area, h.capacity && `Capacity ${h.capacity}`, h.features].filter(Boolean).join(' · ')}
              </p>
              <ul className="mt-3 flex flex-col gap-1.5 list-none m-0 p-0">
                {h.tiers.map((t) => (
                  <li key={t.label} className="flex items-baseline justify-between text-[14px]">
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
