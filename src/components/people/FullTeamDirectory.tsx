'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { stripHonorific } from '@/lib/people'
import type { OrgPerson } from '@/content/orgChart'

/**
 * The "Full Team Directory" section on /about/whos-who: one searchable,
 * department-filterable table covering every person on the page, grouped by
 * department. A client component (filtering/search need state) embedded in
 * that otherwise-server page — see its own `'use client'` boundary.
 */

export interface DirectorySection {
  id: string
  title: string
  shortLabel: string
  people: OrgPerson[]
  /** That department's own senior manager/head — the fallback phone/email
   * for anyone in it with no direct line of their own, not a department
   * label used by this component directly. */
  seniorContact: OrgPerson
}

function UserIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
      <circle cx="10" cy="6.5" r="3.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 17c1-3.5 4-5 6.5-5s5.5 1.5 6.5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function BriefcaseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
      <rect x="2.5" y="6.5" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.5 10.5h15" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={cn('size-3.5 shrink-0', className)} aria-hidden="true">
      <path
        d="M4 3h3l1.5 4-2 1.5a9 9 0 0 0 4.5 4.5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A14 14 0 0 1 3 4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={cn('size-3.5 shrink-0', className)} aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="m3.5 5.5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="m17 17-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function matchesQuery(person: OrgPerson, query: string): boolean {
  const q = query.toLowerCase()
  return person.name.toLowerCase().includes(q) || person.title.toLowerCase().includes(q)
}

export function FullTeamDirectory({ sections }: { sections: DirectorySection[] }) {
  const [active, setActive] = useState('all')
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const q = query.trim()
    return sections
      .filter((s) => active === 'all' || s.id === active)
      .map((s) => ({ ...s, people: q ? s.people.filter((p) => matchesQuery(p, q)) : s.people }))
      .filter((s) => s.people.length > 0)
  }, [sections, active, query])

  const totalShown = visible.reduce((sum, s) => sum + s.people.length, 0)

  return (
    <div>
      {/* `h2`/`p` get a global `max-width` (28ch / 66ch) with no auto
          margins — `text-center` alone only centres each element's text
          inside its own now-narrower-than-the-section box, which still
          sits flush left; `mx-auto` centres the box itself. */}
      <h2 className="mx-auto text-center">Full Team Directory</h2>
      <p className="mx-auto mt-4 text-center text-ink-700">
        Every name on this page, grouped by department: designation, phone and email.
      </p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
          {[{ id: 'all', shortLabel: 'All' }, ...sections.map((s) => ({ id: s.id, shortLabel: s.shortLabel }))].map(
            (chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActive(chip.id)}
                aria-pressed={active === chip.id}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors duration-150',
                  active === chip.id
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-rule bg-white text-ink-700 hover:border-brand-400 hover:text-brand-600',
                )}
              >
                {chip.shortLabel}
              </button>
            ),
          )}
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search by name or role</span>
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">
            <SearchIcon />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or role"
            className="w-full rounded-full border border-rule bg-white py-2 pl-10 pr-4 text-[14.5px] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-ink-500">
          No one matches &ldquo;{query}&rdquo;. Try a different name, role or department.
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-rule shadow-[0_4px_16px_rgba(16,24,40,0.08)]">
          <table className="w-full table-fixed border-collapse text-[14.5px] max-sm:table-auto">
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[32%]" />
              <col className="w-[40%]" />
            </colgroup>
            <thead className="max-sm:hidden">
              <tr className="bg-brand-700 text-left text-white">
                <th className="px-5 py-4 text-[14.5px] font-semibold">
                  <span className="flex items-center gap-2">
                    <UserIcon />
                    Name
                  </span>
                </th>
                <th className="px-5 py-4 text-[14.5px] font-semibold">
                  <span className="flex items-center gap-2">
                    <BriefcaseIcon />
                    Designation
                  </span>
                </th>
                <th className="px-5 py-4 text-[14.5px] font-semibold">
                  <span className="flex items-center gap-2">
                    <PhoneIcon className="size-4" />
                    Contact
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.flatMap((section) => [
                // Only when "All" is active — once a single department chip
                // is picked, its name is already the active chip, so a
                // second in-table repeat of the same label is redundant.
                active === 'all' && (
                  <tr key={`${section.id}-label`} className="bg-brand-50">
                    <th
                      colSpan={3}
                      className="px-5 py-2 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700"
                    >
                      {section.title}
                    </th>
                  </tr>
                ),
                ...section.people.map((person, idx) => {
                  // No direct line of their own (mostly technicians/jr.
                  // technicians, per the org chart) — route through the
                  // department's own senior contact instead of a bare "—",
                  // labelled so it reads as "reach them via," not as a
                  // number invented for this person.
                  const phone = person.phone ?? section.seniorContact.phone
                  const email = person.email ?? section.seniorContact.email
                  const borrowed = !person.phone || !person.email
                  return (
                    <tr
                      key={`${section.id}-${person.name}`}
                      className={cn(
                        'border-t border-rule transition-colors hover:bg-brand-50',
                        idx % 2 === 1 && 'bg-paper-2',
                        'max-sm:mx-2 max-sm:mb-3 max-sm:flex max-sm:flex-col max-sm:gap-1.5 max-sm:rounded-lg max-sm:border max-sm:bg-white max-sm:py-3 max-sm:shadow-[0_1px_2px_rgba(16,24,40,0.05)]',
                      )}
                    >
                      <td className="px-5 py-3.5 align-top font-semibold text-ink-900 max-sm:block max-sm:px-4 max-sm:py-0">
                        {stripHonorific(person.name)}
                      </td>
                      <td className="px-5 py-3.5 align-top text-[13.5px] uppercase tracking-[0.04em] text-ink-500 max-sm:block max-sm:px-4 max-sm:py-0">
                        {person.title}
                      </td>
                      <td className="px-5 py-3.5 align-top max-sm:block max-sm:px-4 max-sm:py-0">
                        {phone || email ? (
                          <div className="flex flex-col gap-1">
                            {phone && (
                              <a
                                href={`tel:${phone}`}
                                className="flex items-center gap-2 text-[13.5px] text-brand-700 no-underline hover:text-brand-600"
                              >
                                <PhoneIcon />
                                {phone}
                              </a>
                            )}
                            {email && (
                              <a
                                href={`mailto:${email}`}
                                className="flex items-center gap-2 text-[13.5px] text-brand-700 no-underline hover:text-brand-600"
                              >
                                <MailIcon />
                                <span className="break-all">{email}</span>
                              </a>
                            )}
                            {borrowed && (
                              <span className="text-[11px] text-ink-400">
                                via {stripHonorific(section.seniorContact.name)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-ink-400">—</span>
                        )}
                      </td>
                    </tr>
                  )
                }),
              ])}
            </tbody>
          </table>
          <p className="border-t border-rule bg-paper-2 px-5 py-2 text-[12.5px] text-ink-500">
            Showing {totalShown} {totalShown === 1 ? 'person' : 'people'}
            {active !== 'all' || query ? ' matching the current filter' : ''}.
          </p>
        </div>
      )}
    </div>
  )
}
