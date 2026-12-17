
import { cn } from '@/lib/cn'
import { stripHonorific } from '@/lib/people'
import type { ImageRef } from '@/lib/types'
import type { OrgPerson } from '@/content/orgChart'
import { Avatar } from './Avatar'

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
