'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { gstinSchema } from '@/lib/validation'
import { gstLookupFailureState, type GstLookupState } from '@/lib/gst-lookup-state'
import { guidelinesDocument } from '@/content/venues'
import { formatRupees, type HallRateLine } from '@/content/rates'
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
 * whether those dates are free, and - if bookable - pays in full to confirm
 * immediately. Submits through /api/hall-booking/pencil-order +
 * /api/hall-booking/pencil-verify (src/server/pencil-bookings.ts).
 *
 * The backend also supports tentative ("pencil") holds - "Pay Later"/"Pay
 * Part Now" - for every bookable hall, via `createPencilBooking`. Once a
 * bookable date is chosen, `BookingTypeSelector` offers Confirmed vs.
 * Pencil; picking Pencil then shows `PaymentOptionsFieldset` (Pay
 * Later/Pay Part Now, gated to `rangeCheck.status === 'available'` -
 * someone else's pencil hold only accepts a full payment that takes it
 * over) and `PencilPolicyNotice`.
 *
 * Two pricing modes:
 *   'day'    - a date RANGE (Exhibition Centre, Open Space). Exhibition
 *              Centre's range automatically reserves one setup day before
 *              and one teardown day after the event - shown to the visitor
 *              before payment, never chosen by them.
 *   'hourly' - a single date, a duration tier (2/4/8 hrs) and a start time
 *              within business hours (08:00–20:00).
 *
 * Halls, prices, availability and the rules all come from the ERP (through
 * this site's /api/hall-booking/* routes). "Pay Later" / "Pay Part Now" are
 * offered only for halls the ERP allows them on (Venues > Halls, "pencil
 * allowed"). Request only (rules.requestOnly: online payments off, the
 * go-live default, or bookings need approval): no payment choice and no
 * Razorpay; the button reads "Request booking" and the ERP holds the dates
 * while staff check the request. After approval the visitor pays from their
 * booking page (bank details there while online payments are off).
 *
 * The JSX below is a two-column layout (main column + a sticky booking
 * summary sidebar) built from presentational components in
 * components/hall-booking/.
 */

interface HallOption {
  slug: string
  name: string
  /** From the ERP (all optional so a plain list still works). */
  hallType?: 'exhibition' | 'standard'
  /** Seating layouts the ERP lists for this hall. */
  layouts?: string[]
  pencilAllowed?: boolean
  openFrom?: string
  openTo?: string
  gstPct?: number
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
  quote: { subtotal: number; gstAmount: number; securityDeposit?: number; totalAmount: number } | null
}

type PaymentChoice = 'later' | 'part' | 'full'

const BUSINESS_START_MIN = 8 * 60
const BUSINESS_END_MIN = 20 * 60
const toMin = (hhmm: string | undefined, fallback: number) => {
  const m = hhmm?.match(/^(\d{2}):(\d{2})$/)
  return m ? Number(m[1]) * 60 + Number(m[2]) : fallback
}

const AVAIL_DOWN = 'We could not load the free dates just now. Please try again in a minute, or call +91 20 6633 3700.'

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
 * content/venues.ts). Open Space is the outdoor display area beside them,
 * booked separately at a flat day rate, so it conflicts with none of them - switching between them just re-points `hallSlug` at
 * a different seeded `Hall`, which the existing availability/pricing
 * effects below already react to on their own; no separate fetch logic
 * needed for this selector itself. */
const EXHIBITION_HALL_OPTIONS = [
  { slug: 'exhibition-hall-a', label: 'Hall A' },
  { slug: 'exhibition-hall-b', label: 'Hall B' },
  { slug: 'exhibition-centre', label: 'Hall A + B' },
  { slug: 'open-space', label: 'Open Space' },
] as const
const EXHIBITION_HALL_SLUGS = new Set<string>(EXHIBITION_HALL_OPTIONS.map((o) => o.slug))

