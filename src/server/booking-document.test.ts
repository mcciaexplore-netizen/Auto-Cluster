import { describe, expect, it } from 'vitest'
import { bookingFromErp } from './booking-document'
import { buildVerification } from './booking-verification'
import { buildDocument } from './booking-pdf-content'
import type { PublicBooking } from './erp-bookings'

const base = {
  bookingNo: 'ACDRI/VB/2026-27/0004',
  code: 'XUNCFS71MN',
  statusLabel: '',
  statusHelp: '',
  hall: { slug: 'auditorium', name: 'Auditorium' },
  eventStart: '2027-02-10',
  eventEnd: '2027-02-11',
  blockedStart: '2027-02-10',
  blockedEnd: '2027-02-11',
  startTime: null,
  endTime: null,
  tierHours: null,
  eventName: 'Supplier summit',
  companyName: 'ABC Technologies',
  contactName: 'Neha Sharma',
  subtotalPaise: 1500000,
  gstPct: 18,
  gstPaise: 270000,
  securityDepositPaise: 0,
  totalPaise: 1770000,
  paidPaise: 0,
  duePaise: 1770000,
  holdUntil: '2027-01-20T12:00:00.000Z',
  declinedReason: null,
  cancelledAt: null,
  refundDuePaise: null,
  payments: [],
  refunds: [],
  canPay: false,
  minPaymentPaise: 0,
  hasConfirmation: false,
} satisfies Omit<PublicBooking, 'status'>

describe('bookingFromErp', () => {
  it('uses the ERP booking number as the reference and the private code as the link key', () => {
    const b = bookingFromErp({ ...base, status: 'REQUESTED' })
    expect(b.referenceCode).toBe('ACDRI/VB/2026-27/0004')
    expect(b.accessToken).toBe('XUNCFS71MN')
    expect(b.status).toBe('pencil')
    expect(b.pencilExpiresAt).toBe('2027-01-20T12:00:00.000Z')
    expect(b.totalAmount).toBe(17700)
    expect(buildVerification(b).reference).toBe('ACDRI/VB/2026-27/0004')
  })

  it("uses the ERP's security deposit, and none when the ERP charges none", () => {
    const withDeposit = bookingFromErp({ ...base, status: 'PENCIL', securityDepositPaise: 20000000, totalPaise: 21770000 })
    expect(withDeposit.securityDeposit).toBe(200000)
    const charges = buildDocument(withDeposit, 'tentative').boxes.find((x) => x.title === 'Charges')!.lines
    expect(charges).toContainEqual(expect.objectContaining({ label: 'Additional services', value: '₹ 0' }))
    expect(charges).toContainEqual(expect.objectContaining({ label: 'Security deposit (refundable, in total)', value: '₹ 2,00,000' }))
    const doc = buildDocument(bookingFromErp({ ...base, status: 'PENCIL', hall: { slug: 'exhibition-centre', name: 'Exhibition Centre' } }), 'tentative')
    expect(doc.boxes.flatMap((x) => x.lines).some((l) => l.kind === 'split' && l.label.startsWith('Security deposit'))).toBe(false)
  })

  it('maps the ERP statuses onto the document states', () => {
    expect(bookingFromErp({ ...base, status: 'APPROVED' }).status).toBe('pending-payment')
    expect(bookingFromErp({ ...base, status: 'ADVANCE_PAID' }).status).toBe('confirmed')
    expect(bookingFromErp({ ...base, status: 'DECLINED' }).status).toBe('cancelled')
  })

  it('shows placeholders when an older ERP sends no contact details, never "Not provided"', () => {
    const b = bookingFromErp({ ...base, status: 'PENCIL' })
    expect(b.company.gstin).toBe('[GSTIN]')
    expect(b.contact.email).toBe('[E-MAIL]')
    const withNone = bookingFromErp({ ...base, status: 'PENCIL', gstin: null, email: 'n@abc.in', phone: '9800000000', companyAddress: 'Pune' })
    expect(withNone.company.gstin).toBe('')
    expect(withNone.contact.email).toBe('n@abc.in')
  })
})
