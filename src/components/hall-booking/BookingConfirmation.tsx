'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { downloadBookingPdf } from '@/components/hall-booking/downloadBookingPdf'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'
import { formatIST } from '@/lib/datetime'

/** Redesign of the existing success view - same two states (pencil vs confirmed), same data, plus the pencil-specific copy and actions the spec asks for. */
export function BookingConfirmation({
  bookingNo,
  accessToken,
  status,
  pencilExpiresAt,
  offlinePayment = false,
}: {
  /** The ERP's booking number, e.g. "ACDRI/VB/2026-27/0003": the only number the visitor sees. */
  bookingNo: string
  /** The ERP's private booking code: the key in the manage, PDF and verification links; never shown. */
  accessToken: string
  status: string
  /** A pencil's hold, or (online payments off) how long a request holds the dates. */
  pencilExpiresAt?: string
  /** Online payments are off: after approval the visitor pays by bank transfer, UPI or cheque. */
  offlinePayment?: boolean
}) {
  const manageHref = `/hall-booking/manage/${accessToken}`
  const isPencil = status === 'pencil'
  const [pdfState, setPdfState] = useState<'downloading' | 'done' | 'error'>('downloading')
  const startedRef = useRef(false)

  // Read-only request: a retry can never create a second booking.
  const startDownload = useCallback(() => {
    setPdfState('downloading')
    downloadBookingPdf(accessToken, bookingNo).then(
      () => setPdfState('done'),
      () => setPdfState('error'),
    )
  }, [accessToken, bookingNo])

  useEffect(() => {
    if (startedRef.current) return // strict mode runs effects twice in dev
    startedRef.current = true
    startDownload()
  }, [startDownload])
  const isRequest = status === 'requested'
  const waiting = isPencil || isRequest || status === 'pending-payment'

  return (
    <div className="rounded-lg border border-rule bg-white p-8 shadow-[var(--shadow-card)] text-center">
      <span
        className={
          'mx-auto flex size-12 items-center justify-center rounded-full text-[23px] ' +
          (waiting ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success')
        }
      >
        {waiting ? '🕐' : '✓'}
      </span>
      <h3 className="mt-4 text-[20px] font-display font-semibold m-0">
        {isRequest
          ? 'Booking Request Received'
          : isPencil
            ? 'Pencil Booking Request Submitted'
            : status === 'pending-payment'
              ? 'Waiting For Your Payment'
              : status === 'advance-paid'
                ? 'Advance Received'
                : 'Booking Confirmed'}
      </h3>
      <p className="mt-2 text-ink-700">
        {isRequest
          ? offlinePayment
            ? 'No payment is needed now. Our team will check your request and reply by email. Once it is approved, we send you the amount and our bank details; pay by bank transfer, UPI or cheque to confirm the booking.'
            : 'Our team will check your request and reply by email. Once it is approved you can pay online from your booking page to confirm it.'
          : isPencil
            ? 'Your hall dates have been tentatively held. Your booking is not yet confirmed. Please complete the confirmation process before the hold expires.'
            : status === 'pending-payment'
              ? 'Your dates are held for a short while. Complete the payment from your booking page to confirm them.'
              : 'A confirmation has been emailed to you: quote this reference in any follow-up.'}
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <BookingStatusBadge status={status} />
        <span className="font-mono font-semibold text-ink-900">{bookingNo}</span>
      </div>

      {(isPencil || isRequest) && pencilExpiresAt && (
        <p className="mt-3 text-[14.5px] text-ink-500">
          {isRequest ? 'Your Dates Are Held Until' : 'Hold Expires'} <span className="font-semibold text-ink-900">{formatIST(pencilExpiresAt)}</span>
        </p>
      )}

      <p
        role="status"
        className={'mt-3 text-[14.5px] ' + (pdfState === 'error' ? 'text-danger' : 'text-ink-500')}
      >
        {pdfState === 'downloading' && 'Preparing your booking confirmation PDF…'}
        {pdfState === 'done' && 'Your booking confirmation PDF has been downloaded.'}
        {pdfState === 'error' &&
          'We could not create your confirmation PDF. Your booking is saved - please try the download again.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href={manageHref} variant="secondary" size="sm">
          View Booking Details
        </ButtonLink>
        {isPencil && (
          <ButtonLink href={manageHref} size="sm">
            Proceed To Confirm Booking
          </ButtonLink>
        )}
        <button
          type="button"
          onClick={startDownload}
          disabled={pdfState === 'downloading'}
          className="text-[14.5px] font-semibold text-brand-800 underline underline-offset-2 disabled:opacity-50"
        >
          {pdfState === 'error' ? 'Try Again' : 'Download Booking PDF'}
        </button>
        <Link href="/hall-booking/book" className="text-[14.5px] text-brand-800 underline underline-offset-2">
          Return To Booking Page
        </Link>
      </div>
    </div>
  )
}
