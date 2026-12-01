import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'

/** Redesign of the existing success view — same two states (pencil vs confirmed), same data, plus the pencil-specific copy and actions the spec asks for. */
export function BookingConfirmation({
  referenceCode,
  status,
  pencilExpiresAt,
}: {
  referenceCode: string
  status: string
  pencilExpiresAt?: string
}) {
  const isPencil = status === 'pencil'
  return (
    <div className="rounded-lg border border-rule bg-white p-8 shadow-[var(--shadow-card)] text-center">
      <span
        className={
          'mx-auto flex size-12 items-center justify-center rounded-full text-[22px] ' +
          (isPencil ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success')
        }
      >
        {isPencil ? '🕐' : '✓'}
      </span>
      <h3 className="mt-4 text-[19px] font-display font-semibold m-0">
        {isPencil ? 'Pencil Booking Request Submitted' : 'Booking confirmed'}
      </h3>
      <p className="mt-2 text-ink-700">
        {isPencil
          ? 'Your Exhibition Hall dates have been tentatively held. Your booking is not yet confirmed. Please complete the confirmation process before the hold expires.'
          : 'A confirmation has been emailed to you — quote this reference in any follow-up.'}
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <BookingStatusBadge status={status} />
        <span className="font-mono font-semibold text-ink-900">{referenceCode}</span>
      </div>

      {isPencil && pencilExpiresAt && (
        <p className="mt-3 text-[13.5px] text-ink-500">
          Hold expires <span className="font-semibold text-ink-900">{new Date(pencilExpiresAt).toLocaleString('en-IN')}</span>
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href={`/hall-booking/manage/${referenceCode}`} variant="secondary" size="sm">
          View Booking Details
        </ButtonLink>
        {isPencil && (
          <ButtonLink href={`/hall-booking/manage/${referenceCode}`} size="sm">
            Proceed to Confirm Booking
          </ButtonLink>
        )}
        <Link href="/hall-booking/book" className="text-[13.5px] text-brand-800 underline underline-offset-2">
          Return to Booking Page
        </Link>
      </div>
    </div>
  )
}
