'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { gstinSchema } from '@/lib/validation'
import { guidelinesDocument } from '@/content/venues'
import { formatRupees, type HallRateLine } from '@/content/rates'
import { PENCIL_MIN_DEPOSIT_PCT } from '@/content/booking-policy'
import type { ImageRef } from '@/lib/types'
import { VenueSummaryCard } from '@/components/hall-booking/VenueSummaryCard'
import {
  BookingCalendar,
  addHours,
  to12Hour,
  type DayAvailability,
  type HourlyTier,
} from '@/components/hall-booking/BookingCalendar'
import { BookingTypeSelector, type BookingKind } from '@/components/hall-booking/BookingTypeSelector'
import { PaymentOptionsFieldset } from '@/components/hall-booking/PaymentOptionsFieldset'
import { PencilPolicyNotice } from '@/components/hall-booking/PencilPolicyNotice'
import { CustomerDetailsFieldsets } from '@/components/hall-booking/CustomerDetailsFieldsets'
import { BookingSummarySidebar } from '@/components/hall-booking/BookingSummarySidebar'
import { BookingConfirmation } from '@/components/hall-booking/BookingConfirmation'
import type { DaySchedule } from '@/components/hall-booking/DailyScheduleEditor'

/**
 * The real hall-booking flow. A visitor picks a hall and open date(s), sees
 * whether those dates are free, and - if bookable - pays in full to confirm
 * immediately. Submits through /api/hall-booking/pencil-order +
 * /api/hall-booking/pencil-verify (src/server/pencil-bookings.ts).
 *
 * The backend still supports tentative ("pencil") holds - "Pay Later"/"Pay
 * Part Now", Exhibition-Centre-only - via `createPencilBooking` and
 * `PencilNotAllowedForHallError`, but that choice is currently removed from
 * this UI on request (`showTypeSelector`/`showPaymentOptions` below are
 * hard-coded `false`): `paymentChoice` is always `'full'`, so only the
 * confirmed/full-payment path ever runs. The components for it
 * (`BookingTypeSelector`, `PaymentOptionsFieldset`, `PencilPolicyNotice`)
 * are kept, not deleted, so re-enabling it later is a matter of flipping
 * those two booleans back to real conditions rather than rebuilding them.
 *
 * Two pricing modes:
 *   'day'    - a date RANGE (Exhibition Centre, Open Space). Exhibition
 *              Centre's range automatically reserves one setup day before
 *              and one teardown day after the event - shown to the visitor
 *              before payment, never chosen by them.
 *   'hourly' - a single date, a duration tier (2/4/8 hrs) and a start time
 *              within business hours (08:00–20:00).
 *
 * The JSX below is a two-column layout (main column + a sticky booking
 * summary sidebar) built from presentational components in
 * components/hall-booking/.
 */

interface HallOption {
  slug: string
  name: string
}

export interface HallBookingInfo {
  roomType: string
  hallType: 'exhibition' | 'standard'
  summary: string
  /** Pre-formatted - e.g. "Hall A - 2,000 sq m" or just "Air conditioned". */
  facilities: string[]
  rates: HallRateLine[]
  /** Matches the Hall Booking listing card's own fields (HallListingCard,
   * HallListing.tsx) - reused here, on request, so the booking page's own
   * venue card looks the same: a single-line postal address, the short
   * amenity tags shown as an icon grid, and one headline stat (area or
   * capacity) as a circular badge over the photo's corner. */
  address?: string
  includedFacilityTags?: string[]
  headline?: { label: string; value: string }
}

type RangeCheck = {
  blockedStartDate: string
  blockedEndDate: string
  status: 'available' | 'pencilled' | 'booked'
  conflicts?: { date: string; role: 'preparation' | 'exhibition' | 'dismantling' }[]
  quote: { subtotal: number; gstAmount: number; totalAmount: number } | null
}

type PaymentChoice = 'later' | 'part' | 'full'