/** Start times on the hour that end by closing time (the hall's own hours from the ERP, else 08:00-20:00). */
function startTimeOptions(durationHours: number, openFrom?: string, openTo?: string): string[] {
  const options: string[] = []
  const from = toMin(openFrom, BUSINESS_START_MIN)
  const to = toMin(openTo, BUSINESS_END_MIN)
  for (let mins = Math.ceil(from / 60) * 60; mins + durationHours * 60 <= to; mins += 60) {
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
  rules = PAY_ONLINE_RULES,
}: {
  halls: HallOption[]
  /** Keyed by hall slug - the summary/facilities/rates card shown above the calendar. */
  hallInfo: Record<string, HallBookingInfo>
  /** Keyed by hall slug - optional venue photograph for the summary card. */
  venuePhotos?: Record<string, ImageRef>
  initialHallSlug?: string
  initialExpoType?: string
  /** From the ERP: request only (no payment now), or the pay-online flow, and the pencil numbers. */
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
  // Confirmed-vs-pencil choice - only meaningful (and only ever rendered) for
  // the Exhibition Centre. Every other hall stays 'confirmed'/'full'.
  const [bookingKind, setBookingKind] = useState<BookingKind>('confirmed')
  const [dailySchedule, setDailySchedule] = useState<DaySchedule[]>([])

  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [gstLookupState, setGstLookupState] = useState<GstLookupState>('idle')

  // Two steps on one form: pick dates/time first, then billing/contact/event
  // details. `canSubmit` below still gates the final submit button; this only
  // gates moving from step 1 to step 2.
  const [step, setStep] = useState<'dates' | 'details'>('dates')

  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [eventName, setEventName] = useState('')
  const [programmeDescription, setProgrammeDescription] = useState('')
  const [guests, setGuests] = useState('')
  const [layout, setLayout] = useState('')
  const [needs, setNeeds] = useState('')
  const [guidelinesAgreed, setGuidelinesAgreed] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  // A booking whose payment window was closed: its dates stay held for a few minutes, so "Pay" again reuses it
  // instead of asking the ERP for a second booking (which its own hold would block). Cleared when dates change.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openOrder = useRef<any>(null)
  useEffect(() => {
    if (step === 'dates') openOrder.current = null
  }, [step])
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [confirmed, setConfirmed] = useState<{
    /** The ERP's booking number, the only number the visitor sees. */
    bookingNo: string
    /** The ERP's private booking code: the key in the manage, PDF and verification links. */
    accessToken: string
    status: string
    pencilExpiresAt?: string | null
    offlinePayment?: boolean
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
  const hall = halls.find((h) => h.slug === hallSlug)
  const hallName = hall?.name
  // Only the configurations the ERP actually offers (Hall A / Hall B appear once they are set up there).
  const exhibitionOptions = EXHIBITION_HALL_OPTIONS.filter((o) => halls.some((h) => h.slug === o.slug))
  // "Pay Later" / "Pay Part Now": only where the ERP allows a pencil for this hall, and never for a request.
  const pencilOffered = !requestOnly && hall?.pencilAllowed === true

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
    // Hourly halls send the chosen duration too, so the ERP prices it (GST included).
    fetch(`/api/hall-booking/pencil-availability?hall=${hallSlug}&start=${start}&end=${end}${pricingMode === 'hourly' && tierHours ? `&tierHours=${tierHours}` : ''}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok) {
          setRangeCheck(null)
          setAvailError(data.message || AVAIL_DOWN)
          return
        }
        setRangeCheck(data)
      })
      .catch(() => {
        if (!cancelled) setAvailError(AVAIL_DOWN)
      })
      .finally(() => {
        if (!cancelled) setCheckingRange(false)
      })
    return () => {
      cancelled = true
    }
  }, [hallSlug, pricingMode, date, rangeStart, rangeEnd, tierHours])

  const isExhibition = info?.hallType === 'exhibition'

  // Keep paymentChoice valid as rangeCheck's status changes - a slot
  // someone else already pencilled only accepts a full payment that takes
  // over the hold, for any hall.
  useEffect(() => {
    if (!rangeCheck) return
    if (rangeCheck.status === 'pencilled' && paymentChoice !== 'full') {
      setPaymentChoice('full')
      setBookingKind('confirmed')
    }
  }, [rangeCheck, paymentChoice, bookingKind])

  const selectedTier = useMemo(() => hourlyTiers.find((t) => t.hours === tierHours), [hourlyTiers, tierHours])

  // The ERP's quote for these dates (and, for an hourly hall, the chosen
  // duration): amount before GST, GST and any security deposit. Until it
  // arrives an hourly hall shows the tier's price with the hall's GST.
  const gstPct = hall?.gstPct ?? 18
  const subtotal = pricingMode === 'hourly' ? (rangeCheck?.quote?.subtotal ?? selectedTier?.price) : rangeCheck?.quote?.subtotal
  const gstAmount =
    pricingMode === 'hourly'
      ? (rangeCheck?.quote?.gstAmount ?? (subtotal ? Math.round((subtotal * gstPct) / 100) : undefined))
      : rangeCheck?.quote?.gstAmount
  const securityDeposit = rangeCheck?.quote?.securityDeposit ?? 0
  const totalAmount =
    rangeCheck?.quote?.totalAmount ?? (subtotal !== undefined && gstAmount !== undefined ? subtotal + gstAmount : undefined)

  const minDeposit = totalAmount ? Math.ceil(totalAmount * rules.depositMinPct) : undefined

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
          setGstLookupState(gstLookupFailureState(res.status))
          return
        }
        const data = await res.json()
        setCompanyName((prev) => prev || data.legalName || data.tradeName || '')
        setAddress(data.address || '')
        setState(data.state || '')
        setPincode(data.pincode || '')
        setGstLookupState('found')
      } catch {
        if (!cancelled) setGstLookupState(gstLookupFailureState(null))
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
      let order = openOrder.current
      if (!order) {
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
            ...(guests.trim() ? { guests: Number(guests) } : {}),
            ...(layout ? { layout } : {}),
            ...(needs.trim() ? { needs: needs.trim() } : {}),
            expoType: initialExpoType || '',
          }),
        })
        order = await orderRes.json()
        if (!orderRes.ok) {
          setError(order.message || 'Could not start this booking.')
          setFieldErrors(order.errors || {})
          setSubmitting(false)
          return
        }
      }
      const notPaid = () => {
        openOrder.current = order
        setError(`Payment not finished. Your booking ${order.bookingNo} holds these dates for a few minutes: press the pay button again to finish.`)
        setSubmitting(false)
      }

      // "Pay Later" and requests never open Razorpay - the booking is already a pencil or a request.
      if (order.razorpayOrderId === null) {
        setConfirmed({
          bookingNo: order.bookingNo,
          accessToken: order.referenceCode,
          status: order.bookingStatus,
          pencilExpiresAt: order.pencilExpiresAt ?? order.payBy,
          offlinePayment: rules.offlinePayment,
        })
        setSubmitting(false)
        return
      }

      const done = (v: { status: string; pencilExpiresAt?: string | null }) => {
        openOrder.current = null
        setConfirmed({ bookingNo: order.bookingNo, accessToken: order.referenceCode, status: v.status, pencilExpiresAt: v.pencilExpiresAt })
      }

      // Test copy only (no real Razorpay keys on the ERP): a pretend payment, checked by the ERP like a real one.
      if (order.simulated) {
        const ok = window.confirm(`Test copy: no real money is taken.\n\nPretend to pay ${formatRupees(Number(order.amount))} now?`)
        if (!ok) return notPaid()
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
        description: `Hall booking ${order.bookingNo}`,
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
            setError(verify.message || 'Payment went through but we could not confirm the booking. Call us with your payment reference.')
          }
          setSubmitting(false)
        },
        modal: {
          ondismiss: notPaid,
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
        bookingNo={confirmed.bookingNo}
        accessToken={confirmed.accessToken}
        status={confirmed.status}
        pencilExpiresAt={confirmed.pencilExpiresAt ?? undefined}
        offlinePayment={confirmed.offlinePayment}
      />
    )
  }

  // The type selector (Confirmed vs Pencil) appears for every hall the ERP
  // allows a pencil on, once a non-booked date (or range) is chosen.
  const showTypeSelector = pencilOffered && datesChosen && rangeCheck !== null && rangeCheck.status !== 'booked'
  const showPaymentOptions = showTypeSelector && bookingKind === 'pencil'
  const availableChoices = showPaymentOptions
    ? (['later', 'part'] as const).filter(() => rangeCheck!.status === 'available')
    : []

  return (
    <>
      {!requestOnly && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}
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
                    EXHIBITION_HALL_SLUGS.has(hallSlug) &&
                    exhibitionOptions.length > 1 && (
                      // A single connected segmented control (one bordered
                      // track, the active segment filled), not three
                      // separate pill buttons - those read too close to the
                      // facility chips just below for users to tell "this
                      // one's a control" at a glance, on request.
                      <div
                        className="grid w-full grid-cols-2 gap-0.5 rounded-2xl border border-rule-strong/50 bg-paper-2 p-1 sm:inline-flex sm:w-auto sm:rounded-full"
                        role="radiogroup"
                        aria-label="Hall configuration"
                      >
                        {exhibitionOptions.map((opt) => (
                          <button
                            key={opt.slug}
                            type="button"
                            role="radio"
                            aria-checked={hallSlug === opt.slug}
                            onClick={() => setHallSlug(opt.slug)}
                            className={cn(
                              'whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer',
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

              {availError && (
                <p role="alert" className="rounded-md border border-warning/40 bg-warning/10 p-4 text-[15px] text-ink-900 m-0">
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
                startTimeOptions={(hours) => startTimeOptions(hours, hall?.openFrom, hall?.openTo)}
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
                  holdHours={rules.pencilHoldHours}
                  depositMinPct={rules.depositMinPct}
                  balanceDueDays={rules.balanceDueDays}
                />
              )}

              {showPaymentOptions && (
                <PencilPolicyNotice
                  paymentChoice={paymentChoice}
                  holdHours={rules.pencilHoldHours}
                  depositMinPct={rules.depositMinPct}
                  balanceDueDays={rules.balanceDueDays}
                />
              )}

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
                Continue To Your Details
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
                ← Back To Dates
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
                guests={guests}
                onGuestsChange={setGuests}
                layout={layout}
                onLayoutChange={setLayout}
                layouts={hall?.layouts ?? []}
                needs={needs}
                onNeedsChange={setNeeds}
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
                  . Agreement is required before {requestOnly ? 'sending a request' : 'payment'}.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-error text-[14.5px]">
                  {error}
                </p>
              )}

              {requestOnly && (
                <p className="m-0 rounded-md border border-rule bg-paper-2 p-4 text-[14px] leading-relaxed text-ink-700">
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
                  ? 'Request Booking'
                  : paymentChoice === 'later'
                    ? 'Hold These Dates'
                    : paymentChoice === 'part' && depositAmount !== ''
                      ? `Pay ${formatRupees(depositAmount)} Deposit`
                      : totalAmount
                        ? `Pay ${formatRupees(totalAmount)} And Confirm`
                        : 'Pay And Confirm'}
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
            gstPct={gstPct}
            securityDeposit={securityDeposit}
          />
        </div>
      </div>
    </>
  )
}
