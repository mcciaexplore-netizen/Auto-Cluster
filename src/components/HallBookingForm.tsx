'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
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
import { PAY_ONLINE_RULES, type BookingRules } from '@/lib/hall-booking-rules'

/**
 * The real hall-booking flow. A visitor picks a hall and open date(s), sees
 * whether those dates are free, and — if bookable — pays in full to confirm
 * immediately. Submits through /api/hall-booking/pencil-order +
 * /api/hall-booking/pencil-verify (src/server/pencil-bookings.ts).
 *
 * The backend still supports tentative ("pencil") holds — "Pay Later"/"Pay
 * Part Now", Exhibition-Centre-only — via `createPencilBooking` and
 * `PencilNotAllowedForHallError`, but that choice is currently removed from
 * this UI on request (`showTypeSelector`/`showPaymentOptions` below are
 * hard-coded `false`): `paymentChoice` is always `'full'`, so only the
 * confirmed/full-payment path ever runs. The components for it
 * (`BookingTypeSelector`, `PaymentOptionsFieldset`, `PencilPolicyNotice`)
 * are kept, not deleted, so re-enabling it later is a matter of flipping
 * those two booleans back to real conditions rather than rebuilding them.
 *
 * Two pricing modes:
 *   'day'    — a date RANGE (Exhibition Centre, Open Space). Exhibition
 *              Centre's range automatically reserves one setup day before
 *              and one teardown day after the event — shown to the visitor
 *              before payment, never chosen by them.
 *   'hourly' — a single date, a duration tier (2/4/8 hrs) and a start time
 *              within business hours (08:00–20:00).
 *
 * Request only (rules.requestOnly, from the ERP: online payments off, or
 * bookings need approval): no payment choice and no Razorpay; the button
 * reads "Request booking" and the ERP holds the dates while staff check the
 * request. After approval the visitor pays from their booking page.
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
  /** Pre-formatted — e.g. "Hall A — 2,000 sq m" or just "Air conditioned". */
  facilities: string[]
  rates: HallRateLine[]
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

function startTimeOptions(durationHours: number): string[] {
  const options: string[] = []
  for (let mins = BUSINESS_START_MIN; mins + durationHours * 60 <= BUSINESS_END_MIN; mins += 60) {
    options.push(minutesToHHMM(mins))
  }
  return options
}

const AVAIL_DOWN = 'We could not load the free dates just now. Please try again in a minute, or call +91 20 6633 3700.'