const BUSINESS_START_MIN = 8 * 60
const BUSINESS_END_MIN = 20 * 60

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number)
  const d = new Date(year, mon - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(month: string): string {
  const [year, mon] = month.split('-').map(Number)
  return new Date(year, mon - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

function daysBetweenInclusive(a: string, b: string): number {
  const start = new Date(`${a}T00:00:00`)
  const end = new Date(`${b}T00:00:00`)
  return Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
}

function minutesToHHMM(mins: number): string {
  const h = Math.floor(mins / 60).toString().padStart(2, '0')
  const m = (mins % 60).toString().padStart(2, '0')
  return `${h}:${m}`
}

/** Hall A, Hall B and the combined Hall A+B are three configurations of
 * the Exhibition Centre's own floor space (see `exhibitionHallConflicts`,
 * content/venues.ts) - switching between them just re-points `hallSlug` at
 * a different seeded `Hall`, which the existing availability/pricing
 * effects below already react to on their own; no separate fetch logic
 * needed for this selector itself. */
const EXHIBITION_HALL_OPTIONS = [
  { slug: 'exhibition-hall-a', label: 'Hall A' },
  { slug: 'exhibition-hall-b', label: 'Hall B' },
  { slug: 'exhibition-centre', label: 'Hall A + B' },
] as const
const EXHIBITION_HALL_SLUGS = new Set<string>(EXHIBITION_HALL_OPTIONS.map((o) => o.slug))

function startTimeOptions(durationHours: number): string[] {
  const options: string[] = []
  for (let mins = BUSINESS_START_MIN; mins + durationHours * 60 <= BUSINESS_END_MIN; mins += 60) {
    options.push(minutesToHHMM(mins))
  }
  return options
}

export function HallBookingForm({
  halls,
  hallInfo,
  venuePhotos = {},
  initialHallSlug,
  initialExpoType,
}: {
  halls: HallOption[]
  /** Keyed by hall slug - the summary/facilities/rates card shown above the calendar. */
  hallInfo: Record<string, HallBookingInfo>
  /** Keyed by hall slug - optional venue photograph for the summary card. */
  venuePhotos?: Record<string, ImageRef>
  initialHallSlug?: string
  initialExpoType?: string
}) {
  const [hallSlug, setHallSlug] = useState(initialHallSlug || halls[0]?.slug || '')
  const [month, setMonth] = useState(currentMonth())
  const [days, setDays] = useState<DayAvailability[]>([])
  const [pricingMode, setPricingMode] = useState<'day' | 'hourly'>('day')
  const [hourlyTiers, setHourlyTiers] = useState<HourlyTier[]>([])
  const [tierHours, setTierHours] = useState<number | ''>('')
  const [startTime, setStartTime] = useState('')
  const [loadingDays, setLoadingDays] = useState(false)

  // Hourly halls pick one date; day-priced halls pick a range (start, then end).
  const [date, setDate] = useState('')
  const [rangeStart, setRangeStart] = useState('')
  const [rangeEnd, setRangeEnd] = useState('')

  const [rangeCheck, setRangeCheck] = useState<RangeCheck | null>(null)
  const [checkingRange, setCheckingRange] = useState(false)

  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>('full')
  const [depositAmount, setDepositAmount] = useState<number | ''>('')
  // Confirmed-vs-pencil choice - only meaningful (and only ever rendered) for
  // the Exhibition Centre. Every other hall stays 'confirmed'/'full'.
  const [bookingKind, setBookingKind] = useState<BookingKind>('confirmed')
  const [dailySchedule, setDailySchedule] = useState<DaySchedule[]>([])

  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [gstLookupState, setGstLookupState] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle')

  // Two steps on one form: pick dates/time first, then billing/contact/event
  // details. `canSubmit` below still gates the final submit button; this only
  // gates moving from step 1 to step 2.
  const [step, setStep] = useState<'dates' | 'details'>('dates')

  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [eventName, setEventName] = useState('')
  const [programmeDescription, setProgrammeDescription] = useState('')
  const [guidelinesAgreed, setGuidelinesAgreed] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [confirmed, setConfirmed] = useState<{
    referenceCode: string
    status: string
    pencilExpiresAt?: string | null
  } | null>(null)

  const info = hallInfo[hallSlug]
  // Hall A and Hall B share the same `facilities` list (both reuse
  // Exhibition Centre's own, since neither has a separate `hallInfo` entry
  // worth duplicating it into) - showing the *other* hall's own area chip
  // while that hall isn't what's being booked read as irrelevant/confusing,
  // on request. The combined Hall A+B keeps both; Open display area,
  // parking, AC and cafeteria apply regardless of configuration, so those
  // stay for all three.
  const displayedFacilities = useMemo(() => {
    if (!info) return []
    if (hallSlug === 'exhibition-hall-a') return info.facilities.filter((f) => !f.startsWith('Hall B'))
    if (hallSlug === 'exhibition-hall-b') return info.facilities.filter((f) => !f.startsWith('Hall A'))
    return info.facilities
  }, [info, hallSlug])
  const hallName = halls.find((h) => h.slug === hallSlug)?.name

  useEffect(() => {
    if (!hallSlug) return
    setLoadingDays(true)
    setDate('')
    setRangeStart('')
    setRangeEnd('')
    setTierHours('')
    setStartTime('')
    setRangeCheck(null)
    setDailySchedule([])
    setBookingKind('confirmed')
    setPaymentChoice('full')
    setStep('dates')
    fetch(`/api/hall-booking/availability?hall=${hallSlug}&month=${month}`)
      .then((res) => res.json())
      .then((data) => {
        setDays(data.days ?? [])
        setPricingMode(data.hall?.pricingMode ?? 'day')
        setHourlyTiers(data.hall?.hourlyTiers ?? [])
      })
      .finally(() => setLoadingDays(false))
  }, [hallSlug, month])

  // The authoritative, self-healing availability check - re-run whenever the
  // selected date (hourly) or range (day-priced) changes. A pencil whose
  // clock ran out shows as available here immediately, not just after the
  // cron sweeps it.
  useEffect(() => {
    const start = pricingMode === 'hourly' ? date : rangeStart
    const end = pricingMode === 'hourly' ? date : rangeEnd
    if (!hallSlug || !start || !end) {
      setRangeCheck(null)
      return
    }
    let cancelled = false
    setCheckingRange(true)
    fetch(`/api/hall-booking/pencil-availability?hall=${hallSlug}&start=${start}&end=${end}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setRangeCheck(data)
      })
      .finally(() => {
        if (!cancelled) setCheckingRange(false)
      })
    return () => {
      cancelled = true
    }
  }, [hallSlug, pricingMode, date, rangeStart, rangeEnd])

  const isExhibition = info?.hallType === 'exhibition'

  // Keep paymentChoice valid as rangeCheck's status changes, and enforce the
  // Exhibition-Centre-only restriction defensively here too (the server
  // rejects a non-exhibition pencil attempt regardless - see
  // PencilNotAllowedForHallError - this just keeps the UI from ever
  // presenting an option that would be rejected).
  useEffect(() => {
    if (!isExhibition) {
      if (bookingKind !== 'confirmed') setBookingKind('confirmed')
      if (paymentChoice !== 'full') setPaymentChoice('full')
      return
    }
    if (!rangeCheck) return
    if (rangeCheck.status === 'pencilled' && paymentChoice !== 'full') {
      setPaymentChoice('full')
      setBookingKind('confirmed')
    }
  }, [isExhibition, rangeCheck, paymentChoice, bookingKind])

  const selectedTier = useMemo(() => hourlyTiers.find((t) => t.hours === tierHours), [hourlyTiers, tierHours])

  // Amount before GST: for a day-priced hall this is the range's own quote;
  // for an hourly hall it's the chosen tier's price (independent of the
  // range check, which only reports the date's own status).
  const subtotal = pricingMode === 'hourly' ? selectedTier?.price : rangeCheck?.quote?.subtotal
  const gstAmount = pricingMode === 'hourly' ? (subtotal ? Math.round(subtotal * 0.18) : undefined) : rangeCheck?.quote?.gstAmount
  const totalAmount = subtotal !== undefined && gstAmount !== undefined ? subtotal + gstAmount : undefined

  const minDeposit = totalAmount ? Math.ceil(totalAmount * PENCIL_MIN_DEPOSIT_PCT) : undefined

  const datesChosen = pricingMode === 'hourly' ? Boolean(date) : Boolean(rangeStart && rangeEnd)
  const isBookable = rangeCheck?.status === 'available' || rangeCheck?.status === 'pencilled'
  const choiceOk =
    paymentChoice === 'full'
      ? true
      : rangeCheck?.status === 'available' &&
        (paymentChoice === 'later' || (depositAmount !== '' && minDeposit !== undefined && depositAmount >= minDeposit))

  // Step 1 is "done" once a bookable date (and, for hourly halls, a tier +
  // start time) is chosen - the same date/time conditions `canSubmit` checks,
  // minus the details-page-only ones (guidelines agreement, deposit choice).
  const dateStepValid = datesChosen && isBookable && (pricingMode === 'day' || Boolean(tierHours && startTime))

  const canSubmit = dateStepValid && guidelinesAgreed && choiceOk

  // Presentational-only derived values for the summary sidebar/progress -
  // read existing state, compute nothing pricing-related.
  const eventStartDate = pricingMode === 'hourly' ? date : rangeStart
  const eventEndDate = pricingMode === 'hourly' ? date : rangeEnd
  const totalReservedDays =
    pricingMode === 'day' && rangeCheck
      ? daysBetweenInclusive(rangeCheck.blockedStartDate, rangeCheck.blockedEndDate)
      : pricingMode === 'hourly' && date
        ? 1
        : undefined
  const setupDate = pricingMode === 'day' && info?.hallType === 'exhibition' && rangeCheck ? rangeCheck.blockedStartDate : undefined
  const teardownDate = pricingMode === 'day' && info?.hallType === 'exhibition' && rangeCheck ? rangeCheck.blockedEndDate : undefined
  // The event's own days, distinct from `totalReservedDays` (which includes
  // the setup/teardown padding for an exhibition hall) - only meaningfully
  // different from it when that padding applies.
  const actualExhibitionDays =
    pricingMode === 'day' && rangeStart && rangeEnd ? daysBetweenInclusive(rangeStart, rangeEnd) : undefined
  const hourlyEndTime = pricingMode === 'hourly' && startTime && tierHours !== '' ? addHours(startTime, Number(tierHours)) : undefined

  const lastLookedUpGstin = useRef('')

  useEffect(() => {
    if (!gstinSchema.safeParse(gstin).success) return
    if (lastLookedUpGstin.current === gstin) return
    lastLookedUpGstin.current = gstin

    let cancelled = false
    setGstLookupState('loading')
    ;(async () => {
      try {
        const res = await fetch(`/api/gst/${encodeURIComponent(gstin)}`)
        if (cancelled) return
        if (!res.ok) {
          setGstLookupState('not-found')
          return
        }
        const data = await res.json()
        setCompanyName((prev) => prev || data.legalName || data.tradeName || '')
        setAddress(data.address || '')
        setState(data.state || '')
        setPincode(data.pincode || '')
        setGstLookupState('found')
      } catch {
        if (!cancelled) setGstLookupState('not-found')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [gstin])

  function handleDayClick(d: DayAvailability) {
    const selectable = d.status === 'available' || d.status === 'pencilled'
    if (!selectable) return

    if (pricingMode === 'hourly') {
      setDate(d.date)
      setTierHours('')
      setStartTime('')
      return
    }

    // Range picking: first click sets the start, second sets the end (or
    // restarts if it's before the current start).
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(d.date)
      setRangeEnd('')
    } else if (d.date < rangeStart) {
      setRangeStart(d.date)
    } else {
      setRangeEnd(d.date)
    }
  }

  function handleClearDates() {
    setRangeStart('')
    setRangeEnd('')
    setDailySchedule([])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    if (!canSubmit) {
      setError(
        !guidelinesAgreed
          ? 'Confirm you have read and agree to the Auto Cluster Guidelines.'
          : !datesChosen
            ? pricingMode === 'hourly'
              ? 'Choose an available date first.'
              : 'Choose a start and end date first.'
            : !isBookable
              ? 'These dates are fully booked.'
              : pricingMode === 'hourly' && !(tierHours && startTime)
                ? 'Choose a duration and start time.'
                : 'Choose a deposit of at least the minimum shown.',
      )
      return
    }

    setSubmitting(true)
    try {
      const orderRes = await fetch('/api/hall-booking/pencil-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hallSlug,
          eventStartDate,
          eventEndDate,
          paymentChoice,
          ...(paymentChoice === 'part' ? { depositAmount } : {}),
          ...(pricingMode === 'hourly' ? { tierHours, startTime } : {}),
          ...(pricingMode === 'day' && dailySchedule.length > 0 ? { dailySchedule } : {}),
          company: { name: companyName, gstin, address, state, pincode },
          contact: { name: contactName, email, phone },
          event: { name: eventName, description: programmeDescription },
          expoType: initialExpoType || '',
        }),
      })
      const order = await orderRes.json()
      if (!orderRes.ok) {
        setError(order.message || 'Could not start this booking.')
        setFieldErrors(order.errors || {})
        setSubmitting(false)
        return
      }

      // "Pay Later" never opens Razorpay - the booking is already a pencil.
      if (order.razorpayOrderId === null) {
        setConfirmed({
          referenceCode: order.referenceCode,
          status: order.bookingStatus,
          pencilExpiresAt: order.pencilExpiresAt,
        })
        setSubmitting(false)
        return
      }

      const purpose = paymentChoice === 'part' ? 'deposit' : 'full'
      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Hall booking: ${hallSlug}, ${eventStartDate} to ${eventEndDate}`,
        order_id: order.razorpayOrderId,
        prefill: { name: contactName, email, contact: phone },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          const verifyRes = await fetch('/api/hall-booking/pencil-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId: order.bookingId, purpose, ...response }),
          })
          const verify = await verifyRes.json()
          if (verifyRes.ok) {
            setConfirmed({
              referenceCode: verify.referenceCode,
              status: verify.status,
              pencilExpiresAt: verify.pencilExpiresAt,
            })
          } else {
            setError(verify.message || 'Payment went through but we could not confirm the booking. Call us with your payment reference.')
          }
          setSubmitting(false)
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      })
      razorpay.open()
    } catch {
      setError('Something went wrong starting the payment. Try again.')
      setSubmitting(false)
    }
  }

  if (confirmed) {
    return (
      <BookingConfirmation
        referenceCode={confirmed.referenceCode}
        status={confirmed.status}
        pencilExpiresAt={confirmed.pencilExpiresAt ?? undefined}
      />
    )
  }

  // Confirmed-vs-Pencil choice, the payment-option pills and the pencil
  // policy notice are removed from the UI on request - every hall (including
  // the Exhibition Centre) goes straight from the calendar to the
  // customer-details form as a plain, full-payment confirmed booking now.
  // `bookingKind`/`paymentChoice` are still forced to 'confirmed'/'full' by
  // the effect above (it already did this for non-exhibition halls; the
  // backend pencil-booking logic stays in place, just unreachable via the
  // UI, rather than being deleted, so it's easy to re-expose later).
  const showTypeSelector = false
  const showPaymentOptions = false
  const availableChoices: ('later' | 'part')[] = []

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 min-w-0">
          {step === 'dates' && (
            <>
              {/* Hall A/Hall B have no photo of their own in `venuePhotos` -
                  they're configurations of the Exhibition Centre, not a
                  separately photographed venue (see EXHIBITION_HALL_OPTIONS
                  above), so all three configurations show that same photo
                  rather than the card silently losing its image for two
                  of them. The selector itself now renders inside the card
                  (its `selector` prop), beside the room-type eyebrow,
                  rather than as its own block above it. */}
              {info && (
                <VenueSummaryCard
                  name={hallName}
                  info={{ ...info, facilities: displayedFacilities }}
                  photo={EXHIBITION_HALL_SLUGS.has(hallSlug) ? venuePhotos['exhibition-centre'] : venuePhotos[hallSlug]}
                  selector={
                    EXHIBITION_HALL_SLUGS.has(hallSlug) && (
                      // A single connected segmented control (one bordered
                      // track, the active segment filled), not three
                      // separate pill buttons - those read too close to the
                      // facility chips just below for users to tell "this
                      // one's a control" at a glance, on request.
                      <div
                        className="inline-flex gap-0.5 rounded-full border border-rule-strong/50 bg-paper-2 p-1"
                        role="radiogroup"
                        aria-label="Hall configuration"
                      >
                        {EXHIBITION_HALL_OPTIONS.map((opt) => (
                          <button
                            key={opt.slug}
                            type="button"
                            role="radio"
                            aria-checked={hallSlug === opt.slug}
                            onClick={() => setHallSlug(opt.slug)}
                            className={cn(
                              'rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer',
                              hallSlug === opt.slug
                                ? 'bg-brand-600 text-white shadow-[var(--shadow-card)]'
                                : 'text-ink-700 hover:text-brand-700',
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )
                  }
                />
              )}

              <BookingCalendar
                month={month}
                monthLabel={monthLabel(month)}
                days={days}
                loadingDays={loadingDays}
                pricingMode={pricingMode}
                date={date}
                rangeStart={rangeStart}
                rangeEnd={rangeEnd}
                hallType={info?.hallType}
                rangeCheck={rangeCheck}
                checkingRange={checkingRange}
                datesChosen={datesChosen}
                hourlyTiers={hourlyTiers}
                tierHours={tierHours}
                startTime={startTime}
                startTimeOptions={startTimeOptions}
                onPrevMonth={() => setMonth((m) => shiftMonth(m, -1))}
                onNextMonth={() => setMonth((m) => shiftMonth(m, 1))}
                onDayClick={handleDayClick}
                onClearDates={handleClearDates}
                onSelectTier={(hours) => {
                  setTierHours(hours)
                  setStartTime('')
                }}
                onSelectStartTime={setStartTime}
                dailySchedule={dailySchedule}
                onDailyScheduleChange={setDailySchedule}
              />

              {showTypeSelector && (
                <BookingTypeSelector
                  value={bookingKind}
                  onChange={(kind) => {
                    setBookingKind(kind)
                    setPaymentChoice(kind === 'confirmed' ? 'full' : 'later')
                  }}
                />
              )}

              {showPaymentOptions && (
                <PaymentOptionsFieldset
                  availableChoices={availableChoices}
                  paymentChoice={paymentChoice}
                  onChoose={setPaymentChoice}
                  isPencilledByOther={rangeCheck?.status === 'pencilled'}
                  totalAmount={totalAmount}
                  minDeposit={minDeposit}
                  depositAmount={depositAmount}
                  onDepositChange={setDepositAmount}
                />
              )}

              {showPaymentOptions && <PencilPolicyNotice paymentChoice={paymentChoice} />}

              {/* Shown at every invalid state now, not only once dates/a
                  tier are already chosen - the button's disabled state had
                  no explanation at all before the visitor had touched
                  anything, on request. */}
              {!dateStepValid && (
                <p className="text-[14.5px] text-ink-500">
                  {!datesChosen
                    ? pricingMode === 'hourly'
                      ? 'Select a date to check availability.'
                      : 'Select dates to check availability.'
                    : !isBookable
                      ? 'These dates are fully booked.'
                      : pricingMode === 'hourly'
                        ? 'Choose a duration and start time to continue.'
                        : 'Choose a start and end date to continue.'}
                </p>
              )}

              <Button
                type="button"
                disabled={!dateStepValid}
                onClick={() => setStep('details')}
                className="w-full sm:w-auto"
              >
                Continue to your details
              </Button>
            </>
          )}

          {step === 'details' && (
            <>
              <button
                type="button"
                onClick={() => setStep('dates')}
                className="self-start text-[14.5px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
              >
                ← Back to dates
              </button>

              <CustomerDetailsFieldsets
                gstin={gstin}
                onGstinChange={setGstin}
                gstLookupState={gstLookupState}
                companyName={companyName}
                onCompanyNameChange={setCompanyName}
                address={address}
                onAddressChange={setAddress}
                state={state}
                onStateChange={setState}
                pincode={pincode}
                onPincodeChange={setPincode}
                contactName={contactName}
                onContactNameChange={setContactName}
                email={email}
                onEmailChange={setEmail}
                phone={phone}
                onPhoneChange={setPhone}
                eventName={eventName}
                onEventNameChange={setEventName}
                programmeDescription={programmeDescription}
                onProgrammeDescriptionChange={setProgrammeDescription}
                errors={fieldErrors}
              />

              <label className="flex items-start gap-2.5 rounded-lg border border-rule bg-white p-4 text-[14px] shadow-[var(--shadow-card)]">
                <input
                  type="checkbox"
                  checked={guidelinesAgreed}
                  onChange={(e) => setGuidelinesAgreed(e.target.checked)}
                  required
                  className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand-600)]"
                />
                <span>
                  I/we have read and agree to the{' '}
                  <a
                    href={guidelinesDocument.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-800 underline underline-offset-2"
                  >
                    Auto Cluster Guidelines
                  </a>
                  . Agreement is required before payment.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-error text-[14.5px]">
                  {error}
                </p>
              )}

              <Button type="submit" loading={submitting} disabled={!canSubmit} className="w-full sm:w-auto">
                {paymentChoice === 'later'
                  ? 'Hold these dates'
                  : paymentChoice === 'part' && depositAmount !== ''
                    ? `Pay ${formatRupees(depositAmount)} deposit`
                    : totalAmount
                      ? `Pay ${formatRupees(totalAmount)} and confirm`
                      : 'Pay and confirm'}
              </Button>
            </>
          )}
        </form>

        <div className="lg:sticky lg:top-24">
          <BookingSummarySidebar
            // `venueName` always the parent venue ("Exhibition Centre"),
            // never the specific configuration - both rows showed the same
            // `hallName` before ("Exhibition Centre" / "Exhibition Centre"
            // for Hall A+B, or the same longer string twice for Hall A/B),
            // which read as the Configuration row not actually updating.
            venueName={EXHIBITION_HALL_SLUGS.has(hallSlug) ? halls.find((h) => h.slug === 'exhibition-centre')?.name : hallName}
            hallConfigLabel={
              EXHIBITION_HALL_SLUGS.has(hallSlug)
                ? EXHIBITION_HALL_OPTIONS.find((o) => o.slug === hallSlug)?.label
                : info?.roomType
            }
            bookingType={datesChosen ? (paymentChoice === 'full' ? 'confirmed' : 'pencil') : undefined}
            eventStartDate={eventStartDate}
            eventEndDate={eventEndDate}
            startTime={pricingMode === 'hourly' && startTime ? to12Hour(startTime) : undefined}
            endTime={hourlyEndTime ? to12Hour(hourlyEndTime) : undefined}
            durationHours={pricingMode === 'hourly' && tierHours !== '' ? Number(tierHours) : undefined}
            dailySchedule={pricingMode === 'day' ? dailySchedule : undefined}
            isExhibition={isExhibition}
            setupDate={setupDate}
            teardownDate={teardownDate}
            actualExhibitionDays={actualExhibitionDays}
            totalReservedDays={totalReservedDays}
            subtotal={subtotal}
            gstAmount={gstAmount}
            totalAmount={totalAmount}
            paymentChoice={paymentChoice}
            depositAmount={depositAmount}
          />
        </div>
      </div>
    </>
  )
}
