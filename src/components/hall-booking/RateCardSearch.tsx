'use client'

import { useInPageFilter, type FilterGroup } from '@/components/blocks/useInPageFilter'
import { formatRupees } from '@/content/rates'
import type { RateLine } from '@/lib/types'

/** Client half of /hall-booking/k4x92pzq - the page (a Server Component)
 * only passes plain rate-line data in; this owns the search box + tables. */
export function RateCardSearch({ groups }: { groups: FilterGroup<RateLine>[] }) {
  const { query, setQuery, filtered } = useInPageFilter(groups, (line) => `${line.process} ${line.uom}`)

  return (
    <div className="flex flex-col gap-10">
      <SearchBox
        value={query}
        onChange={setQuery}
        label="Search rate card by process, department, or unit"
        placeholder="Search by process, department or unit (e.g. UTM, EV, per sample)…"
      />

      {query.trim() !== '' && filtered.length === 0 ? (
        <p className="text-[15px] text-ink-500">No matches for &ldquo;{query}&rdquo;.</p>
      ) : (
        filtered.map(({ group, items }) => (
          <section key={group.key} id={group.key}>
            <h3 className="text-[21px]">{group.title}</h3>
            <div className="mt-4 overflow-x-auto border border-rule rounded-md bg-white">
              <table className="w-full text-[14.5px] border-collapse max-sm:text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left">
                    <th className="px-2 py-2.5 sm:px-4 font-semibold">Machine / Process</th>
                    <th className="px-2 py-2.5 sm:px-4 font-semibold">Unit</th>
                    <th className="px-2 py-2.5 sm:px-4 font-semibold text-right">MSME</th>
                    <th className="px-2 py-2.5 sm:px-4 font-semibold text-right">OEM / Tier 1-2</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((line) => (
                    <tr key={line.process} className="border-b border-rule last:border-0">
                      <td className="px-2 py-2.5 sm:px-4">{line.process}</td>
                      <td className="px-2 py-2.5 sm:px-4 text-ink-500">{line.uom}</td>
                      <td className="px-2 py-2.5 sm:px-4 text-right tabular-nums">
                        {line.min === 0 && line.max === 0 ? 'N/A' : formatRupees(line.min)}
                      </td>
                      <td className="px-2 py-2.5 sm:px-4 text-right tabular-nums">
                        {line.min === 0 && line.max === 0 ? 'N/A' : formatRupees(line.max)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}
    </div>
  )
}

export function SearchBox({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  label: string
  placeholder: string
}) {
  return (
    <div className="relative max-w-xl">
      <label htmlFor="in-page-filter" className="sr-only">
        {label}
      </label>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400"
      >
        <path
          d="M14.5 14.5L18 18M16.25 9.625a6.625 6.625 0 1 1-13.25 0 6.625 6.625 0 0 1 13.25 0Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <input
        id="in-page-filter"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full min-h-12 pl-10 pr-4 py-2.5 bg-white rounded-lg border border-rule shadow-[var(--shadow-card)] text-[15.5px] text-ink-900 placeholder:text-ink-400 transition-all duration-150 hover:border-rule-strong focus:border-brand-600 focus:shadow-[var(--shadow-hover)] focus:outline-none"
      />
    </div>
  )
}
