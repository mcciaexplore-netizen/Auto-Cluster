import { useEffect, useRef, useState } from 'react'
import { formatRupees } from '@/content/rates'
import { cn } from '@/lib/cn'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'
import { DailyScheduleEditor, type DaySchedule } from '@/components/hall-booking/DailyScheduleEditor'

export type ConflictRole = 'preparation' | 'exhibition' | 'dismantling'

const CONFLICT_LABEL: Record<ConflictRole, string> = {
  preparation: 'Preparation day',
  exhibition: 'Exhibition day',
  dismantling: 'Dismantling day',
}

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

// Monday-first, matching the reference calendar's convention.
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** `new Date('YYYY-MM-DDT00:00:00').getDay()` remapped to Monday-first (0=Mon…6=Sun) - pure display math, no API shape change. */
function weekdayOf(dateStr: string): number {
  return (new Date(`${dateStr}T00:00:00`).getDay() + 6) % 7
}

function todayISODate(): string {
  return new Date().toISOString().slice(0, 10)
}

/** "14:00" → "02:00 PM" - display only, same 24h value is still what's submitted. */
export function to12Hour(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
}

/** `startTime + tierHours`, wrapped to HH:mm - pure display math from already-known inputs. */
export function addHours(time: string, hours: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = (h * 60 + m + hours * 60) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function CalendarIcon({ className = 'text-ink-400' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={cn('size-4 shrink-0', className)} aria-hidden="true">
      <rect x="3" y="4.5" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M3 8h14M6.5 2.5v3M13.5 2.5v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/** A collapsed date field - a button, not a real date input, since clicking
 * it reopens this same component's own calendar grid rather than a native
 * picker. A wide "Select Date" box plus a separate calendar-icon button
 * beside it (label above both), on request - one shared style for every
 * date field this component shows, whether that's the single "Booking
 * Date" an hourly hall needs or the "Start Date"/"End Date" pair a
 * day-priced hall needs. */
function DateField({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-ink-400">{label}</span>
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={onClick}
          className="min-w-[160px] flex-1 rounded-md border border-rule px-3 py-2.5 text-left hover:border-brand-600"
        >
          <span className={cn('text-[14.5px]', value ? 'font-semibold text-ink-900' : 'text-ink-400')}>
            {value || 'Select Date'}
          </span>
        </button>
        <button
          type="button"
          onClick={onClick}
          aria-label="Open calendar"
          className="flex size-10 shrink-0 items-center justify-center rounded-md border border-rule bg-paper-2 hover:border-brand-600"
        >
          <CalendarIcon className="text-brand-600" />
        </button>
      </div>
    </div>
  )
}

/** Every date from `start` to `end` inclusive - the event's own days, not setup/teardown. */
function datesInRangeInclusive(start: string, end: string): string[] {
  const out: string[] = []
  let cur = new Date(`${start}T00:00:00Z`)
  const last = new Date(`${end}T00:00:00Z`)
  while (cur <= last) {
    out.push(cur.toISOString().slice(0, 10))
    cur = new Date(cur.getTime() + 86_400_000)
  }
  return out
}

/**
 * The date picker - weekday-aligned month grid, legend, and the
 * selected-range readout. Purely presentational: every piece of selection
 * state and the day-click/month-nav handlers belong to the parent
 * (`HallBookingForm`), which also owns `rangeCheck`'s own availability
 * re-check - this component only renders what it's given.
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
  onClearDates,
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
    conflicts?: { date: string; role: ConflictRole }[]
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
  /** Day-priced halls only - resets the chosen range back to empty. */
  onClearDates?: () => void
}) {
  const leadingBlanks = days.length > 0 ? weekdayOf(days[0].date) : 0
  // Only auto-collapse once the picked range is actually bookable - a
  // conflicting range stays open so its per-date conflict list (below) is
  // visible rather than hidden behind the collapsed field view.
  const rangeDatesChosen =
    pricingMode === 'day' && Boolean(rangeStart && rangeEnd) && rangeCheck?.status !== 'booked' && !checkingRange

  // Starts closed, opens on a field click, and closes again once the
  // date(s) needed are picked - a day-priced hall still needs its range to
  // actually be bookable first; an hourly hall just needs the one date,
  // since its own duration-tier and time-slot pickers (below, not inside
  // this grid) are what the visitor interacts with next.
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (rangeDatesChosen || (pricingMode === 'hourly' && Boolean(date))) setOpen(false)
  }, [rangeDatesChosen, pricingMode, date])

  // The grid now floats as a popover anchored under the field(s) rather
  // than replacing them in the page's own flow, on request - so a click
  // anywhere else closes it, the same as any other dropdown/date-picker
  // widget. `mousedown`, not `click`: fires before the day-button's own
  // `onClick`, so picking a day doesn't first get treated as a click
  // "outside" a stale open state from the previous render.
  const containerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function handlePointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const tierAndTimeSlotPicker = pricingMode === 'hourly' && date && (
    <div className="flex flex-col gap-4">
      <div>
        <span className="block text-center text-[14px] font-semibold mb-2 lg:text-left">Choose your price band</span>
        <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
          {hourlyTiers.map((t) => (
            <button
              type="button"
              key={t.label}
              onClick={() => onSelectTier(t.hours)}
              className={cn(
                'text-[14px] rounded-full px-4 py-2 border',
                tierHours === t.hours
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-ink-900 border-rule hover:border-brand-600',
              )}
            >
              {t.label}: {formatRupees(t.price)}
            </button>
          ))}
        </div>
        <span className="block mt-1.5 text-center text-[13px] text-ink-500 lg:text-left">Rates above exclude GST.</span>
      </div>

      {tierHours !== '' && (
        <div>
          <span className="block text-center text-[14px] font-semibold mb-2 lg:text-left">Choose a time slot</span>
          <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
            {startTimeOptions(Number(tierHours)).map((t) => {
              const end = addHours(t, Number(tierHours))
              const isSelected = startTime === t
              return (
                <button
                  type="button"
                  key={t}
                  onClick={() => onSelectStartTime(t)}
                  className={cn(
                    'text-[14px] font-mono rounded-full px-4 py-2 border transition-colors',
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-ink-900 border-rule hover:border-brand-600',
                  )}
                >
                  {to12Hour(t)} – {to12Hour(end)}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )

  const hasRange = pricingMode === 'day' && Boolean(rangeStart && rangeEnd)

  return (
    <div ref={containerRef} className="relative">
      <div className="rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        {pricingMode === 'day' ? (
          <>
            {/* "Change dates" was shown here regardless of whether anything
                had been picked yet - redundant with the fields themselves,
                which already open the popover below on click, before a
                range exists. Once a range IS picked, the link does real
                work instead (`onClearDates`, resetting the range) and says
                so ("Clear dates"), alongside a day-count readout neither
                field shows on its own. */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <DateField label="Start Date" value={rangeStart} onClick={() => setOpen(true)} />
                <DateField label="End Date" value={rangeEnd} onClick={() => setOpen(true)} />
                {hasRange && (
                  <span className="font-mono text-[12.5px] font-semibold text-brand-700 bg-brand-50 rounded-full px-3 py-1">
                    {datesInRangeInclusive(rangeStart, rangeEnd).length} Day
                    {datesInRangeInclusive(rangeStart, rangeEnd).length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
              {hasRange && (
                <button
                  type="button"
                  onClick={() => onClearDates?.()}
                  className="text-[13.5px] text-brand-800 underline underline-offset-2"
                >
                  Clear dates
                </button>
              )}
            </div>

            {rangeStart && (
              <div className="mt-4 rounded-md bg-paper-2 px-4 py-3 text-[14.5px] text-ink-700">
                {rangeEnd ? (
                  <span className="font-semibold text-ink-900">
                    {rangeStart} to {rangeEnd}
                  </span>
                ) : (
                  <>
                    <span className="font-semibold text-ink-900">{rangeStart}</span>: now choose an end date
                  </>
                )}
                {hallType === 'exhibition' && rangeCheck && (
                  <span className="block mt-1 text-ink-500">
                    Setup day {rangeCheck.blockedStartDate} and teardown day {rangeCheck.blockedEndDate} are
                    reserved automatically: these are blocked for site preparation and breakdown, not extra
                    event days.
                  </span>
                )}
              </div>
            )}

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
        ) : (
          <>
            <DateField label="Booking Date" value={date} onClick={() => setOpen(true)} />
            {tierAndTimeSlotPicker && <div className="mt-4">{tierAndTimeSlotPicker}</div>}
          </>
        )}

        {checkingRange && datesChosen && <p className="mt-2 text-center text-[13.5px] text-ink-500">Checking…</p>}
        {!checkingRange && rangeCheck?.status === 'booked' && (
          <div className="mt-2 flex flex-col gap-1">
            {rangeCheck.conflicts && rangeCheck.conflicts.length > 0 ? (
              rangeCheck.conflicts.map((c) => (
                <p key={c.date} className="text-[14px] text-error">
                  {CONFLICT_LABEL[c.role]} {c.date} conflicts with an existing booking. Choose different dates.
                </p>
              ))
            ) : (
              <p className="text-[14px] text-error">These dates are fully booked.</p>
            )}
          </div>
        )}
      </div>

      {/* The calendar grid now floats as a popover anchored under the
          field(s) above, on request, instead of replacing them in the
          page's own flow - closes itself (the effect near the top of this
          component) once a valid selection is made, or on an outside
          click, same as any other date-picker widget. */}
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full sm:w-[260px] rounded-xl border border-rule bg-white p-3 shadow-[0_16px_40px_rgba(16,24,40,0.22)]">
          <div className="mx-auto flex max-w-[220px] items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border border-rule text-[12px] text-ink-700 hover:border-brand-600 hover:text-brand-600"
            >
              ←
            </button>
            <div className="text-center">
              <span className="block font-display text-[13px] font-semibold text-ink-900">{monthLabel}</span>
              <span className="block text-[10px] text-ink-500">
                {pricingMode === 'hourly' ? 'Pick a date' : 'Pick a start and end date'}
              </span>
            </div>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border border-rule text-[12px] text-ink-700 hover:border-brand-600 hover:text-brand-600"
            >
              →
            </button>
          </div>

          {loadingDays ? (
            <p className="mt-6 text-center text-ink-500 text-[14.5px]">Loading availability…</p>
          ) : (
            <>
              <div className="mx-auto mt-3 grid max-w-[220px] grid-cols-7 gap-0.5">
                {WEEKDAYS.map((w) => (
                  <span key={w} className="text-center font-mono text-[9.5px] font-semibold text-ink-400 pb-1">
                    {w}
                  </span>
                ))}
                {Array.from({ length: leadingBlanks }).map((_, i) => (
                  <span key={`blank-${i}`} aria-hidden="true" />
                ))}
                {days.map((d) => {
                  const isPast = d.date < todayISODate()
                  const isToday = d.date === todayISODate()
                  const selectable = !isPast && (d.status === 'available' || d.status === 'pencilled')
                  const selected =
                    pricingMode === 'hourly'
                      ? d.date === date
                      : (rangeStart && d.date === rangeStart) ||
                        (rangeEnd && d.date === rangeEnd) ||
                        (rangeStart !== '' && rangeEnd !== '' && d.date > rangeStart && d.date < rangeEnd)
                  // Prep/dismantling days - exhibition halls only, derived
                  // from the already-computed blocked range vs. the user's
                  // own picked range, never a separate selection.
                  const isPrepOrDismantling =
                    hallType === 'exhibition' &&
                    rangeCheck &&
                    (d.date === rangeCheck.blockedStartDate || d.date === rangeCheck.blockedEndDate) &&
                    d.date !== rangeStart &&
                    d.date !== rangeEnd
                  return (
                    <button
                      type="button"
                      key={d.date}
                      disabled={!selectable}
                      onClick={() => onDayClick(d)}
                      title={
                        isPast
                          ? 'In the past: not bookable'
                          : isPrepOrDismantling
                            ? d.date === rangeCheck!.blockedStartDate
                              ? 'Preparation day: reserved automatically'
                              : 'Dismantling day: reserved automatically'
                            : d.status === 'pencilled'
                              ? 'Tentatively held: bookable with full payment'
                              : undefined
                      }
                      className={cn(
                        'relative aspect-square text-[11px] font-mono font-semibold rounded border transition-all duration-150',
                        isToday && !selected && 'ring-2 ring-brand-400 ring-offset-1',
                        isPrepOrDismantling
                          ? 'bg-warning text-white border-warning shadow-sm'
                          : selected
                            ? 'bg-brand-600 text-white border-brand-600 shadow-[var(--shadow-card)]'
                            : isPast
                              ? 'bg-paper text-ink-400 border-transparent cursor-not-allowed opacity-60'
                              : d.status === 'pencilled'
                                ? 'bg-warning/15 text-warning border-warning/40 hover:bg-warning/25'
                                : selectable
                                  ? 'bg-success/10 text-success border-success/20 hover:bg-success/20 hover:border-success/40 hover:-translate-y-px'
                                  : 'bg-paper-2 text-ink-400 border-rule cursor-not-allowed',
                      )}
                    >
                      {d.date.slice(-2)}
                    </button>
                  )
                })}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9px] text-ink-500">
                <span className="flex items-center gap-1">
                  <span className="inline-block size-1.5 rounded-full bg-success" /> Available
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block size-1.5 rounded-full bg-warning" /> Tentatively held
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block size-1.5 rounded-full bg-ink-400" /> Unavailable / booked
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block size-1.5 rounded-full bg-brand-600" /> Selected
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block size-1.5 rounded-full border-2 border-brand-400" /> Today
                </span>
                {hallType === 'exhibition' && (
                  <span className="flex items-center gap-1">
                    <span className="inline-block size-1.5 rounded-full bg-warning" /> Preparation / dismantling
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
