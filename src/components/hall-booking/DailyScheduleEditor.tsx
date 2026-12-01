import { useEffect, useState } from 'react'

export interface DaySchedule {
  date: string
  startTime: string
  endTime: string
}

const timeInputClass =
  'border border-rule rounded-md px-2.5 py-1.5 text-[13px] focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600'

/**
 * Descriptive-only daily schedule for a multi-day, day-priced booking (the
 * Exhibition Centre). One shared start/end time applies to every day by
 * default; a day can be edited individually (e.g. a shorter last day).
 * Carries no pricing or availability weight — purely what the organiser
 * tells us their planned hours are, shown back to them in the summary and
 * confirmation, and stored with the booking as-is.
 */
export function DailyScheduleEditor({
  eventDates,
  value,
  onChange,
}: {
  /** The event's own days only — not the setup/teardown days, which aren't part of the programme. */
  eventDates: string[]
  value: DaySchedule[]
  onChange: (schedule: DaySchedule[]) => void
}) {
  const [sharedStart, setSharedStart] = useState('09:00')
  const [sharedEnd, setSharedEnd] = useState('18:00')
  const [editingDate, setEditingDate] = useState<string | null>(null)

  // Reseed whenever the selected dates themselves change (new range picked),
  // keeping any day the organiser already customised.
  useEffect(() => {
    const byDate = new Map(value.map((d) => [d.date, d]))
    onChange(eventDates.map((date) => byDate.get(date) ?? { date, startTime: sharedStart, endTime: sharedEnd }))
    // Only re-run when the set of dates changes, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventDates.join(',')])

  function applySharedToAll(start: string, end: string) {
    setSharedStart(start)
    setSharedEnd(end)
    onChange(eventDates.map((date) => ({ date, startTime: start, endTime: end })))
  }

  function updateDay(date: string, patch: Partial<DaySchedule>) {
    onChange(value.map((d) => (d.date === date ? { ...d, ...patch } : d)))
  }

  if (eventDates.length === 0) return null

  return (
    <div className="rounded-lg border border-rule bg-white p-4">
      <span className="text-[13px] font-semibold text-ink-900">Daily schedule</span>
      <p className="mt-1 text-[12px] text-ink-500">
        Applies to every day by default — edit a specific day if its hours differ.
      </p>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-[12px] text-ink-700">
          Start (all days)
          <input
            type="time"
            value={sharedStart}
            onChange={(e) => applySharedToAll(e.target.value, sharedEnd)}
            className={timeInputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-ink-700">
          End (all days)
          <input
            type="time"
            value={sharedEnd}
            onChange={(e) => applySharedToAll(sharedStart, e.target.value)}
            className={timeInputClass}
          />
        </label>
      </div>

      <ul className="mt-3 flex flex-col gap-1.5 list-none m-0 p-0">
        {value.map((day) => {
          const invalid = day.endTime <= day.startTime
          const isEditing = editingDate === day.date
          return (
            <li key={day.date} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="font-medium text-ink-900">{day.date}</span>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => updateDay(day.date, { startTime: e.target.value })}
                      className={timeInputClass}
                    />
                    <span className="text-ink-400">to</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => updateDay(day.date, { endTime: e.target.value })}
                      className={timeInputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setEditingDate(null)}
                      className="text-[12px] text-brand-800 underline underline-offset-2"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingDate(day.date)}
                    className="flex items-center gap-2 text-ink-700 hover:text-brand-600"
                  >
                    <span className="tabular-nums">
                      {day.startTime} to {day.endTime}
                    </span>
                    <span className="text-[12px] underline underline-offset-2">Edit</span>
                  </button>
                )}
              </div>
              {invalid && <span className="text-[11.5px] text-error">End time must be after start time.</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