export function HallBookingForm({
  halls,
  hallInfo,
  venuePhotos = {},
  initialHallSlug,
  initialExpoType,
  rules = PAY_ONLINE_RULES,
}: {
  halls: HallOption[]
  /** Keyed by hall slug — the summary/facilities/rates card shown above the calendar. */
  hallInfo: Record<string, HallBookingInfo>
  /** Keyed by hall slug — optional venue photograph for the summary card. */
  venuePhotos?: Record<string, ImageRef>
  initialHallSlug?: string
  initialExpoType?: string
  /** From the ERP: request only (no payment now), or today's pay-online flow. */
  rules?: BookingRules
}) {
  const requestOnly = rules.requestOnly
  const [hallSlug, setHallSlug] = useState(initialHallSlug || halls[0]?.slug || '')
  const [month, setMonth] = useState(currentMonth())
  const [days, setDays] = useState<DayAvailability[]>([])
  const [pricingMode, setPricingMode] = useState<'day' | 'hourly'>('day')
  const [hourlyTiers, setHourlyTiers] = useState<HourlyTier[]>([])
  const [tierHours, setTierHours] = useState<number | ''>('')
  const [startTime, setStartTime] = useState('')
  const [loadingDays, setLoadingDays] = useState(false)
  const [availError, setAvailError] = useState('')

  // Hourly halls pick one date; day-priced halls pick a range (start, then end).
  const [date, setDate] = useState('')
  const [rangeStart, setRangeStart] = useState('')
  const [rangeEnd, setRangeEnd] = useState('')

  const [rangeCheck, setRangeCheck] = useState<RangeCheck | null>(null)
  const [checkingRange, setCheckingRange] = useState(false)

  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>('full')
  const [depositAmount, setDepositAmount] = useState<number | ''>('')
  // Confirmed-vs-pencil choice — only meaningful (and only ever rendered) for
  // the Exhibition Centre. Every other hall stays 'confirmed'/'full'.
  const [bookingKind, setBookingKind] = useState<BookingKind>('confirmed')
  const [dailySchedule, setDailySchedule] = useState<DaySchedule[]>([])

  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [gstLookupState, setGstLookupState] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle')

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
    offlinePayment?: boolean
  } | null>(null)

  const info = hallInfo[hallSlug]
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
    setAvailError('')
    fetch(`/api/hall-booking/availability?hall=${hallSlug}&month=${month}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message || AVAIL_DOWN)
        setDays(data.days ?? [])
        setPricingMode(data.hall?.pricingMode ?? 'day')
        setHourlyTiers(data.hall?.hourlyTiers ?? [])
      })
      .catch((e: Error) => {
        setDays([])
        setAvailError(e.message && e.message !== 'Failed to fetch' ? e.message : AVAIL_DOWN)
      })
      .finally(() => setLoadingDays(false))
  }, [hallSlug, month])

  // The authoritative, self-healing availability check — re-run whenever the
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
    fetch(`/api/hall-booking/pencil-availability?hall=${hallSlug}&start=${start}&end=${end}${pricingMode === 'hourly' && tierHours ? `&tierHours=${tierHours}` : ''}`)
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
  }, [hallSlug, pricingMode, date, rangeStart, rangeEnd, tierHours])

  const isExhibition = info?.hallType === 'exhibition'

  // Keep paymentChoice valid as rangeCheck's status changes, and enforce the
  // Exhibition-Centre-only restriction defensively here too (the server
  // rejects a non-exhibition pencil attempt regardless — see
  // PencilNotAllowedForHallError — this just keeps the UI from ever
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
  const subtotal = pricingMode === 'hourly' ? (rangeCheck?.quote?.subtotal ?? selectedTier?.price) : rangeCheck?.quote?.subtotal
  const gstAmount = pricingMode === 'hourly' ? (rangeCheck?.quote?.gstAmount ?? (subtotal ? Math.round(subtotal * 0.18) : undefined)) : rangeCheck?.quote?.gstAmount
  const totalAmount = subtotal !== undefined && gstAmount !== undefined ? subtotal + gstAmount : undefined

  const minDeposit = totalAmount ? Math.ceil(totalAmount * PENCIL_MIN_DEPOSIT_PCT) : undefined

  const datesChosen = pricingMode === 'hourly' ? Boolean(date) : Boolean(rangeStart && rangeEnd)
  const isBookable = rangeCheck?.status === 'available' || rangeCheck?.status === 'pencilled'
  const choiceOk =
    paymentChoice === 'full'
      ? true
      : rangeCheck?.status === 'available' &&
        (paymentChoice === 'later' || (depositAmount !== '' && minDeposit !== undefined && depositAmount >= minDeposit))

  const canSubmit =
    datesChosen &&
    isBookable &&
    (pricingMode === 'day' || Boolean(tierHours && startTime)) &&
    guidelinesAgreed &&
    choiceOk

  // Presentational-only derived values for the summary sidebar/progress —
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
  // the setup/teardown padding for an exhibition hall) — only meaningfully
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

      // "Pay Later" and requests never open Razorpay — the booking is already a pencil or a request.
      if (order.razorpayOrderId === null) {
        setConfirmed({
          referenceCode: order.referenceCode,
          status: order.bookingStatus,
          pencilExpiresAt: order.pencilExpiresAt,
          offlinePayment: rules.offlinePayment,
        })
        setSubmitting(false)
        return
      }

      const done = (v: { referenceCode: string; status: string; pencilExpiresAt?: string | null }) =>
        setConfirmed({ referenceCode: v.referenceCode, status: v.status, pencilExpiresAt: v.pencilExpiresAt })

      // Test copy only (no real Razorpay keys on the ERP): a pretend payment, checked by the ERP like a real one.
      if (order.simulated) {
        const ok = window.confirm(`Test copy: no real money is taken.\n\nPretend to pay ₹${Number(order.amount).toLocaleString('en-IN')} now?`)
        if (!ok) {
          setError(`Your booking ${order.referenceCode} is waiting for payment. It is held for a short while; you can pay from the booking page.`)
          setSubmitting(false)
          return
        }
        const simRes = await fetch('/api/hall-booking/simulate-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ referenceCode: order.referenceCode, orderId: order.razorpayOrderId }),
        })
        const sim = await simRes.json()
        if (simRes.ok) done(sim)
        else setError(sim.message || 'The test payment did not go through.')
        setSubmitting(false)
        return
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: Math.round(order.amount * 100),
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Hall booking ${order.bookingNo ?? order.referenceCode}`,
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
            body: JSON.stringify({ referenceCode: order.referenceCode, ...response }),
          })
          const verify = await verifyRes.json()
          if (verifyRes.ok) {
            done(verify)
          } else {
            setError(verify.message || 'Payment went through but we could not confirm the booking — call us with your payment reference.')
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
        offlinePayment={confirmed.offlinePayment}
      />
    )
  }

  // Confirmed-vs-Pencil choice, the payment-option pills and the pencil
  // policy notice are removed from the UI on request — every hall (including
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
          {info && <VenueSummaryCard info={info} photo={venuePhotos[hallSlug]} />}

          {availError && (
            <p role="alert" className="rounded-md border border-warning/40 bg-warning/10 p-4 text-[14px] text-ink-900 m-0">
              {availError}
            </p>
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

          <label className="flex items-start gap-2.5 rounded-lg border border-rule bg-white p-4 text-[13px] shadow-[var(--shadow-card)]">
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
              . Agreement is required before {requestOnly ? 'sending a request' : 'payment'}.
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-error text-[13.5px]">
              {error}
            </p>
          )}

          {requestOnly && (
            <p className="m-0 rounded-md border border-rule bg-paper-2 p-4 text-[13px] leading-relaxed text-ink-700">
              No payment now. We hold these dates for you
              {rules.requestHoldDays ? ` for ${rules.requestHoldDays} day${rules.requestHoldDays === 1 ? '' : 's'}` : ''} while our
              team checks your request.{' '}
              {rules.offlinePayment
                ? 'Once it is approved, we email you the amount and our bank details; you pay by bank transfer, UPI or cheque to confirm the booking.'
                : 'Once it is approved, you can pay online from your booking page to confirm it.'}
            </p>
          )}

          <Button type="submit" loading={submitting} disabled={!canSubmit} className="w-full sm:w-auto">
            {requestOnly
              ? 'Request booking'
              : paymentChoice === 'later'
                ? 'Hold these dates'
                : paymentChoice === 'part' && depositAmount !== ''
                  ? `Pay ${formatRupees(depositAmount)} deposit`
                  : totalAmount
                    ? `Pay ${formatRupees(totalAmount)} and confirm`
                    : 'Pay and confirm'}
          </Button>
        </form>

        <div className="lg:sticky lg:top-24">
          <BookingSummarySidebar
            venueName={hallName}
            hallConfigLabel={info?.roomType}
            bookingType={datesChosen ? (requestOnly ? 'request' : paymentChoice === 'full' ? 'confirmed' : 'pencil') : undefined}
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
            requestOnly={requestOnly}
          />
        </div>
      </div>
    </>
  )
}
