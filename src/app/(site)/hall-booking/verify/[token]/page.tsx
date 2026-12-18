import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBookingByAccessToken } from '@/server/booking-document'
import { buildVerification } from '@/server/booking-verification'
import { PageHero, Section } from '@/components/ui/Section'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'ACDRI Booking Verification', robots: { index: false, follow: false } }

/** Opened by scanning the QR code on a hall booking PDF. Shows only what proves the booking is genuine. */
export default async function VerifyBookingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const booking = await getBookingByAccessToken(token)
  if (!booking) notFound()

  const details = buildVerification(booking)
  const rows: Array<[string, string]> = [
    ['Reference', details.reference],
    ['Status', details.status],
    ['Organisation', details.organisation],
    ['Hall', details.hall],
    ['Event date and time', details.eventDateAndTime],
    ['Last updated', details.lastUpdated],
  ]

  return (
    <>
      <PageHero eyebrow="Hall Booking" title="ACDRI Booking Verification" subtitle="Details held on record for this booking." />
      <Section tone="white">
        <dl className="max-w-[560px] border border-rule rounded-md bg-white divide-y divide-rule">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 p-4 sm:flex-row sm:gap-4">
              <dt className="sm:w-48 shrink-0 text-sm text-ink-500">{label}</dt>
              <dd className="text-sm font-medium text-ink-900 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}
