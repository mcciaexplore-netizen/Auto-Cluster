/**
 * Attachments on the enquiry form go through this website's server to the ERP, which stores them
 * (Vercel Blob or Amazon S3, whichever the ERP uses). A Vercel function accepts only about 4.5 MB per
 * request, so the browser sends a file in parts of 2.5 MB: each part is one POST /api/upload, and the
 * server passes it on to the ERP (base64 inside a signed request, about 3.4 MB). A 25 MB file is 10 parts.
 *
 * Browser-safe: no server imports. The ERP checks the same numbers (lib/website-files.ts there).
 */

/** Must match the ERP's WEBSITE_UPLOAD_PART_BYTES. */
export const UPLOAD_PART_BYTES = 2.5 * 1024 * 1024
export const UPLOAD_MAX_BYTES = 25 * 1024 * 1024

export const uploadParts = (size: number) => Math.max(1, Math.ceil(size / UPLOAD_PART_BYTES))

export const UPLOAD_FAILED = 'The file could not be uploaded. Try again.'
export const TOO_LARGE = 'This file is larger than 25 MB. Please choose a smaller one.'

/** Sends one part to this website's /api/upload. Replaceable in tests. */
export type PostPart = (form: FormData) => Promise<Response>
const postToSite: PostPart = (form) => fetch('/api/upload', { method: 'POST', body: form })

/** A plain message for the visitor, from the server's answer. */
export class UploadError extends Error {}

async function sendPart(post: PostPart, form: () => FormData): Promise<{ token: string; complete: boolean }> {
  let res: Response | null = null
  // One more try after a dropped connection or a hiccup on our side (sending a part again is safe).
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      res = await post(form())
    } catch {
      res = null
      continue
    }
    if (res.status < 500) break
  }
  if (!res) throw new UploadError(UPLOAD_FAILED)
  const body = (await res.json().catch(() => ({}))) as { token?: string; complete?: boolean; message?: string }
  if (!res.ok || !body.token) throw new UploadError(body.message || UPLOAD_FAILED)
  return { token: body.token, complete: !!body.complete }
}

/**
 * Uploads a file in parts; returns the token to send with the enquiry.
 * `onProgress` gets the share done (0..1) after each part.
 */
export async function uploadFile(file: Blob & { name: string }, opts: { post?: PostPart; onProgress?: (done: number) => void } = {}): Promise<string> {
  const post = opts.post ?? postToSite
  if (file.size > UPLOAD_MAX_BYTES) throw new UploadError(TOO_LARGE)
  const parts = uploadParts(file.size)
  let token = ''
  for (let index = 0; index < parts; index++) {
    const chunk = file.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES)
    const r = await sendPart(post, () => {
      const f = new FormData()
      f.set('index', String(index))
      f.set('fileName', file.name)
      f.set('size', String(file.size))
      if (token) f.set('token', token)
      f.set('part', chunk, 'part')
      return f
    })
    token = r.token
    opts.onProgress?.((index + 1) / parts)
    if (r.complete) return token
  }
  throw new UploadError(UPLOAD_FAILED)
}
