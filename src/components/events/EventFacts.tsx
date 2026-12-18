import type { ReactNode } from 'react'
import type { ErpEvent } from '@/lib/erp-events'
import { CalendarIcon, ClockIcon, PinIcon } from './EventCard'

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-paper-2 p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 [&_svg]:mt-0">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="m-0 font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-700/70">{label}</p>
        <p className="m-0 mt-0.5 break-words text-[16px] font-medium leading-snug text-ink-900">{children}</p>
      </div>
    </div>
  )
}

/**
 * Date, time, place and fee as labelled tiles. Values are the feed's ready-made
 * long labels, printed as text (never rebuilt with `new Date()`). A tile is
 * left out when the feed has no value for it, so a sparse event stays tidy.
 */
export function EventFacts({ event }: { event: ErpEvent }) {
  const hasAny = event.dateLabel || event.timeLabel || event.placeLabel || event.priceLabel
  if (!hasAny) return null

  return (
    <div className="grid gap-3">
      {event.dateLabel && (
        <Fact icon={<CalendarIcon />} label="Date">
          {event.dateLabel}
        </Fact>
      )}
      {event.timeLabel && (
        <Fact icon={<ClockIcon />} label="Time">
          {event.timeLabel}
        </Fact>
      )}
      {event.placeLabel && (
        <Fact icon={<PinIcon />} label="Venue">
          {event.placeLabel}
        </Fact>
      )}
      {event.priceLabel && (
        <Fact icon={<span className="text-[17px] font-semibold leading-none">₹</span>} label="Fee">
          <span className="font-semibold text-accent-700">{event.priceLabel}</span>
        </Fact>
      )}
    </div>
  )
}
