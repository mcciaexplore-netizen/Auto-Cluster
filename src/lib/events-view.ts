import type { ErpEvent, EventWhen } from './erp-events'

/**
 * Filtering for the Events listing. Pure functions only: the page reads the
 * filters from the URL (so every filtered view is a shareable link that works
 * without JavaScript), and the options offered are derived from the events
 * that were actually loaded - never from a hard-coded list.
 *
 * Dates are never put through `new Date()`: the feed's `YYYY-MM-DD` strings
 * are India dates, and a Date round-trip shifts them by the viewer's time zone.
 */

export type EventKind = 'event' | 'exhibition'

export interface EventFilters {
  when: EventWhen
  /** The Exhibition / Training and Events buttons: exhibitions are the events whose program tag says so. */
  kind: EventKind
  /** `YYYY-MM` of an event's start date. */
  month: string | null
  /** Matches an event's `cardPlace` (the hall, or "Online"). */
  hall: string | null
  /** Matches an event's `category` (the program tag). */
  tag: string | null
  /** Only events whose fee is exactly 0. */
  free: boolean
}

export const DEFAULT_FILTERS: EventFilters = { when: 'upcoming', kind: 'exhibition', month: null, hall: null, tag: null, free: false }

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const EXHIBITION_TAG = /\b(exhibitions?|expos?)\b/i
const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/
const MAX_PARAM_LENGTH = 100

function monthKey(event: ErpEvent): string {
  return event.startDate.slice(0, 7)
}

/** "2026-12" -> "December 2026". */
export function monthLabel(key: string): string {
  const [year, month] = key.split('-')
  return `${MONTH_NAMES[Number(month) - 1] ?? ''} ${year}`.trim()
}

/** An exhibition is an event whose program tag names one ("Exhibition", "Expo"); everything else is an event. */
export function eventKind(event: ErpEvent): EventKind {
  return event.category && EXHIBITION_TAG.test(event.category) ? 'exhibition' : 'event'
}

function distinct(values: (string | null)[]): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
}

/** Months in the order the feed lists them (soonest first, or latest first for past). */
export function monthOptions(events: ErpEvent[]): string[] {
  return distinct(events.map(monthKey))
}

export function hallOptions(events: ErpEvent[]): string[] {
  return distinct(events.map((event) => event.cardPlace))
}

export function tagOptions(events: ErpEvent[]): string[] {
  return distinct(events.map((event) => event.category))
}

export function filterEvents(events: ErpEvent[], filters: EventFilters): ErpEvent[] {
  return events.filter(
    (event) =>
      eventKind(event) === filters.kind &&
      (!filters.month || monthKey(event) === filters.month) &&
      (!filters.hall || event.cardPlace === filters.hall) &&
      (!filters.tag || event.category === filters.tag) &&
      (!filters.free || event.price === 0),
  )
}

type RawParams = Record<string, string | string[] | undefined>

function readParam(params: RawParams, name: string): string | null {
  const raw = params[name]
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim()
  return value && value.length <= MAX_PARAM_LENGTH ? value : null
}

/** Reads and sanitises the filters from the page's query string. Unknown or malformed values are ignored. */
export function parseFilters(params: RawParams): EventFilters {
  const month = readParam(params, 'month')
  return {
    when: readParam(params, 'when') === 'past' ? 'past' : 'upcoming',
    kind: readParam(params, 'kind') === 'event' ? 'event' : 'exhibition',
    month: month && MONTH_KEY.test(month) ? month : null,
    hall: readParam(params, 'hall'),
    tag: readParam(params, 'tag'),
    free: readParam(params, 'price') === 'free',
  }
}

/** The `/events` address for a set of filters; defaults are left out so the plain page keeps a clean URL. */
export function eventsHref(filters: EventFilters): string {
  const query = new URLSearchParams()
  if (filters.when === 'past') query.set('when', 'past')
  if (filters.kind === 'event') query.set('kind', 'event')
  if (filters.month) query.set('month', filters.month)
  if (filters.hall) query.set('hall', filters.hall)
  if (filters.tag) query.set('tag', filters.tag)
  if (filters.free) query.set('price', 'free')
  const text = query.toString()
  return text ? `/events?${text}` : '/events'
}
