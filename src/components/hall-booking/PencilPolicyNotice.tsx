import {
  PENCIL_BALANCE_DUE_DAYS_BEFORE,
  PENCIL_MIN_DEPOSIT_PCT,
  PENCIL_PAY_LATER_EXPIRY_HOURS,
} from '@/content/booking-policy'

type PaymentChoice = 'later' | 'part' | 'full'

/** Policy text from the ERP's rules (Settings > Venues), passed in by the form; the constants are only the defaults. */
export function PencilPolicyNotice({
  paymentChoice,
  holdHours = PENCIL_PAY_LATER_EXPIRY_HOURS,
  depositMinPct = PENCIL_MIN_DEPOSIT_PCT,
  balanceDueDays = PENCIL_BALANCE_DUE_DAYS_BEFORE,
}: {
  paymentChoice: PaymentChoice
  holdHours?: number
  /** Fraction, e.g. 0.5. */
  depositMinPct?: number
  balanceDueDays?: number
}) {
  return (
    <div className="rounded-lg border border-rule bg-paper-2 p-4 text-[13.5px] leading-relaxed text-ink-700">
      <span className="block font-semibold text-ink-900">Pencil booking policy</span>
      <ul className="mt-2 flex flex-col gap-1.5 list-none m-0 p-0">
        <li>• A pencil booking is a tentative hold, not a confirmed reservation.</li>
        <li>• No immediate payment is required for a "Pay Later" hold.</li>
        {paymentChoice === 'later' && (
          <li>• This hold expires {holdHours} hours after you submit it if left unpaid.</li>
        )}
        {paymentChoice === 'part' && (
          <li>
            • A deposit of at least {Math.round(depositMinPct * 100)}% is required now; the balance is
            due {balanceDueDays} days before your first reserved day, or the hold expires.
          </li>
        )}
        <li>• If another customer pays in full before you complete payment, your hold is released and any amount you paid is refunded automatically.</li>
        <li>• You must complete the confirmation process before the hold expires to secure these dates.</li>
      </ul>
    </div>
  )
}
