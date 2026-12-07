'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/cn'
import { site } from '@/content/site'
import type { EquipmentCategory } from '@/lib/types'

interface SearchFacility {
  slug: string
  name: string
  navLabel: string
  summary?: string
  category?: EquipmentCategory
  isAccredited?: boolean
  capabilities?: string[]
  tests?: { name: string; standards?: string[] }[]
}

interface SearchEquipment {
  slug: string
  name: string
  category: EquipmentCategory
  make?: string
  model?: string
  machineType?: string
  summary?: string
  isAccredited?: boolean
  standards?: string[]
  applications?: string[]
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
  group: 'services' | 'equipment'
  isAccredited?: boolean
}

/**
 * ACDRI staff and visitors both use the department shorthand from
 * RESPONSIBLE PERSONS DATA.pdf (RPT, PPF, ENV, RPL, EV) rather than the
 * published service names, so a plain substring match against "name"
 * wouldn't find "Rubber and Polymer Testing Lab" for someone who types
 * "RPL". These are extra search terms layered onto the matching text, not
 * replacements for it.
 */
const CATEGORY_ALIASES: Partial<Record<EquipmentCategory, string[]>> = {
  prototype: ['ppf'],
  'rapid-prototyping': ['rpt', '3d printing', 'additive'],
  environmental: ['env'],
  'rubber-polymer': ['rpl'],
  battery: ['ev'],
}

const FACILITY_ALIASES: Record<string, string[]> = {
  'nabl-scope': ['nabl', 'accreditation', 'scope of accreditation', 'iso 17025'],
}

