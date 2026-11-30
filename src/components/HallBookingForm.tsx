'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
import { gstinSchema } from '@/lib/validation'
import { guidelinesDocument } from '@/content/venues'

/**
 * The real hall-booking flow: pick a hall and an open date from live
 * availability, fill company/contact details (GST autofill optional), pay
 * via Razorpay Checkout, land on a confirmation screen with a reference
 * code. Replaces the generic enquiry form on /hall-booking/book — the
 * "Prefer to enquire instead?" link next to it covers negotiated/member
 * rates this flow does not handle.
 *
 * Two pricing modes, from the live availability response:
 *   'day'    — whole day, one price (Exhibition Centre).
 *   'hourly' — pick a duration tier (2/4/8 hrs) and a start time within
 *              business hours (08:00–20:00); still one booking per date
 *              (no intraday overlap scheduling yet) — see src/server/halls.ts.
 */

interface HallOption {
  slug: string
  name: string
}

interface DayAvailability {
  date: string
  status: 'available' | 'blocked' | 'held' | 'booked'
  price: number | null
}

interface HourlyTier {
  label: string
  hours: number
  price: number
}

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
  initialHallSlug,
  initialExpoType,
}: {
  halls: HallOption[]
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
  const [date, setDate] = useState('')

  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [gstLookupState, setGstLookupState] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle')

  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  // Fields from ACDRI's own paper Exhibition Space Inquiry Form that the
  // live-booking flow didn't ask for yet.
  const [eventName, setEventName] = useState('')
  const [programmeDescription, setProgrammeDescription] = useState('')
  const [guidelinesAgreed, setGuidelinesAgreed] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmedReference, setConfirmedReference] = useState('')

  useEffect(() => {
    if (!hallSlug) return
    setLoadingDays(true)
    setDate('')
    setTierHours('')
    setStartTime('')
    fetch(`/api/hall-booking/availability?hall=${hallSlug}&month=${month}`)
      .then((res) => res.json())
      .then((data) => {
        setDays(data.days ?? [])
        setPricingMode(data.hall?.pricingMode ?? 'day')
        setHourlyTiers(data.hall?.hourlyTiers ?? [])
      })
      .finally(() => setLoadingDays(false))
  }, [hallSlug, month])

  const selectedDay = useMemo(() => days.find((d) => d.date === date), [days, date])
  const selectedTier = useMemo(() => hourlyTiers.find((t) => t.hours === tierHours), [hourlyTiers, tierHours])
  const amount = pricingMode === 'hourly' ? selectedTier?.price : selectedDay?.price

  const canSubmit =
    Boolean(date) && (pricingMode === 'day' || Boolean(tierHours && startTime)) && guidelinesAgreed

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!canSubmit) {
      setError(
        !guidelinesAgreed
          ? 'Confirm you have read and agree to the Auto Cluster Guidelines.'
          : pricingMode === 'hourly'
            ? 'Choose a duration and start time.'
            : 'Choose an available date first.',
      )
      return
    }

    setSubmitting(true)
    try {
      const orderRes = await fetch('/api/hall-booking/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hallSlug,
          date,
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

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Hall booking — ${hallSlug} — ${date}`,
        order_id: order.razorpayOrderId,
        prefill: { name: contactName, email, contact: phone },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          const verifyRes = await fetch('/api/hall-booking/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId: order.bookingId, ...response }),
          })
          const verify = await verifyRes.json()
          if (verifyRes.ok) {
            setConfirmedReference(verify.referenceCode)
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

  if (confirmedReference) {
    return (
      <div className="border border-rule rounded-md bg-white p-6">
        <h3 className="text-[18px] font-display font-semibold m-0">Booking confirmed</h3>
        <p className="mt-2 text-ink-700">
          Reference <span className="font-mono">{confirmedReference}</span>. A confirmation has been
          emailed to you — quote this reference in any follow-up.
        </p>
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
              Pick a date <span className="font-mono text-ink-500">({month})</span>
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
                const open = d.status === 'available'
                const selected = d.date === date
                return (
                  <button
                    type="button"
                    key={d.date}
                    disabled={!open}
                    onClick={() => setDate(d.date)}
                    className={
                      'text-[12px] font-mono rounded px-1 py-2 border ' +
                      (selected
                        ? 'bg-brand-600 text-white border-brand-600'
                        : open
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

          {pricingMode === 'day' && selectedDay?.price !== undefined && selectedDay.price !== null && date && (
            <p className="mt-3 text-[14px]">
              {date} — <span className="font-semibold">₹{selectedDay.price.toLocaleString('en-IN')}</span>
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
                      {t.label} — ₹{t.price.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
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
        </div>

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

        {error && <p className="text-error text-[13.5px]">{error}</p>}

        <Button type="submit" loading={submitting} disabled={!canSubmit}>
          {amount ? `Pay ₹${amount.toLocaleString('en-IN')} and confirm` : 'Pay and confirm'}
        </Button>
      </form>
    </>
  )
}
