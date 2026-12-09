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
  /** The department head(s) this category anchors on - listed first, above the roster. */
  heads?: OrgPerson[]
  groups: PeopleGroup[]
  /** The Leadership category only: its one group has no `dept` tag, so it renders as a plain roster with no section label above it. */
  featured?: boolean
}

function matches(person: OrgPerson, query: string): boolean {
  const q = query.toLowerCase()
  return person.name.toLowerCase().includes(q) || person.title.toLowerCase().includes(q)
}

/** A category after search has narrowed its heads/groups - `null` once nothing in it still matches. */
function filterCategory(category: PeopleCategory, query: string): PeopleCategory | null {
  if (!query) return category
  const heads = category.heads?.filter((p) => matches(p, query))
  const groups = category.groups
    .map((g) => ({ ...g, members: g.members.filter((p) => matches(p, query)) }))
    .filter((g) => g.members.length > 0)
  if ((heads?.length ?? 0) === 0 && groups.length === 0) return null
  return { ...category, heads, groups }
}

function PersonName({ person }: { person: OrgPerson }) {
  const name = stripHonorific(person.name)
  // font-display, no font-semibold: this read as noticeably heavier/bolder
  // than the footer's own links, which carry no weight class at all (plain
  // 400). Same family (font-display and the footer's default body font are
  // both DM Sans under the hood - see globals.css), now the same weight too.
  return person.email ? (
    <a
      href={`mailto:${person.email}`}
      className="font-display text-[16px] leading-snug text-ink-900 no-underline hover:text-brand-600 hover:underline underline-offset-2"
    >
      {name}
    </a>
  ) : (
    <span className="font-display text-[16px] leading-snug text-ink-900">{name}</span>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <path
        d="M4 3h3l1.5 4-2 1.5a9 9 0 0 0 4.5 4.5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A14 14 0 0 1 3 4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="m3.5 5.5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <path
        d="M4 17V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v13M12 17v-6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6M2 17h16M6.5 6h2M6.5 9h2M6.5 12h2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Marks a group of rows below it as belonging to one department/office - the
 * same "building icon + small caps label" device the reference design (MSME's
 * own "our team" page) uses to group its roster without a card per section. */
function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-ink-400">
      <BuildingIcon />
      <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em]">{label}</span>
    </div>
  )
}

/** One row - a label/value layout (avatar in place of the reference's plain
 * text label column, since this roster keeps an avatar per person; name,
 * title and contact lines in the value column) rather than a bordered card.
 * No address line: this data has none, and none is added. */
function PersonRow({
  person,
  photo,
  avatarSize = 'md',
  fallbackContact,
}: {
  person: OrgPerson
  photo?: ImageRef
  /** 'lg' for a node that needs to read as the top of a hierarchy - the
      Managing Director's tree card on /about/whos-who. */
  avatarSize?: 'sm' | 'md' | 'lg'
  /** Who to borrow a phone/email from when `person` has no direct line of
      their own - e.g. a facility's department head. Same "via" fallback
      /about/whos-who's table already applies, so a team member who goes
      blank in one place doesn't go blank in the other. */
  fallbackContact?: OrgPerson
}) {
  const phone = person.phone ?? fallbackContact?.phone
  const email = person.email ?? fallbackContact?.email
  const borrowed = Boolean(fallbackContact) && (!person.phone || !person.email) && (phone || email) !== undefined
  return (
    <li className="group/row -mx-5 flex gap-4 rounded-md px-5 py-5 transition-colors hover:bg-paper-2">
      <Avatar name={person.name} photo={photo} size={avatarSize} />
      <div className="min-w-0 flex-1">
        <PersonName person={person} />
        <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
          {person.title}
        </span>
        {(phone || email) && (
          <div className="mt-2 flex flex-col gap-1">
            {phone && (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-2 text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
              >
                <PhoneIcon />
                {phone}
              </a>
            )}
            {email && (
              // break-all: an email has no spaces to wrap at, so the default
              // overflow-wrap left it overflowing (and visually clipped by
              // a neighbouring card) in a fixed-width tree node instead of
              // wrapping to a second line.
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
              >
                <MailIcon />
                <span className="break-all">{email}</span>
              </a>
            )}
            {borrowed && fallbackContact && (
              <span className="text-[11px] text-ink-400">via {stripHonorific(fallbackContact.name)}</span>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** Exported for reuse by any other "who's on this team" list (e.g. a single facility page's "Meet the team" section) that wants the same row styling without the full searchable directory around it. */
export function PersonList({
  people,
  photos = {},
  avatarSize,
  className,
  fallbackContact,
}: {
  people: OrgPerson[]
  photos?: Record<string, ImageRef>
  avatarSize?: 'sm' | 'md' | 'lg'
  /** Extra classes on the `<ul>` card itself - e.g. a thicker border for a
      tree node on /about/whos-who, where the card needs to read as a
      standalone box rather than one row among many. */
  className?: string
  /** Passed through to every row - see `PersonRow`'s own doc. */
  fallbackContact?: OrgPerson
}) {
  return (
    <ul
      className={cn(
        'list-none m-0 p-0 divide-y divide-rule rounded-md border border-rule bg-white px-5 py-2',
        className,
      )}
    >
      {people.map((person) => (
        <PersonRow
          key={person.name}
          person={person}
          photo={photos[person.name]}
          avatarSize={avatarSize}
          fallbackContact={fallbackContact}
        />
      ))}
    </ul>
  )
}

export function PeopleDirectory({
  categories,
  photos = {},
}: {
  categories: PeopleCategory[]
  /** Portraits on file, keyed by `OrgPerson.name` exactly as it appears in the category data - almost always empty; only the Managing Director has a confirmed one. */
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

      {visible.map((category) => (
        <div key={category.id} className="flex flex-col gap-6 border-t border-rule pt-10 first:border-t-0 first:pt-0">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-brand-400">{category.label}</p>
            <h2 className="mt-1 font-display font-semibold text-[25px] text-ink-900">{category.heading}</h2>
          </div>

          {category.heads && category.heads.length > 0 && (
            <div className="flex flex-col gap-3">
              <SectionLabel label={category.heads.length > 1 ? 'Department heads' : 'Department head'} />
              <PersonList people={category.heads} photos={photos} />
            </div>
          )}

          {category.groups
            .filter((g) => g.members.length > 0)
            .map((group) => (
              <div key={group.dept || '_'} className="flex flex-col gap-3">
                {group.dept && <SectionLabel label={group.dept} />}
                <PersonList people={group.members} photos={photos} />
              </div>
            ))}
        </div>
      ))}
    </div>
  )
}