const NABL_SEARCH_TERMS = [
  'nabl',
  site.accreditation.nabl,
  site.accreditation.nablCertificate,
  'iso 17025',
  '17025',
]

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedText({ text, tokens }: { text: string; tokens: string[] }) {
  if (tokens.length === 0) return <>{text}</>
  const pattern = [...tokens]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|')
  const regex = new RegExp(`(${pattern})`, 'gi')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, i) =>
        tokens.some((t) => part.toLowerCase() === t) ? (
          <mark
            key={i}
            className="bg-brand-100 text-brand-900 rounded-xs px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export function ServicesSearch({
  facilities,
  equipment,
  categories,
  extraLinks = [],
  className,
}: {
  facilities: SearchFacility[]
  equipment: SearchEquipment[]
  categories: SearchCategory[]
  extraLinks?: ExtraLink[]
  className?: string
}) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const blurTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const categoryLabel = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c.label]))
    return (id?: EquipmentCategory) => (id ? byId.get(id) : undefined)
  }, [categories])

  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query],
  )

  const { serviceResults, equipmentResults, flatResults } = useMemo(() => {
    if (tokens.length === 0) {
      return { serviceResults: [] as Result[], equipmentResults: [] as Result[], flatResults: [] as Result[] }
    }

    const matchesAll = (haystack: string) => tokens.every((t) => haystack.includes(t))

    const facilityMatches: Result[] = facilities
      .filter((f) => {
        const haystack = [
          f.name,
          f.navLabel,
          f.summary,
          categoryLabel(f.category),
          ...(f.category ? (CATEGORY_ALIASES[f.category] ?? []) : []),
          ...(FACILITY_ALIASES[f.slug] ?? []),
          ...(f.isAccredited ? NABL_SEARCH_TERMS : []),
          ...(f.capabilities ?? []),
          ...(f.tests?.flatMap((t) => [t.name, ...(t.standards ?? [])]) ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return matchesAll(haystack)
      })
      .map((f) => ({
        href: `/services/${f.slug}`,
        label: f.name,
        meta: categoryLabel(f.category) ?? 'Service',
        key: `facility-${f.slug}`,
        group: 'services' as const,
        isAccredited: f.isAccredited,
      }))

    const extraMatches: Result[] = extraLinks
      .filter((x) => matchesAll([x.label, ...(x.terms ?? [])].join(' ').toLowerCase()))
      .map((x) => ({
        href: x.href,
        label: x.label,
        meta: x.meta,
        key: `extra-${x.key}`,
        group: 'services' as const,
      }))

    const eqMatches: Result[] = equipment
      .filter((e) => {
        const haystack = [
          e.name,
          e.make,
          e.model,
          e.machineType,
          e.summary,
          categoryLabel(e.category),
          ...(CATEGORY_ALIASES[e.category] ?? []),
          ...(e.isAccredited ? NABL_SEARCH_TERMS : []),
          ...(e.standards ?? []),
          ...(e.applications ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return matchesAll(haystack)
      })
      .map((e) => ({
        href: `/services/${e.slug}`,
        label: e.name,
        meta: [e.make, e.model].filter(Boolean).join(' · ') || categoryLabel(e.category) || 'Equipment',
        key: `equipment-${e.slug}`,
        group: 'equipment' as const,
        isAccredited: e.isAccredited,
      }))

    const topServices = [...facilityMatches, ...extraMatches].slice(0, 5)
    const topEquipment = eqMatches.slice(0, 5)

    return {
      serviceResults: topServices,
      equipmentResults: topEquipment,
      flatResults: [...topServices, ...topEquipment],
    }
  }, [tokens, facilities, equipment, extraLinks, categoryLabel])

  useEffect(() => {
    setActiveIndex(-1)
  }, [query])

  const activeItem = activeIndex >= 0 ? flatResults[activeIndex] : undefined
  const showDropdown = open && tokens.length > 0

  function selectResult(result: Result) {
    clearTimeout(blurTimeout.current)
    setOpen(false)
    setActiveIndex(-1)
    router.push(result.href)
  }

  return (
    <div className={cn('relative w-full max-w-xl', className)}>
      <label htmlFor="services-search" className="sr-only">
        Search services, machines, and test standards
      </label>

      <div className="relative">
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
          ref={inputRef}
          id="services-search"
          type="text"
          value={query}
          placeholder="Search services, machines, standards, or NABL no. (e.g. VMC, ISO, NABLT0926MH19496)…"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="services-search-results"
          aria-autocomplete="list"
          aria-activedescendant={activeItem ? activeItem.key : undefined}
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
              setActiveIndex(-1)
              return
            }
            if (!showDropdown || flatResults.length === 0) return

            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIndex((prev) => (prev + 1) % flatResults.length)
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIndex((prev) => (prev <= 0 ? flatResults.length - 1 : prev - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              const target = flatResults[activeIndex >= 0 ? activeIndex : 0]
              if (target) selectResult(target)
            }
          }}
          className="w-full min-h-12 pl-10 pr-10 py-2.5 bg-white rounded-lg border border-rule shadow-[var(--shadow-card)] text-[15.5px] text-ink-900 placeholder:text-ink-400 transition-all duration-150 hover:border-rule-strong focus:border-brand-600 focus:shadow-[var(--shadow-hover)] focus:outline-none"
        />

        {query !== '' && (
          <button
            type="button"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('')
              setActiveIndex(-1)
              setOpen(true)
              inputRef.current?.focus()
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-400 hover:bg-paper-2 hover:text-ink-900 transition-colors"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
              <path
                d="M12 4L4 12M4 4l8 8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id="services-search-results"
          role="listbox"
          className="absolute z-20 mt-2 w-full bg-white rounded-lg border border-rule shadow-[var(--shadow-hover)] p-2 max-h-96 overflow-y-auto"
        >
          {flatResults.length === 0 ? (
            <p className="px-3 py-2.5 text-[15px] text-ink-500 m-0">
              No matches for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {serviceResults.length > 0 && (
                <SearchResultGroup
                  title="Services"
                  results={serviceResults}
                  flatResults={flatResults}
                  activeIndex={activeIndex}
                  tokens={tokens}
                  onHover={setActiveIndex}
                  onSelect={() => {
                    clearTimeout(blurTimeout.current)
                    setOpen(false)
                  }}
                />
              )}

              {equipmentResults.length > 0 && (
                <SearchResultGroup
                  title="Equipment"
                  divided={serviceResults.length > 0}
                  results={equipmentResults}
                  flatResults={flatResults}
                  activeIndex={activeIndex}
                  tokens={tokens}
                  onHover={setActiveIndex}
                  onSelect={() => {
                    clearTimeout(blurTimeout.current)
                    setOpen(false)
                  }}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SearchResultGroup({
  title,
  divided = false,
  results,
  flatResults,
  activeIndex,
  tokens,
  onHover,
  onSelect,
}: {
  title: string
  divided?: boolean
  results: Result[]
  flatResults: Result[]
  activeIndex: number
  tokens: string[]
  onHover: (index: number) => void
  onSelect: () => void
}) {
  return (
    <div className={cn(divided && 'border-t border-rule pt-2')}>
      <div className="px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-brand-600">
        {title}
      </div>
      <ul className="list-none m-0 p-0">
        {results.map((r) => {
          const idx = flatResults.findIndex((item) => item.key === r.key)
          const isActive = idx === activeIndex
          return (
            <li key={r.key}>
              <Link
                id={r.key}
                href={r.href}
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => onHover(idx)}
                onClick={onSelect}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-md px-3 py-2 no-underline transition-colors',
                  isActive ? 'bg-brand-50 text-brand-900' : 'text-ink-900 hover:bg-paper-2',
                )}
              >
                <span className="text-[15px] min-w-0 truncate">
                  <HighlightedText text={r.label} tokens={tokens} />
                </span>
                <span className="shrink-0 flex items-center gap-2">
                  {r.isAccredited && (
                    <span className="font-mono text-[10.5px] tracking-[0.06em] uppercase text-brand-600 border border-brand-600/40 rounded-sm px-1.5 py-0.5">
                      NABL
                    </span>
                  )}
                  <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-400">
                    {r.meta}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
