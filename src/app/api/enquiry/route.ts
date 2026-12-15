import { NextResponse } from 'next/server'
import { enquirySchema, fieldErrors, type EnquiryInput } from '@/lib/validation'
import { erp, erpErrorBody } from '@/server/erp-client'

/**
 * POST /api/enquiry
 * Checks the form, drops bots silently (honeypot and timing trap), then sends
 * the enquiry to the ERP, which files it in the CRM, routes it to the right
 * department and sends the emails. The ERP limits enquiries per visitor.
 *
 * Every form kind goes here: department enquiries (manufacturing, testing),
 * facility and machine enquiries (/contact?facility= / ?machine=, resolved to
 * a service id), general enquiries, careers applications (serviceId
 * "careers") and the Incubation Centre registration (serviceId
 * "incubation-centre"). Each service id is its own topic in the ERP's
 * Settings > Website routing.
 */

const MIN_FILL_TIME_MS = 2500

/** The form's own fields beyond the common ones, kept as they are for the ERP's enquiry record. */
function extraFields(e: EnquiryInput): Record<string, string | boolean> {
  const common = new Set(['kind', 'name', 'company', 'companyAddress', 'gstin', 'companyType', 'email', 'phone', 'serviceId', 'subject', 'message', 'consent', 'website', 'formRenderedAt', 'cadFileToken', 'resumeFileToken', 'pptFileToken'])
  const out: Record<string, string | boolean> = {}
  for (const [k, v] of Object.entries(e)) {
    if (common.has(k) || v === undefined || v === '') continue
    if (typeof v === 'string' || typeof v === 'boolean') out[k] = v
  }
  return out
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Malformed request.' }, { status: 400 })
  }

  const parsed = enquirySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) }, { status: 422 })
  }
  const e = parsed.data

  // Honeypot and timing trap: accept silently so bots don't learn what caught them.
  if (e.website || Date.now() - e.formRenderedAt < MIN_FILL_TIME_MS) {
    return NextResponse.json({ ok: true }, { status: 202 })
  }

  const rec = e as Record<string, unknown>
  try {
    const r = await erp<{ reference: string }>('POST', '/enquiries', {
      create: true,
      body: {
        serviceId: e.serviceId,
        kind: e.kind,
        name: e.name,
        company: e.company ?? '',
        companyAddress: (rec.companyAddress as string | undefined) ?? '',
        gstin: e.gstin ?? '',
        companyType: e.companyType ?? '',
        email: e.email,
        phone: e.phone,
        subject: e.subject ?? '',
        message: e.message,
        consent: true,
        fields: extraFields(e),
        cadFileToken: (rec.cadFileToken as string | undefined) || null,
        resumeFileToken: (rec.resumeFileToken as string | undefined) || null,
        // Incubation Centre registration: the pitch deck (an ERP that predates it ignores the field).
        pptFileToken: (rec.pptFileToken as string | undefined) || null,
        source: request.headers.get('referer'),
      },
    })
    return NextResponse.json({ ok: true, referenceCode: r.reference })
  } catch (err) {
    const { body: out, status } = erpErrorBody(err)
    return NextResponse.json(out, { status })
  }
}
