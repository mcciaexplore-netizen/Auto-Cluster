import Link from 'next/link'
import { requireStaff } from '@/server/auth'
import { listBookings, type BookingStatus } from '@/server/bookings'

export const metadata = { title: 'Hall bookings — Staff', robots: { index: false, follow: false } }

const STATUS_FILTERS: BookingStatus[] = [
  'pencil',
  'confirmed',
  'released',
  'expired',
  'pending-payment',
  'failed',
  'cancelled',
]

export default async function StaffHallBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  await requireStaff('halls:manage-availability')
  const { status } = await searchParams
  const all = await listBookings()
  const bookings = status ? all.filter((b) => b.status === status) : all
  const byId = new Map(all.map((b) => [b.id, b]))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[24px] font-display font-semibold m-0">Hall bookings</h1>
        <p className="mt-1 text-[14px] text-ink-500">
          {bookings.length} of {all.length} bookings, all halls.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-[12px]">
        <Link
          href="/staff/halls/bookings"
          className={`font-mono uppercase px-3 py-1.5 rounded-full border ${!status ? 'bg-brand-800 text-white border-brand-800' : 'border-rule text-ink-700'}`}
        >
          All
        </Link>
        {STATUS_FILTERS.map((s) => (
          <Link
            key={s}
            href={`/staff/halls/bookings?status=${s}`}
            className={`font-mono uppercase px-3 py-1.5 rounded-full border ${status === s ? 'bg-brand-800 text-white border-brand-800' : 'border-rule text-ink-700'}`}
          >
            {s}
          </Link>
        ))}
      </div>

      {bookings.length === 0 ? (
        <p className="text-ink-500">Nothing here yet.</p>
      ) : (
        <div className="overflow-x-auto border border-rule rounded-md bg-white">
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr className="border-b border-rule text-left">
                <th className="px-4 py-2.5 font-semibold">Reference</th>
                <th className="px-4 py-2.5 font-semibold">Hall</th>
                <th className="px-4 py-2.5 font-semibold">Dates</th>
                <th className="px-4 py-2.5 font-semibold">Company</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Payment</th>
                <th className="px-4 py-2.5 font-semibold">Released by</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const releasedBy = b.releasedByBookingId ? byId.get(b.releasedByBookingId) : undefined
                return (
                  <tr key={b.id} className="border-b border-rule last:border-0">
                    <td className="px-4 py-2.5 font-mono">{b.referenceCode}</td>
                    <td className="px-4 py-2.5">{b.hallSlug}</td>
                    <td className="px-4 py-2.5 font-mono">
                      {b.blockedStartDate === b.blockedEndDate
                        ? b.blockedStartDate
                        : `${b.blockedStartDate} – ${b.blockedEndDate}`}
                      {b.startTime && <span className="text-ink-400"> · {b.startTime}–{b.endTime}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      {b.company.name}
                      {b.company.gstin && <span className="text-ink-400"> · {b.company.gstin}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      ₹{b.amount.toLocaleString('en-IN')}
                      <span className="block text-[11px] text-ink-400">
                        ₹{b.subtotal.toLocaleString('en-IN')} + GST ₹{b.gstAmount.toLocaleString('en-IN')} ·
                        paid ₹{b.amountPaid.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-mono text-[11px] uppercase">{b.status}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-mono text-[11px] uppercase">{b.paymentStatus}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px]">
                      {releasedBy ? releasedBy.referenceCode : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
