import { z } from 'zod'

/**
 * Read-only client for the ERP's public Events feed (`/api/public/events`).
 *
 * The ERP is the source of truth: nothing is copied into this site's own
 * store, so a cancelled or unpublished event disappears by itself once the
 * one-minute cache below expires. Only GET requests to `/api/public/*` are
 * made - no key, no secret - and the ERP's address comes from `ERP_BASE_URL`.
 *
 * Everything the ERP sends is validated here. A malformed event is dropped
 * rather than failing the whole page, and any failure resolves to a result
 * value (never a throw) so the Events pages cannot take the site down.
 */

const REVALIDATE_SECONDS = 60
const REQUEST_TIMEOUT_MS = 8000
const LIST_LIMIT = 500

/** Only http(s) addresses survive; anything else (e.g. `javascript:`) becomes null. */
const httpUrl = z
  .string()
  .refine((value) => {
    try {
      const { protocol } = new URL(value)
      return protocol === 'https:' || protocol === 'http:'
    } catch {
      return false
    }
  })
  .nullable()
  .catch(null)

const optionalText = z.string().nullable().catch(null)
const label = z.string().catch('')
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

const erpEventSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  category: optionalText,
  summary: optionalText,
  description: optionalText,
  startDate: isoDate,
  endDate: isoDate.nullable().catch(null),
  startTime: optionalText,
  endTime: optionalText,
  venue: optionalText,
  address: optionalText,
  posterUrl: httpUrl,
  registrationUrl: httpUrl,
  price: z.number().nullable().catch(null),
  status: z.enum(['scheduled', 'cancelled']).catch('scheduled'),
  timing: z.enum(['upcoming', 'today', 'past']).catch('upcoming'),
  dateLabel: label,
  timeLabel: label,
  placeLabel: label,
  priceLabel: label,
  cardDate: label,
  cardTime: label,
  cardPlace: label,
})

export type ErpEvent = z.infer<typeof erpEventSchema>
export type EventWhen = 'upcoming' | 'past'

const listSchema = z.object({ events: z.array(z.unknown()) })
const pageSchema = z.object({ html: z.string() })

export type ErpResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'not-found' }
  | { status: 'error' }

/** Last good answer per address, so an ERP outage serves what was last seen instead of an error. */
const lastGood = new Map<string, unknown>()

function erpBaseUrl(): string | null {
  const raw = process.env.ERP_BASE_URL?.trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
  } catch {
    return null
  }
}

async function getJson<T>(path: string, parse: (json: unknown) => T | null): Promise<ErpResult<T>> {
  const base = erpBaseUrl()
  if (!base) {
    console.error('[erp-events] ERP_BASE_URL is not set or is not a valid http(s) address')
    return { status: 'error' }
  }
  const url = `${base}${path}`
  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (response.status === 404) return { status: 'not-found' }
    if (!response.ok) throw new Error(`ERP answered HTTP ${response.status}`)
    const data = parse(await response.json())
    if (data === null) throw new Error('ERP answer did not match the expected shape')
    lastGood.set(url, data)
    return { status: 'ok', data }
  } catch (error) {
    console.error('[erp-events] request failed', path, error)
    return lastGood.has(url) ? { status: 'ok', data: lastGood.get(url) as T } : { status: 'error' }
  }
}

function parseEventList(json: unknown): ErpEvent[] | null {
  const list = listSchema.safeParse(json)
  if (!list.success) return null
  return list.data.events.flatMap((raw) => {
    const event = erpEventSchema.safeParse(raw)
    return event.success ? [event.data] : []
  })
}

/** Events on the website, soonest first for `upcoming`, latest first for `past`. */
export function fetchEvents(when: EventWhen = 'upcoming'): Promise<ErpResult<ErpEvent[]>> {
  const query = new URLSearchParams({ limit: String(LIST_LIMIT) })
  if (when === 'past') query.set('when', 'past')
  return getJson(`/api/public/events?${query}`, parseEventList)
}

/** One event; `not-found` when it is not (or no longer) shown on the website. */
export function fetchEvent(slug: string): Promise<ErpResult<ErpEvent>> {
  return getJson(`/api/public/events/${encodeURIComponent(slug)}`, (json) => {
    // The ERP answers `{ "event": { ... } }`; a bare event object is accepted too.
    const wrapped = z.object({ event: z.unknown() }).safeParse(json)
    const event = erpEventSchema.safeParse(wrapped.success ? wrapped.data.event : json)
    return event.success ? event.data : null
  })
}

/** The rich page staff wrote for an event, as HTML already cleaned by the ERP; `not-found` when there is none. */
export function fetchEventPageHtml(slug: string): Promise<ErpResult<string>> {
  return getJson(`/api/public/events/${encodeURIComponent(slug)}/page`, (json) => {
    const page = pageSchema.safeParse(json)
    return page.success ? page.data.html : null
  })
}
