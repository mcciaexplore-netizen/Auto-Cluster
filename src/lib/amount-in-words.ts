/** An amount in rupees written out in words, using Indian numbering (lakh, crore). */

const ONES = [
  'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

/** Words for 1-99. */
function belowHundred(n: number): string {
  if (n < 20) return ONES[n]
  return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '')
}

/** Words for 1-999. */
function belowThousand(n: number): string {
  const hundreds = Math.floor(n / 100)
  const rest = n % 100
  const parts = [
    hundreds ? `${ONES[hundreds]} Hundred` : '',
    hundreds && rest ? 'and' : '',
    rest ? belowHundred(rest) : '',
  ]
  return parts.filter(Boolean).join(' ')
}

/** Indian place values, largest first: crore, lakh, thousand, then the last three digits. */
const PLACES: { size: number; name: string }[] = [
  { size: 10_000_000, name: 'Crore' },
  { size: 100_000, name: 'Lakh' },
  { size: 1_000, name: 'Thousand' },
]

export function rupeesInWords(amount: number): string {
  let remaining = Math.max(Math.round(amount), 0)
  if (remaining === 0) return 'Rupees Zero Only'

  const parts: string[] = []
  for (const { size, name } of PLACES) {
    const count = Math.floor(remaining / size)
    if (count > 0) parts.push(`${belowHundred(count)} ${name}`)
    remaining %= size
  }
  if (remaining > 0) parts.push(belowThousand(remaining))
  return `Rupees ${parts.join(' ')} Only`
}
