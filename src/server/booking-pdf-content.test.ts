import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from './bookings'
import { buildDocument, documentStatus, isPlaceholder, type DocumentContent, type Row, type Section } from './booking-pdf-content'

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

function build(status: BookingStatus, overrides: Partial<Booking> = {}): DocumentContent {
  return buildDocument(booking(status, overrides), documentStatus(status))
}

function sections(content: DocumentContent): Section[] {
  return content.bands.flatMap((band) => band.sections)
}

function titles(content: DocumentContent): string[] {
  return sections(content).map((section) => section.title)
}

function row(content: DocumentContent, label: string): Row | undefined {
  return sections(content).flatMap((section) => section.panes.flatMap((pane) => pane.rows)).find((r) => r.label === label)
}

describe('buildDocument title', () => {
  it('is headed to match the status, and only a confirmed booking says confirmation', () => {
    expect(build('pencil').title).toBe('Provisional Booking')
    expect(build('pending-payment').title).toBe('Payment Request')
    expect(build('confirmed').title).toBe('Booking Confirmation')
    expect(build('cancelled').title).toBe('Cancellation Notice')
  })
})

describe('buildDocument important dates', () => {
  const labels = (content: DocumentContent) =>
    sections(content).find((s) => s.title === 'Important Dates')!.panes[0].rows.map((r) => r.label)

  it('leaves out Payment Due once nothing is outstanding', () => {
    expect(labels(build('confirmed'))).toEqual(['Setup Access', 'Cancel By', 'Vacate By'])
  })

  it('keeps Payment Due while a balance is outstanding', () => {
    expect(labels(build('pending-payment'))).toContain('Payment Due')
    expect(labels(build('pencil'))).toContain('Payment Due')
    expect(row(build('pencil'), 'Payment Due')?.value).toMatch(/17 Dec 2026/)
  })
})

describe('buildDocument sections', () => {
  it('follows the brief order for a live booking', () => {
    expect(titles(build('pending-payment'))).toEqual([
      'Booking & Organisation Details',
      'Event & Hall Details',
      'Charges & Payment Details',
      'Important Dates',
      'Terms & Conditions',
      'Booking Coordinator',
      'Visitor Information',
    ])
  })

  it('drops charges and important dates for a cancelled booking and shows the cancellation instead', () => {
    const cancelled = build('cancelled')
    expect(titles(cancelled)).toEqual([
      'Booking & Organisation Details',
      'Event & Hall Details',
      'Cancellation & Refund Details',
      'Terms & Conditions',
      'Booking Coordinator',
      'Visitor Information',
    ])
    expect(cancelled.summary.map((item) => item.label)).not.toContain('AMOUNT DUE')
  })

  it('summarises hall, event date, timing and the amount that matters for the status', () => {
    const amount = (status: BookingStatus) => build(status).summary[3]
    expect(build('pending-payment').summary.map((item) => item.label)).toEqual(['HALL', 'EVENT DATE', 'TIMING', 'AMOUNT DUE'])
    expect(amount('pending-payment')).toEqual({ label: 'AMOUNT DUE', value: '₹ 17,700' })
    expect(amount('pencil')).toEqual({ label: 'AMOUNT TO CONFIRM', value: '₹ 12,700' })
    expect(amount('confirmed')).toEqual({ label: 'AMOUNT RECEIVED', value: '₹ 17,700' })
    expect(amount('cancelled')).toEqual({ label: 'AMOUNT PAID', value: '₹ 0' })
  })

  it('puts the institute address and a GSTIN placeholder under the name, and the closing line at the end', () => {
    const content = build('confirmed')
    expect(content.headerLines).toEqual([
      'H-Block, Plot No. C-181, Chinchwad East, Mumbai–Pune Road, Pune 411019',
      'GSTIN: [ACDRI GSTIN]',
    ])
    expect(content.closing).toBe('Computer-generated confirmation; no signature required.')
  })

  it('shows visitor information with the landmark and placeholders for what is unknown', () => {
    const content = build('confirmed')
    expect(row(content, 'Landmark')?.value).toBe('Near D-Mart')
    expect(isPlaceholder(row(content, 'Entry Gate')!.value)).toBe(true)
    expect(isPlaceholder(row(content, 'Parking')!.value)).toBe(true)
  })
})

