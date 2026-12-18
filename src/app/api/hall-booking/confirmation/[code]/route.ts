import { erpErrorBody } from '@/server/erp-client'
import { confirmationPdf, validCode } from '@/server/erp-bookings'

/**
 * GET /api/hall-booking/confirmation/<code>
 * The visitor's booking confirmation PDF, fetched from the ERP. Reached only by
 * the booking code (from the emails and the booking page). Errors come back as
 * a short plain sentence, since the visitor opened this link directly.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (!validCode(code)) return text("This booking link doesn't look right.", 400)
  try {
    const f = await confirmationPdf(code)
    return new Response(new Blob([f.bytes as BlobPart], { type: f.type }), {
      headers: {
        'Content-Type': f.type,
        'Content-Disposition': f.disposition || `attachment; filename="Confirmation-${code.toUpperCase()}.pdf"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    })
  } catch (e) {
    const { body, status } = erpErrorBody(e)
    return text(String(body.message), status)
  }
}

const text = (message: string, status: number) =>
  new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
