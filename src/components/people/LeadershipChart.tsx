import { cn } from '@/lib/cn'
import { stripHonorific } from '@/lib/people'
import { Avatar } from '@/components/people/Avatar'
import type { OrgPerson } from '@/content/orgChart'
import type { ImageRef } from '@/lib/types'

/**
 * The Leadership Team org chart on /about/whos-who — Managing Director at
 * the root, the three people who report to them directly below. No
 * interactivity needed (no expand/collapse — removed on request), so this
 * stays a plain server component like the rest of the page.
 */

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

/** One org-chart node — a thin colour-accent header strip above an avatar
 * (left) + name/designation/contact (right) row. `h-full` so every card in
 * a row matches the row's tallest card — without it, Amit Desai's longer
 * email (`business@…`, one line longer than his neighbours' once wrapped)
 * made only his card taller, throwing off the row's bottom alignment ("the
 * alignment is not proper"). The Managing Director's card (`top`) gets the
 * stronger accent colour and a larger avatar, nothing louder than that —
 * and less vertical padding than before, so it reads as a compact "title
 * card" rather than the tallest box on the page. */
function LeadershipCard({ person, photo, top = false }: { person: OrgPerson; photo?: ImageRef; top?: boolean }) {
  return (
    <div
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200',
        'shadow-[0_2px_6px_rgba(16,24,40,0.07)] hover:-translate-y-1 hover:shadow-[0_14px_28px_-8px_rgba(0,93,133,0.2)]',
        top ? 'border-brand-400' : 'border-brand-100 hover:border-brand-400',
      )}
    >
      <div aria-hidden="true" className={cn('h-1.5 w-full', top ? 'bg-brand-600' : 'bg-brand-400')} />
      <div className={cn('flex flex-1 items-center gap-7 px-9', top ? 'py-6' : 'py-9')}>
        <Avatar name={person.name} photo={photo} size={top ? 'lg' : 'md'} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[19px] font-semibold leading-snug text-ink-900">
            {stripHonorific(person.name)}
          </p>
          <span className="mt-2 inline-block rounded-full bg-brand-50 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-brand-700">
            {person.title}
          </span>
          <div className="mt-4 flex flex-col gap-2">
            {person.phone && (
              <a
                href={`tel:${person.phone}`}
                className="flex items-center gap-1.5 text-[14px] text-ink-600 no-underline hover:text-brand-600"
              >
                <PhoneIcon />
                {person.phone}
              </a>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}`}
                className="flex items-center gap-1.5 text-[14px] text-ink-600 no-underline hover:text-brand-600"
              >
                <MailIcon />
                <span className="break-all">{person.email}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LeadershipChart({
  managingDirector,
  managingDirectorPhoto,
  leadership,
}: {
  managingDirector: OrgPerson
  managingDirectorPhoto?: ImageRef
  leadership: OrgPerson[]
}) {
  return (
    <div className="mt-12 flex flex-col items-center">
      <div className="w-fit max-w-full">
        <LeadershipCard person={managingDirector} photo={managingDirectorPhoto} top />
      </div>
      <div aria-hidden="true" className="h-10 w-1 rounded-full bg-brand-400" />
      <div className="relative w-full max-w-[96rem]">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-0 left-[16.666%] right-[16.666%] h-1 rounded-full bg-brand-400"
        />
        <div className="grid grid-cols-1 gap-10 pt-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-20">
          {leadership.map((person) => (
            <div key={person.name} className="relative h-full">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute -top-8 left-1/2 h-8 w-1 -translate-x-1/2 rounded-full bg-brand-400"
              />
              <LeadershipCard person={person} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
