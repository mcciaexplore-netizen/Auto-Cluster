import { describe, expect, it, beforeAll, vi } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import type { PublicBooking } from './erp-bookings'

/** Bookings live in the ERP: the download route reads them by their private code. */
const erpBookings = new Map<string, PublicBooking>()
vi.mock('./erp-bookings', () => ({
  getBooking: async (code: string) => erpBookings.get(code.toUpperCase()) ?? null,
}))

type ReceiptRoute = typeof import('../app/api/hall-booking/receipt/[token]/route')
let receipt: ReceiptRoute

/** A booking as the ERP sends it to the website. */
function erpBooking(code: string, bookingNo = 'ACDRI/VB/2026-27/0003'): PublicBooking {
  return {
    bookingNo,
    code,
    status: 'PENCIL',
    statusLabel: 'Pencil',
    statusHelp: '',
    hall: { slug: 'auditorium', name: 'Auditorium' },
    eventStart: '2026-12-18',
    eventEnd: '2026-12-18',
    blockedStart: '2026-12-18',
    blockedEnd: '2026-12-18',
    startTime: '10:00',
    endTime: '14:00',
    tierHours: 4,
    eventName: 'Vendor meet - Q4 review',
    companyName: 'Sharma & Sons Pvt. Ltd.',
    contactName: 'Asha Sharma',
    gstin: '27AAAPL1234C1Z5',
    companyAddress: 'Plot 12, MIDC Chinchwad',
    companyState: 'Maharashtra',
    pincode: '411019',
    email: 'asha@example.com',
    phone: '9800000000',
    createdAt: '2026-12-16T06:00:00.000Z',
    updatedAt: '2026-12-16T06:30:00.000Z',
    subtotalPaise: 1000000,
    gstPct: 18,
    gstPaise: 180000,
    securityDepositPaise: 0,
    totalPaise: 1180000,
    paidPaise: 500000,
    duePaise: 680000,
    holdUntil: '2026-12-18T12:00:00.000Z',
    declinedReason: null,
    cancelledAt: null,
    refundDuePaise: null,
    payments: [{ paidAt: '2026-12-16T06:30:00.000Z', amountPaise: 500000, how: 'Online', reference: 'pay_8Kd3X9mQ2' }],
    refunds: [],
    canPay: true,
    minPaymentPaise: 680000,
    hasConfirmation: false,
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
})

describe('GET /api/hall-booking/receipt/:token', () => {
  it('serves the booking as a one-page PDF download, named after the ERP booking number', async () => {
    erpBookings.set('K7Q2M9XW4P', erpBooking('K7Q2M9XW4P'))

    const { request, context } = requestFor('K7Q2M9XW4P')
    const response = await receipt.GET(request, context)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="ACDRI_Hall_Booking_ACDRI-VB-2026-27-0003.pdf"')
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe('%PDF-')
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1)
  })

  it('does not serve a booking to someone who only has its booking number', async () => {
    erpBookings.set('P3R8T6YV2N', erpBooking('P3R8T6YV2N', 'ACDRI/VB/2026-27/0777'))

    const { request, context } = requestFor('ACDRI/VB/2026-27/0777')
    const response = await receipt.GET(request, context)

    expect(response.status).toBe(404)
  })

  it('returns 404 for an unknown token', async () => {
    const { request, context } = requestFor('no-such-token')
    const response = await receipt.GET(request, context)
    expect(response.status).toBe(404)
  })
})
