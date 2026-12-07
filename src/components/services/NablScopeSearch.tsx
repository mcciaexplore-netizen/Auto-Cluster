'use client'

import { useInPageFilter, type FilterGroup } from '@/components/blocks/useInPageFilter'
import { StandardList } from '@/components/ui/SpecTable'
import { SearchBox } from '@/components/hall-booking/RateCardSearch'
import type { TestMethod } from '@/lib/types'

/** Client half of the NABL Scope facility page's test list — the page (a
 * Server Component) only passes plain `TestMethod[]` data in; this owns the
 * search box and switches between the collapsed-by-default accordion (no
 * search active) and an open, filtered list (search active). */
export function NablScopeSearch({ tests }: { tests: TestMethod[] }) {
  const groups: FilterGroup<string>[] = tests.map((test) => ({
    key: test.name,
    title: test.name,
    items: test.body,
  }))
  const byKey = new Map(tests.map((test) => [test.name, test]))

  const { query, setQuery, filtered, isFiltering } = useInPageFilter(groups, (line) => line)

  return (
    <div className="flex flex-col gap-8">
      <SearchBox
        value={query}
        onChange={setQuery}
        label="Search the NABL scope by test, material or standard"
        placeholder="Search by test, material or standard (e.g. plastic, ASTM D638, battery)…"
      />

      {query.trim() !== '' && filtered.length === 0 ? (
        <p className="text-[15px] text-ink-500">No matches for &ldquo;{query}&rdquo;.</p>
      ) : !isFiltering ? (
        <div>
          {filtered.map(({ group }) => {
            const test = byKey.get(group.key)!
            return (
              <details key={group.key} className="group border-b border-rule first:border-t">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none py-4 min-h-11">
                  <h3 className="text-solid text-[19px] m-0 text-ink-900 group-open:text-brand-600">
                    {test.name}{' '}
                    <span className="font-mono text-[13px] font-normal text-ink-400">
                      ({test.body.length})
                    </span>
                  </h3>
                  <span
                    aria-hidden="true"
                    className="shrink-0 font-mono text-ink-400 group-open:rotate-45 transition-transform duration-150"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-5 flex flex-col gap-3">
                  {test.body.map((p, i) => (
                    <p key={i} className="text-[16px] text-ink-700 m-0">
                      {p}
                    </p>
                  ))}
                  {test.standards && test.standards.length > 0 && (
                    <div className="pt-1">
                      <StandardList standards={test.standards} />
                    </div>
                  )}
                </div>
              </details>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {filtered.map(({ group, items }) => {
            const test = byKey.get(group.key)!
            return (
              <div key={group.key} className="border-b border-rule pb-5 last:border-0">
                <h3 className="text-solid text-[17px] text-brand-600">
                  {test.name}{' '}
                  <span className="font-mono text-[13px] font-normal text-ink-400">
                    ({items.length} of {test.body.length})
                  </span>
                </h3>
                <div className="mt-3 flex flex-col gap-3">
                  {items.map((p, i) => (
                    <p key={i} className="text-[16px] text-ink-700 m-0">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
