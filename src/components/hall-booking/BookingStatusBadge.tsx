import { cn } from '@/lib/cn'

/** Mirrors the server's `BookingStatus` (src/server/bookings.ts) — no new status values, just a label + colour per existing one. */
const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  pencil: { label: 'Tentative', className: 'bg-warning/15 text-warning border-warning/40' },
  'pending-payment': { label: 'Awaiting payment', className: 'bg-warning/15 text-warning border-warning/40' },
  confirmed: { label: 'Confirmed', className: 'bg-success/15 text-success border-success/40' },
  released: { label: 'Released', className: 'bg-paper-2 text-ink-500 border-rule' },
  expired: { label: 'Expired', className: 'bg-paper-2 text-ink-500 border-rule' },
  cancelled: { label: 'Cancelled', className: 'bg-error/10 text-error border-error/30' },
  failed: { label: 'Cancelled', className: 'bg-error/10 text-error border-error/30' },
}

export function BookingStatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STATUS_STYLE[status] ?? { label: status, className: 'bg-paper-2 text-ink-500 border-rule' }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11.5px] font-semibold tracking-[0.05em] uppercase',
        style.className,
        className,
      )}
    >
      {style.label}
    </span>
  )
}
