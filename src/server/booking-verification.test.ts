import { describe, expect, it } from 'vitest'
import type { Booking } from './booking-document'
import { buildVerification, verificationUrl } from './booking-verification'

const booking = {
  referenceCode: 'ACDRI/AUD/2026-27/0005',
  accessToken: 'tok123',
  hallSlug: 'auditorium',
  status: 'confirmed',
  updatedAt: '2026-12-14T09:30:00.000Z',
  eventStartDate: '2026-12-20',
  eventEndDate: '2026-12-20',
  startTime: '10:00',
  endTime: '17:00',
  company: { name: 'ABC Technologies', gstin: '27ABCDE1234F1Z5' },
  contact: { name: 'Neha Sharma', email: 'neha@abctech.com', phone: '9876543210' },
} as unknown as Booking

describe('buildVerification', () => {
  it('shows the reference, status, organisation, hall, event time and last update', () => {
    expect(buildVerification(booking)).toEqual({
      reference: 'ACDRI/AUD/2026-27/0005',
      status: 'CONFIRMED',
      organisation: 'ABC Technologies',
      hall: 'Auditorium',
      eventDateAndTime: '20 Dec 2026, 10:00 AM – 05:00 PM',
      lastUpdated: '14 Dec 2026, 03:00 PM',
    })
  })

  it('reports a released or expired booking as cancelled', () => {
    expect(buildVerification({ ...booking, status: 'expired' }).status).toBe('CANCELLED')
  })

  it('does not expose contact details or the GSTIN', () => {
    const text = JSON.stringify(buildVerification(booking))
    expect(text).not.toMatch(/neha|9876543210|27ABCDE1234F1Z5/i)
  })
})

describe('verificationUrl', () => {
  it('points at the verify page on the site, keyed by the booking token', () => {
    expect(verificationUrl('tok 1')).toMatch(/\/hall-booking\/verify\/tok%201$/)
  })
})
