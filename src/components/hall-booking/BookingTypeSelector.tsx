import { cn } from '@/lib/cn'

export type BookingKind = 'confirmed' | 'pencil'

/**
 * Exhibition-Centre-only choice between a normal confirmed booking and a
 * tentative pencil hold. Rendered only when the parent has already
 * confirmed `hallType === 'exhibition'` — every other hall skips this
 * entirely and goes straight to the confirmed-booking flow.
 */
export function BookingTypeSelector({
  value,
  onChange,
}: {
  value: BookingKind
  onChange: (kind: BookingKind) => void
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onChange('confirmed')}
        aria-pressed={value === 'confirmed'}
        className={cn(
          'flex flex-col gap-2 rounded-lg border-2 p-4 text-left transition-colors',
          value === 'confirmed' ? 'border-brand-600 bg-brand-600/5' : 'border-rule bg-white hover:border-brand-600/50',
        )}
      >
        <span className="flex items-center gap-2 text-[14.5px] font-semibold text-ink-900">
          <span aria-hidden="true">✓</span> Confirmed Booking
        </span>
        <span className="text-[12.5px] leading-snug text-ink-500">
          Pay in full now and your event dates are confirmed immediately — no tentative period.
        </span>
      </button>

      <button
        type="button"
        onClick={() => onChange('pencil')}
        aria-pressed={value === 'pencil'}
        className={cn(
          'flex flex-col gap-2 rounded-lg border-2 p-4 text-left transition-colors',
          value === 'pencil' ? 'border-warning bg-warning/5' : 'border-rule bg-white hover:border-warning/50',
        )}
      >
        <span className="flex items-center gap-2 text-[14.5px] font-semibold text-ink-900">
          <span aria-hidden="true">🕐</span> Pencil Booking
          <span className="rounded-full border border-warning/40 bg-warning/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.05em] text-warning">
            Tentative
          </span>
        </span>
        <span className="text-[12.5px] leading-snug text-ink-500">
          Hold these dates while you finalise your plans. No immediate payment required. Not a confirmed
          booking — the hold expires if not converted in time.
        </span>
      </button>
    </div>
  )
}
