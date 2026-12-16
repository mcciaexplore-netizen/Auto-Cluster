import { describe, expect, it } from 'vitest'
import { GST_LOOKUP_MESSAGES, gstLookupFailureState } from './gst-lookup-state'

describe('gstLookupFailureState', () => {
  it('reports a real miss only for 404', () => {
    expect(gstLookupFailureState(404)).toBe('not-found')
  })

  it('reports an unconfigured provider for 503', () => {
    expect(gstLookupFailureState(503)).toBe('unavailable')
  })

  it('reports a verification problem for provider errors, rate limits and failed requests', () => {
    expect(gstLookupFailureState(502)).toBe('error')
    expect(gstLookupFailureState(429)).toBe('error')
    expect(gstLookupFailureState(null)).toBe('error')
  })

  it('has a distinct message for each failure and none for the other states', () => {
    const messages = [
      GST_LOOKUP_MESSAGES['not-found'],
      GST_LOOKUP_MESSAGES.unavailable,
      GST_LOOKUP_MESSAGES.error,
    ]
    expect(new Set(messages).size).toBe(3)
    expect(GST_LOOKUP_MESSAGES.found).toBeUndefined()
    expect(GST_LOOKUP_MESSAGES.loading).toBeUndefined()
  })
})
