import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { PageHero, Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { EventCard } from '@/components/events/EventCard'
import { EventFilterPanel } from '@/components/events/EventFilterPanel'
import { ExhibitionTypes } from '@/components/events/ExhibitionTypes'
import { cn } from '@/lib/cn'
import { withAnnounced } from '@/lib/announced-events'
import { fetchEvents, type ErpEvent } from '@/lib/erp-events'
import {
  DEFAULT_FILTERS,
  eventKind,
  eventsHref,
  filterEvents,
  hallOptions,
  monthLabel,
  monthOptions,
  parseFilters,
  tagOptions,
  type EventFilters,
} from '@/lib/events-view'

export const metadata: Metadata = {
  title: 'Exhibitions, Training and Events in Pune',
  description:
    'Industry exhibitions, training programmes, workshops and seminars at Auto Cluster, Chinchwad, Pune. See what is coming up, or book the Exhibition Centre.',
  // Every filtered view is its own address; search engines should index one.
  alternates: { canonical: '/events' },
}

/** The line under the page title, written for whichever view is open. */
const SUMMARY: Record<EventFilters['kind'], string> = {
  exhibition:
    'Industry exhibitions at the Auto Cluster Exhibition Centre, Chinchwad, with two air-conditioned halls, an open display area and visitor parking. See what is coming up, revisit past shows, or book the space for your own.',
  event:
    'Training programmes, workshops and seminars from Auto Cluster for MSMEs, industry professionals and students, building practical, industry-ready skills. Browse upcoming sessions or look back at past ones.',
}

/** The first screen-ful of cards load eagerly; the rest are lazy. */
const EAGER_CARDS = 3

function PillLink({
  href,
  active,
  size = 'md',
  children,
}: {
  href: string
  active: boolean
  size?: 'md' | 'lg' | 'xl'
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-full border-2 font-semibold no-underline transition-colors duration-150',
        size === 'xl' && 'min-h-10 w-full text-[15px] md:min-h-11 md:text-[16px]',
        size === 'lg' && 'min-h-11 px-7 text-[16px]',
        size === 'md' && 'min-h-11 px-5 text-[14.5px]',
        active
          ? 'border-brand-600 bg-brand-600 text-white'
          : size === 'xl'
            ? 'border-brand-600 bg-white text-brand-600 hover:bg-brand-600/5'
            : 'border-brand-600/30 bg-white text-brand-600 hover:border-brand-600',
      )}
    >
      {children}
    </Link>
  )
}

function MonthBar({ months, filters }: { months: string[]; filters: EventFilters }) {
  if (months.length === 0) return null
  const tab = (active: boolean) =>
    cn(
      'inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-1 text-[16px] no-underline transition-colors duration-150',
      active ? 'border-brand-600 font-semibold text-brand-800' : 'border-transparent text-brand-400 hover:text-brand-800',
    )
  return (
    <nav aria-label="Filter by month" className="overflow-x-auto rounded-[var(--radius-lg)] bg-paper-2 px-5">
      <div className="flex min-w-max items-center gap-6 py-2">
        <Link
          href={eventsHref({ ...filters, month: null })}
          aria-current={!filters.month ? 'true' : undefined}
          className={tab(!filters.month)}
        >
          All months
        </Link>
        {months.map((month) => (
          <Link
            key={month}
            href={eventsHref({ ...filters, month })}
            aria-current={filters.month === month ? 'true' : undefined}
            className={tab(filters.month === month)}
          >
            {monthLabel(month)}
          </Link>
        ))}
      </div>
    </nav>
  )
}

function Heading({ kind }: { kind: EventFilters['kind'] }) {
  return (
    <div>
      {/* `text-solid` opts out of the site's gradient headings: this one is a flat brand blue, like the rest of the filter column. */}
      <h2 className="text-solid m-0 font-display text-[34px] font-bold uppercase leading-none text-brand-600 md:text-[40px]">
        {kind === 'exhibition' ? 'Exhibitions' : 'Training / Events'}
      </h2>
      <span aria-hidden="true" className="mt-3 block h-1 w-24 rounded-full bg-brand-600" />
    </div>
  )
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-paper-2 px-6 py-10 text-center text-[17px] text-ink-700 md:py-14 [&_p]:mx-auto [&_p]:text-center">
      {children}
    </div>
  )
}

