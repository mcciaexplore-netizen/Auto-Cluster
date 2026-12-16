import { describe, expect, it } from 'vitest'
import { gstinCheckCharacter, gstinProblem } from './gstin'
import { gstinSchema } from './validation'

describe('gstinCheckCharacter', () => {
  it('computes the check character for a known GSTIN', () => {
    expect(gstinCheckCharacter('27AAATM5559Q1Z')).toBe('S')
  })
})

describe('gstinProblem', () => {
  it('accepts a GSTIN with a valid state code and check character', () => {
    expect(gstinProblem('27AAATM5559Q1ZS')).toBeNull()
  })

  it('rejects a wrong check character', () => {
    expect(gstinProblem('27AAATM5559Q1ZT')).toBe('checksum')
  })

  it('rejects an unknown state code', () => {
    // Same body as a valid number, state code 50 does not exist.
    const body = '50AAATM5559Q1Z'
    const withCheck = body + gstinCheckCharacter(body)
    expect(gstinProblem(withCheck)).toBe('state')
  })

  it('rejects a malformed value', () => {
    expect(gstinProblem('not-a-gstin')).toBe('format')
  })
})

describe('gstinSchema', () => {
  it('accepts a valid GSTIN in any case with surrounding spaces', () => {
    expect(gstinSchema.safeParse(' 27aaatm5559q1zs ').success).toBe(true)
  })

  it('gives a typo-specific message for a bad check character', () => {
    const result = gstinSchema.safeParse('27AAATM5559Q1ZT')
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toMatch(/typo|check/i)
  })

  it('gives a state-specific message for an unknown state code', () => {
    const body = '50AAATM5559Q1Z'
    const result = gstinSchema.safeParse(body + gstinCheckCharacter(body))
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toMatch(/state/i)
  })
})
