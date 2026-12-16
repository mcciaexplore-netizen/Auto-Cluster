import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }) }))

import { POST as postEnquiry } from '@/app/api/enquiry/route'
import { POST as postBooking } from '@/app/api/hall-booking/pencil-order/route'
import { listHalls } from './erp-halls'
import { middleware } from '@/middleware'
import { NextRequest } from 'next/server'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const req = (url: string, body: unknown) =>
  new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', referer: 'https://site.example/contact' }, body: JSON.stringify(body) })
/** What the website sent the ERP in call n. */
const sent = (fetchMock: ReturnType<typeof vi.fn>, n = 0) => JSON.parse(fetchMock.mock.calls[n][1].body as string)

const BASE = {
  name: 'Asha Rao',
  email: 'asha@coolcell.in',
  phone: '9822012345',
  consent: true,
  website: '',
  formRenderedAt: Date.now() - 60_000,
}

describe('every form goes to the ERP', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    process.env.ERP_API_URL = 'https://erp.example'
    process.env.ERP_API_KEY_ID = 'website-test'
    process.env.ERP_API_SECRET = 'x'.repeat(40)
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('Incubation Centre registration: its own service id, the startup answers as fields, the pitch deck token', async () => {
    fetchMock.mockResolvedValueOnce(json(201, { reference: 'ENQ-0042' }))
    const res = await postEnquiry(
      req('https://site.example/api/enquiry', {
        ...BASE,
        kind: 'incubation',
        serviceId: 'incubation-centre',
        company: 'CoolCell Labs',
        companyAddress: 'Pune',
        subject: 'CoolCell Labs',
        message: 'We would like to join the programme.',
        startupCategory: 'Product',
        sector: 'Automobile',
        stage: 'Proof Of Concept',
        problemStatement: 'Battery packs overheat.',
        solution: 'Cooling sleeves.',
        registrationStatus: 'NA',
        companyDetail: '',
        pptFileToken: 'tok-ppt',
      }),
    )
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, referenceCode: 'ENQ-0042' })
    expect(fetchMock.mock.calls[0][0]).toBe('https://erp.example/api/public/v1/enquiries')
    const body = sent(fetchMock)
    expect(body).toMatchObject({ serviceId: 'incubation-centre', kind: 'incubation', company: 'CoolCell Labs', pptFileToken: 'tok-ppt', cadFileToken: null, resumeFileToken: null, consent: true })
    expect(body.fields).toEqual({ startupCategory: 'Product', sector: 'Automobile', stage: 'Proof Of Concept', problemStatement: 'Battery packs overheat.', solution: 'Cooling sleeves.', registrationStatus: 'NA' })
  })

  it('careers application: service id "careers" with the résumé token; a bot (honeypot) is dropped without calling the ERP', async () => {
    fetchMock.mockResolvedValueOnce(json(201, { reference: 'ENQ-0043' }))
    const careers = { ...BASE, kind: 'careers', serviceId: 'careers', subject: 'VMC Operator', message: 'Five years on VMCs.', applicantType: 'professional', position: 'VMC Operator', education: 'ITI', resumeFileToken: 'tok-cv' }
    expect((await postEnquiry(req('https://site.example/api/enquiry', careers))).status).toBe(200)
    expect(sent(fetchMock)).toMatchObject({ serviceId: 'careers', resumeFileToken: 'tok-cv', fields: { applicantType: 'professional', position: 'VMC Operator', education: 'ITI' } })
    expect((await postEnquiry(req('https://site.example/api/enquiry', { ...careers, website: 'spam' }))).status).toBe(202)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('careers: "Apply for this role" sends the opening\'s ERP id; a general application sends none; a bad id is refused', async () => {
    fetchMock.mockResolvedValue(json(201, { reference: 'ACDRI/JA/2026-27/0007' }))
    const id = '3f2b8c1e-4d5a-4b6c-9d7e-8f9a0b1c2d3e'
    const careers = { ...BASE, kind: 'careers', serviceId: 'careers', subject: 'Job application', message: 'Two years in quotations.', applicantType: 'graduate', position: 'BDCO: Quotation & ERP Executive', resumeFileToken: 'tok-cv' }
    expect((await postEnquiry(req('https://site.example/api/enquiry', { ...careers, openingId: id }))).status).toBe(200)
    expect(sent(fetchMock, 0).fields).toEqual({ applicantType: 'graduate', position: 'BDCO: Quotation & ERP Executive', openingId: id })
    expect((await postEnquiry(req('https://site.example/api/enquiry', { ...careers, position: 'Graduate trainee', openingId: '' }))).status).toBe(200)
    expect(sent(fetchMock, 1).fields).toEqual({ applicantType: 'graduate', position: 'Graduate trainee' })
    expect((await postEnquiry(req('https://site.example/api/enquiry', { ...careers, openingId: 'drop table' }))).status).toBe(422)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('Design Centre enquiry: service id "design-centre", its answers as fields, the CAD file token', async () => {
    fetchMock.mockResolvedValueOnce(json(201, { reference: 'ENQ-0044' }))
    const design = {
      ...BASE,
      kind: 'design',
      serviceId: 'design-centre',
      company: 'Pune Brackets Pvt Ltd',
      companyAddress: 'Bhosari, Pune',
      gstin: '27AABCS1234K1Z5',
      subject: 'Bracket redesign',
      message: 'Reverse-engineer a cast bracket.',
      serviceRequirements: 'Reverse Engineering, 3D Modeling',
      fileInputs: 'Photos',
      output2DFormat: 'DWG',
      output3DFormat: 'STEP',
      needsAssemblyOutputs: true,
      budgetRange: '50,000 to 1,00,000',
      msmeType: 'Small',
      ndaRequired: 'Yes',
      cadFileToken: 'tok-cad',
    }
    expect((await postEnquiry(req('https://site.example/api/enquiry', design))).status).toBe(200)
    expect(sent(fetchMock)).toMatchObject({
      serviceId: 'design-centre',
      kind: 'design',
      companyAddress: 'Bhosari, Pune',
      cadFileToken: 'tok-cad',
      fields: { serviceRequirements: 'Reverse Engineering, 3D Modeling', output2DFormat: 'DWG', output3DFormat: 'STEP', needsAssemblyOutputs: true, ndaRequired: 'Yes' },
    })
  })

  it("the ERP's field errors come back to the form", async () => {
    fetchMock.mockResolvedValueOnce(json(422, { error: 'Please check the form.', errors: { phone: 'The mobile number should have 10 digits, starting with 6, 7, 8 or 9.' } }))
    const res = await postEnquiry(req('https://site.example/api/enquiry', { ...BASE, phone: '020 6633 3700', kind: 'general', serviceId: 'general', message: 'Please call me back.' }))
    expect(res.status).toBe(422)
    expect((await res.json()).errors.phone).toMatch(/10 digits/)
  })

  it('a booking goes to POST /hall-bookings with the daily schedule as from/to; a request (online payments off) has no payment', async () => {
    fetchMock.mockResolvedValueOnce(
      json(201, { bookingNo: 'VB-0007', code: 'ABC234', status: 'REQUESTED', statusLabel: 'Requested', blockedStart: '2027-01-09', blockedEnd: '2027-01-12', subtotalPaise: 1440000_00, gstPaise: 259200_00, securityDepositPaise: 0, totalPaise: 1699200_00, pencilExpiresAt: null, payBy: '2027-01-03T00:00:00Z', payment: null }),
    )
    const res = await postBooking(
      req('https://site.example/api/hall-booking/pencil-order', {
        hallSlug: 'exhibition-centre',
        eventStartDate: '2027-01-10',
        eventEndDate: '2027-01-11',
        paymentChoice: 'full',
        company: { name: 'Expo Org', gstin: '', address: '', state: '', pincode: '' },
        contact: { name: 'Asha Rao', email: 'asha@expo.in', phone: '9822012345' },
        event: { name: 'Auto Expo', description: '' },
        expoType: '',
        dailySchedule: [{ date: '2027-01-10', startTime: '09:00', endTime: '18:00' }],
      }),
    )
    expect(fetchMock.mock.calls[0][0]).toBe('https://erp.example/api/public/v1/hall-bookings')
    expect(sent(fetchMock).dailySchedule).toEqual([{ date: '2027-01-10', from: '09:00', to: '18:00' }])
    expect(await res.json()).toMatchObject({ referenceCode: 'ABC234', bookingStatus: 'requested', razorpayOrderId: null, totalAmount: 1699200, payBy: '2027-01-03T00:00:00Z' })
  })

  it('halls come from the ERP with what the form needs: pencil allowed, opening hours, GST, security deposit', async () => {
    fetchMock.mockResolvedValueOnce(
      json(200, {
        halls: [
          { slug: 'auditorium', name: 'Auditorium', capacity: 175, hallType: 'standard', pricingMode: 'hourly', dayPricePaise: null, setupDayPricePaise: null, hourlyTiers: [{ hours: 4, pricePaise: 1000000 }], pencilAllowed: false, openFrom: '09:00', openTo: '18:00', gstPct: 18, securityDepositPaise: 500000 },
        ],
      }),
    )
    expect(await listHalls()).toEqual([
      expect.objectContaining({ slug: 'auditorium', pencilAllowed: false, openFrom: '09:00', openTo: '18:00', gstPct: 18, securityDeposit: 5000, hourlyTiers: [{ label: '4 hours', hours: 4, price: 10000 }] }),
    ])
  })
})

describe('/staff', () => {
  it('goes to the ERP sign-in page (from ERP_API_URL’s origin)', () => {
    process.env.ERP_API_URL = 'https://erp.example/some/path/'
    for (const path of ['/staff', '/staff/enquiries/123']) {
      const res = middleware(new NextRequest(`https://site.example${path}`))
      expect(res.status).toBe(307)
      expect(res.headers.get('location')).toBe('https://erp.example/sign-in')
    }
  })
})
