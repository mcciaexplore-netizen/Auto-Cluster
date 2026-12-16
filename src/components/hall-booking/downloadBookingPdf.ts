import { bookingPdfFilename } from '@/lib/booking-pdf-filename'

const OBJECT_URL_LIFETIME_MS = 1000

/**
 * Fetches the booking's confirmation PDF and saves it to the customer's
 * device. A read-only request: it never touches the booking, so running it
 * again (a retry) cannot create a second booking. Throws if the PDF could not
 * be fetched, so the caller can show an error and offer a retry.
 */
export async function downloadBookingPdf(accessToken: string, referenceCode: string): Promise<void> {
  const response = await fetch(`/api/hall-booking/receipt/${encodeURIComponent(accessToken)}`)
  if (!response.ok) {
    throw new Error(`Confirmation PDF request failed with status ${response.status}`)
  }

  const objectUrl = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = bookingPdfFilename(referenceCode)
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Revoked after a short delay: some browsers read the URL asynchronously after the click.
  setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_LIFETIME_MS)
}
