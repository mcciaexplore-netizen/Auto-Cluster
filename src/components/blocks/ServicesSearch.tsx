'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'
import type { EquipmentCategory } from '@/lib/types'

interface SearchFacility {
  slug: string
  name: string
  navLabel: string
  category?: EquipmentCategory
}

interface SearchEquipment {
  slug: string
  name: string
  category: EquipmentCategory
}

interface SearchCategory {
  id: EquipmentCategory
  label: string
}

/** A linkable result that isn't a facility or equipment page — e.g. Venue
 * hire, which routes to the hall-booking flow rather than /services/:slug. */
interface ExtraLink {
  key: string
  href: string
  label: string
  meta: string
  /** Extra search terms beyond the label itself. */
  terms?: string[]
}

interface Result {
  href: string
  label: string
  meta: string
  key: string
}

/**
 * ACDRI staff and visitors both use the department shorthand from
 * RESPONSIBLE PERSONS DATA.pdf (RPT, PPF, ENV, RPL, EV) rather than the
 * published facility names, so a plain substring match against "name"
 * wouldn't find "Rubber and Polymer Testing Lab" for someone who types
 * "RPL". These are extra search terms layered onto the matching text, not
 * replacements for it.
 */
const CATEGORY_ALIASES: Partial<Record<EquipmentCategory, string[]>> = {
  prototype: ['ppf'],
  'rapid-prototyping': ['rpt'],
  environmental: ['env'],
  'rubber-polymer': ['rpl'],
  battery: ['ev'],
}

const FACILITY_ALIASES: Record<string, string[]> = {
  'nabl-scope': ['nabl', 'accreditation', 'scope of accreditation'],
}

export function ServicesSearch({
  facilities,
  equipment,
  categories,
  extraLinks = [],
}: {
  facilities: SearchFacility[]
  equipment: SearchEquipment[]
  categories: SearchCategory[]
  extraLinks?: ExtraLink[]
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const blurTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const categoryLabel = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c.label]))
    return (id?: EquipmentCategory) => (id ? byId.get(id) : undefined)
  }, [categories])

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const facilityMatches: Result[] = facilities
      .filter((f) => {
        const haystack = [
          f.name,
          f.navLabel,
          categoryLabel(f.category),
          ...(f.category ? (CATEGORY_ALIASES[f.category] ?? []) : []),
          ...(FACILITY_ALIASES[f.slug] ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(q)
      })
      .map((f) => ({
        href: `/services/${f.slug}`,
        label: f.name,
        meta: categoryLabel(f.category) ?? 'Facility',
        key: `facility-${f.slug}`,
      }))

    const extraMatches: Result[] = extraLinks
      .filter((x) => [x.label, ...(x.terms ?? [])].join(' ').toLowerCase().includes(q))
      .map((x) => ({ href: x.href, label: x.label, meta: x.meta, key: `extra-${x.key}` }))

    const equipmentMatches: Result[] = equipment
      .filter((e) => {
        const haystack = [e.name, categoryLabel(e.category), ...(CATEGORY_ALIASES[e.category] ?? [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(q)
      })
      .map((e) => ({
        href: `/services/${e.slug}`,
        label: e.name,
        meta: categoryLabel(e.category) ?? 'Equipment',
        key: `equipment-${e.slug}`,
      }))

    // Facilities and other top-level destinations (e.g. Venue hire) first —
    // almost always a more useful landing spot than a single machine when
    // both match.
    return [...facilityMatches, ...extraMatches, ...equipmentMatches].slice(0, 8)
  }, [query, facilities, equipment, extraLinks, categoryLabel])

  return (
    <div className="relative max-w-md">
      <label htmlFor="services-search" className="sr-only">
        Search services and equipment
      </label>
      <input
        id="services-search"
        type="search"
        value={query}
        placeholder="Search — NABL scope, EV labs, RPL labs…"
        autoComplete="off"
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls="services-search-results"
        aria-autocomplete="list"
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          // Clicking a result fires blur before click — give the click a
          // moment to register before the list disappears under it.
          blurTimeout.current = setTimeout(() => setOpen(false), 150)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setQuery('')
            setOpen(false)
          }
        }}
        className="w-full min-h-11 px-3.5 py-2.5 bg-white rounded-md border border-rule-strong text-[15px] text-ink-900 transition-colors duration-150 hover:border-ink-400 focus:border-brand-600 focus:outline-none"
      />

      {open && query.trim() !== '' && (
        <ul
          id="services-search-results"
          role="listbox"
          className="absolute z-10 mt-1.5 w-full bg-white rounded-md border border-rule shadow-[var(--shadow-hover)] list-none m-0 p-1.5 max-h-80 overflow-y-auto"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-[14px] text-ink-500">No matches for &ldquo;{query}&rdquo;.</li>
          ) : (
            results.map((r) => (
              <li key={r.key}>
                <Link
                  href={r.href}
                  role="option"
                  onClick={() => {
                    clearTimeout(blurTimeout.current)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded px-3 py-2 no-underline',
                    'text-ink-900 hover:bg-paper-2',
                  )}
                >
                  <span className="text-[14.5px]">{r.label}</span>
                  <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] uppercase text-ink-400">
                    {r.meta}
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
