import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
type ErpEvents = typeof import('./erp-events')

/** The module under test is reloaded for every test: it keeps a last-good cache that must not leak between tests. */
let erp: ErpEvents
const fetchEvents: ErpEvents['fetchEvents'] = (...args) => erp.fetchEvents(...args)
const fetchEvent: ErpEvents['fetchEvent'] = (...args) => erp.fetchEvent(...args)
const fetchEventPageHtml: ErpEvents['fetchEventPageHtml'] = (...args) => erp.fetchEventPageHtml(...args)

const GOOD_EVENT = {
  id: 'abc',
  slug: 'workshop-2027-01-12',
  title: 'Workshop',
  category: 'Workshop',
  summary: null,
  description: null,
  startDate: '2027-01-12',
  endDate: '2027-01-14',
  startTime: '10:00',
  endTime: '17:00',
  venue: 'Exhibition Centre',
  address: null,
  posterUrl: 'https://erp.example.test/poster.jpg',
  registrationUrl: 'https://erp.example.test/register',
  price: 0,
  status: 'scheduled',
  timing: 'upcoming',
  dateLabel: '12–14 Jan 2027',
  timeLabel: '10:00 am – 5:00 pm',
  placeLabel: 'Exhibition Centre',
  priceLabel: 'Free',
  cardDate: '12–14 Jan',
  cardTime: '10:00 AM to 5:00 PM',
  cardPlace: 'Exhibition Centre',
}

function answer(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}

beforeEach(async () => {
  vi.resetModules()
  erp = await import('./erp-events')
  vi.stubEnv('ERP_BASE_URL', 'https://erp.example.test/')
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('fetchEvents', () => {
  it('returns validated events and asks the ERP with a limit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer({ today: '2027-01-10', count: 1, events: [GOOD_EVENT] }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchEvents('upcoming')

    expect(result.status).toBe('ok')
    if (result.status === 'ok') expect(result.data[0]?.priceLabel).toBe('Free')
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://erp.example.test/api/public/events?limit=500')
  })

  it('asks for past events with when=past', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer({ events: [] }))
    vi.stubGlobal('fetch', fetchMock)
    await fetchEvents('past')
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('when=past')
  })

  it('drops a malformed event but keeps the rest', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ events: [{ slug: '' }, GOOD_EVENT, 'junk'] })))
    const result = await fetchEvents('upcoming')
    expect(result.status === 'ok' && result.data).toHaveLength(1)
  })

  it('turns a non-http link into null so it can never reach an href', async () => {
    const hostile = { ...GOOD_EVENT, registrationUrl: 'javascript:alert(1)', posterUrl: 'data:text/html,x' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ events: [hostile] })))
    const result = await fetchEvents('upcoming')
    expect(result.status).toBe('ok')
    if (result.status === 'ok') {
      expect(result.data[0]?.registrationUrl).toBeNull()
      expect(result.data[0]?.posterUrl).toBeNull()
    }
  })

  it('reports an error instead of throwing when the ERP is down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))
    expect((await fetchEvents('past')).status).toBe('error')
  })

  it('reports an error when the answer is not the expected shape', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ nope: true })))
    expect((await fetchEvents('upcoming')).status).toBe('error')
  })

  it('reports an error when ERP_BASE_URL is missing', async () => {
    vi.stubEnv('ERP_BASE_URL', '')
    vi.stubGlobal('fetch', vi.fn())
    expect((await fetchEvents('upcoming')).status).toBe('error')
  })

  it('serves the last good answer when the ERP later fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(answer({ events: [GOOD_EVENT] }))
      .mockRejectedValueOnce(new Error('network down'))
    vi.stubGlobal('fetch', fetchMock)

    await fetchEvents('upcoming')
    const second = await fetchEvents('upcoming')

    expect(second.status === 'ok' && second.data).toHaveLength(1)
  })
})

describe('fetchEvent and fetchEventPageHtml', () => {
  it('maps a 404 to not-found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ error: 'not found' }, 404)))
    expect((await fetchEvent('gone')).status).toBe('not-found')
    expect((await fetchEventPageHtml('gone')).status).toBe('not-found')
  })

  it('reads the event from the ERP\'s { event } wrapper, and from a bare object', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ event: GOOD_EVENT })))
    const wrapped = await fetchEvent('workshop-2027-01-12')
    expect(wrapped.status === 'ok' && wrapped.data.title).toBe('Workshop')

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer(GOOD_EVENT)))
    const bare = await fetchEvent('workshop-2027-01-12')
    expect(bare.status === 'ok' && bare.data.title).toBe('Workshop')
  })

  it('encodes the slug in the address', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(GOOD_EVENT))
    vi.stubGlobal('fetch', fetchMock)
    await fetchEvent('a/b?c')
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://erp.example.test/api/public/events/a%2Fb%3Fc')
  })

  it('returns the page html', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ slug: 's', title: 'T', html: '<p>Hi</p>', updatedAt: 'x' })))
    const result = await fetchEventPageHtml('s')
    expect(result).toEqual({ status: 'ok', data: '<p>Hi</p>' })
  })
})
