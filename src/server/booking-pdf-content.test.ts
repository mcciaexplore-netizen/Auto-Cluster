import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from './booking-document'
import { buildDocument, documentStatus, type Box, type BoxLine, type DocumentContent } from './booking-pdf-content'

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

const titles = (content: DocumentContent): string[] => content.boxes.map((box) => box.title)
const box = (content: DocumentContent, title: string): Box | undefined => content.boxes.find((b) => b.title === title)
const lineText = (line: BoxLine): string => (line.kind === 'text' ? line.value : `${line.label} ${line.value}`)
const allText = (content: DocumentContent): string =>
  content.boxes.flatMap((b) => b.lines.map(lineText)).join('\n')

describe('documentStatus', () => {
  it('maps stored statuses to customer statuses', () => {
    expect(documentStatus('pencil')).toBe('tentative')
    expect(documentStatus('pending-payment')).toBe('awaiting-payment')
    expect(documentStatus('confirmed')).toBe('confirmed')
    expect(documentStatus('cancelled')).toBe('cancelled')
    expect(documentStatus('expired')).toBe('cancelled')
  })
})

describe('buildDocument', () => {
  it('uses a heading and badge label per status', () => {
    expect(build('pencil').heading).toBe('Provisional Hall Booking')
    expect(build('pending-payment').heading).toBe('Hall Booking Payment Request')
    expect(build('confirmed').heading).toBe('Hall Booking Confirmation')
    expect(build('cancelled').heading).toBe('Hall Booking Cancellation Notice')
    expect(build('confirmed').statusLabel).toBe('Confirmed')
  })

  it('lists the boxes in the design order, with charges before payment', () => {
    expect(titles(build('confirmed'))).toEqual([
      'Organisation', 'Booking', 'Contact', 'Event', 'Hall',
      'Charges', 'Mode of Payment', 'Important Dates', 'Terms',
    ])
  })

  it('drops the charges box for a cancelled booking', () => {
    expect(titles(build('cancelled'))).not.toContain('Charges')
  })

  it('shows CGST and SGST for a Maharashtra hirer and never IGST', () => {
    const text = allText(build('confirmed'))
    expect(text).toContain('CGST @ 9%')
    expect(text).toContain('SGST @ 9%')
    expect(text).not.toContain('IGST')
  })

  it('shows IGST only for a hirer from another state', () => {
    const text = allText(build('confirmed', { company: { ...booking('confirmed').company, state: 'Gujarat' } }))
    expect(text).toContain('IGST @ 18%')
    expect(text).not.toContain('CGST')
  })

  it('shows a single GST line when the state is blank', () => {
    const text = allText(build('confirmed', { company: { ...booking('confirmed').company, state: '' } }))
    expect(text).toContain('GST @ 18%')
    expect(text).not.toContain('GST @ 9%')
  })

  it('puts additional services into their own charge line', () => {
    const charges = box(build('confirmed', { totalAmount: 20000 }), 'Charges')!
    const line = charges.lines.find((l) => l.kind === 'split' && l.label === 'Additional services')
    expect(line && line.kind === 'split' && line.value).toContain('2,300')
  })

  it('writes the total in words', () => {
    expect(allText(build('confirmed'))).toContain('Rupees Seventeen Thousand Seven Hundred Only')
  })

  it('keeps unknown data as bracketed placeholders', () => {
    const text = allText(build('confirmed'))
    expect(text).toContain('[RECEIPT NO.]')
    expect(build('confirmed').headerLines).toContain('GSTIN: [ACDRI GSTIN]')
  })

  it('charges the security deposit for exhibition halls only', () => {
    const auditorium = allText(build('confirmed'))
    const exhibition = allText(build('confirmed', { hallSlug: 'exhibition-hall-a' }))
    expect(auditorium).not.toContain('Security deposit')
    expect(exhibition).toContain('Security deposit (refundable, not in total)')
    expect(exhibition).toContain('2,00,000')
  })

  it('states the hall agreement policies in the terms', () => {
    const auditorium = allText(build('confirmed'))
    expect(auditorium).toContain('advance is non-refundable')
    expect(auditorium).toContain('100% charges')
    expect(auditorium).toContain('₹ 2,000 per hour')
    expect(auditorium).toContain('statutory permissions and insurance')
    expect(allText(build('confirmed', { hallSlug: 'exhibition-hall-a' }))).toContain('electricity charges')
  })

  it('shows what is owed and the deadline per status', () => {
    const tentative = build('pencil')
    expect(tentative.due.label).toBe('To confirm')
    expect(tentative.deadline?.label).toBe('Hold expires')
    const awaiting = build('pending-payment')
    expect(awaiting.due.label).toBe('Amount due')
    expect(awaiting.deadline?.label).toBe('Pay by')
    const confirmed = build('confirmed')
    expect(confirmed.due.label).toBe('Balance due')
    expect(confirmed.deadline).toBeNull()
    expect(confirmed.confirmedOn).not.toBeNull()
    expect(build('pencil').confirmedOn).toBeNull()
  })

  it('hides Payment due when nothing is owed', () => {
    expect(allText(build('confirmed'))).not.toContain('Payment due')
    expect(allText(build('pending-payment'))).toContain('Payment due')
  })

  it('reports refunds only when one is recorded', () => {
    expect(allText(build('cancelled'))).toContain('No payment received - no refund due')
    const unrecorded = build('cancelled', { amountPaid: 5000, paymentStatus: 'paid' })
    expect(allText(unrecorded)).toContain('Payment received - refund not recorded')
    const refunded = build('cancelled', { amountPaid: 5000, paymentStatus: 'refunded' })
    expect(allText(refunded)).toContain('Refund status: Refunded')
    expect(refunded.due.value).toContain('5,000')
  })

  it('takes the hall capacity from the venue and leaves it open when unknown', () => {
    expect(allText(build('confirmed'))).toContain('175 persons')
    expect(allText(build('confirmed', { hallSlug: 'exhibition-hall' }))).toContain('[CAPACITY]')
  })

  it('ends with the contact footer', () => {
    const content = build('confirmed')
    expect(content.footer).toBe('+91 20 6633 3700 · www.autoclusterpune.org')
  })
})
