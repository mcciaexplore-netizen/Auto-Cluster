/**
 * Pencil-booking policy knobs. Kept as plain constants - same spirit as
 * `rateCardEffectiveFrom` in src/content/rates.ts - so these can be tuned
 * without touching the business logic that reads them.
 */

/** Minimum deposit for a "Pay Part Now" pencil, as a fraction of the total amount due. */
export const PENCIL_MIN_DEPOSIT_PCT = 0.5

/** A "Pay Later" pencil (no payment at all) expires this many hours after creation if unpaid. */
export const PENCIL_PAY_LATER_EXPIRY_HOURS = 48

/** A part-paid pencil must be paid in full this many days before its first blocked day, or it expires. */
export const PENCIL_BALANCE_DUE_DAYS_BEFORE = 7

/** One extra blocked (and charged) day before and after an exhibition-type hall's event dates. */
export const EXHIBITION_PRE_POST_DAYS = 1
