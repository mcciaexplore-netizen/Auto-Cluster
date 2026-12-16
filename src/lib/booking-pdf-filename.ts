/**
 * The saved name of a booking's confirmation PDF, e.g.
 * "ACDRI_Hall_Booking_ACDRI-AUD-2026-27-0005.pdf". The reference number
 * contains slashes, which no file system allows in a name, so runs of
 * anything other than letters, digits and hyphens become a single hyphen.
 * Shared by the download route (Content-Disposition) and the browser-side
 * downloader, so both name the file the same way.
 */
export function bookingPdfFilename(referenceCode: string): string {
  return `ACDRI_Hall_Booking_${referenceCode.replace(/[^A-Za-z0-9-]+/g, '-')}.pdf`
}
