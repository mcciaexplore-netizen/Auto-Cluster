import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from './bookings'
import { buildSections, documentStatus, statusNote, type Block } from './booking-pdf-content'

function booking(status: BookingStatus, overrides: Partial<Booking> = {}): Booking {
  const paid = status === 'confirmed' ? 17700 : status === 'pencil' ? 5000 : 0
  return {
    id: 'b',
    createdAt: '2026-12-10T05:00:00.000Z',
    updatedAt: '2026-12-14T09:30:00.000Z',
    referenceCode: 'ACDRI/AUD/2026-27/0005',
    accessToken: 't',
    hallId: 'auditorium',
    hallSlug: 'auditorium',
    date: '2026-12-20',
    startTime: '10:00',
    endTime: '17:00',
    tierLabel: null,
    company: { name: 'ABC Technologies', gstin: '27ABCDE1234F1Z5', address: '1 Park Road', state: 'Maharashtra', pincode: '411018' },
    contact: { name: 'Neha Sharma', email: 'neha@abctech.com', phone: '9876543210' },
    event: { name: 'Summit', description: '' },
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
    payments: paid > 0 ? [{ purpose: 'deposit', amount: paid, razorpayOrderId: 'o', razorpayPaymentId: 'pay_ABC123', paidAt: '2026-12-10T06:00:00.000Z' }] : [],
    pencilExpiresAt: status === 'pencil' ? '2026-12-17T12:00:00.000Z' : null,
    releasedByBookingId: null,
    pendingPaymentAmount: null,
    ...overrides,
  }
}

/** The sections grouped as the identity/event details (left) and the money and conditions (right). */
function columns(b: Booking) {
  const sections = buildSections(b, documentStatus(b.status))
  return { left: sections.slice(0, 3), right: sections.slice(3) }
}
function labels(blocks: Block[]): string[] {
  return blocks.flatMap((block) => block.rows.map((row) => row.label))
}
function value(blocks: Block[], label: string): string | undefined {
  return blocks.flatMap((block) => block.rows).find((row) => row.label === label)?.value
}

describe('section numbering', () => {
  it('numbers the sections 1 to 5 in reading order, with no Facilities section', () => {
    const { left, right } = columns(booking('pencil'))
    expect([...left, ...right].map((block) => block.title)).toEqual([
      '1. Booking Summary',
      '2. Organisation Details',
      '3. Event & Hall Details',
      '4. Charges & Payment',
      '5. Important Dates & Conditions',
    ])
  })
})

describe('payment figures', () => {
  it('derives additional charges so rent + additional + GST equals the total', () => {
    const { right } = columns(booking('confirmed', { subtotal: 15000, gstAmount: 2700, totalAmount: 18200, amountPaid: 18200 }))
    expect(value(right, 'Additional Charges')).toBe('₹ 500')
    expect(value(right, 'Total Amount')).toBe('₹ 18,200')
  })

  it('shows balance as total minus amount paid', () => {
    const { right } = columns(booking('pencil'))
    expect(value(right, 'Advance Received')).toBe('₹ 5,000')
    expect(value(right, 'Balance Payable')).toBe('₹ 12,700')
  })
})

describe('status-specific content', () => {
  it('tentative highlights the hold expiry and says it is not confirmed', () => {
    const b = booking('pencil')
    const { right } = columns(b)
    expect(value(right, 'Hold Expires')).toBe('17 Dec 2026, 05:30 PM')
    expect(statusNote(b, 'tentative')).toMatch(/Not yet confirmed/)
  })

  it('awaiting payment shows the outstanding amount and the due date and time', () => {
    const { right } = columns(booking('pending-payment'))
    expect(value(right, 'Outstanding Payment')).toBe('₹ 17,700')
    expect(value(right, 'Payment Due By')).toBe('17 Dec 2026, 05:30 PM')
  })

  it('confirmed shows the payment reference and date, and no hold information', () => {
    const { left, right } = columns(booking('confirmed'))
    expect(value(right, 'Transaction Ref.')).toBe('pay_ABC123')
    expect(value(right, 'Payment Date')).toBe('10 Dec 2026')
    expect(value(right, 'Balance Remaining')).toBe('₹ 0')
    expect(value(left, 'Confirmation Date')).toBe('10 Dec 2026')
    expect(labels(right)).not.toContain('Hold Expires')
  })

  it('cancelled shows the cancellation date and no payable balance or hold', () => {
    const { left, right } = columns(booking('cancelled'))
    expect(value(left, 'Cancellation Date')).toBe('14 Dec 2026')
    expect(labels(right)).not.toContain('Balance Payable')
    expect(labels(right)).not.toContain('Outstanding Payment')
    expect(labels(right)).not.toContain('Hold Expires')
    expect(labels(right)).not.toContain('Payment Due By')
    expect(value(right, 'Original Booking Total')).toBe('₹ 17,700')
  })

  it('cancelled never claims a refund the records do not show', () => {
    const paidNotRefunded = columns(booking('cancelled', { amountPaid: 5000, paymentStatus: 'paid' }))
    expect(value(paidNotRefunded.right, 'Payment Status')).toBe('Payment received - refund not recorded')
    const refunded = columns(booking('cancelled', { amountPaid: 5000, paymentStatus: 'refunded' }))
    expect(value(refunded.right, 'Payment Status')).toBe('Refunded')
  })
})

describe('optional fields', () => {
  it('hides GSTIN and payment details when there is no value', () => {
    const b = booking('pending-payment', { company: { name: 'X', gstin: '', address: 'A', state: '', pincode: '' } })
    const { left, right } = columns(b)
    expect(labels(left)).not.toContain('GSTIN')
    expect(labels(right)).not.toContain('Transaction Ref.')
    expect(labels(right)).not.toContain('Payment Mode')
  })
})
