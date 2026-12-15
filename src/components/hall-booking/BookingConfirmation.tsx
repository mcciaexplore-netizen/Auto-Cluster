import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'

/** Paid bookings (an advance or in full) have a confirmation PDF to download. */
const HAS_CONFIRMATION = ['advance-paid', 'confirmed', 'completed']

/** Redesign of the existing success view - same two states (pencil vs confirmed), same data, plus the pencil-specific copy and actions the spec asks for. */
export function BookingConfirmation({
  referenceCode,
  status,
  pencilExpiresAt,
  offlinePayment = false,
}: {
  referenceCode: string
  status: string
  /** A pencil's hold, or (online payments off) how long a request holds the dates. */
  pencilExpiresAt?: string
  /** Online payments are off: after approval the visitor pays by bank transfer, UPI or cheque. */
  offlinePayment?: boolean
}) {
  const isPencil = status === 'pencil'
  const isRequest = status === 'requested'
  const waiting = isPencil || isRequest || status === 'pending-payment'
  return (
    <div className="rounded-lg border border-rule bg-white p-8 shadow-[var(--shadow-card)] text-center">
      <span
        className={
          'mx-auto flex size-12 items-center justify-center rounded-full text-[23px] ' +
          (waiting ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success')
        }
      >
        {waiting ? '🕐' : '✓'}
      </span>
      <h3 className="mt-4 text-[20px] font-display font-semibold m-0">
        {isRequest
          ? 'Booking Request Received'
          : isPencil
            ? 'Pencil Booking Request Submitted'
            : status === 'pending-payment'
              ? 'Waiting For Your Payment'
              : status === 'advance-paid'
                ? 'Advance Received'
                : 'Booking Confirmed'}
      </h3>
      <p className="mt-2 text-ink-700">
        {isRequest
          ? offlinePayment
            ? 'No payment is needed now. Our team will check your request and reply by email. Once it is approved, we send you the amount and our bank details; pay by bank transfer, UPI or cheque to confirm the booking.'
            : 'Our team will check your request and reply by email. Once it is approved you can pay online from your booking page to confirm it.'
          : isPencil
            ? 'Your hall dates have been tentatively held. Your booking is not yet confirmed. Please complete the confirmation process before the hold expires.'
            : status === 'pending-payment'
              ? 'Your dates are held for a short while. Complete the payment from your booking page to confirm them.'
              : 'A confirmation has been emailed to you: quote this reference in any follow-up.'}
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <BookingStatusBadge status={status} />
        <span className="font-mono font-semibold text-ink-900">{referenceCode}</span>
      </div>

      {(isPencil || isRequest) && pencilExpiresAt && (
        <p className="mt-3 text-[14.5px] text-ink-500">
          {isRequest ? 'Your Dates Are Held Until' : 'Hold Expires'} <span className="font-semibold text-ink-900">{new Date(pencilExpiresAt).toLocaleString('en-IN')}</span>
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {HAS_CONFIRMATION.includes(status) && (
          <ButtonLink href={`/api/hall-booking/confirmation/${referenceCode}`} download prefetch={false} size="sm">
            Download Confirmation (PDF)
          </ButtonLink>
        )}
        <ButtonLink href={`/hall-booking/manage/${referenceCode}`} variant="secondary" size="sm">
          View Booking Details
        </ButtonLink>
        {isPencil && (
          <ButtonLink href={`/hall-booking/manage/${referenceCode}`} size="sm">
            Proceed To Confirm Booking
          </ButtonLink>
        )}
        <Link href="/hall-booking/book" className="text-[14.5px] text-brand-800 underline underline-offset-2">
          Return To Booking Page
        </Link>
      </div>
    </div>
  )
}
