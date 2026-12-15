import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBooking, websiteStatus } from '@/server/erp-bookings'
import { ErpError, ERP_DOWN } from '@/server/erp-client'
import { PageHero, Section } from '@/components/ui/Section'
import { formatRupees } from '@/content/rates'
import { PayBalanceButton } from '@/components/PayBalanceButton'
import { ButtonLink } from '@/components/ui/Button'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'

export const metadata: Metadata = { title: 'Manage your booking', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const rupees = (paise: number) => formatRupees(paise / 100)
const day = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

/** /hall-booking/manage/<code>: the visitor's booking, read from the ERP. Reached only by the code in their emails. */
export default async function ManageBookingPage({ params }: { params: Promise<{ referenceCode: string }> }) {
  const { referenceCode } = await params
  let booking
  try {
    booking = await getBooking(referenceCode)
  } catch (e) {
    return (
      <>
        <PageHero eyebrow="Hall Booking" title="Your booking" />
        <Section tone="white">
          <p className="max-w-[560px] text-ink-700">{e instanceof ErpError && e.status !== 401 ? e.message : ERP_DOWN}</p>
        </Section>
      </>
    )
  }
  if (!booking) notFound()

  const status = websiteStatus(booking.status)
  const dates = booking.eventStart === booking.eventEnd ? day(booking.eventStart) : `${day(booking.eventStart)} to ${day(booking.eventEnd)}`
  const blocked = booking.blockedStart !== booking.eventStart || booking.blockedEnd !== booking.eventEnd

  return (
    <>
      <PageHero eyebrow="Hall Booking" title={`Booking ${booking.bookingNo}`} subtitle={booking.hall.name} />

      <Section tone="white">
        <div className="max-w-[560px] flex flex-col gap-5">
          <div className="border border-rule rounded-md bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <BookingStatusBadge status={status} />
              <span className="font-mono text-[13px] text-ink-500">Reference {booking.code}</span>
            </div>
            <p className="mt-3 text-[15px] text-ink-700">{booking.statusHelp}</p>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[14.5px]">
              <dt className="text-ink-500">Event</dt>
              <dd className="m-0 text-right">{booking.eventName}</dd>
              <dt className="text-ink-500">Dates</dt>
              <dd className="m-0 text-right">
                {dates}
                {booking.startTime && ` · ${booking.startTime}${booking.endTime ? `–${booking.endTime}` : ''}`}
              </dd>
              {blocked && (
                <>
                  <dt className="text-ink-500">Hall reserved</dt>
                  <dd className="m-0 text-right">
                    {day(booking.blockedStart)} to {day(booking.blockedEnd)} (with set-up and dismantling)
                  </dd>
                </>
              )}
              <dt className="text-ink-500">Hall charges</dt>
              <dd className="m-0 text-right tabular-nums">{rupees(booking.subtotalPaise)}</dd>
              <dt className="text-ink-500">GST ({booking.gstPct}%)</dt>
              <dd className="m-0 text-right tabular-nums">{rupees(booking.gstPaise)}</dd>
              {booking.securityDepositPaise > 0 && (
                <>
                  <dt className="text-ink-500">Security deposit (returned after the event)</dt>
                  <dd className="m-0 text-right tabular-nums">{rupees(booking.securityDepositPaise)}</dd>
                </>
              )}
              <dt className="text-ink-500 font-semibold">Total</dt>
              <dd className="m-0 text-right tabular-nums font-semibold">{rupees(booking.totalPaise)}</dd>
              <dt className="text-ink-500">Paid so far</dt>
              <dd className="m-0 text-right tabular-nums">{rupees(booking.paidPaise)}</dd>
              {booking.duePaise > 0 && !['cancelled', 'declined', 'expired', 'released', 'failed'].includes(status) && (
                <>
                  <dt className="text-ink-500">Still due</dt>
                  <dd className="m-0 text-right tabular-nums font-semibold">{rupees(booking.duePaise)}</dd>
                </>
              )}
              {booking.holdUntil && (
                <>
                  <dt className="text-ink-500">{status === 'pencil' || status === 'pending-payment' || status === 'requested' ? 'Held until' : 'Pay by'}</dt>
                  <dd className="m-0 text-right">{when(booking.holdUntil)}</dd>
                </>
              )}
            </dl>

            {booking.hasConfirmation && (
              <div className="mt-5">
                <ButtonLink href={`/api/hall-booking/confirmation/${booking.code}`} download prefetch={false} variant="secondary" size="sm">
                  Download confirmation (PDF)
                </ButtonLink>
              </div>
            )}

            {booking.canPay && (
              <div className="mt-5">
                <PayBalanceButton
                  referenceCode={booking.code}
                  due={booking.duePaise / 100}
                  minimum={booking.minPaymentPaise < booking.duePaise ? Math.ceil(booking.minPaymentPaise / 100) : undefined}
                />
              </div>
            )}

            {booking.payOffline && (
              <div className="mt-5 rounded-md border border-rule bg-paper-2 p-4">
                <h3 className="text-[15px] font-semibold m-0">How to pay</h3>
                <p className="mt-1 text-[14.5px] text-ink-700">
                  Please pay <span className="font-semibold tabular-nums">{rupees(booking.duePaise)}</span>
                  {booking.holdUntil ? ` by ${when(booking.holdUntil)}` : ''} by bank transfer, UPI or cheque, quoting{' '}
                  <span className="font-mono">{booking.paymentReference ?? booking.bookingNo}</span>. We confirm your booking once the payment reaches us.
                  {status === 'approved' && booking.minPaymentPaise < booking.duePaise
                    ? ` Paying at least ${rupees(booking.minPaymentPaise)} now books your dates; the rest is due before the event.`
                    : ''}
                </p>
                {booking.bankDetails ? (
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[14.5px]">
                    {(
                      [
                        ['Account name', booking.bankDetails.accountName],
                        ['Bank', booking.bankDetails.bankName],
                        ['Branch', booking.bankDetails.branch],
                        ['Account number', booking.bankDetails.accountNumber],
                        ['IFSC', booking.bankDetails.ifsc],
                        ['UPI ID', booking.bankDetails.upiId],
                      ] as const
                    )
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-ink-500">{k}</dt>
                          <dd className="m-0 font-mono select-all">{v}</dd>
                        </div>
                      ))}
                  </dl>
                ) : (
                  <p className="mt-2 text-[14.5px] text-ink-700">Call +91 20 6633 3700 for our bank details.</p>
                )}
              </div>
            )}

            {booking.declinedReason && <p className="mt-4 text-[14.5px] text-ink-700">Reason: {booking.declinedReason}</p>}

            {booking.payments.length > 0 && (
              <div className="mt-5">
                <h3 className="text-[14px] font-semibold m-0">Payments</h3>
                <ul className="mt-2 flex flex-col gap-1 text-[14px] text-ink-700">
                  {booking.payments.map((p, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        {when(p.paidAt)} · {p.how}
                      </span>
                      <span className="tabular-nums">{rupees(p.amountPaise)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {booking.refunds.length > 0 && (
              <div className="mt-5">
                <h3 className="text-[14px] font-semibold m-0">Refunds</h3>
                <ul className="mt-2 flex flex-col gap-1 text-[14px] text-ink-700">
                  {booking.refunds.map((r, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{r.status === 'done' && r.doneAt ? `Refunded on ${when(r.doneAt)}` : 'Refund in progress'}</span>
                      <span className="tabular-nums">{rupees(r.amountPaise)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <p className="text-[14px] text-ink-500">
            Questions about this booking? Call +91 20 6633 3700 and quote booking {booking.bookingNo}.
          </p>
        </div>
      </Section>
    </>
  )
}
