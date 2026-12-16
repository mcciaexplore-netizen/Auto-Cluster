import { describe, expect, it } from 'vitest'
import { rupeesInWords } from './amount-in-words'

describe('rupeesInWords', () => {
  it.each([
    [0, 'Rupees Zero Only'],
    [7, 'Rupees Seven Only'],
    [19, 'Rupees Nineteen Only'],
    [40, 'Rupees Forty Only'],
    [101, 'Rupees One Hundred and One Only'],
    [11800, 'Rupees Eleven Thousand Eight Hundred Only'],
    [17700, 'Rupees Seventeen Thousand Seven Hundred Only'],
    [100000, 'Rupees One Lakh Only'],
    [234567, 'Rupees Two Lakh Thirty Four Thousand Five Hundred and Sixty Seven Only'],
    [12500000, 'Rupees One Crore Twenty Five Lakh Only'],
  ])('writes %i as "%s"', (amount, words) => {
    expect(rupeesInWords(amount)).toBe(words)
  })

  it('rounds to the nearest rupee and never goes negative', () => {
    expect(rupeesInWords(99.6)).toBe('Rupees One Hundred Only')
    expect(rupeesInWords(-5)).toBe('Rupees Zero Only')
  })
})
