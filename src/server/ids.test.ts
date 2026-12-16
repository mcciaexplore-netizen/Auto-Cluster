import { mkdtempSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it, beforeAll } from 'vitest'

type IdsModule = typeof import('./ids')

let ids: IdsModule

beforeAll(async () => {
  // The store reads its data directory when it loads, so point it at a fresh temp folder first.
  process.env.TEST_DATA_DIR = mkdtempSync(path.join(os.tmpdir(), 'ids-test-'))
  ids = await import('./ids')
})

describe('financialYear', () => {
  it('starts the new year at midnight 1 April in India time', () => {
    // India is UTC+5:30, so midnight 1 Apr IST is 18:30 UTC on 31 Mar.
    expect(ids.financialYear(new Date('2026-03-31T18:30:00Z'))).toBe('2026-27')
    expect(ids.financialYear(new Date('2026-03-31T18:29:59Z'))).toBe('2025-26')
  })

  it('stays in the old year until 1 April in India time', () => {
    // 31 Mar 2026 12:00 UTC is 17:30 on 31 Mar in IST.
    expect(ids.financialYear(new Date('2026-03-31T12:00:00Z'))).toBe('2025-26')
  })

  it('rolls over the two-digit end year', () => {
    expect(ids.financialYear(new Date('2099-06-01T00:00:00Z'))).toBe('2099-00')
  })
})

describe('type codes', () => {
  it('maps known halls and departments to their codes', () => {
    expect(ids.hallTypeCode('exhibition-centre')).toBe('EXH')
    expect(ids.hallTypeCode('meeting-room-2')).toBe('MR2')
    expect(ids.departmentTypeCode('venue')).toBe('VEN')
  })

  it('falls back to a short uppercase code for unknown ids', () => {
    expect(ids.hallTypeCode('rooftop-lounge')).toBe('ROO')
  })
})

describe('nextReferenceCode', () => {
  it('numbers each type code separately within a financial year', async () => {
    const date = new Date('2026-12-16T06:00:00Z')
    expect(await ids.nextReferenceCode('EXH', date)).toBe('ACDRI/EXH/2026-27/0001')
    expect(await ids.nextReferenceCode('EXH', date)).toBe('ACDRI/EXH/2026-27/0002')
    expect(await ids.nextReferenceCode('AUD', date)).toBe('ACDRI/AUD/2026-27/0001')
  })

  it('restarts the serial in a new financial year', async () => {
    expect(await ids.nextReferenceCode('TSH', new Date('2027-05-01T00:00:00Z'))).toBe('ACDRI/TSH/2027-28/0001')
  })
})

describe('newAccessToken', () => {
  it('returns distinct, URL-safe tokens', () => {
    const first = ids.newAccessToken()
    const second = ids.newAccessToken()
    expect(first).not.toBe(second)
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(first.length).toBeGreaterThanOrEqual(32)
  })
})
