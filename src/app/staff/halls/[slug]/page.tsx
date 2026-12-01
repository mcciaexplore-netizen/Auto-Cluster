import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requireStaff } from '@/server/auth'
import { getHallBySlug } from '@/server/halls'
import { getMonthAvailability, type DayAvailability } from '@/server/slots'
import { toggleDayBlockedAction, setDayPriceAction, setBasePriceAction, setHourlyTierPriceAction } from '../actions'

export const metadata = { title: 'Hall calendar — Staff', robots: { index: false, follow: false } }

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number)
  const d = new Date(year, mon - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const STATUS_LABEL: Record<DayAvailability['status'], string> = {
  available: 'Open',
  blocked: 'Blocked',
  held: 'Held (payment pending)',
  pencilled: 'Pencilled (tentative)',
  booked: 'Booked',
}

export default async function StaffHallCalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ month?: string }>
}) {
  await requireStaff('halls:manage-availability')
  const { slug } = await params
  const { month: monthParam } = await searchParams

  const hall = await getHallBySlug(slug)
  if (!hall) notFound()

  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : currentMonth()
  const days = await getMonthAvailability(hall, month)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/staff/halls" className="text-[13px] text-brand-800 underline underline-offset-2">
          ← All halls
        </Link>
        <h1 className="mt-2 text-[24px] font-display font-semibold m-0">{hall.name}</h1>
        <p className="mt-1 text-[14px] text-ink-500">{hall.capacity}</p>
      </div>

      {hall.pricingMode === 'day' ? (
        <form action={setBasePriceAction} className="flex items-end gap-3 border border-rule rounded-md bg-white p-4">
          <input type="hidden" name="hallId" value={hall.id} />
          <label className="flex flex-col gap-1 text-[13px]">
            Base price per day (₹)
            <input
              type="number"
              name="basePricePerDay"
              min={0}
              defaultValue={hall.basePricePerDay ?? ''}
              className="border border-rule rounded px-2 py-1.5 w-40"
            />
          </label>
          <button type="submit" className="px-3 py-1.5 bg-brand-800 text-white rounded text-[13px]">
            Save price
          </button>
          {hall.basePricePerDay === null && (
            <span className="text-[12px] text-warning">
              No price set — this hall cannot be booked with payment until one is.
            </span>
          )}
        </form>
      ) : (
        <div className="border border-rule rounded-md bg-white p-4">
          <p className="text-[13px] font-semibold mb-3">Hourly rates</p>
          <div className="flex flex-wrap gap-3">
            {hall.hourlyTiers.map((tier, i) => (
              <form key={tier.label} action={setHourlyTierPriceAction} className="flex items-end gap-2">
                <input type="hidden" name="hallId" value={hall.id} />
                <input type="hidden" name="tierIndex" value={i} />
                <label className="flex flex-col gap-1 text-[12.5px]">
                  {tier.label} (₹)
                  <input
                    type="number"
                    name="price"
                    min={0}
                    defaultValue={tier.price}
                    className="border border-rule rounded px-2 py-1.5 w-28"
                  />
                </label>
                <button type="submit" className="px-2.5 py-1.5 bg-brand-800 text-white rounded text-[12px]">
                  Save
                </button>
              </form>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Link
          href={`/staff/halls/${hall.slug}?month=${shiftMonth(month, -1)}`}
          className="text-[13px] text-brand-800 underline underline-offset-2"
        >
          ← Previous month
        </Link>
        <span className="font-mono text-[13px]">{month}</span>
        <Link
          href={`/staff/halls/${hall.slug}?month=${shiftMonth(month, 1)}`}
          className="text-[13px] text-brand-800 underline underline-offset-2"
        >
          Next month →
        </Link>
      </div>

      <div className="overflow-x-auto border border-rule rounded-md bg-white">
        <table className="w-full text-[13.5px] border-collapse">
          <thead>
            <tr className="border-b border-rule text-left">
              <th className="px-4 py-2.5 font-semibold">Date</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold">Price override</th>
              <th className="px-4 py-2.5 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.date} className="border-b border-rule last:border-0">
                <td className="px-4 py-2.5 font-mono">{day.date}</td>
                <td className="px-4 py-2.5">
                  <span className="font-mono text-[11px] uppercase">{STATUS_LABEL[day.status]}</span>
                </td>
                <td className="px-4 py-2.5">
                  <form action={setDayPriceAction} className="flex items-center gap-2">
                    <input type="hidden" name="hallId" value={hall.id} />
                    <input type="hidden" name="date" value={day.date} />
                    <input
                      type="number"
                      name="price"
                      min={0}
                      defaultValue={day.price ?? ''}
                      placeholder="base price"
                      className="border border-rule rounded px-2 py-1 w-28 text-[12.5px]"
                    />
                    <button type="submit" className="text-[12px] text-brand-800 underline underline-offset-2">
                      Save
                    </button>
                  </form>
                </td>
                <td className="px-4 py-2.5">
                  {(day.status === 'available' || day.status === 'blocked') && (
                    <form action={toggleDayBlockedAction}>
                      <input type="hidden" name="hallId" value={hall.id} />
                      <input type="hidden" name="date" value={day.date} />
                      <input type="hidden" name="blocked" value={day.status === 'available' ? 'true' : 'false'} />
                      <button type="submit" className="text-[12px] text-brand-800 underline underline-offset-2">
                        {day.status === 'available' ? 'Block' : 'Re-open'}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
