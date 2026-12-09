import { cn } from '@/lib/cn'

const STEPS = [
  { n: 1, label: 'Select Dates' },
  { n: 2, label: 'Your Details' },
  { n: 3, label: 'Payment & Confirmation' },
] as const

/**
 * A step is "done" only once `current` has moved past it - never guessed
 * ahead, so step 3 never shows as complete before `confirmed` is actually
 * set by the parent.
 */
export function BookingProgress({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 list-none m-0 p-0">
      {STEPS.map((step, i) => {
        const done = step.n < current
        const active = step.n === current
        return (
          <li key={step.n} className="flex items-center gap-3">
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-[13px] font-semibold',
                  done
                    ? 'bg-brand-600 text-white'
                    : active
                      ? 'bg-brand-600/10 text-brand-600 border-2 border-brand-600'
                      : 'bg-paper-2 text-ink-400 border border-rule',
                )}
              >
                {done ? '✓' : String(step.n).padStart(2, '0')}
              </span>
              <span
                className={cn(
                  'text-[14px] font-semibold',
                  active ? 'text-ink-900' : done ? 'text-ink-700' : 'text-ink-400',
                )}
              >
                {step.label}
              </span>
            </span>
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className="h-px w-6 sm:w-10 bg-rule" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
