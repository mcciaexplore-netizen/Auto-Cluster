import { NextResponse } from 'next/server'
import { getBookingByAccessToken } from '@/server/booking-document'
import { renderBookingPdf } from '@/server/booking-pdf'
import { bookingPdfFilename } from '@/lib/booking-pdf-filename'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/hall-booking/receipt/:token - the booking summary as a PDF.
 * Same access rule as the manage page: the private token in the link is the
 * only key, so the reference number alone never downloads anything.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const booking = await getBookingByAccessToken(token)
  if (!booking) {
    return NextResponse.json({ message: 'Booking not found.' }, { status: 404 })
  }

  try {
    const pdf = await renderBookingPdf(booking)
    const filename = bookingPdfFilename(booking.referenceCode)
    return new Response(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('[receipt] PDF generation failed', error)
    return NextResponse.json({ message: 'Could not create the PDF right now.' }, { status: 500 })
  }
}
