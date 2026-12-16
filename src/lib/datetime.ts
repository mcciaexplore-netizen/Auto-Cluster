/**
 * Booking times are always shown in India Standard Time, whatever timezone
 * the browser or server runs in. Without the explicit zone, `toLocaleString`
 * uses the host's zone, which is UTC on most hosting, so a 6:30 pm IST hold
 * expiry would show as 1:00 pm.
 */
const IST_ZONE = 'Asia/Kolkata'

export function formatIST(value: string | Date): string {
  const formatted = new Date(value).toLocaleString('en-IN', {
    timeZone: IST_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  return `${formatted} IST`
}
