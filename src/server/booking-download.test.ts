import { randomBytes } from 'node:crypto'
import { describe, expect, it, beforeAll } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import type { Booking } from './bookings'

type ReceiptRoute = typeof import('../app/api/hall-booking/receipt/[token]/route')
type InsertRecord = typeof import('./store')['insert']

let receipt: ReceiptRoute
let insertRecord: InsertRecord

/** A stored booking as the download route sees it, with a fresh token per run. */
function storedBookingFields(accessToken: string): Omit<Booking, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    referenceCode: 'ACDRI/AUD/2026-27/0003',
    accessToken,
    hallId: 'auditorium',
    hallSlug: 'auditorium',
    date: '2026-12-18',
    startTime: '10:00',
    endTime: '14:00',
    tierLabel: null,
    company: { name: 'Sharma & Sons Pvt. Ltd.', gstin: '27AAAPL1234C1Z5', address: 'Plot 12, MIDC Chinchwad', state: 'Maharashtra', pincode: '411019' },
    contact: { name: 'Asha Sharma', email: 'asha@example.com', phone: '9800000000' },
    event: { name: 'Vendor meet - Q4 review', description: '' },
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
    payments: [
      { purpose: 'deposit', amount: 5000, razorpayOrderId: 'o1', razorpayPaymentId: 'pay_8Kd3X9mQ2', paidAt: '2026-12-16T06:30:00.000Z' },
    ],
    pencilExpiresAt: '2026-12-18T12:00:00.000Z',
    releasedByBookingId: null,
    pendingPaymentAmount: null,
  }
}

function requestFor(token: string) {
  return {
    request: new Request(`http://localhost/api/hall-booking/receipt/${token}`),
    context: { params: Promise.resolve({ token }) },
  }
}

beforeAll(async () => {
  receipt = await import('../app/api/hall-booking/receipt/[token]/route')
  insertRecord = (await import('./store')).insert
})

describe('GET /api/hall-booking/receipt/:token', () => {
  it('serves the booking as a one-page PDF download', async () => {
    const token = randomBytes(24).toString('base64url')
    await insertRecord<Booking>('bookings', storedBookingFields(token))

    const { request, context } = requestFor(token)
    const response = await receipt.GET(request, context)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="ACDRI_Hall_Booking_ACDRI-AUD-2026-27-0003.pdf"')
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe('%PDF-')
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1)
  })

  it('does not serve a booking to someone who only has its reference number', async () => {
    const token = randomBytes(24).toString('base64url')
    await insertRecord<Booking>('bookings', {
      ...storedBookingFields(token),
      referenceCode: 'ACDRI/AUD/2026-27/0777',
    })

    const { request, context } = requestFor('ACDRI/AUD/2026-27/0777')
    const response = await receipt.GET(request, context)

    expect(response.status).toBe(404)
  })

  it('returns 404 for an unknown token', async () => {
    const { request, context } = requestFor('no-such-token')
    const response = await receipt.GET(request, context)
    expect(response.status).toBe(404)
  })
})
