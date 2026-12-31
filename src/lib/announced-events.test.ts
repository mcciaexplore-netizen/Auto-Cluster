import { describe, expect, it } from 'vitest'
import type { ErpEvent } from './erp-events'
import { findAnnounced, indiaToday, withAnnounced } from './announced-events'

const TITLES = [
  'Bharat Defence Expo',
  'Electronics Expo',
  'Fire Safety & Security Products & Services Exhibition',
  'Enterprise Resource Planning & Software Exhibition',
  'Jewellery Expo',
]

function erpEvent(patch: Partial<ErpEvent>): ErpEvent {
  return { ...findAnnounced('bharat-defence-expo-2027', '2026-12-31')!, slug: 'from-erp', title: 'From ERP', ...patch }
}

describe('announced exhibitions', () => {
  it('lists all five as upcoming exhibitions, soonest first', () => {
    const events = withAnnounced([], 'upcoming', '2026-12-31')

    expect(events.map((e) => e.title)).toEqual(TITLES)
    expect(events.every((e) => e.category === 'Exhibition')).toBe(true)
    expect(events[0]).toMatchObject({
      startDate: '2027-01-06',
      endDate: '2027-01-08',
      cardDate: '6 – 8 January 2027',
      cardTime: 'Organised by Crestal Exibitions Private Limited',
    })
  })

  it('keeps a show upcoming on its last day and moves it to past the next day', () => {
    expect(withAnnounced([], 'upcoming', '2027-01-08')[0].title).toBe('Bharat Defence Expo')
    expect(withAnnounced([], 'upcoming', '2027-01-09')[0].title).toBe('Electronics Expo')
    expect(withAnnounced([], 'past', '2027-01-09').map((e) => e.title)).toEqual(['Bharat Defence Expo'])
  })

  it('lists past shows latest first', () => {
    expect(withAnnounced([], 'past', '2027-03-01').map((e) => e.title)).toEqual([...TITLES].reverse())
  })

  it('gives way to an ERP exhibition that starts on the same day', () => {
    const fromErp = erpEvent({ startDate: '2027-01-06' })

    const events = withAnnounced([fromErp], 'upcoming', '2026-12-31')

    expect(events.map((e) => e.title)).toEqual(['From ERP', ...TITLES.slice(1)])
  })

  it('is not hidden by an ERP training programme on the same day, and merges by date', () => {
    const training = erpEvent({ startDate: '2027-01-06', category: 'Training' })
    const earlier = erpEvent({ slug: 'earlier', title: 'Earlier', startDate: '2027-01-02', category: 'Training' })

    const events = withAnnounced([training, earlier], 'upcoming', '2026-12-31')

    expect(events.slice(0, 3).map((e) => e.title)).toEqual(['Earlier', 'From ERP', 'Bharat Defence Expo'])
  })

  it('finds one by its address and ignores unknown ones', () => {
    expect(findAnnounced('jewellery-expo-2027', '2026-12-31')?.title).toBe('Jewellery Expo')
    expect(findAnnounced('nope', '2026-12-31')).toBeNull()
  })

  it('takes the date in India, not in UTC', () => {
    expect(indiaToday(new Date('2027-01-08T20:00:00Z'))).toBe('2027-01-09')
  })
})
