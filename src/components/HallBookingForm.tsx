'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { gstinSchema } from '@/lib/validation'
import { guidelinesDocument } from '@/content/venues'
import { formatRupees, type HallRateLine } from '@/content/rates'
import { PENCIL_MIN_DEPOSIT_PCT } from '@/content/booking-policy'

/**
 * The real hall-booking flow — now pencil-aware. A visitor picks a hall and
 * open date(s), sees whether those dates are free, tentatively held by
 * someone else, or booked, and (if not fully booked) chooses:
 *   'later' — hold with no payment, expires in 48 hours.
 *   'part'  — hold with a 50%+ deposit; the balance is due 7 days before
 *             the first blocked day, or the hold expires.
 *   'full'  — pay in full now; takes over anyone else's pencil on these
 *             dates automatically, refunding what they'd paid.
 * Both "later" and "part" produce a tentative ("pencil") booking — the
 * warning banner below is shown for either. Submits through
 * /api/hall-booking/pencil-order + /api/hall-booking/pencil-verify
 * (src/server/pencil-bookings.ts), not the older /api/hall-booking/order
 * single-date-only flow.
 *
 * Two pricing modes:
 *   'day'    — a date RANGE (Exhibition Centre, Open Space). Exhibition
 *              Centre's range automatically reserves one setup day before
 *              and one teardown day after the event — shown to the visitor
 *              before payment, never chosen by them.
 *   'hourly' — a single date, a duration tier (2/4/8 hrs) and a start time
 *              within business hours (08:00–20:00), unchanged from before.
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

interface DayAvailability {
  date: string
  status: 'available' | 'blocked' | 'held' | 'pencilled' | 'booked'
  price: number | null
}

interface HourlyTier {
  label: string
  hours: number
  price: number
}

type RangeCheck = {
  blockedStartDate: string
  blockedEndDate: string
  status: 'available' | 'pencilled' | 'booked'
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

export function HallBookingForm({
  halls,
  hallInfo,
  initialHallSlug,
  initialExpoType,
}: {
  halls: HallOption[]
  /** Keyed by hall slug — the summary/facilities/rates card shown above the calendar. */
  hallInfo: Record<string, HallBookingInfo>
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
  const [confirmed, setConfirmed] = useState<{ referenceCode: string; status: string } | null>(null)

  const info = hallInfo[hallSlug]

  useEffect(() => {
    if (!hallSlug) return
    setLoadingDays(true)
    setDate('')
    setRangeStart('')
    setRangeEnd('')
    setTierHours('')
    setStartTime('')
    setRangeCheck(null)
    fetch(`/api/hall-booking/availability?hall=${hallSlug}&month=${month}`)
      .then((res) => res.json())
      .then((data) => {
        setDays(data.days ?? [])
        setPricingMode(data.hall?.pricingMode ?? 'day')
        setHourlyTiers(data.hall?.hourlyTiers ?? [])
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

  // Keep paymentChoice valid as rangeCheck's status changes.
  useEffect(() => {
    if (!rangeCheck) return
    if (rangeCheck.status === 'pencilled' && paymentChoice !== 'full') setPaymentChoice('full')
  }, [rangeCheck, paymentChoice])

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

  const canSubmit =
    datesChosen &&
    isBookable &&
    (pricingMode === 'day' || Boolean(tierHours && startTime)) &&
    guidelinesAgreed &&
    choiceOk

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
      const eventStartDate = pricingMode === 'hourly' ? date : rangeStart
      const eventEndDate = pricingMode === 'hourly' ? date : rangeEnd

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
          company: { name: companyName, gstin, address, state, pincode },
          contact: { name: contactName, email, phone },
          event: { name: eventName, description: programmeDescription },
          expoType: initialExpoType || '',
        }),
      })
      const order = await orderRes.json()
      if (!orderRes.ok) {
        setError(order.message || 'Could not start this booking.')
        setSubmitting(false)
        return
      }

      // "Pay Later" never opens Razorpay — the booking is already a pencil.
      if (order.razorpayOrderId === null) {
        setConfirmed({ referenceCode: order.referenceCode, status: order.bookingStatus })
        setSubmitting(false)
        return
      }

      const purpose = paymentChoice === 'part' ? 'deposit' : 'full'
      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Hall booking — ${hallSlug} — ${eventStartDate} to ${eventEndDate}`,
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
            setConfirmed({ referenceCode: verify.referenceCode, status: verify.status })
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
    const isPencil = confirmed.status === 'pencil'
    return (
      <div className="border border-rule rounded-md bg-white p-6">
        <h3 className="text-[18px] font-display font-semibold m-0">
          {isPencil ? 'Tentative booking held' : 'Booking confirmed'}
        </h3>
        <p className="mt-2 text-ink-700">
          Reference <span className="font-mono">{confirmed.referenceCode}</span>. A confirmation has been
          emailed to you — quote this reference in any follow-up.
        </p>
        {isPencil && (
          <p className="mt-3 text-[13.5px] text-ink-500">
            <Link
              href={`/hall-booking/manage/${confirmed.referenceCode}`}
              className="text-brand-800 underline underline-offset-2"
            >
              Manage this booking
            </Link>{' '}
            to pay the balance or check your deadline.
          </p>
        )}
      </div>
    )
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <label className="flex flex-col gap-1 text-[14px]">
          Hall
          <select
            value={hallSlug}
            onChange={(e) => setHallSlug(e.target.value)}
            className="border border-rule rounded px-3 py-2"
          >
            {halls.map((h) => (
              <option key={h.slug} value={h.slug}>
                {h.name}
              </option>
            ))}
          </select>
        </label>

        {info && (
          <div className="border border-rule rounded-md bg-white p-5">
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-brand-600">
              {info.roomType}
            </span>
            <p className="mt-1.5 text-[14px] text-ink-700">{info.summary}</p>

            {info.facilities.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {info.facilities.map((f) => (
                  <span
                    key={f}
                    className="font-mono text-[11px] text-ink-700 border border-rule rounded-full px-3 py-1"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}

            {info.rates.length > 0 && (
              <div className="mt-4 pt-4 border-t border-rule">
                <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-ink-400">
                  Rates (GST additional)
                </span>
                <div className={'mt-3 grid gap-4' + (info.rates.length > 1 ? ' sm:grid-cols-2' : '')}>
                  {info.rates.map((line) => (
                    <div key={line.facility}>
                      {info.rates.length > 1 && (
                        <span className="block text-[13px] font-semibold text-ink-900 mb-1.5">
                          {line.facility}
                        </span>
                      )}
                      <ul className="flex flex-col gap-1 list-none m-0 p-0">
                        {line.tiers.map((t) => (
                          <li key={t.label} className="flex items-baseline justify-between text-[13.5px]">
                            <span className="text-ink-700">{t.label}</span>
                            <span className="font-semibold tabular-nums">{formatRupees(t.rate)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-[13px] mb-2">
            <button
              type="button"
              onClick={() => setMonth((m) => shiftMonth(m, -1))}
              className="text-brand-800 underline underline-offset-2"
            >
              ← Prev
            </button>
            <span className="font-semibold">
              {pricingMode === 'hourly' ? 'Pick a date' : 'Pick a start and end date'}{' '}
              <span className="font-mono text-ink-500">({month})</span>
            </span>
            <button
              type="button"
              onClick={() => setMonth((m) => shiftMonth(m, 1))}
              className="text-brand-800 underline underline-offset-2"
            >
              Next →
            </button>
          </div>
          {loadingDays ? (
            <p className="text-ink-500 text-[13.5px]">Loading availability…</p>
          ) : (
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const selectable = d.status === 'available' || d.status === 'pencilled'
                const selected =
                  pricingMode === 'hourly'
                    ? d.date === date
                    : (rangeStart && d.date === rangeStart) ||
                      (rangeEnd && d.date === rangeEnd) ||
                      (rangeStart && rangeEnd && d.date > rangeStart && d.date < rangeEnd)
                return (
                  <button
                    type="button"
                    key={d.date}
                    disabled={!selectable}
                    onClick={() => handleDayClick(d)}
                    title={d.status === 'pencilled' ? 'Tentatively held — bookable with full payment' : undefined}
                    className={
                      'text-[12px] font-mono rounded px-1 py-2 border ' +
                      (selected
                        ? 'bg-brand-600 text-white border-brand-600'
                        : d.status === 'pencilled'
                          ? 'bg-warning/15 text-ink-900 border-warning hover:border-brand-600'
                          : selectable
                            ? 'bg-white text-ink-900 border-rule hover:border-brand-600'
                            : 'bg-paper-2 text-ink-400 border-rule cursor-not-allowed')
                    }
                  >
                    {d.date.slice(-2)}
                  </button>
                )
              })}
            </div>
          )}
          <p className="mt-2 text-[12px] text-ink-500">
            <span className="inline-block size-2.5 rounded-sm bg-warning/40 align-middle mr-1" /> tentatively
            held (bookable with full payment only)
          </p>

          {pricingMode === 'day' && rangeStart && (
            <p className="mt-3 text-[13.5px] text-ink-700">
              {rangeEnd ? `${rangeStart} to ${rangeEnd}` : `${rangeStart} — now choose an end date`}
              {info?.hallType === 'exhibition' && rangeCheck && (
                <span className="block mt-1 text-ink-500">
                  Setup day {rangeCheck.blockedStartDate}, teardown day {rangeCheck.blockedEndDate} are
                  reserved automatically.
                </span>
              )}
            </p>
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
                      onClick={() => {
                        setTierHours(t.hours)
                        setStartTime('')
                      }}
                      className={
                        'text-[13px] rounded-full px-4 py-2 border ' +
                        (tierHours === t.hours
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-white text-ink-900 border-rule hover:border-brand-600')
                      }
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
                    onChange={(e) => setStartTime(e.target.value)}
                    className="border border-rule rounded px-3 py-2 w-40"
                  >
                    <option value="">Choose a time</option>
                    {startTimeOptions(Number(tierHours)).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          {checkingRange && datesChosen && <p className="mt-2 text-[12.5px] text-ink-500">Checking…</p>}
          {!checkingRange && rangeCheck?.status === 'booked' && (
            <p className="mt-2 text-[13px] text-error">These dates are fully booked.</p>
          )}
        </div>

        {datesChosen && rangeCheck && rangeCheck.status !== 'booked' && (
          <fieldset className="flex flex-col gap-3 border border-rule rounded-md p-4">
            <legend className="text-[13px] font-semibold px-1">How do you want to pay?</legend>
            <div className="flex flex-wrap gap-2">
              {(['later', 'part', 'full'] as const)
                .filter((choice) => choice === 'full' || rangeCheck.status === 'available')
                .map((choice) => (
                  <button
                    type="button"
                    key={choice}
                    onClick={() => setPaymentChoice(choice)}
                    className={
                      'text-[13px] rounded-full px-4 py-2 border capitalize ' +
                      (paymentChoice === choice
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-ink-900 border-rule hover:border-brand-600')
                    }
                  >
                    {choice === 'later' ? 'Pay Later' : choice === 'part' ? 'Pay Part Now' : 'Pay Full'}
                  </button>
                ))}
            </div>

            {rangeCheck.status === 'pencilled' && (
              <p className="text-[12.5px] text-ink-500">
                These dates are tentatively held by another customer — only full payment is available; it
                takes over the hold.
              </p>
            )}

            {paymentChoice === 'part' && totalAmount !== undefined && minDeposit !== undefined && (
              <label className="flex flex-col gap-1 text-[13px]">
                Deposit amount (minimum {formatRupees(minDeposit)}, {Math.round(PENCIL_MIN_DEPOSIT_PCT * 100)}%)
                <input
                  type="number"
                  min={minDeposit}
                  max={totalAmount - 1}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="border border-rule rounded px-3 py-2 w-48"
                />
              </label>
            )}

            {paymentChoice !== 'full' && (
              <p className="text-[12.5px] text-warning bg-warning/10 border border-warning/30 rounded px-3 py-2">
                This is a tentative booking. If someone else pays in full before you complete payment, your
                booking will be released and your advance refunded.
              </p>
            )}
          </fieldset>
        )}

        <fieldset className="flex flex-col gap-3 border border-rule rounded-md p-4">
          <legend className="text-[13px] font-semibold px-1">Company details</legend>
          <label className="flex flex-col gap-1 text-[13px]">
            GSTIN (optional — company details fill in automatically once it's valid)
            <input
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              placeholder="22AAAAA0000A1Z5"
              className="border border-rule rounded px-3 py-2 font-mono"
            />
            {gstLookupState === 'loading' && <span className="text-ink-500 text-[12.5px]">Checking…</span>}
            {gstLookupState === 'found' && (
              <span className="text-success text-[12.5px]">Found — company details filled in.</span>
            )}
            {gstLookupState === 'not-found' && (
              <span className="text-warning text-[12.5px]">Could not find that GSTIN — fill details in manually.</span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-[13px]">
            Company / organiser name
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="border border-rule rounded px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-1 text-[13px]">
            Address
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="border border-rule rounded px-3 py-2" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-[13px]">
              State
              <input value={state} onChange={(e) => setState(e.target.value)} className="border border-rule rounded px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-[13px]">
              Pincode
              <input value={pincode} onChange={(e) => setPincode(e.target.value)} className="border border-rule rounded px-3 py-2" />
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3 border border-rule rounded-md p-4">
          <legend className="text-[13px] font-semibold px-1">Contact details</legend>
          <label className="flex flex-col gap-1 text-[13px]">
            Your name
            <input value={contactName} onChange={(e) => setContactName(e.target.value)} required className="border border-rule rounded px-3 py-2" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-[13px]">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border border-rule rounded px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-[13px]">
              Phone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required className="border border-rule rounded px-3 py-2" />
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3 border border-rule rounded-md p-4">
          <legend className="text-[13px] font-semibold px-1">Event details</legend>
          <label className="flex flex-col gap-1 text-[13px]">
            Event name / nature of exhibition
            <input
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              required
              className="border border-rule rounded px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-1 text-[13px]">
            Short description of proposed programme (optional)
            <textarea
              value={programmeDescription}
              onChange={(e) => setProgrammeDescription(e.target.value)}
              rows={3}
              className="border border-rule rounded px-3 py-2"
            />
          </label>
        </fieldset>

        <label className="flex items-start gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={guidelinesAgreed}
            onChange={(e) => setGuidelinesAgreed(e.target.checked)}
            required
            className="mt-0.5 size-4 shrink-0"
          />
          I/we have read and agree to the{' '}
          <a
            href={guidelinesDocument.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-800 underline underline-offset-2"
          >
            Auto Cluster Guidelines
          </a>
          .
        </label>

        {totalAmount !== undefined && subtotal !== undefined && gstAmount !== undefined && (
          <div className="border border-rule rounded-md bg-paper-2 p-4 flex flex-col gap-1.5 text-[14px]">
            <div className="flex items-center justify-between">
              <span className="text-ink-700">Rate</span>
              <span className="tabular-nums">{formatRupees(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-700">GST (18%)</span>
              <span className="tabular-nums">{formatRupees(gstAmount)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-rule pt-1.5 mt-0.5 font-semibold">
              <span>Total payable</span>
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
        )}

        {error && <p className="text-error text-[13.5px]">{error}</p>}

        <Button type="submit" loading={submitting} disabled={!canSubmit}>
          {paymentChoice === 'later'
            ? 'Hold these dates'
            : paymentChoice === 'part' && depositAmount !== ''
              ? `Pay ${formatRupees(depositAmount)} deposit`
              : totalAmount
                ? `Pay ${formatRupees(totalAmount)} and confirm`
                : 'Pay and confirm'}
        </Button>
      </form>
    </>
  )
}
