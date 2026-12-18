import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import type { Booking } from './booking-document'
import { renderBookingPdf } from './booking-pdf'

function sampleBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'b1',
    createdAt: '2026-12-16T06:00:00.000Z',
    updatedAt: '2026-12-16T06:00:00.000Z',
    referenceCode: 'ACDRI/AUD/2026-27/0003',
    accessToken: 'token-abc',
    hallId: 'h1',
    hallSlug: 'auditorium',
    date: '2026-12-18',
    startTime: '10:00',
    endTime: '14:00',
    tierLabel: null,
    company: { name: 'Sharma & Sons Pvt. Ltd.', gstin: '27AAAPL1234C1Z5', address: 'Plot 12, MIDC', state: 'Maharashtra', pincode: '411019' },
    contact: { name: 'Asha Sharma', email: 'asha@example.com', phone: '9800000000' },
    event: { name: 'Vendor meet – Q4 review', description: 'Café‐style networking with “long” descriptions. '.repeat(20) },
    dailySchedule: null,
    expoType: '',
    subtotal: 10000,
    gstAmount: 1800,
    amount: 11800,
    status: 'pencil',
    paymentStatus: 'paid',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: '2026-12-18T12:00:00.000Z',
    eventStartDate: '2026-12-18',
    eventEndDate: '2026-12-18',
    blockedStartDate: '2026-12-18',
    blockedEndDate: '2026-12-18',
    bookingType: 'pencil',
    totalAmount: 11800,
    amountPaid: 5000,
    payments: [],
    pencilExpiresAt: '2026-12-18T12:00:00.000Z',
    releasedByBookingId: null,
    pendingPaymentAmount: null,
    ...overrides,
  }
}

describe('renderBookingPdf', () => {
  it('produces a PDF titled with the document type and the reference number', async () => {
    const bytes = await renderBookingPdf(sampleBooking(), new Date('2026-12-16T06:00:00Z'))

    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe('%PDF-')
    const doc = await PDFDocument.load(bytes)
    expect(doc.getTitle()).toBe('ACDRI Provisional Hall Booking ACDRI/AUD/2026-27/0003')
    expect(doc.getPageCount()).toBe(1)
  })

  it('fits on one page for a confirmed booking with a full payment', async () => {
    const booking = sampleBooking({
      status: 'confirmed',
      bookingType: 'confirmed',
      paymentStatus: 'paid',
      amountPaid: 11800,
      pencilExpiresAt: null,
      payments: [{ purpose: 'full', amount: 11800, razorpayOrderId: 'o2', razorpayPaymentId: 'pay_123', paidAt: '2026-12-17T04:00:00.000Z' }],
    })
    const doc = await PDFDocument.load(await renderBookingPdf(booking))
    expect(doc.getPageCount()).toBe(1)
  })

  it('does not throw on characters outside the standard font set', async () => {
    await expect(renderBookingPdf(sampleBooking({ hallSlug: 'exhibition-hall-a' }))).resolves.toBeInstanceOf(Uint8Array)
  })
})
