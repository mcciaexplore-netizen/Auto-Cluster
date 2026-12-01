import { formatRupees } from '@/content/rates'
import { cn } from '@/lib/cn'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'
import { DailyScheduleEditor, type DaySchedule } from '@/components/hall-booking/DailyScheduleEditor'

export interface DayAvailability {
  date: string
  status: 'available' | 'blocked' | 'held' | 'pencilled' | 'booked'
  price: number | null
}

export interface HourlyTier {
  label: string
  hours: number
  price: number
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

/** `new Date('YYYY-MM-DDT00:00:00').getDay()` — pure display math, no API shape change. */
function weekdayOf(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00`).getDay()
}

/** "14:00" → "02:00 PM" — display only, same 24h value is still what's submitted. */
export function to12Hour(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
}

/** `startTime + tierHours`, wrapped to HH:mm — pure display math from already-known inputs. */
export function addHours(time: string, hours: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h * 60 + m + hours * 60) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/** Every date from `start` to `end` inclusive — the event's own days, not setup/teardown. */
function datesInRangeInclusive(start: string, end: string): string[] {
  const out: string[] = []
  let cur = new Date(`${start}T00:00:00`)
  const last = new Date(`${end}T00:00:00`)
  while (cur <= last) {
    out.push(cur.toISOString().slice(0, 10))
    cur = new Date(cur.getTime() + 86_400_000)
  }
  return out
}

/**
 * The date picker — weekday-aligned month grid, legend, and the
 * selected-range readout. Purely presentational: every piece of selection
 * state and the day-click/month-nav handlers belong to the parent
 * (`HallBookingForm`), which also owns `rangeCheck`'s own availability
 * re-check — this component only renders what it's given.
 */
export function BookingCalendar({
  month,
  monthLabel,
  days,
  loadingDays,
  pricingMode,
  date,
  rangeStart,
  rangeEnd,
  hallType,
  rangeCheck,
  checkingRange,
  datesChosen,
  hourlyTiers,
  tierHours,
  startTime,
  startTimeOptions,
  dailySchedule,
  onDailyScheduleChange,
  onPrevMonth,
  onNextMonth,
  onDayClick,
  onSelectTier,
  onSelectStartTime,
}: {
  month: string
  monthLabel: string
  days: DayAvailability[]
  loadingDays: boolean
  pricingMode: 'day' | 'hourly'
  date: string
  rangeStart: string
  rangeEnd: string
  hallType?: 'exhibition' | 'standard'
  rangeCheck: {
    blockedStartDate: string
    blockedEndDate: string
    status: 'available' | 'pencilled' | 'booked'
  } | null
  checkingRange: boolean
  datesChosen: boolean
  hourlyTiers: HourlyTier[]
  tierHours: number | ''
  startTime: string
  startTimeOptions: (durationHours: number) => string[]
  dailySchedule: DaySchedule[]
  onDailyScheduleChange: (schedule: DaySchedule[]) => void
  onPrevMonth: () => void
  onNextMonth: () => void
  onDayClick: (day: DayAvailability) => void
  onSelectTier: (hours: number) => void
  onSelectStartTime: (time: string) => void
}) {
  const leadingBlanks = days.length > 0 ? weekdayOf(days[0].date) : 0

  return (
    <div className="rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrevMonth}
          aria-label="Previous month"
          className="flex size-9 items-center justify-center rounded-full border border-rule text-ink-700 hover:border-brand-600 hover:text-brand-600"
        >
          ←
        </button>
        <div className="text-center">
          <span className="block font-display text-[16px] font-semibold text-ink-900">{monthLabel}</span>
          <span className="block text-[12.5px] text-ink-500">
            {pricingMode === 'hourly' ? 'Pick a date' : 'Pick a start and end date'}
          </span>
        </div>
        <button
          type="button"
          onClick={onNextMonth}
          aria-label="Next month"
          className="flex size-9 items-center justify-center rounded-full border border-rule text-ink-700 hover:border-brand-600 hover:text-brand-600"
        >
          →
        </button>
      </div>

      {loadingDays ? (
        <p className="mt-6 text-ink-500 text-[13.5px]">Loading availability…</p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((w) => (
              <span key={w} className="text-center font-mono text-[11px] text-ink-400 pb-1">
                {w}
              </span>
            ))}
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {days.map((d) => {
              const selectable = d.status === 'available' || d.status === 'pencilled'
              const selected =
                pricingMode === 'hourly'
                  ? d.date === date
                  : (rangeStart && d.date === rangeStart) ||
                    (rangeEnd && d.date === rangeEnd) ||
                    (rangeStart !== '' && rangeEnd !== '' && d.date > rangeStart && d.date < rangeEnd)
              return (
                <button
                  type="button"
                  key={d.date}
                  disabled={!selectable}
                  onClick={() => onDayClick(d)}
                  title={d.status === 'pencilled' ? 'Tentatively held — bookable with full payment' : undefined}
                  className={cn(
                    'aspect-square text-[13px] font-mono rounded-md border transition-colors',
                    selected
                      ? 'bg-brand-600 text-white border-brand-600'
                      : d.status === 'pencilled'
                        ? 'bg-warning/15 text-ink-900 border-warning hover:border-brand-600'
                        : selectable
                          ? 'bg-white text-ink-900 border-rule hover:border-brand-600'
                          : 'bg-paper-2 text-ink-400 border-rule cursor-not-allowed',
                  )}
                >
                  {d.date.slice(-2)}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-ink-500">
            <span className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm border border-rule bg-white" /> Available
            </span>
            <BookingStatusBadge status="pencil" />
            <span className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm bg-paper-2 border border-rule" /> Unavailable / booked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm bg-brand-600" /> Selected
            </span>
          </div>
        </>
      )}

      {pricingMode === 'day' && rangeStart && (
        <>
          <div className="mt-4 rounded-md bg-paper-2 px-4 py-3 text-[13.5px] text-ink-700">
            {rangeEnd ? (
              <span className="font-semibold text-ink-900">
                {rangeStart} to {rangeEnd}
              </span>
            ) : (
              <>
                <span className="font-semibold text-ink-900">{rangeStart}</span> — now choose an end date
              </>
            )}
            {hallType === 'exhibition' && rangeCheck && (
              <span className="block mt-1 text-ink-500">
                Setup day {rangeCheck.blockedStartDate} and teardown day {rangeCheck.blockedEndDate} are reserved
                automatically — these are blocked for site preparation and breakdown, not extra event days.
              </span>
            )}
          </div>

          {rangeEnd && (
            <div className="mt-4">
              <DailyScheduleEditor
                eventDates={datesInRangeInclusive(rangeStart, rangeEnd)}
                value={dailySchedule}
                onChange={onDailyScheduleChange}
              />
            </div>
          )}
        </>
      )}

      {pricingMode === 'hourly' && date && (
        <div className="mt-4 flex flex-col gap-3">
          <div>
            <span className="text-[13px] font-semibold block mb-1.5">Duration</span>
            <div className="flex flex-wrap gap-2">
              {hourlyTiers.map((t) => (
                <button
                  type="button"
                  key={t.label}
                  onClick={() => onSelectTier(t.hours)}
                  className={cn(
                    'text-[13px] rounded-full px-4 py-2 border',
                    tierHours === t.hours
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-ink-900 border-rule hover:border-brand-600',
                  )}
                >
                  {t.label} — {formatRupees(t.price)}
                </button>
              ))}
            </div>
            <span className="block mt-1.5 text-[12px] text-ink-500">Rates above exclude GST.</span>
          </div>
          {tierHours !== '' && (
            <label className="flex flex-col gap-1 text-[13px]">
              Start time
              <select
                value={startTime}
                onChange={(e) => onSelectStartTime(e.target.value)}
                className="border border-rule rounded px-3 py-2 w-40"
              >
                <option value="">Choose a time</option>
                {startTimeOptions(Number(tierHours)).map((t) => (
                  <option key={t} value={t}>
                    {to12Hour(t)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {tierHours !== '' && startTime && (
            <div className="rounded-md bg-paper-2 px-4 py-3 text-[13.5px]">
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span>
                  <span className="text-ink-500">Start Time: </span>
                  <span className="font-semibold text-ink-900">{to12Hour(startTime)}</span>
                </span>
                <span>
                  <span className="text-ink-500">End Time: </span>
                  <span className="font-semibold text-ink-900">{to12Hour(addHours(startTime, Number(tierHours)))}</span>
                </span>
                <span>
                  <span className="text-ink-500">Duration: </span>
                  <span className="font-semibold text-ink-900">{tierHours} Hours</span>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {checkingRange && datesChosen && <p className="mt-2 text-[12.5px] text-ink-500">Checking…</p>}
      {!checkingRange && rangeCheck?.status === 'booked' && (
        <p className="mt-2 text-[13px] text-error">These dates are fully booked.</p>
      )}
    </div>
  )
}
