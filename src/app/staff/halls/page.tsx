import Link from 'next/link'
import { requireStaff } from '@/server/auth'
import { listHalls } from '@/server/halls'

export const metadata = { title: 'Halls — Staff', robots: { index: false, follow: false } }

export default async function StaffHallsPage() {
  await requireStaff('halls:manage-availability')
  const halls = await listHalls()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-display font-semibold m-0">Halls</h1>
          <p className="mt-1 text-[14px] text-ink-500">
            Set a per-day price and manage the booking calendar for each hall.
          </p>
        </div>
        <Link href="/staff/halls/bookings" className="text-[13px] text-brand-800 underline underline-offset-2">
          View all bookings →
        </Link>
      </div>

      <div className="overflow-x-auto border border-rule rounded-md bg-white">
        <table className="w-full text-[13.5px] border-collapse">
          <thead>
            <tr className="border-b border-rule text-left">
              <th className="px-4 py-2.5 font-semibold">Hall</th>
              <th className="px-4 py-2.5 font-semibold">Capacity</th>
              <th className="px-4 py-2.5 font-semibold">Base price / day</th>
              <th className="px-4 py-2.5 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {halls.map((h) => (
              <tr key={h.id} className="border-b border-rule last:border-0">
                <td className="px-4 py-2.5">{h.name}</td>
                <td className="px-4 py-2.5 text-ink-500">{h.capacity}</td>
                <td className="px-4 py-2.5">
                  {h.pricingMode === 'hourly' ? (
                    <span className="font-mono text-[11px]">
                      {h.hourlyTiers.map((t) => `${t.label}: ₹${t.price.toLocaleString('en-IN')}`).join(' · ')}
                    </span>
                  ) : h.basePricePerDay === null ? (
                    <span className="font-mono text-[11px] uppercase text-warning">not set</span>
                  ) : (
                    `₹${h.basePricePerDay.toLocaleString('en-IN')}/day`
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <Link href={`/staff/halls/${h.slug}`} className="text-brand-800 underline underline-offset-2">
                    Manage calendar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
