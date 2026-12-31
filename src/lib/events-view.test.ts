import { describe, expect, it } from 'vitest'
import type { ErpEvent } from './erp-events'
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
} from './events-view'

function makeEvent(overrides: Partial<ErpEvent>): ErpEvent {
  return {
    slug: 'sample',
    title: 'Sample',
    category: null,
    summary: null,
    description: null,
    startDate: '2026-12-24',
    endDate: '2026-12-24',
    startTime: null,
    endTime: null,
    venue: null,
    address: null,
    posterUrl: null,
    registrationUrl: null,
    price: null,
    status: 'scheduled',
    timing: 'upcoming',
    dateLabel: '24 Dec 2026',
    timeLabel: '',
    placeLabel: '',
    priceLabel: '',
    cardDate: '24 Dec',
    cardTime: '',
    cardPlace: '',
    ...overrides,
  }
}

const events: ErpEvent[] = [
  makeEvent({ slug: 'a', startDate: '2026-12-24', category: 'Workshop', cardPlace: 'Auditorium', price: 500 }),
  makeEvent({ slug: 'b', startDate: '2026-12-28', category: 'Seminar', cardPlace: 'Online', price: 0 }),
  makeEvent({ slug: 'c', startDate: '2027-01-12', category: 'Workshop', cardPlace: 'Auditorium', price: null }),
  makeEvent({ slug: 'd', startDate: '2027-01-20', category: null, cardPlace: '', price: 0 }),
]

/** The Training / Events view, which is not the default one. */
const EVENTS = { ...DEFAULT_FILTERS, kind: 'event' as const }

describe('option lists', () => {
  it('lists each month once, in feed order', () => {
    expect(monthOptions(events)).toEqual(['2026-12', '2027-01'])
  })

  it('lists distinct halls and tags and skips empty ones', () => {
    expect(hallOptions(events)).toEqual(['Auditorium', 'Online'])
    expect(tagOptions(events)).toEqual(['Workshop', 'Seminar'])
  })

  it('labels a month without using Date', () => {
    expect(monthLabel('2026-12')).toBe('December 2026')
    expect(monthLabel('2027-01')).toBe('January 2027')
  })
})

describe('eventKind and the Event / Exhibition split', () => {
  const expo = makeEvent({ slug: 'expo', category: 'Exhibition' })

  it('calls an event with an exhibition or expo tag an exhibition, otherwise an event', () => {
    expect(eventKind(expo)).toBe('exhibition')
    expect(eventKind(makeEvent({ category: 'Pune Expo' }))).toBe('exhibition')
    expect(eventKind(makeEvent({ category: 'Workshop' }))).toBe('event')
    expect(eventKind(makeEvent({ category: null }))).toBe('event')
    expect(eventKind(makeEvent({ category: 'Exposure Visit' }))).toBe('event')
  })

  it('keeps each kind in its own view', () => {
    const all = [...events, expo]
    expect(filterEvents(all, EVENTS)).toHaveLength(4)
    expect(filterEvents(all, { ...DEFAULT_FILTERS, kind: 'exhibition' }).map((e) => e.slug)).toEqual(['expo'])
  })
})

describe('filterEvents', () => {
  it('returns everything for the default filters', () => {
    expect(filterEvents(events, EVENTS)).toHaveLength(4)
  })

  it('narrows by month, hall and tag together', () => {
    const result = filterEvents(events, { ...EVENTS, month: '2027-01', hall: 'Auditorium', tag: 'Workshop' })
    expect(result.map((e) => e.slug)).toEqual(['c'])
  })

  it('treats Free as a fee of exactly 0, not a missing fee', () => {
    const result = filterEvents(events, { ...EVENTS, free: true })
    expect(result.map((e) => e.slug)).toEqual(['b', 'd'])
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterEvents(events, { ...EVENTS, hall: 'Nowhere' })).toEqual([])
  })
})

describe('parseFilters', () => {
  it('defaults to upcoming with no filters', () => {
    expect(parseFilters({})).toEqual(DEFAULT_FILTERS)
  })

  it('reads every filter from the query string', () => {
    expect(
      parseFilters({ when: 'past', kind: 'exhibition', month: '2026-12', hall: 'Online', tag: 'Seminar', price: 'free' }),
    ).toEqual({
      when: 'past',
      kind: 'exhibition',
      month: '2026-12',
      hall: 'Online',
      tag: 'Seminar',
      free: true,
    })
  })

  it('ignores malformed values', () => {
    const parsed = parseFilters({ when: 'later', month: '2026-13', hall: 'x'.repeat(200), price: 'cheap' })
    expect(parsed).toEqual(DEFAULT_FILTERS)
  })

  it('uses the first value when a parameter is repeated', () => {
    expect(parseFilters({ hall: ['Online', 'Auditorium'] }).hall).toBe('Online')
  })
})

describe('the Exhibition view comes first', () => {
  it('opens on exhibitions, and addresses the Training / Events view explicitly', () => {
    expect(parseFilters({}).kind).toBe('exhibition')
    expect(parseFilters({ kind: 'event' }).kind).toBe('event')
    expect(eventsHref({ ...DEFAULT_FILTERS, kind: 'event' })).toBe('/events?kind=event')
  })
})

describe('eventsHref', () => {
  it('keeps the plain page address for the defaults', () => {
    expect(eventsHref(DEFAULT_FILTERS)).toBe('/events')
  })

  it('round-trips through parseFilters', () => {
    const filters = { when: 'past' as const, kind: 'exhibition' as const, month: '2026-12', hall: 'Exhibition Centre', tag: 'Expo & Fair', free: true }
    const href = eventsHref(filters)
    const query = Object.fromEntries(new URL(href, 'https://example.test').searchParams)
    expect(parseFilters(query)).toEqual(filters)
  })
})
