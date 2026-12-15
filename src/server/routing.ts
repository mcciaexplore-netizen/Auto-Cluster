import { randomUUID } from 'node:crypto'
import { services, type Service } from '@/content/services'
import { transaction, type Stamped } from './store'

/**
 * "Service-to-department-to-email mapping table, not hardcoded." One row
 * per service, seeded once from env vars so existing deployment config
 * keeps working the first time this runs.
 *
 * Keyed by service id, not by `service.department` - CONTENT_QUESTIONS.md's
 * CQ-07 originally resolved every core department to a shared
 * customersupport@ inbox, but ACDRI's own `RESPONSIBLE PERSONS DATA` sheet
 * gives a direct address per real department (RPT, PPF, ENV, RPL, Skill),
 * and those don't line up with the coarser `department` grouping: both
 * `prototype-production` (PPF) and `rapid-prototyping` (RPT) share
 * `department: 'prototyping'` but have different real inboxes, same for
 * `environmental-testing` (ENV) and `rubber-polymer-testing` (RPL) under
 * `department: 'testing'`. Routing by service id lets each get its own
 * address while `department` still does its original job of scoping staff
 * permissions (see server/roles.ts) unchanged.
 */

const COLLECTION = 'routing-map'
const FALLBACK_EMAIL = process.env.EMAIL_FALLBACK || 'customersupport@autoclusterpune.org'

export interface RoutingMapEntry extends Stamped {
  serviceId: string
  email: string
  /** Staff id who last edited it. Null means it still holds the seed value. */
  updatedBy: string | null
}

function defaultEmailFor(service: Service): string {
  const byService: Record<string, string | undefined> = {
    'prototype-production': process.env.EMAIL_TO_PPF,
    'rapid-prototyping': process.env.EMAIL_TO_RPT,
    'environmental-testing': process.env.EMAIL_TO_ENV,
    'rubber-polymer-testing': process.env.EMAIL_TO_RPL,
    'ev-battery-testing': process.env.EMAIL_TO_EV,
    'venue-hire': process.env.EMAIL_TO_VENUE,
    training: process.env.EMAIL_TO_TRAINING,
    careers: process.env.EMAIL_TO_CAREERS,
    'incubation-centre': process.env.EMAIL_TO_INCUBATION,
    'design-centre': process.env.EMAIL_TO_DESIGN,
    general: process.env.EMAIL_TO_GENERAL,
  }
  return byService[service.id] ?? FALLBACK_EMAIL
}

/** Seeds one row per known service on first use. Runs inside the collection's lock, so two concurrent first-calls can't both seed. */
async function ensureSeeded(): Promise<RoutingMapEntry[]> {
  return transaction<RoutingMapEntry, RoutingMapEntry[]>(COLLECTION, (records) => {
    if (records.length > 0) return { records, result: records }
    const now = new Date().toISOString()
    const seeded = services.map(
      (service): RoutingMapEntry => ({
        id: randomUUID(),
        createdAt: now,
        updatedAt: now,
        serviceId: service.id,
        email: defaultEmailFor(service),
        updatedBy: null,
      }),
    )
    return { records: seeded, result: seeded }
  })
}

export async function listRoutingMap(): Promise<RoutingMapEntry[]> {
  return ensureSeeded()
}

/** Falls back to the marketing inbox and flags the enquiry for review if a service has no mapping row somehow. */
export async function resolveRouting(serviceId: string): Promise<{ email: string; needsReview: boolean }> {
  const map = await ensureSeeded()
  const entry = map.find((e) => e.serviceId === serviceId)
  if (!entry) return { email: FALLBACK_EMAIL, needsReview: true }
  return { email: entry.email, needsReview: false }
}
