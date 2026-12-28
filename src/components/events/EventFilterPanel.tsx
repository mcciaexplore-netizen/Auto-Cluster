import type { ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'
import { eventsHref, type EventFilters } from '@/lib/events-view'

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[var(--radius-lg)] bg-paper-2 p-5">
      <h2 className="text-solid m-0 mb-4 font-display text-[20px] font-bold uppercase tracking-[0.02em] text-brand-600">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** A checkbox-looking row. Single choice, so it is a link: the filtered view is a shareable address and works without JavaScript. */
function CheckRow({ href, checked, children }: { href: string; checked: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={checked ? 'true' : undefined}
      className={cn(
        'flex min-h-11 items-center gap-3 rounded-sm px-1 text-[16px] no-underline transition-colors duration-150 hover:text-brand-800',
        checked ? 'font-semibold text-brand-800' : 'text-brand-600',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border-2',
          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-400 bg-white',
        )}
      >
        {checked && (
          <svg viewBox="0 0 12 12" fill="none" className="size-3">
            <path d="m2.5 6.2 2.2 2.2 4.8-4.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="min-w-0">{children}</span>
    </Link>
  )
}

function FilterBoxes({ filters, halls, tags }: { filters: EventFilters; halls: string[]; tags: string[] }) {
  const href = (patch: Partial<EventFilters>) => eventsHref({ ...filters, ...patch })
  const allPrograms = !filters.tag && !filters.free

  return (
    <div className="flex flex-col gap-5">
      {halls.length > 0 && (
        <Box title="Filter by">
          {/* Open on its own when a hall is already chosen, so the active filter is never hidden. */}
          <details className="group" open={Boolean(filters.hall)}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-display text-[16px] font-semibold text-brand-600 [&::-webkit-details-marker]:hidden">
              Hall Location
              <svg viewBox="0 0 10 10" fill="currentColor" className="size-2.5 transition-transform duration-150 group-open:rotate-90" aria-hidden="true">
                <path d="M2.5 1 8 5 2.5 9z" />
              </svg>
            </summary>
            <div className="mt-1 flex flex-col">
              <CheckRow href={href({ hall: null })} checked={!filters.hall}>
                All locations
              </CheckRow>
              {halls.map((hall) => (
                <CheckRow key={hall} href={href({ hall })} checked={filters.hall === hall}>
                  {hall}
                </CheckRow>
              ))}
            </div>
          </details>
        </Box>
      )}
      <Box title="Program tags">
        <div className="flex flex-col">
          <CheckRow href={href({ tag: null, free: false })} checked={allPrograms}>
            All Programs
          </CheckRow>
          <CheckRow href={href({ tag: null, free: true })} checked={filters.free}>
            Free
          </CheckRow>
          {tags.map((tag) => (
            <CheckRow key={tag} href={href({ tag, free: false })} checked={filters.tag === tag && !filters.free}>
              {tag}
            </CheckRow>
          ))}
        </div>
      </Box>
    </div>
  )
}

/**
 * The left filter column. On desktop it is always open; on a phone it is one
 * collapsed block so the cards stay the first thing on screen. Native
 * `<details>` does the collapsing - no client script needed.
 */
export function EventFilterPanel(props: { filters: EventFilters; halls: string[]; tags: string[] }) {
  return (
    <>
      <details className="rounded-[var(--radius-lg)] bg-paper-2 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center px-5 py-2 font-display text-[18px] font-bold uppercase text-brand-600">
          Filters
        </summary>
        <div className="px-3 pb-4">
          <FilterBoxes {...props} />
        </div>
      </details>
      <div className="hidden lg:block">
        <FilterBoxes {...props} />
      </div>
    </>
  )
}
