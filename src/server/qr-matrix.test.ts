import { describe, expect, it } from 'vitest'
import { qrMatrix } from './qr-matrix'

describe('qrMatrix', () => {
  const matrix = qrMatrix('https://autoclusterpune.org/hall-booking/verify/abc123')

  it('is a square grid large enough for the address', () => {
    expect(matrix.length).toBeGreaterThanOrEqual(21)
    expect(matrix.every((row) => row.length === matrix.length)).toBe(true)
  })

  it('has the finder square in the top-left corner', () => {
    // 7x7 ring of dark modules around a 3x3 dark centre.
    for (let i = 0; i < 7; i++) {
      expect(matrix[0][i]).toBe(true)
      expect(matrix[6][i]).toBe(true)
      expect(matrix[i][0]).toBe(true)
      expect(matrix[i][6]).toBe(true)
    }
    expect(matrix[3][3]).toBe(true)
    expect(matrix[1][1]).toBe(false)
  })

  it('differs for a different address', () => {
    expect(qrMatrix('https://autoclusterpune.org/hall-booking/verify/zzz999')).not.toEqual(matrix)
  })
})
