'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { stripHonorific } from '@/lib/people'
import type { ImageRef } from '@/lib/types'
import type { OrgPerson } from '@/content/orgChart'
import { Avatar } from './Avatar'

export interface PeopleGroup {
  dept: string
  members: OrgPerson[]
}

export interface PeopleCategory {
  id: string
  /** Filter-chip label and section eyebrow. */
  label: string
  heading: string
  /** The department head(s) this category anchors on — shown as a highlighted card above the roster. */
  heads?: OrgPerson[]
  groups: PeopleGroup[]
  /** The Leadership category only: rendered as a featured MD card + a medium tier instead of head-anchor + compact rows. */
  featured?: boolean
}

function matches(person: OrgPerson, query: string): boolean {
  const q = query.toLowerCase()
  return person.name.toLowerCase().includes(q) || person.title.toLowerCase().includes(q)
}

/** A category after search has narrowed its heads/groups — `null` once nothing in it still matches. */
function filterCategory(category: PeopleCategory, query: string): PeopleCategory | null {
  if (!query) return category
  const heads = category.heads?.filter((p) => matches(p, query))
  const groups = category.groups
    .map((g) => ({ ...g, members: g.members.filter((p) => matches(p, query)) }))
    .filter((g) => g.members.length > 0)
  if ((heads?.length ?? 0) === 0 && groups.length === 0) return null
  return { ...category, heads, groups }
}

/** Role + (for rank-and-file rows) the small department tag it belongs to, separated from the name so rank reads as a distinct visual layer rather than more name-coloured text. */
function RoleTag({ title, dept, className }: { title: string; dept?: string; className?: string }) {
  return (
    // A plain inline span, not `inline-flex`: flex items default to
    // `min-width: auto`, which refuses to shrink the long department names
    // below their single-line width — the tag just overflowed its card
    // instead of wrapping. Plain inline content wraps normally at the
    // card's own width.
    <span
      className={cn('block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500', className)}
    >
      {title}
      {dept && <span className="text-ink-400"> · {dept}</span>}
    </span>
  )
}

/** Phone/email, hidden until the card is hovered or focused — so the roster reads as names first, with contact detail one interaction away rather than printed on every row. */
function ContactReveal({ person }: { person: OrgPerson }) {
  if (!person.email && !person.phone) return null
  return (
    <div className="mt-2 flex flex-col gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
      {person.phone && (
        <a href={`tel:${person.phone}`} className="text-[13px] text-ink-500 hover:text-brand-600 no-underline">
          {person.phone}
        </a>
      )}
    </div>
  )
}

function PersonName({ person, size }: { person: OrgPerson; size: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'text-[15px]', md: 'text-[17px]', lg: 'text-[21px]' }
  const name = stripHonorific(person.name)
  // font-display, no font-semibold: this read as noticeably heavier/bolder
  // than the footer's own links, which carry no weight class at all (plain
  // 400). Same family (font-display and the footer's default body font are
  // both DM Sans under the hood — see globals.css), now the same weight too.
  return person.email ? (
    <a
      href={`mailto:${person.email}`}
      className={cn('font-display leading-snug text-ink-900 no-underline hover:text-brand-600 hover:underline underline-offset-2', sizes[size])}
    >
      {name}
    </a>
  ) : (
    <span className={cn('font-display leading-snug text-ink-900', sizes[size])}>{name}</span>
  )
}

/** A compact roster row — technicians and executives, who don't need a full card to be legible. */
function PersonRow({ person, dept }: { person: OrgPerson; dept?: string }) {
  return (
    <li className="group flex items-start gap-3 rounded-md border border-rule bg-white p-3 focus-within:ring-2 focus-within:ring-brand-400">
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0">
        <PersonName person={person} size="sm" />
        <div className="mt-0.5">
          <RoleTag title={person.title} dept={dept} />
        </div>
        <ContactReveal person={person} />
      </div>
    </li>
  )
}

