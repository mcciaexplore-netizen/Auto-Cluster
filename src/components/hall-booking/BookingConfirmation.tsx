'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { downloadBookingPdf } from '@/components/hall-booking/downloadBookingPdf'
import { BookingStatusBadge } from '@/components/hall-booking/BookingStatusBadge'
import { formatIST } from '@/lib/datetime'

/** Redesign of the existing success view - same two states (pencil vs confirmed), same data, plus the pencil-specific copy and actions the spec asks for. */
export function BookingConfirmation({
  referenceCode,
  accessToken,
  status,
  pencilExpiresAt,
}: {
  referenceCode: string
  /** Private key in the manage-booking link; the reference number is not used for access. */
  accessToken: string
  status: string
  pencilExpiresAt?: string
}) {
  const manageHref = `/hall-booking/manage/${accessToken}`
  const isPencil = status === 'pencil'
  const [pdfState, setPdfState] = useState<'downloading' | 'done' | 'error'>('downloading')
  const startedRef = useRef(false)

  // Read-only request: a retry can never create a second booking.
  const startDownload = useCallback(() => {
    setPdfState('downloading')
    downloadBookingPdf(accessToken, referenceCode).then(
      () => setPdfState('done'),
      () => setPdfState('error'),
    )
  }, [accessToken, referenceCode])

  useEffect(() => {
    if (startedRef.current) return // strict mode runs effects twice in dev
    startedRef.current = true
    startDownload()
  }, [startDownload])

  return (
    <div className="rounded-lg border border-rule bg-white p-8 shadow-[var(--shadow-card)] text-center">
      <span
        className={
          'mx-auto flex size-12 items-center justify-center rounded-full text-[23px] ' +
          (isPencil ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success')
        }
      >
        {isPencil ? '🕐' : '✓'}
      </span>
      <h3 className="mt-4 text-[20px] font-display font-semibold m-0">
        {isPencil ? 'Pencil Booking Request Submitted' : 'Booking Confirmed'}
      </h3>
      <p className="mt-2 text-ink-700">
        {isPencil
          ? 'Your Exhibition Hall dates have been tentatively held. Your booking is not yet confirmed. Please complete the confirmation process before the hold expires.'
          : 'A confirmation has been emailed to you: quote this reference in any follow-up.'}
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <BookingStatusBadge status={status} />
        <span className="font-mono font-semibold text-ink-900">{referenceCode}</span>
      </div>

      {isPencil && pencilExpiresAt && (
        <p className="mt-3 text-[14.5px] text-ink-500">
          Hold Expires <span className="font-semibold text-ink-900">{formatIST(pencilExpiresAt)}</span>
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
