import { describe, expect, it } from 'vitest'
import { bookingPdfFilename } from './booking-pdf-filename'

describe('bookingPdfFilename', () => {
  it('names the file after the confirmation number with slashes replaced', () => {
    expect(bookingPdfFilename('ACDRI/AUD/2026-27/0005')).toBe('ACDRI_Hall_Booking_ACDRI-AUD-2026-27-0005.pdf')
  })

  it('never leaves path separators or odd characters in the name', () => {
    expect(bookingPdfFilename('a/b\\c d..e')).toBe('ACDRI_Hall_Booking_a-b-c-d-e.pdf')
  })
})
