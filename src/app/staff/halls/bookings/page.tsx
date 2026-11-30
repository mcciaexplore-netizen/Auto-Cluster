import { requireStaff } from '@/server/auth'
import { listBookings } from '@/server/bookings'

export const metadata = { title: 'Hall bookings — Staff', robots: { index: false, follow: false } }

export default async function StaffHallBookingsPage() {
  await requireStaff('halls:manage-availability')
  const bookings = await listBookings()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[24px] font-display font-semibold m-0">Hall bookings</h1>
        <p className="mt-1 text-[14px] text-ink-500">{bookings.length} bookings, all halls.</p>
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
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Company</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Payment</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-rule last:border-0">
                  <td className="px-4 py-2.5 font-mono">{b.referenceCode}</td>
                  <td className="px-4 py-2.5">{b.hallSlug}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {b.date}
                    {b.startTime && <span className="text-ink-400"> · {b.startTime}–{b.endTime}</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    {b.company.name}
                    {b.company.gstin && <span className="text-ink-400"> · {b.company.gstin}</span>}
                  </td>
                  <td className="px-4 py-2.5">₹{b.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-[11px] uppercase">{b.status}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-[11px] uppercase">{b.paymentStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
