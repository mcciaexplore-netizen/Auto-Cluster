import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }) }))

import { POST } from '@/app/api/upload/route'
import { TOO_LARGE, UPLOAD_PART_BYTES, uploadFile, uploadParts } from '@/lib/upload-parts'

const SECRET = 'x'.repeat(40)
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

/** A file of this size with recognisable bytes. */
function fileOf(size: number, name = 'drawing.step') {
  const bytes = new Uint8Array(size)
  for (let i = 0; i < size; i++) bytes[i] = (i * 7 + 3) % 251
  return Object.assign(new Blob([bytes]), { name })
}

describe('attachments go through this server to the ERP, in parts', () => {
  const erpFetch = vi.fn()
  beforeEach(() => {
    process.env.ERP_API_URL = 'https://erp.example'
    process.env.ERP_API_KEY_ID = 'website-test'
    process.env.ERP_API_SECRET = SECRET
    delete process.env.ERP_VERCEL_BYPASS
    erpFetch.mockReset()
    vi.stubGlobal('fetch', erpFetch)
  })
  afterEach(() => vi.unstubAllGlobals())

  /** The browser's call to /api/upload goes straight to the route handler. */
  const viaRoute = (form: FormData) => POST(new Request('https://site.example/api/upload', { method: 'POST', body: form }))

  it('a 6 MB file: three parts, each under Vercel’s 4.5 MB limit even base64-encoded, reassembling to the file', async () => {
    const file = fileOf(6 * 1024 * 1024)
    expect(uploadParts(file.size)).toBe(3)
    erpFetch
      .mockResolvedValueOnce(json(201, { token: 'tok-123', parts: 3, partBytes: UPLOAD_PART_BYTES, complete: false }))
      .mockResolvedValueOnce(json(200, { token: 'tok-123', parts: 3, complete: false }))
      .mockResolvedValueOnce(json(200, { token: 'tok-123', parts: 3, complete: true }))
    const progress: number[] = []
    const token = await uploadFile(file, { post: viaRoute, onProgress: (d) => progress.push(d) })
    expect(token).toBe('tok-123')
    expect(progress).toEqual([1 / 3, 2 / 3, 1])

    const calls = erpFetch.mock.calls.map(([url, init]) => ({ url, init, body: JSON.parse(init.body) }))
    expect(calls.map((c) => c.url)).toEqual([
      'https://erp.example/api/public/v1/uploads',
      'https://erp.example/api/public/v1/uploads/parts',
      'https://erp.example/api/public/v1/uploads/parts',
    ])
    expect(calls[0].body).toMatchObject({ fileName: 'drawing.step', size: file.size })
    expect(calls.slice(1).map((c) => [c.body.token, c.body.index])).toEqual([['tok-123', 1], ['tok-123', 2]])
    for (const c of calls) {
      expect(c.init.body.length).toBeLessThan(4_500_000)
      expect(c.init.headers['x-erp-signature']).toMatch(/^v1=[0-9a-f]{64}$/)
      expect(c.init.headers['idempotency-key']).toMatch(/^[0-9a-f]{32}$/)
    }
    const joined = Buffer.concat(calls.map((c) => Buffer.from(c.body.data, 'base64')))
    expect(joined.equals(Buffer.from(await file.arrayBuffer()))).toBe(true)
  })

  it('a small file is one request', async () => {
    erpFetch.mockResolvedValueOnce(json(201, { token: 'tok-small', parts: 1, complete: true }))
    expect(await uploadFile(fileOf(1000, 'cv.pdf'), { post: viaRoute })).toBe('tok-small')
    expect(erpFetch).toHaveBeenCalledTimes(1)
  })

  it("the ERP's plain message reaches the visitor; over 25 MB is refused before sending anything", async () => {
    erpFetch.mockResolvedValueOnce(json(409, { error: '.exe files can’t be attached. Please use PDF, DWG, DXF, STEP, IGES, ZIP, PNG, JPG, DOC or DOCX.' }))
    await expect(uploadFile(fileOf(10, 'setup.exe'), { post: viaRoute })).rejects.toThrow(/^\.exe files can’t be attached/)
    await expect(uploadFile(fileOf(26 * 1024 * 1024), { post: viaRoute })).rejects.toThrow(TOO_LARGE)
    expect(erpFetch).toHaveBeenCalledTimes(1)
  })

  it('the route refuses an oversized part, a later part without its token, and an old-style JSON request', async () => {
    const big = new FormData()
    big.set('index', '0')
    big.set('fileName', 'a.pdf')
    big.set('size', String(4 * 1024 * 1024))
    big.set('part', new Blob([new Uint8Array(UPLOAD_PART_BYTES + 1)]), 'part')
    expect((await viaRoute(big)).status).toBe(400)
    const noToken = new FormData()
    noToken.set('index', '1')
    noToken.set('fileName', 'a.pdf')
    noToken.set('size', String(4 * 1024 * 1024))
    noToken.set('part', new Blob([new Uint8Array(10)]), 'part')
    expect((await viaRoute(noToken)).status).toBe(400)
    const old = await POST(new Request('https://site.example/api/upload', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"fileName":"a.pdf","size":10}' }))
    expect(old.status).toBe(400)
    expect(erpFetch).not.toHaveBeenCalled()
  })
})
