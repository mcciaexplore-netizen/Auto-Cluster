import { site } from '@/content/site'
import type { Booking } from './booking-document'
import { documentStatus, eventDateOf, formatDayAndTime, hallName, STATUS_VIEW, timingOf } from './booking-pdf-content'

/**
 * What the public verification page (the one the PDF's QR code opens) shows.
 * Deliberately small: no contact details, no amounts, no GSTIN. Whoever scans a
 * printed copy can confirm the booking is real and current, and nothing more.
 */
export type BookingVerification = {
  reference: string
  status: string
  organisation: string
  hall: string
  eventDateAndTime: string
  lastUpdated: string
}

export function buildVerification(booking: Booking): BookingVerification {
  return {
    reference: booking.referenceCode,
    status: STATUS_VIEW[documentStatus(booking.status)].label.toUpperCase(),
    organisation: booking.company.name,
    hall: hallName(booking.hallSlug),
    eventDateAndTime: `${eventDateOf(booking)}, ${timingOf(booking)}`,
    lastUpdated: formatDayAndTime(booking.updatedAt),
  }
}

/** The address the QR code points to. The private booking token is the only key. */
export function verificationUrl(accessToken: string): string {
  return `${site.url}/hall-booking/verify/${encodeURIComponent(accessToken)}`
}
