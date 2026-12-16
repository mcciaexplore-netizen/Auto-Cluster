/**
 * Offline GSTIN checks: format, state code and the check character. These
 * catch typos without calling any provider; they cannot tell whether the
 * company actually exists.
 */

const GSTIN_FORMAT = /^\d{2}[A-Z]{5}\d{4}[A-Z]\dZ[A-Z\d]$/
const CHECK_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** GST state / UT codes: 01-38, 97 (Other Territory) and 99 (Centre Jurisdiction). */
const MAX_STATE_CODE = 38
const OTHER_TERRITORY_CODE = 97
const CENTRE_JURISDICTION_CODE = 99

export type GstinProblem = 'format' | 'state' | 'checksum'

function isValidStateCode(code: number): boolean {
  return (
    (code >= 1 && code <= MAX_STATE_CODE) ||
    code === OTHER_TERRITORY_CODE ||
    code === CENTRE_JURISDICTION_CODE
  )
}

/** Check character for the first 14 characters of a GSTIN (base-36 weighted sum). */
export function gstinCheckCharacter(first14: string): string {
  const base = CHECK_ALPHABET.length
  const sum = [...first14].reduce((total, char, index) => {
    const product = CHECK_ALPHABET.indexOf(char) * (index % 2 === 0 ? 1 : 2)
    return total + Math.floor(product / base) + (product % base)
  }, 0)
  return CHECK_ALPHABET[(base - (sum % base)) % base]
}

/** Returns what is wrong with an upper-case GSTIN, or null when it passes every offline check. */
export function gstinProblem(gstin: string): GstinProblem | null {
  if (!GSTIN_FORMAT.test(gstin)) return 'format'
  if (!isValidStateCode(Number(gstin.slice(0, 2)))) return 'state'
  if (gstinCheckCharacter(gstin.slice(0, 14)) !== gstin[14]) return 'checksum'
  return null
}
