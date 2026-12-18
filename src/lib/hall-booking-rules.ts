import {
  PENCIL_BALANCE_DUE_DAYS_BEFORE,
  PENCIL_MIN_DEPOSIT_PCT,
  PENCIL_PAY_LATER_EXPIRY_HOURS,
} from '@/content/booking-policy'

/**
 * How hall bookings work right now, from the ERP (Settings > Website / Venues). Shared by the
 * server (src/server/erp-bookings.ts) and the booking form. "Request only" means the visitor sends
 * a request with no payment now: online payments are off, or bookings need approval.
 */
export interface BookingRules {
  requestOnly: boolean
  /** Online payments are off: after approval the visitor pays by bank transfer, UPI or cheque. */
  offlinePayment: boolean
  /** How long a request holds the dates (online payments off), or null when the ERP doesn't say. */
  requestHoldDays: number | null
  /** "Pay Later" pencil hold, in hours (ERP Settings > Venues). */
  pencilHoldHours: number
  /** Smallest "Pay Part Now" deposit, as a fraction of the total (0.5 = 50%). */
  depositMinPct: number
  /** A part-paid pencil's balance is due this many days before its first reserved day. */
  balanceDueDays: number
}

/**
 * Today's flow (pay online): used when the ERP is older or can't be reached; the ERP still decides.
 * The numbers are the website's own defaults (src/content/booking-policy.ts), which match the ERP's.
 */
export const PAY_ONLINE_RULES: BookingRules = {
  requestOnly: false,
  offlinePayment: false,
  requestHoldDays: null,
  pencilHoldHours: PENCIL_PAY_LATER_EXPIRY_HOURS,
  depositMinPct: PENCIL_MIN_DEPOSIT_PCT,
  balanceDueDays: PENCIL_BALANCE_DUE_DAYS_BEFORE,
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** The ERP's GET /booking-rules answer, read defensively (older ERPs send fewer fields). */
export function toBookingRules(r: {
  paymentMode?: unknown
  offlinePayment?: unknown
  requestHoldDays?: unknown
  pencilHoldHours?: unknown
  depositMinPct?: unknown
  balanceDueDays?: unknown
}): BookingRules {
  const pct = num(r.depositMinPct)
  return {
    requestOnly: r.paymentMode === 'after-approval' || r.offlinePayment === true,
    offlinePayment: r.offlinePayment === true,
    requestHoldDays: num(r.requestHoldDays),
    pencilHoldHours: num(r.pencilHoldHours) ?? PAY_ONLINE_RULES.pencilHoldHours,
    depositMinPct: pct !== null && pct > 0 && pct <= 100 ? pct / 100 : PAY_ONLINE_RULES.depositMinPct,
    balanceDueDays: num(r.balanceDueDays) ?? PAY_ONLINE_RULES.balanceDueDays,
  }
}
