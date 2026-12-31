import { describe, expect, it } from 'vitest'
import { ratesForVenue } from './rates'

describe('ratesForVenue', () => {
  it.each([
    ['training-seminar-hall', 'Training Hall'],
    ['meeting-room-1', 'Meeting Room 1'],
    ['meeting-room-2', 'Meeting Room 2'],
  ])('returns the rate-card row for %s', (slug, facility) => {
    expect(ratesForVenue(slug).map((r) => r.facility)).toEqual([facility])
  })

  it('returns the flat day rate for Open Space', () => {
    const rows = ratesForVenue('open-space')

    expect(rows.map((r) => r.facility)).toEqual(['Open Space'])
    expect(rows[0].tiers).toEqual([{ label: 'Per day', rate: 45000 }])
  })
})
