import { cn } from '@/lib/cn'

/** The booking statuses the ERP gives (as src/server/erp-bookings.ts words them), each with a label and colour. */
const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  pencil: { label: 'Tentative', className: 'bg-warning/15 text-warning border-warning/40' },
  'pending-payment': { label: 'Awaiting payment', className: 'bg-warning/15 text-warning border-warning/40' },
  requested: { label: 'Awaiting approval', className: 'bg-warning/15 text-warning border-warning/40' },
  approved: { label: 'Approved — awaiting payment', className: 'bg-warning/15 text-warning border-warning/40' },
  'advance-paid': { label: 'Advance paid', className: 'bg-success/15 text-success border-success/40' },
  confirmed: { label: 'Confirmed', className: 'bg-success/15 text-success border-success/40' },
  completed: { label: 'Completed', className: 'bg-paper-2 text-ink-500 border-rule' },
  declined: { label: 'Declined', className: 'bg-error/10 text-error border-error/30' },
  released: { label: 'Released', className: 'bg-paper-2 text-ink-500 border-rule' },
  expired: { label: 'Expired', className: 'bg-paper-2 text-ink-500 border-rule' },
  cancelled: { label: 'Cancelled', className: 'bg-error/10 text-error border-error/30' },
  failed: { label: 'Payment did not complete', className: 'bg-error/10 text-error border-error/30' },
}

export function BookingStatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STATUS_STYLE[status] ?? { label: status, className: 'bg-paper-2 text-ink-500 border-rule' }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.05em] uppercase',
        style.className,
        className,
      )}
    >
      {style.label}
    </span>
  )
}
