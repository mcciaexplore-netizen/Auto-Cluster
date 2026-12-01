import { formatRupees } from '@/content/rates'
import { PENCIL_MIN_DEPOSIT_PCT } from '@/content/booking-policy'
import { cn } from '@/lib/cn'

type PaymentChoice = 'later' | 'part' | 'full'

const CHOICE_LABEL: Record<PaymentChoice, string> = {
  later: 'Pay Later',
  part: 'Pay Part Now',
  full: 'Pay Full',
}

const CHOICE_DESCRIPTION: Record<PaymentChoice, string> = {
  later: 'Hold these dates with no payment now — the hold expires in 48 hours.',
  part: `Hold with a deposit of at least ${Math.round(PENCIL_MIN_DEPOSIT_PCT * 100)}% — the balance is due 7 days before your first reserved day.`,
  full: 'Pay the full amount now and confirm immediately.',
}

/**
 * Pay-later/part/full choice. `rangeCheck.status === 'pencilled'` (someone
 * else already holds these dates) hides every option but full payment —
 * the parent already filters that; this component just renders what it's
 * handed.
 */
export function PaymentOptionsFieldset({
  availableChoices,
  paymentChoice,
  onChoose,
  isPencilledByOther,
  totalAmount,
  minDeposit,
  depositAmount,
  onDepositChange,
}: {
  availableChoices: PaymentChoice[]
  paymentChoice: PaymentChoice
  onChoose: (choice: PaymentChoice) => void
  isPencilledByOther: boolean
  totalAmount?: number
  minDeposit?: number
  depositAmount: number | ''
  onDepositChange: (value: number | '') => void
}) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
      <legend className="text-[14px] font-semibold px-1">How do you want to pay?</legend>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {availableChoices.map((choice) => (
          <button
            type="button"
            key={choice}
            onClick={() => onChoose(choice)}
            aria-pressed={paymentChoice === choice}
            className={cn(
              'flex flex-col gap-1 rounded-md border p-3 text-left transition-colors',
              paymentChoice === choice
                ? 'bg-brand-600 border-brand-600 text-white'
                : 'bg-white border-rule text-ink-900 hover:border-brand-600',
            )}
          >
            <span className="text-[13.5px] font-semibold">{CHOICE_LABEL[choice]}</span>
            <span className={cn('text-[11.5px] leading-snug', paymentChoice === choice ? 'text-white/85' : 'text-ink-500')}>
              {CHOICE_DESCRIPTION[choice]}
            </span>
          </button>
        ))}
      </div>

      {isPencilledByOther && (
        <p className="text-[12.5px] text-ink-500">
          These dates are tentatively held by another customer — only full payment is available; it takes over
          the hold.
        </p>
      )}

      {paymentChoice === 'part' && totalAmount !== undefined && minDeposit !== undefined && (
        <label className="flex flex-col gap-1 text-[13px]">
          Deposit amount (minimum {formatRupees(minDeposit)}, {Math.round(PENCIL_MIN_DEPOSIT_PCT * 100)}%)
          <input
            type="number"
            min={minDeposit}
            max={totalAmount - 1}
            value={depositAmount}
            onChange={(e) => onDepositChange(e.target.value === '' ? '' : Number(e.target.value))}
            className="border border-rule rounded px-3 py-2 w-48 focus:border-brand-600 focus:outline-none"
          />
        </label>
      )}

      {paymentChoice !== 'full' && (
        <p className="text-[12.5px] text-warning bg-warning/10 border border-warning/30 rounded px-3 py-2">
          This is a tentative booking, not a confirmed reservation. If someone else pays in full before you
          complete payment, your booking will be released and your advance refunded.
        </p>
      )}
    </fieldset>
  )
}