/** A department head or senior-leadership card — larger, and set apart with a tinted ground so it reads as the anchor of the group below it. `center` is for a lone head card spanning the full row width, where a left-pinned avatar+name block would otherwise sit oddly far from the card's center. */
function AnchorCard({
  person,
  size = 'md',
  photo,
  center,
}: {
  person: OrgPerson
  size?: 'md' | 'lg'
  photo?: ImageRef
  center?: boolean
}) {
  return (
    <div
      className={cn(
        'group flex h-full flex-col items-start gap-3 rounded-lg border border-rule bg-paper-2 p-5 focus-within:ring-2 focus-within:ring-brand-400 sm:flex-row sm:items-center',
        center && 'sm:justify-center',
      )}
    >
      <Avatar name={person.name} photo={photo} size={size === 'lg' ? 'lg' : 'md'} />
      <div className="min-w-0">
        <PersonName person={person} size={size === 'lg' ? 'lg' : 'md'} />
        <div className="mt-1">
          <RoleTag title={person.title} />
        </div>
        <div className="mt-2 flex flex-col gap-0.5">
          {person.phone && (
            <a href={`tel:${person.phone}`} className="text-[13.5px] text-ink-500 hover:text-brand-600 no-underline">
              {person.phone}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export function PeopleDirectory({
  categories,
  photos = {},
}: {
  categories: PeopleCategory[]
  /** Portraits on file, keyed by `OrgPerson.name` exactly as it appears in the category data — almost always empty; only the Managing Director has a confirmed one. */
  photos?: Record<string, ImageRef>
}) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<string>('all')

  const visible = useMemo(() => {
    return categories
      .filter((c) => active === 'all' || c.id === active)
      .map((c) => filterCategory(c, query.trim()))
      .filter((c): c is PeopleCategory => c !== null)
  }, [categories, active, query])

  return (
    <div className="flex flex-col gap-10">
      {/* Sticky under the masthead (--header-h), not the viewport top, so it
          never slides under the nav bar as the page scrolls. */}
      <div className="sticky top-[var(--header-h)] z-40 -mx-[var(--page-gutter)] border-b border-rule bg-white/95 px-[var(--page-gutter)] py-4 backdrop-blur-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {[{ id: 'all', label: 'All' }, ...categories.map((c) => ({ id: c.id, label: c.label }))].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActive(chip.id)}
                aria-pressed={active === chip.id}
                className={cn(
                  'font-mono text-[12px] uppercase tracking-[0.08em] rounded-full border px-4 py-2 transition-colors',
                  active === chip.id
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'border-rule text-ink-600 hover:border-brand-400 hover:text-brand-600',
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Search by name or role</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or role"
              className="w-full rounded-full border border-rule bg-white px-4 py-2 text-[14.5px] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </label>
        </div>
      </div>

      {visible.length === 0 && (
        <p className="text-ink-500">No one matches &ldquo;{query}&rdquo;. Try a different name or role.</p>
      )}

      {visible.map((category) =>
        category.featured ? (
          <div key={category.id} className="flex flex-col gap-6">
            <h2 className="font-mono text-[14px] uppercase tracking-[0.1em] text-ink-400">{category.label}</h2>
            {/* One uniform grid, the MD included at the same AnchorCard size
                as everyone else — the MD used to get its own wide 1.3fr
                column (size="lg") next to a separate, narrower 2fr grid for
                the rest, so that card came out noticeably bigger than the
                other three instead of reading as one even row. */}
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
              {category.groups[0]?.members.map((person) => (
                <li key={person.name}>
                  <AnchorCard person={person} photo={photos[person.name]} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div key={category.id} className="flex flex-col gap-6 border-t border-rule pt-10">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-brand-400">{category.label}</p>
              <h2 className="mt-1 font-display font-semibold text-[25px] text-ink-900">{category.heading}</h2>
            </div>

            {category.heads && category.heads.length > 0 && (
              <ul className={cn('grid gap-5 list-none m-0 p-0', category.heads.length > 1 && 'sm:grid-cols-2')}>
                {category.heads.map((head) => (
                  // A lone head's card used to stay full-width (the grid has
                  // nothing to split it against) with just its *content*
                  // centred inside that width — a wide, short bar with a
                  // name floating in the middle of a lot of empty card
                  // background on both sides. mx-auto + max-w-xl shrinks the
                  // card itself too, so it reads as one compact card sitting
                  // in the centre of the row instead.
                  <li key={head.name} className={category.heads!.length === 1 ? 'mx-auto w-full max-w-xl' : undefined}>
                    <AnchorCard
                      person={head}
                      photo={photos[head.name]}
                      center={category.heads!.length === 1}
                    />
                  </li>
                ))}
              </ul>
            )}

            {category.groups.some((g) => g.members.length > 0) && (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
                {category.groups.flatMap((g) =>
                  g.members.map((person) => <PersonRow key={person.name} person={person} dept={g.dept} />),
                )}
              </ul>
            )}
          </div>
        ),
      )}
    </div>
  )
}
