import { formatRupees } from '@/content/rates'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'
import type { DaySchedule } from '@/components/hall-booking/DailyScheduleEditor'

type PaymentChoice = 'later' | 'part' | 'full'

/**
 * Pure readout of state the parent already computed - no pricing math
 * lives here. Renders a placeholder state until dates are chosen rather
 * than inventing a number.
 */
export function BookingSummarySidebar({
  venueName,
  hallConfigLabel,
  bookingType,
  pencilExpiresAt,
  eventStartDate,
  eventEndDate,
  startTime,
  endTime,
  durationHours,
  dailySchedule,
  isExhibition,
  setupDate,
  teardownDate,
  actualExhibitionDays,
  totalReservedDays,
  subtotal,
  gstAmount,
  totalAmount,
  paymentChoice,
  depositAmount,
  requestOnly = false,
  gstPct = 18,
  securityDeposit = 0,
}: {
  venueName?: string
  hallConfigLabel?: string
  /** Undefined before a payment choice is meaningfully made yet. */
  bookingType?: 'confirmed' | 'pencil' | 'request'
  pencilExpiresAt?: string
  eventStartDate: string
  eventEndDate: string
  startTime?: string
  endTime?: string
  durationHours?: number
  dailySchedule?: DaySchedule[]
  /** Exhibition Centre only - switches the schedule rows to the dedicated "Exhibition Reservation Schedule" labels. */
  isExhibition?: boolean
  setupDate?: string
  teardownDate?: string
  /** The event's own days only - distinct from `totalReservedDays`, which includes the setup/teardown padding. */
  actualExhibitionDays?: number
  totalReservedDays?: number
  subtotal?: number
  gstAmount?: number
  totalAmount?: number
  paymentChoice: PaymentChoice
  depositAmount: number | ''
  /** A request (no payment now): the amounts are what is paid after approval. */
  requestOnly?: boolean
  /** The hall's GST % (from the ERP). */
  gstPct?: number
  /** Refundable security deposit (no GST), included in `totalAmount` when set. */
  securityDeposit?: number
}) {
  const hasDates = Boolean(eventStartDate && eventEndDate)
  const showDailySchedule = dailySchedule && dailySchedule.length > 1
  const estimated = requestOnly || paymentChoice !== 'full'

  return (
    <div className="rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11.5px] tracking-[0.12em] uppercase text-brand-600">Booking Summary</span>
        {bookingType && <BookingStatusBadge status={bookingType === 'request' ? 'requested' : bookingType === 'pencil' ? 'pencil' : 'confirmed'} />}
      </div>

      <dl className="mt-4 flex flex-col gap-2.5 text-[14.5px] m-0">
        <Row label="Venue" value={venueName} />
        {hallConfigLabel && <Row label="Configuration" value={hallConfigLabel} />}
        {bookingType && (
          <Row label="Booking Type" value={bookingType === 'request' ? 'Booking Request' : bookingType === 'pencil' ? 'Pencil Booking' : 'Confirmed Booking'} />
        )}
        {hasDates ? (
          isExhibition ? (
            <>
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-400">
                Exhibition Reservation Schedule
              </span>
              <Row label="Exhibition Start" value={eventStartDate} />
              <Row label="Exhibition End" value={eventEndDate} />
              {setupDate && <Row label="Pre-Preparation Date" value={setupDate} />}
              {teardownDate && <Row label="Post-Preparation Date" value={teardownDate} />}
              {actualExhibitionDays !== undefined && (
                <Row label="Actual Exhibition Duration" value={`${actualExhibitionDays} day${actualExhibitionDays === 1 ? '' : 's'}`} />
              )}
              {totalReservedDays !== undefined && (
                <Row label="Total Reserved Duration" value={`${totalReservedDays} day${totalReservedDays === 1 ? '' : 's'}`} />
              )}
              {pencilExpiresAt && (
                <Row label="Hold Expires" value={new Date(pencilExpiresAt).toLocaleString('en-IN')} />
              )}
            </>
          ) : (
            <>
              <Row label="Event Start" value={eventStartDate} />
              <Row label="Event End" value={eventEndDate} />
              {startTime && endTime && <Row label="Start Time" value={startTime} />}
              {startTime && endTime && <Row label="End Time" value={endTime} />}
              {durationHours !== undefined && <Row label="Total Duration" value={`${durationHours} Hours`} />}
              {totalReservedDays !== undefined && <Row label="Total Reserved Days" value={String(totalReservedDays)} />}
              {pencilExpiresAt && (
                <Row label="Hold Expires" value={new Date(pencilExpiresAt).toLocaleString('en-IN')} />
              )}
            </>
          )
        ) : (
          <p className="text-ink-500">Select your dates to see them here.</p>
        )}
      </dl>

      {showDailySchedule && (
        <div className="mt-4 border-t border-rule pt-4">
          <span className="text-[13px] font-semibold text-ink-700">Daily schedule</span>
          <ul className="mt-1.5 flex flex-col gap-1 list-none m-0 p-0 text-[13.5px] text-ink-700">
            {dailySchedule!.map((d) => (
              <li key={d.date} className="flex items-center justify-between">
                <span>{d.date}</span>
                <span className="tabular-nums text-ink-500">
                  {d.startTime} – {d.endTime}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {totalAmount !== undefined && subtotal !== undefined && gstAmount !== undefined ? (
        <div className="mt-4 border-t border-rule pt-4 flex flex-col gap-1.5 text-[15px]">
          {estimated && (
            <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-400">
              {requestOnly ? 'Payable after approval' : 'Estimated, not yet collected'}
            </span>
          )}
          <div className="flex items-center justify-between">
            <span className="text-ink-700">Rate</span>
            <span className="tabular-nums">{formatRupees(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-700">GST ({gstPct}%)</span>
            <span className="tabular-nums">{formatRupees(gstAmount)}</span>
          </div>
          {securityDeposit > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-ink-700">Security deposit (refundable)</span>
              <span className="tabular-nums">{formatRupees(securityDeposit)}</span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-rule pt-2 mt-1 font-semibold text-ink-900">
            <span>{estimated ? 'Estimated total' : 'Total payable'}</span>
            <span className="tabular-nums">{formatRupees(totalAmount)}</span>
          </div>
          {paymentChoice === 'part' && depositAmount !== '' && (
            <div className="flex items-center justify-between text-ink-500">
              <span>Deposit now / balance later</span>
              <span className="tabular-nums">
                {formatRupees(depositAmount)} / {formatRupees(totalAmount - depositAmount)}
              </span>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-4 border-t border-rule pt-4 text-ink-500 text-[14px]">
          Pricing appears once your dates are confirmed as available.
        </p>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink-500">{label}</dt>
      <dd className="m-0 text-right font-medium text-ink-900">{value}</dd>
    </div>
  )
}
