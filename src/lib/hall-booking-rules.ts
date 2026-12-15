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
}

/** Today's flow (pay online): used when the ERP is older or can't be reached; the ERP still decides. */
export const PAY_ONLINE_RULES: BookingRules = { requestOnly: false, offlinePayment: false, requestHoldDays: null }

/** The ERP's GET /booking-rules answer, read defensively (older ERPs send fewer fields). */
export function toBookingRules(r: { paymentMode?: unknown; offlinePayment?: unknown; requestHoldDays?: unknown }): BookingRules {
  return {
    requestOnly: r.paymentMode === 'after-approval' || r.offlinePayment === true,
    offlinePayment: r.offlinePayment === true,
    requestHoldDays: typeof r.requestHoldDays === 'number' ? r.requestHoldDays : null,
  }
}
