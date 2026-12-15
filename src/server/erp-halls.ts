import { erp } from './erp-client'

export interface HourlyTier {
  label: string
  hours: number
  /** Rupees. */
  price: number
}

/** A hall as the booking form uses it (rupees). */
export interface Hall {
  slug: string
  name: string
  capacity: string
  pricingMode: 'day' | 'hourly'
  basePricePerDay: number | null
  hourlyTiers: HourlyTier[]
  hallType: 'exhibition' | 'standard'
  /** Seating layouts the ERP lists for this hall (may be empty). */
  layouts: string[]
  setupDayPrice: number | null
  eventDayPrice: number | null
  /** "Pay Later" / "Pay Part Now" allowed for this hall (ERP Venues > Halls). */
  pencilAllowed: boolean
  /** Hourly halls: bookings start and end inside these hours (HH:MM). */
  openFrom: string
  openTo: string
  /** GST %, and the refundable security deposit in rupees (no GST on it). */
  gstPct: number
  securityDeposit: number
}

/**
 * Halls, availability and range checks from the ERP, in the shapes the
 * booking form already uses (rupees, the website's status words). Halls are
 * set up in the ERP (Venues > Halls); only those with "Show on website" on
 * come back.
 */

interface ErpHall {
  slug: string
  name: string
  capacity: number | null
  hallType: string
  layouts?: string[]
  pricingMode: 'day' | 'hourly'
  dayPricePaise: number | null
  setupDayPricePaise: number | null
  hourlyTiers: { hours: number; pricePaise: number }[]
  pencilAllowed: boolean
  openFrom?: string
  openTo?: string
  gstPct: number
  securityDepositPaise: number
}

const rupees = (p: number | null | undefined) => (p == null ? null : p / 100)
const tiers = (t: { hours: number; pricePaise: number }[]): HourlyTier[] => t.map((x) => ({ label: `${x.hours} hours`, hours: x.hours, price: x.pricePaise / 100 }))

function toHall(h: ErpHall): Hall {
  return {
    slug: h.slug,
    name: h.name,
    capacity: h.capacity ? String(h.capacity) : '',
    pricingMode: h.pricingMode,
    basePricePerDay: h.hallType === 'exhibition' ? null : rupees(h.dayPricePaise),
    hourlyTiers: tiers(h.hourlyTiers),
    hallType: h.hallType === 'exhibition' ? 'exhibition' : 'standard',
    layouts: h.layouts ?? [],
    setupDayPrice: h.hallType === 'exhibition' ? rupees(h.setupDayPricePaise) : null,
    eventDayPrice: h.hallType === 'exhibition' ? rupees(h.dayPricePaise) : null,
    pencilAllowed: h.pencilAllowed,
    openFrom: h.openFrom || '08:00',
    openTo: h.openTo || '20:00',
    gstPct: typeof h.gstPct === 'number' ? h.gstPct : 18,
    securityDeposit: (h.securityDepositPaise ?? 0) / 100,
  }
}

export async function listHalls() {
  const r = await erp<{ halls: ErpHall[] }>('GET', '/halls')
  return r.halls.map(toHall)
}

export async function getHallBySlug(slug: string) {
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null
  return (await listHalls()).find((h) => h.slug === slug) ?? null
}

export type DayStatus = 'available' | 'blocked' | 'held' | 'pencilled' | 'booked'

/** One month of dates for the calendar: status and the day price (rupees; hourly halls: the cheapest duration). */
export async function monthAvailability(slug: string, month: string) {
  const [y, m] = month.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const from = `${month}-01`
  const to = `${month}-${String(last).padStart(2, '0')}`
  const r = await erp<{ days: { date: string; status: DayStatus; dayPricePaise: number | null; tiers: { hours: number; pricePaise: number }[] }[] }>(
    'GET',
    `/halls/${encodeURIComponent(slug)}/availability?from=${from}&to=${to}`,
  )
  return r.days.map((d) => ({
    date: d.date,
    status: d.status,
    price: d.tiers.length ? Math.min(...d.tiers.map((t) => t.pricePaise)) / 100 : rupees(d.dayPricePaise),
    tiers: tiers(d.tiers),
  }))
}

type ConflictRole = 'preparation' | 'exhibition' | 'dismantling'
const ROLE: Record<string, ConflictRole> = { 'set-up': 'preparation', event: 'exhibition', dismantling: 'dismantling' }

/** Can these dates be booked: available / pencilled (only by paying in full) / booked; and the price in rupees. */
export async function rangeCheck(slug: string, start: string, end: string, tierHours?: number) {
  const q = `start=${start}&end=${end}${tierHours ? `&tierHours=${tierHours}` : ''}`
  const r = await erp<{
    blockedStart: string
    blockedEnd: string
    state: 'available' | 'pencilled' | 'unavailable'
    dates: { date: string; role: string; state: string }[]
    problem: string | null
    quote: { subtotalPaise: number; gstPaise: number; securityDepositPaise: number; totalPaise: number } | null
  }>('GET', `/halls/${encodeURIComponent(slug)}/range?${q}`)
  return {
    blockedStartDate: r.blockedStart,
    blockedEndDate: r.blockedEnd,
    status: r.state === 'unavailable' ? ('booked' as const) : r.state,
    conflicts: r.dates.map((d) => ({ date: d.date, role: ROLE[d.role] ?? 'exhibition' })),
    problem: r.problem,
    quote: r.quote
      ? { subtotal: r.quote.subtotalPaise / 100, gstAmount: r.quote.gstPaise / 100, securityDeposit: r.quote.securityDepositPaise / 100, totalAmount: r.quote.totalPaise / 100 }
      : null,
  }
}
