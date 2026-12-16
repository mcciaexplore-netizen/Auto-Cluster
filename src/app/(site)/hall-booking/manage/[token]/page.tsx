import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBookingByAccessToken } from '@/server/bookings'
import { PageHero, Section } from '@/components/ui/Section'
import { formatRupees } from '@/content/rates'
import { formatIST } from '@/lib/datetime'
import { PayBalanceButton } from '@/components/PayBalanceButton'

export const metadata: Metadata = { title: 'Manage your booking', robots: { index: false, follow: false } }

const STATUS_LABEL: Record<string, string> = {
  'pending-payment': 'Payment in progress',
  pencil: 'Tentative ("pencil") hold',
  confirmed: 'Confirmed',
  released: 'Released',
  expired: 'Expired',
  cancelled: 'Cancelled',
  failed: 'Payment did not complete',
}

export default async function ManageBookingPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const booking = await getBookingByAccessToken(token)
  if (!booking) notFound()

  const balance = booking.totalAmount - booking.amountPaid

  return (
    <>
      <PageHero eyebrow="Hall Booking" title={`Booking ${booking.referenceCode}`} subtitle={booking.hallSlug} />

      <Section tone="white">
        <div className="max-w-[560px] flex flex-col gap-5">
          <div className="border border-rule rounded-md bg-white p-5">
            <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-brand-600">
              {STATUS_LABEL[booking.status] ?? booking.status}
            </span>
            <p className="mt-2 text-[15px] text-ink-700">
              {booking.blockedStartDate === booking.blockedEndDate
                ? booking.blockedStartDate
                : `${booking.blockedStartDate} to ${booking.blockedEndDate}`}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[14.5px]">
              <dt className="text-ink-500">Total amount</dt>
              <dd className="m-0 text-right tabular-nums">{formatRupees(booking.totalAmount)}</dd>
              <dt className="text-ink-500">Paid so far</dt>
              <dd className="m-0 text-right tabular-nums">{formatRupees(booking.amountPaid)}</dd>
              {booking.status === 'pencil' && (
                <>
                  <dt className="text-ink-500">Balance due</dt>
                  <dd className="m-0 text-right tabular-nums font-semibold">{formatRupees(balance)}</dd>
                </>
              )}
              {booking.pencilExpiresAt && (
                <>
                  <dt className="text-ink-500">Pay by</dt>
                  <dd className="m-0 text-right">{formatIST(booking.pencilExpiresAt)}</dd>
                </>
              )}
            </dl>

            {booking.status === 'pencil' && (
              <div className="mt-5">
                <PayBalanceButton bookingId={booking.id} balance={balance} />
              </div>
            )}

            {booking.status === 'released' && (
              <p className="mt-4 text-[14.5px] text-ink-700">
                These dates were taken over by another customer's full payment. Any amount you paid has
                been refunded.
              </p>
            )}

            {booking.status === 'expired' && (
              <p className="mt-4 text-[14.5px] text-ink-700">
                This hold expired unpaid and the dates were released. Any amount you paid has been
                refunded.
              </p>
            )}
          </div>

          <a
            href={`/api/hall-booking/receipt/${token}`}
            download
            className="inline-flex w-fit items-center text-[14.5px] font-semibold text-brand-800 underline underline-offset-2"
          >
            Download booking details (PDF)
          </a>

          <p className="text-[14px] text-ink-500">
            Questions about this booking? Call +91 20 6633 3700 and quote reference {booking.referenceCode}.
          </p>
        </div>
      </Section>
    </>
  )
}
