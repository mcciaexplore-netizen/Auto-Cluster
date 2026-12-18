import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' }) }))

import { signedHeaders } from './erp-signing'
import { erp, erpErrorBody, ErpError, ERP_DOWN } from './erp-client'
import { rangeCheck, monthAvailability } from './erp-halls'
import { confirmationPdf, getBookingRules, websiteStatus } from './erp-bookings'
import { listActiveOpenings } from './erp-openings'

const SECRET = 'x'.repeat(40)

describe('signing', () => {
  it('matches the ERP signer byte for byte (vector made with the ERP lib/public-api/signing.ts)', () => {
    const h = signedHeaders('website-test', SECRET, {
      method: 'POST',
      path: '/api/public/v1/hall-bookings',
      timestamp: 1765000000,
      visitorIp: '203.0.113.9',
      idempotencyKey: 'abc123',
      body: '{"a":1}',
    })
    expect(h['x-erp-signature']).toBe('v1=f8d555d9187c0eee6d7f37fa1eb248c2b0a9d568cf73fc636859015ddf8c9020')
    expect(h['x-erp-key']).toBe('website-test')
  })
})

describe('ERP client', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    process.env.ERP_API_URL = 'https://erp.example/'
    process.env.ERP_API_KEY_ID = 'website-test'
    process.env.ERP_API_SECRET = SECRET
    process.env.ERP_VERCEL_BYPASS = 'bypass-value'
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

  it('signs each call, passes the visitor IP and the preview bypass header', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { halls: [] }))
    await erp('GET', '/halls')
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://erp.example/api/public/v1/halls')
    expect(init.headers['x-visitor-ip']).toBe('203.0.113.9')
    expect(init.headers['x-vercel-protection-bypass']).toBe('bypass-value')
    expect(init.headers['x-erp-signature']).toMatch(/^v1=[0-9a-f]{64}$/)
  })

  it('a create call retried after a timeout reuses its request key (one record in the ERP)', async () => {
    fetchMock.mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(json(201, { reference: 'ENQ-1' }))
    await erp('POST', '/enquiries', { body: { a: 1 }, create: true })
    const k1 = fetchMock.mock.calls[0][1].headers['idempotency-key']
    const k2 = fetchMock.mock.calls[1][1].headers['idempotency-key']
    expect(k1).toMatch(/^[0-9a-f]{32}$/)
    expect(k2).toBe(k1)
  })

  it('two identical reads in the same second are signed differently (the ERP refuses a repeated signature)', async () => {
    fetchMock.mockResolvedValue(json(200, { halls: [] }))
    await Promise.all([erp('GET', '/halls'), erp('GET', '/halls')])
    const [a, b] = fetchMock.mock.calls.map((c) => c[1].headers['x-erp-signature'])
    expect(a).not.toBe(b)
  })

  it("a plain POST isn't retried; the ERP's own message reaches the visitor", async () => {
    fetchMock.mockResolvedValueOnce(json(409, { error: 'These dates were just taken.' }))
    const e = await erp('POST', '/hall-bookings/ABC123/verify', { body: {} }).catch((x) => x)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(erpErrorBody(e)).toEqual({ status: 409, body: { message: 'These dates were just taken.' } })
  })

  it('a refused key (401) shows the visitor "try again", not the reason', () => {
    expect(erpErrorBody(new ErpError(401, 'Bad signature'))).toEqual({ status: 503, body: { message: ERP_DOWN } })
  })

  it('with no ERP settings, nothing is called', async () => {
    delete process.env.ERP_API_URL
    await expect(erp('GET', '/halls')).rejects.toThrow(ERP_DOWN)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('range check: paise become rupees, ERP words become the form’s words', async () => {
    fetchMock.mockResolvedValueOnce(
      json(200, {
        blockedStart: '2027-01-09',
        blockedEnd: '2027-01-12',
        state: 'unavailable',
        dates: [{ date: '2027-01-09', role: 'set-up', state: 'unavailable' }],
        problem: null,
        quote: { subtotalPaise: 12345600, gstPaise: 2222208, securityDepositPaise: 0, totalPaise: 14567808 },
      }),
    )
    const r = await rangeCheck('exhibition-centre', '2027-01-10', '2027-01-11')
    expect(r.status).toBe('booked')
    expect(r.conflicts).toEqual([{ date: '2027-01-09', role: 'preparation' }])
    expect(r.quote).toEqual({ subtotal: 123456, gstAmount: 22222.08, securityDeposit: 0, totalAmount: 145678.08 })
  })

  it('a month of availability asks for the whole month and shows the cheapest duration for hourly halls', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { days: [{ date: '2027-02-01', status: 'available', dayPricePaise: null, tiers: [{ hours: 8, pricePaise: 900000 }, { hours: 4, pricePaise: 500000 }] }] }))
    const d = await monthAvailability('auditorium', '2027-02')
    expect(fetchMock.mock.calls[0][0]).toContain('from=2027-02-01&to=2027-02-28')
    expect(d[0].price).toBe(5000)
  })

  it('the confirmation PDF comes back as bytes with the ERP file name; "not paid yet" stays a plain message', async () => {
    fetchMock.mockResolvedValueOnce(new Response(new Uint8Array([37, 80, 68, 70, 45]), { status: 200, headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="Confirmation-DMC-VB-2026-27-0015.pdf"' } }))
    const f = await confirmationPdf('sonifhswi8')
    expect(fetchMock.mock.calls[0][0]).toBe('https://erp.example/api/public/v1/hall-bookings/SONIFHSWI8/confirmation')
    expect(new TextDecoder().decode(f.bytes)).toBe('%PDF-')
    expect(f).toMatchObject({ type: 'application/pdf', disposition: 'attachment; filename="Confirmation-DMC-VB-2026-27-0015.pdf"' })
    fetchMock.mockResolvedValueOnce(json(409, { error: 'The confirmation is ready once the booking is paid (advance or in full).' }))
    await expect(confirmationPdf('PENCILCODE')).rejects.toMatchObject({ status: 409, message: 'The confirmation is ready once the booking is paid (advance or in full).' })
  })

  it('every ERP booking status has a website word', () => {
    expect(['PAYING', 'PENCIL', 'REQUESTED', 'APPROVED', 'ADVANCE_PAID', 'CONFIRMED', 'COMPLETED', 'DECLINED', 'CANCELLED', 'EXPIRED', 'RELEASED', 'FAILED'].map(websiteStatus)).toEqual([
      'pending-payment', 'pencil', 'requested', 'approved', 'advance-paid', 'confirmed', 'completed', 'declined', 'cancelled', 'expired', 'released', 'failed',
    ])
  })

  it('booking rules: online payments off (or approval needed) means request only; an older or unreachable ERP keeps the pay-online flow', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { paymentMode: 'after-approval', offlinePayment: true, requestHoldDays: 3, onlinePayments: 'off', pencilHoldHours: 24, depositMinPct: 40, balanceDueDays: 10 }))
    expect(await getBookingRules()).toEqual({ requestOnly: true, offlinePayment: true, requestHoldDays: 3, pencilHoldHours: 24, depositMinPct: 0.4, balanceDueDays: 10 })
    expect(fetchMock.mock.calls[0][0]).toBe('https://erp.example/api/public/v1/booking-rules')
    // Online payments on, approval mode: a request, paid online after approval.
    fetchMock.mockResolvedValueOnce(json(200, { paymentMode: 'after-approval', offlinePayment: false, requestHoldDays: 3 }))
    expect(await getBookingRules()).toMatchObject({ requestOnly: true, offlinePayment: false, requestHoldDays: 3 })
    // An older ERP (no new fields), at booking: today's flow.
    fetchMock.mockResolvedValueOnce(json(200, { paymentMode: 'at-booking', onlinePayments: 'live' }))
    expect(await getBookingRules()).toEqual({ requestOnly: false, offlinePayment: false, requestHoldDays: null, pencilHoldHours: 48, depositMinPct: 0.5, balanceDueDays: 7 })
    // The ERP can't be reached: today's flow (the ERP still decides when the booking is sent).
    fetchMock.mockRejectedValue(new Error('down'))
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    expect(await getBookingRules()).toMatchObject({ requestOnly: false, offlinePayment: false, requestHoldDays: null })
  })

  it('careers: published openings come from the ERP; if it is down the page shows none instead of failing', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { openings: [{ id: 'o1', title: 'VMC Operator', qualification: 'ITI', experience: '3 years', summary: 'Runs VMCs.', vacancies: 2 }] }))
    expect((await listActiveOpenings()).map((o) => o.title)).toEqual(['VMC Operator'])
    expect(fetchMock.mock.calls[0][0]).toBe('https://erp.example/api/public/v1/openings')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fetchMock.mockRejectedValue(new Error('down'))
    expect(await listActiveOpenings()).toEqual([])
  })
})
