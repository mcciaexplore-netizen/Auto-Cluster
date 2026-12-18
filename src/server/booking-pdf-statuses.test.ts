import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import type { Booking, BookingStatus } from './booking-document'
import { documentStatus, renderBookingPdf } from './booking-pdf'

/** A booking in the given stored status, with figures consistent with each other. */
function bookingWith(status: BookingStatus, overrides: Partial<Booking> = {}): Booking {
  const paid = status === 'confirmed' ? 17700 : status === 'pencil' ? 5000 : 0
  return {
    id: 'b',
    createdAt: '2026-12-10T05:00:00.000Z',
    updatedAt: '2026-12-10T05:00:00.000Z',
    referenceCode: 'ACDRI/AUD/2026-27/0005',
    accessToken: 'token',
    hallId: 'auditorium',
    hallSlug: 'auditorium',
    date: '2026-12-20',
    startTime: '10:00',
    endTime: '17:00',
    tierLabel: null,
    company: { name: 'ABC Technologies Pvt. Ltd.', gstin: '27ABCDE1234F1Z5', address: '123 Business Park, Pimpri', state: 'Maharashtra', pincode: '411018' },
    contact: { name: 'Neha Sharma', email: 'neha@abctech.com', phone: '9876543210' },
    event: { name: 'Annual Tech Summit 2026', description: '' },
    dailySchedule: null,
    expoType: '',
    subtotal: 15000,
    gstAmount: 2700,
    amount: 17700,
    status,
    paymentStatus: paid > 0 ? 'paid' : 'pending',
    razorpayOrderId: null,
    razorpayPaymentId: null,
    holdExpiresAt: '2026-12-17T12:00:00.000Z',
    eventStartDate: '2026-12-20',
    eventEndDate: '2026-12-20',
    blockedStartDate: '2026-12-20',
    blockedEndDate: '2026-12-20',
    bookingType: status === 'confirmed' ? 'confirmed' : 'pencil',
    totalAmount: 17700,
    amountPaid: paid,
    payments:
      paid > 0
        ? [{ purpose: status === 'confirmed' ? 'full' : 'deposit', amount: paid, razorpayOrderId: 'o', razorpayPaymentId: 'pay_ABC123', paidAt: '2026-12-10T06:00:00.000Z' }]
        : [],
    pencilExpiresAt: status === 'pencil' ? '2026-12-17T12:00:00.000Z' : null,
    releasedByBookingId: null,
    pendingPaymentAmount: null,
    ...overrides,
  }
}

async function pageCount(bytes: Uint8Array): Promise<number> {
  return (await PDFDocument.load(bytes)).getPageCount()
}

describe('documentStatus', () => {
  it('maps every stored status onto one of the four customer statuses', () => {
    expect(documentStatus('pencil')).toBe('tentative')
    expect(documentStatus('pending-payment')).toBe('awaiting-payment')
    expect(documentStatus('confirmed')).toBe('confirmed')
    expect(documentStatus('cancelled')).toBe('cancelled')
    expect(documentStatus('released')).toBe('cancelled')
    expect(documentStatus('expired')).toBe('cancelled')
    expect(documentStatus('failed')).toBe('cancelled')
  })
})

describe('renderBookingPdf across statuses', () => {
  it.each<BookingStatus>(['pencil', 'pending-payment', 'confirmed', 'cancelled'])('fits one page for %s', async (status) => {
    expect(await pageCount(await renderBookingPdf(bookingWith(status)))).toBe(1)
  })

  it('fits one page without a GSTIN', async () => {
    const base = bookingWith('confirmed')
    expect(await pageCount(await renderBookingPdf({ ...base, company: { ...base.company, gstin: '' } }))).toBe(1)
  })

  it('fits one page with a long organisation name and address', async () => {
    const booking = bookingWith('pencil', {
      company: {
        name: 'Very Long Organisation Name Manufacturing Engineering Solutions and Automotive Components Private Limited',
        gstin: '27ABCDE1234F1Z5',
        address: 'Plot Number 42-B, Sector Seven, Industrial Estate Phase Two, Near the Old Highway Junction, Chinchwad East',
        state: 'Maharashtra',
        pincode: '411019',
      },
    })
    expect(await pageCount(await renderBookingPdf(booking))).toBe(1)
  })

  it('fits one page with several payments and a partial balance', async () => {
    const booking = bookingWith('pencil', {
      payments: [
        { purpose: 'deposit', amount: 5000, razorpayOrderId: 'o1', razorpayPaymentId: 'pay_ONE111', paidAt: '2026-12-10T06:00:00.000Z' },
        { purpose: 'balance', amount: 3000, razorpayOrderId: 'o2', razorpayPaymentId: 'pay_TWO222', paidAt: '2026-12-12T06:00:00.000Z' },
      ],
      amountPaid: 8000,
    })
    expect(await pageCount(await renderBookingPdf(booking))).toBe(1)
  })

  it('refuses to produce a PDF that would run past the page, rather than cutting it off', async () => {
    const booking = bookingWith('confirmed', { event: { name: 'word '.repeat(4000), description: '' } })
    await expect(renderBookingPdf(booking)).rejects.toThrow(/one A4 page/)
  })
})
