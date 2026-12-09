import { NextResponse } from 'next/server'
import { z } from 'zod'
import { erp, erpErrorBody } from '@/server/erp-client'

const schema = z.object({ fileName: z.string().trim().min(1).max(200), size: z.number().int().nonnegative() })

/**
 * POST /api/upload {fileName, size}
 * Asks the ERP for a short-lived upload ticket. The browser then uploads the
 * file straight to the ERP's private storage with it (up to 25 MB) and sends
 * the returned token with the enquiry form.
 */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: 'No file received.' }, { status: 400 })
  try {
    const t = await erp<{ token: string; uploadPath: string; clientToken: string; contentType: string }>('POST', '/uploads/sign', { body: parsed.data, create: true })
    return NextResponse.json(t)
  } catch (e) {
    const { body, status } = erpErrorBody(e)
    return NextResponse.json(body, { status })
  }
}
