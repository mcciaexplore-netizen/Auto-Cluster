import { NextResponse } from 'next/server'
import { gstinSchema } from '@/lib/validation'
import { erp, erpErrorBody } from '@/server/erp-client'

/**
 * GET /api/gst/<gstin>
 * Company details for a GSTIN, from the ERP (its customers first, then the
 * GST lookup service). The ERP limits lookups per visitor.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ gstin: string }> }) {
  const { gstin } = await params
  const parsed = gstinSchema.safeParse(gstin)
  if (!parsed.success) return NextResponse.json({ message: 'Enter a valid 15-character GSTIN.' }, { status: 400 })
  try {
    return NextResponse.json(await erp('GET', `/gst/${parsed.data}`, { revalidate: 0 }))
  } catch (e) {
    const { body, status } = erpErrorBody(e)
    return NextResponse.json(body, { status })
  }
}
