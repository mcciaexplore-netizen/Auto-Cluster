import { erp } from './erp-client'
import { UPLOAD_MAX_BYTES, UPLOAD_PART_BYTES } from '@/lib/upload-parts'

/**
 * Passes one part of a visitor's attachment on to the ERP (see src/lib/upload-parts.ts).
 * Part 0 starts the file (ERP POST /uploads: checks the type and size, makes the record, returns the token);
 * later parts go to POST /uploads/parts with that token. The ERP stores the file in its own storage.
 */
export interface UploadPartInput {
  index: number
  fileName: string
  size: number
  token: string
  bytes: Uint8Array
}

export interface UploadPartResult {
  token: string
  parts: number
  complete: boolean
}

export class UploadPartProblem extends Error {}

/** Reads and checks the form the browser sent; throws UploadPartProblem with a plain message. */
export async function readUploadPart(form: FormData): Promise<UploadPartInput> {
  const index = Number(form.get('index'))
  const size = Number(form.get('size'))
  const fileName = String(form.get('fileName') ?? '').trim()
  const token = String(form.get('token') ?? '').trim()
  const part = form.get('part')
  if (!(part instanceof Blob) || !fileName || fileName.length > 200 || !Number.isInteger(index) || index < 0 || !Number.isInteger(size) || size <= 0) {
    throw new UploadPartProblem('No file received.')
  }
  if (size > UPLOAD_MAX_BYTES) throw new UploadPartProblem('This file is larger than 25 MB. Please choose a smaller one.')
  if (part.size === 0 || part.size > UPLOAD_PART_BYTES) throw new UploadPartProblem('Part of the file did not arrive properly. Please attach it again.')
  if (index > 0 && !token) throw new UploadPartProblem('Please attach the file again.')
  return { index, fileName, size, token, bytes: new Uint8Array(await part.arrayBuffer()) }
}

export async function forwardUploadPart(p: UploadPartInput): Promise<UploadPartResult> {
  const data = Buffer.from(p.bytes).toString('base64')
  const r =
    p.index === 0
      ? await erp<UploadPartResult>('POST', '/uploads', { body: { fileName: p.fileName, size: p.size, data }, create: true, timeoutMs: 30_000 })
      : await erp<UploadPartResult>('POST', '/uploads/parts', { body: { token: p.token, index: p.index, data }, create: true, timeoutMs: 30_000 })
  return { token: r.token, parts: r.parts, complete: r.complete }
}