describe('buildDocument placeholders', () => {
  it('uses bracketed placeholders for data the booking does not hold', () => {
    const content = build('pending-payment')
    for (const label of ['Designation', 'Seating Layout', 'Expected Guests', 'Refundable Deposit', 'SAC Code', 'Bank Name', 'Account No.', 'IFSC', 'UPI ID', 'Setup Access', 'Cancel By', 'Vacate By']) {
      const found = row(content, label)
      expect(found, label).toBeDefined()
      expect(isPlaceholder(found!.value), `${label} -> ${found?.value}`).toBe(true)
    }
  })

  it('never invents policy terms: only the confirmation line is written out', () => {
    const terms = sections(build('confirmed')).find((s) => s.title === 'Terms & Conditions')!
    const written = terms.panes[0].rows.filter((r) => !isPlaceholder(r.value))
    expect(written.map((r) => r.label)).toEqual(['Confirmation'])
  })

  it('takes hall capacity from the venue, and leaves a placeholder when none is published', () => {
    expect(row(build('confirmed'), 'Capacity')?.value).toBe('175 persons')
    expect(row(build('confirmed', { hallSlug: 'exhibition-hall-a' }), 'Capacity')?.value).toBe('[HALL CAPACITY]')
  })

  it('shows the event type the hirer chose, or a placeholder', () => {
    expect(row(build('confirmed', { expoType: 'Trade Fair' }), 'Event Type')?.value).toBe('Trade Fair')
    expect(row(build('confirmed'), 'Event Type')?.value).toBe('[EVENT TYPE]')
  })
})

describe('buildDocument charges', () => {
  it('splits GST into CGST and SGST for a Maharashtra hirer, with total and words', () => {
    const content = build('confirmed')
    expect(row(content, 'CGST (9%)')?.value).toBe('₹ 1,350')
    expect(row(content, 'SGST (9%)')?.value).toBe('₹ 1,350')
    expect(row(content, 'IGST (18%)')).toBeUndefined()
    expect(row(content, 'Total Amount')?.value).toBe('₹ 17,700')
    expect(row(content, 'In Words')?.value).toBe('Rupees Seventeen Thousand Seven Hundred Only')
  })

  it('uses IGST for a hirer from another state and a single GST line when the state is unknown', () => {
    const other = build('confirmed', { company: { ...booking('confirmed').company, state: 'Karnataka' } })
    expect(row(other, 'IGST (18%)')?.value).toBe('₹ 2,700')
    expect(row(other, 'CGST (9%)')).toBeUndefined()
    const unknown = build('confirmed', { company: { ...booking('confirmed').company, state: '' } })
    expect(row(unknown, 'GST (18%)')?.value).toBe('₹ 2,700')
  })

  it('shows anything charged beyond rent and GST as additional services', () => {
    const content = build('confirmed', { totalAmount: 19700, amount: 19700 })
    expect(row(content, 'Additional Services')?.value).toBe('₹ 2,000')
  })
})

describe('buildDocument per status', () => {
  it('tentative: hold expiry and the amount needed to confirm', () => {
    const content = build('pencil')
    expect(row(content, 'Hold Expires')?.value).toMatch(/17 Dec 2026/)
    expect(row(content, 'Needed to Confirm')?.value).toBe('₹ 12,700')
    expect(row(content, 'Amount Received')?.value).toBe('₹ 5,000')
  })

  it('awaiting payment: amount due, due date and bank and UPI placeholders', () => {
    const content = build('pending-payment')
    expect(row(content, 'Amount Due')?.value).toBe('₹ 17,700')
    expect(row(content, 'Due By')?.value).toMatch(/17 Dec 2026/)
    expect(row(content, 'UPI ID')?.value).toBe('[UPI ID]')
  })

  it('confirmed: receipt placeholder, payment trail, amount received and balance', () => {
    const content = build('confirmed')
    expect(row(content, 'Receipt No.')?.value).toBe('[RECEIPT NUMBER]')
    expect(row(content, 'Payment Date')?.value).toBe('10 Dec 2026')
    expect(row(content, 'Payment Mode')?.value).toBe('Online (Razorpay)')
    expect(row(content, 'Transaction Ref.')?.value).toBe('pay_ABC123')
    expect(row(content, 'Amount Received')?.value).toBe('₹ 17,700')
    expect(row(content, 'Balance')?.value).toBe('₹ 0')
  })

  it('confirmed: never invents a transaction reference when nothing was paid', () => {
    const content = build('confirmed', { amountPaid: 0, payments: [] })
    expect(row(content, 'Transaction Ref.')).toBeUndefined()
  })

  it('cancelled: date, reason placeholder and an honest refund status', () => {
    const noPayment = build('cancelled')
    expect(row(noPayment, 'Cancellation Date')?.value).toBe('14 Dec 2026')
    expect(row(noPayment, 'Reason')?.value).toBe('[CANCELLATION REASON]')
    expect(row(noPayment, 'Refund Status')?.value).toBe('No payment received - no refund due')

    const paid = build('cancelled', { amountPaid: 5000 })
    expect(row(paid, 'Refund Status')?.value).toBe('Payment received - refund not recorded')
    const refunded = build('cancelled', { amountPaid: 5000, paymentStatus: 'refunded' })
    expect(row(refunded, 'Refund Status')?.value).toBe('Refunded')
  })
})

describe('buildDocument footer', () => {
  it('carries just the phone number and website', () => {
    expect(build('confirmed').footer).toBe('+91 20 6633 3700  |  www.autoclusterpune.org')
  })
})