function EventGrid({ events, filters }: { events: ErpEvent[]; filters: EventFilters }) {
  if (events.length === 0) {
    const narrowed = Boolean(filters.month || filters.hall || filters.tag || filters.free)
    const noun = filters.kind === 'exhibition' ? 'exhibitions' : 'training programmes or events'
    return (
      <Notice>
        <p className="m-0">
          {narrowed
            ? `No ${noun} match these filters.`
            : filters.when === 'past'
              ? `No past ${noun} to show yet.`
              : `No ${noun} are currently scheduled. Please check back for future updates.`}
        </p>
        {narrowed && (
          <p className="m-0 mt-3">
            <Link href={eventsHref({ ...DEFAULT_FILTERS, when: filters.when, kind: filters.kind })}>
              Clear filters
            </Link>
          </p>
        )}
      </Notice>
    )
  }
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 xl:grid-cols-3">
      {events.map((event, index) => (
        <li key={event.slug}>
          <EventCard event={event} priority={index < EAGER_CARDS} />
        </li>
      ))}
    </ul>
  )
}

function EventsBrowser({ events, filters }: { events: ErpEvent[]; filters: EventFilters }) {
  // Months, halls and tags offered are those of the chosen kind, so the
  // Exhibition button never lists a month that only has workshops in it.
  const ofThisKind = events.filter((event) => eventKind(event) === filters.kind)
  const whenHref = (when: EventFilters['when']) => eventsHref({ ...DEFAULT_FILTERS, kind: filters.kind, when })

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Event filters" className="lg:order-first">
        <EventFilterPanel filters={filters} halls={hallOptions(ofThisKind)} tags={tagOptions(ofThisKind)} />
      </aside>

      <div className="flex min-w-0 flex-col gap-8">
        <MonthBar months={monthOptions(ofThisKind)} filters={filters} />

        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <Heading kind={filters.kind} />
          <nav aria-label="Upcoming or past" className="flex gap-2">
            <PillLink href={whenHref('upcoming')} active={filters.when === 'upcoming'}>
              Upcoming
            </PillLink>
            <PillLink href={whenHref('past')} active={filters.when === 'past'}>
              Past
            </PillLink>
          </nav>
        </div>

        <EventGrid events={filterEvents(events, filters)} filters={filters} />
      </div>
    </div>
  )
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const filters = parseFilters(await searchParams)
  const result = await fetchEvents(filters.when)
  // Announced exhibitions still show when the ERP is unreachable; the training view cannot, so it keeps the notice.
  const events =
    result.status === 'ok'
      ? withAnnounced(result.data, filters.when)
      : filters.kind === 'exhibition'
        ? withAnnounced([], filters.when)
        : null
  const kindHref = (kind: EventFilters['kind']) => eventsHref({ ...DEFAULT_FILTERS, when: filters.when, kind })

  return (
    <>
      <PageHero
        eyebrow="Exhibitions And Training"
        title="Exhibitions, Training and Events"
        subtitle={SUMMARY[filters.kind]}
        compact
      >
        <nav aria-label="Exhibitions or training and events" className="grid w-full max-w-[450px] grid-cols-2 gap-3">
          <PillLink href={kindHref('exhibition')} active={filters.kind === 'exhibition'} size="xl">
            Exhibition
          </PillLink>
          <PillLink href={kindHref('event')} active={filters.kind === 'event'} size="xl">
            Training / Events
          </PillLink>
        </nav>
      </PageHero>

      <Section tone="white">
        {events ? (
          <EventsBrowser events={events} filters={filters} />
        ) : (
          <Notice>
            <p className="m-0">Events are temporarily unavailable. Please try again in a few minutes.</p>
            <div className="mt-4">
              <ButtonLink href="/contact" variant="secondary">
                Contact Us
              </ButtonLink>
            </div>
          </Notice>
        )}
      </Section>

      {/* Hosting your own exhibition: the booking tiles belong with the Exhibition view. */}
      {filters.kind === 'exhibition' && <ExhibitionTypes />}
    </>
  )
}
