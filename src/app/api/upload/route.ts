import { NextResponse } from 'next/server'
import { erpErrorBody } from '@/server/erp-client'
import { forwardUploadPart, readUploadPart, UploadPartProblem } from '@/server/erp-uploads'

/**
 * POST /api/upload (multipart: index, fileName, size, token, part)
 * One part (up to 2.5 MB) of a file a visitor attaches. This server passes it on to the ERP, which
 * stores the file; the answer {token, parts, complete} gives the token to send with the enquiry.
 * Parts keep each request under Vercel's ~4.5 MB limit for functions (see src/lib/upload-parts.ts).
 */
export async function POST(request: Request) {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ message: 'No file received. Please reload the page and attach the file again.' }, { status: 400 })
  }
  try {
    const part = await readUploadPart(form)
    return NextResponse.json(await forwardUploadPart(part))
  } catch (e) {
    if (e instanceof UploadPartProblem) return NextResponse.json({ message: e.message }, { status: 400 })
    const { body, status } = erpErrorBody(e)
    // A field problem in the part itself: the visitor can only try again.
    if (status === 422) return NextResponse.json({ message: 'The file could not be uploaded. Try again.' }, { status })
    return NextResponse.json(body, { status })
  }
}
