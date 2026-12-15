'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  enquirySchema,
  fieldErrors,
  applicantTypes,
  applicantTypeLabels,
  companyTypes,
  companyTypeLabels,
  cadFileFormats,
  gstinSchema,
  startupStages,
} from '@/lib/validation'
import { services, getService, CATEGORY_TO_SERVICE } from '@/content/services'
import { categories as equipmentCategories } from '@/content/equipment'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/motion/Reveal'
import { cn } from '@/lib/cn'
import { uploadFile, UploadError, UPLOAD_FAILED } from '@/lib/upload-parts'

/** service.id -> its category's isometric illustration, for the five services
 * that are also an equipment category. The other four (venue hire, training,
 * careers, general) aren't machines and get no icon. */
const SERVICE_ICON = Object.fromEntries(
  Object.entries(CATEGORY_TO_SERVICE).map(([categoryId, serviceId]) => [
    serviceId,
    equipmentCategories.find((c) => c.id === categoryId)?.image,
  ]),
)

/** From ACDRI's own 3D Printing and Prototype Production service request forms - which checkboxes show for each manufacturing service. */
const PROCESS_OPTIONS: Record<string, string[]> = {
  'rapid-prototyping': ['SLA', 'SLS', 'DLP', 'Vacuum Casting', 'Plastic block machining', 'Scanning / modelling'],
  'prototype-production': [
    '3-Axis VMC machining',
    '4-Axis VMC machining',
    '5-Axis VMC machining',
    'Precision machining',
    'Fixture',
    'Prototype development',
  ],
}

type Status = 'idle' | 'submitting' | 'success' | 'error'
type UploadState =
  | { status: 'idle' }
  | { status: 'uploading'; name: string; progress?: number }
  | { status: 'done'; name: string; token: string }
  | { status: 'error'; name: string; message: string }

/**
 * The one enquiry form - now the services list beside it too. Picking a
 * service both narrows which fields show (manufacturing vs testing vs plain
 * message, per the requirement list) and sets which team the enquiry is
 * routed to (src/content/services.ts -> src/server/routing.ts). Venue hire
 * hands off to its own booking page rather than collecting fields here a
 * second time.
 *
 * `lockedServiceId` is for pages that already know the service - /hall-booking/book
 * embeds this with the picker hidden, exactly as it did before this form grew
 * one.
 *
 * `categoryPicker` is for pages that arrive already scoped to one machine -
 * /contact?machine=… - where the full nine-option sidebar (venue hire,
 * careers…) makes no sense next to a specific machine's enquiry.
 * It swaps the sidebar for one inline `<select>` of just the five equipment
 * categories, defaulted to the machine's own category but changeable.
 */
export function EnquiryForm({
  defaultServiceId = 'general',
  defaultSubject = '',
  lockedServiceId,
  categoryPicker = false,
}: {
  defaultServiceId?: string
  defaultSubject?: string
  lockedServiceId?: string
  categoryPicker?: boolean
}) {
  const [serviceId, setServiceId] = useState(lockedServiceId ?? defaultServiceId)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [referenceCode, setReferenceCode] = useState<string | null>(null)
  const [upload, setUpload] = useState<UploadState>({ status: 'idle' })
  const [gstin, setGstin] = useState('')
  const [gstLookupState, setGstLookupState] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle')
  const [processChecks, setProcessChecks] = useState<Record<string, boolean>>({})
  const companyInputRef = useRef<HTMLInputElement>(null)
  const companyAddressRef = useRef<HTMLInputElement>(null)
  // Captured once, on first render, for the server's timing check.
  const formRenderedAt = useRef(Date.now())

  useEffect(() => {
    setProcessChecks({})
  }, [serviceId])

  const lastLookedUpGstin = useRef('')

  useEffect(() => {
    if (!gstinSchema.safeParse(gstin).success) return
    if (lastLookedUpGstin.current === gstin) return
    lastLookedUpGstin.current = gstin

    let cancelled = false
    setGstLookupState('loading')
    ;(async () => {
      try {
        const res = await fetch(`/api/gst/${encodeURIComponent(gstin)}`)
        if (cancelled) return
        if (!res.ok) {
          setGstLookupState('not-found')
          return
        }
        const data = await res.json()
        if (companyInputRef.current && !companyInputRef.current.value) {
          companyInputRef.current.value = data.legalName || data.tradeName || ''
        }
        if (companyAddressRef.current && !companyAddressRef.current.value) {
          companyAddressRef.current.value = data.address || ''
        }
        setGstLookupState('found')
      } catch {
        if (!cancelled) setGstLookupState('not-found')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [gstin])

  const service = getService(serviceId) ?? services[0]
  const formKind =
    service.kind === 'manufacturing' ||
    service.kind === 'testing' ||
    service.kind === 'careers' ||
    service.kind === 'incubation'
      ? service.kind
      : 'general'

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUpload({ status: 'uploading', name: file.name })

    try {
      // In parts of 2.5 MB through this website's server, which passes them to the ERP's storage.
      const token = await uploadFile(file, {
        onProgress: (done) => setUpload((u) => (u.status === 'uploading' && u.name === file.name ? { ...u, progress: done } : u)),
      })
      setUpload({ status: 'done', name: file.name, token })
    } catch (e) {
      setUpload({ status: 'error', name: file.name, message: e instanceof UploadError ? e.message : UPLOAD_FAILED })
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const data = Object.fromEntries(new FormData(event.currentTarget))
    const payload: Record<string, unknown> = {
      ...data,
      kind: formKind,
      serviceId,
      consent: data.consent === 'on',
      formRenderedAt: formRenderedAt.current,
    }
    if (formKind === 'testing') {
      payload.nablScope = data.nablScope === 'on'
      payload.sampleReturnable = data.sampleReturnable === 'on'
      payload.preConditioningRequired = data.preConditioningRequired === 'on'
      payload.witnessRequired = data.witnessRequired === 'on'
      payload.conformityRequired = data.conformityRequired === 'on'
    }
    if (formKind === 'manufacturing') {
      payload.processRequested = Object.entries(processChecks)
        .filter(([, checked]) => checked)
        .map(([option]) => option)
        .join(', ')
      payload.cmmReportRequired = data.cmmReportRequired === 'on'
    }
    if ((formKind === 'manufacturing' || formKind === 'testing') && upload.status === 'done') {
      payload.cadFileToken = upload.token
    }
    if (formKind === 'careers') {
      // Always a string, even unset - resumeFileToken is required, and a
      // bare `z.string()` fails type validation on `undefined` with zod's
      // generic "Required" rather than the field's own min-length message.
      payload.resumeFileToken = upload.status === 'done' ? upload.token : ''
      // No separate subject field is shown for careers - the role applied
      // for carries the same job in the notification email's subject line.
      if (!data.subject) payload.subject = data.position
    }
    if (formKind === 'incubation') {
      payload.pptFileToken = upload.status === 'done' ? upload.token : ''
      // No separate subject field is shown for incubation - the startup's
      // own name (already collected as `company`) carries the same job.
      if (!data.subject) payload.subject = data.company
    }

    const parsed = enquirySchema.safeParse(payload)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      setStatus('idle')
      const first = parsed.error.issues[0]?.path[0]
      if (first) document.getElementById(String(first))?.focus()
      return
    }

    setErrors({})
    setStatus('submitting')

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })

      const resBody = await res.json().catch(() => ({}))

      if (!res.ok) {
        setErrors(resBody.errors ?? {})
        setFormError(
          resBody.message ?? 'We could not send your enquiry. Try again, or call +91 20 6633 3700.',
        )
        setStatus('error')
        return
      }

      setReferenceCode(resBody.referenceCode ?? null)
      setStatus('success')
    } catch {
      setFormError(
        'We could not reach the server. Check your connection and try again, or call +91 20 6633 3700.',
      )
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="border border-success rounded-md bg-white p-6 flex flex-col gap-3">
        <h3 className="text-solid text-success text-[21px] m-0">
          {formKind === 'careers' ? 'Application sent' : formKind === 'incubation' ? 'Registration sent' : 'Enquiry sent'}
        </h3>
        {referenceCode && (
          <p className="m-0">
            Your reference number is{' '}
            <span className="font-mono font-semibold text-ink-900">{referenceCode}</span>. Quote it in
            any follow-up.
          </p>
        )}
        <p className="text-ink-700 m-0">
          {formKind === 'careers'
            ? 'We have sent an acknowledgement to your email address. Our HR team reviews every application and will reach out if there is a fit.'
            : formKind === 'incubation'
              ? 'We have sent an acknowledgement to your email address. The Incubation Centre team reviews every registration (internal screening, then a jury round) and will be in touch.'
              : 'We have sent an acknowledgement to your email address, and the right team will reply.'}{' '}
          If it is urgent, call{' '}
          <a href="tel:+912066333700" className="text-brand-800">
            +91 20 6633 3700
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'grid gap-8',
        // The form column is capped (`minmax(0,640px)`, not `1fr`) so its
        // inputs stay a readable width; the picker takes whatever is left
        // (`1fr`), so it - not empty page background - is what reaches the
        // container's right edge on a wide screen.
        !lockedServiceId && !categoryPicker && 'lg:grid-cols-[minmax(0,640px)_1fr] lg:items-start',
      )}
    >
      {!lockedServiceId && !categoryPicker && service.kind === 'venue' ? (
        <div className="border border-rule rounded-md bg-white p-6 flex flex-col gap-4">
          <h3 className="text-[19px] m-0">Venue Hire Has Its Own Booking Flow</h3>
          <p className="text-ink-700 m-0">
            Tell us the venue, your dates and the type of event on the booking page: it checks
            availability and starts the request directly.
          </p>
          <div>
            <ButtonLink href="/hall-booking/book">Go to hall booking</ButtonLink>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          {service.kind === 'training' && (
            <p className="text-[14.5px] text-ink-500 border border-rule rounded-md bg-paper-2 px-4 py-3 m-0">
              Training registration isn&rsquo;t a self-serve flow yet: this reaches our training
              coordinator directly.
            </p>
          )}

          {formError && (
            <div role="alert" className="border border-error rounded-md bg-white px-4 py-3 text-[15px] text-error">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="name"
              label={formKind === 'incubation' ? 'Startup founder name' : 'Your name'}
              error={errors.name}
              required
            >
              <input id="name" name="name" type="text" autoComplete="name" className={inputCls(errors.name)} />
            </Field>

            <Field
              id="company"
              label={
                formKind === 'careers'
                  ? 'College / current employer'
                  : formKind === 'incubation'
                    ? 'Startup organisation name'
                    : 'Company'
              }
              error={errors.company}
              required={formKind === 'incubation'}
              hint={formKind === 'incubation' ? undefined : 'Optional'}
            >
              <input
                ref={companyInputRef}
                id="company"
                name="company"
                type="text"
                autoComplete="organization"
                className={inputCls(errors.company)}
              />
            </Field>

            {(formKind === 'manufacturing' || formKind === 'testing' || formKind === 'incubation') && (
              <Field
                id="companyAddress"
                label="Address"
                error={errors.companyAddress}
                required={formKind === 'incubation'}
                hint={formKind === 'incubation' ? undefined : 'Optional'}
              >
                <input
                  ref={companyAddressRef}
                  id="companyAddress"
                  name="companyAddress"
                  type="text"
                  autoComplete="street-address"
                  className={inputCls(errors.companyAddress)}
                />
              </Field>
            )}

            <Field
              id="email"
              label={formKind === 'incubation' ? "Founder's email (one, if more than one founder)" : 'Email'}
              error={errors.email}
              required
            >
              <input id="email" name="email" type="email" autoComplete="email" className={inputCls(errors.email)} />
            </Field>

            <Field
              id="phone"
              label={formKind === 'incubation' ? 'Contact number of founder' : 'Phone'}
              error={errors.phone}
              required
            >
              <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputCls(errors.phone)} />
            </Field>

            {formKind !== 'careers' && formKind !== 'incubation' && (
              <>
                <Field
                  id="gstin"
                  label="GSTIN"
                  error={errors.gstin}
                  hint="Optional: company details fill in automatically once it's valid"
                >
                  <input
                    id="gstin"
                    name="gstin"
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="22AAAAA0000A1Z5"
                    className={cn(inputCls(errors.gstin), 'font-mono')}
                  />
                  {gstLookupState === 'loading' && (
                    <span className="text-[13.5px] text-ink-500">Checking…</span>
                  )}
                  {gstLookupState === 'found' && (
                    <span className="text-[13.5px] text-success">Found: company details filled in.</span>
                  )}
                  {gstLookupState === 'not-found' && (
                    <span className="text-[13.5px] text-warning">Could not find that GSTIN.</span>
                  )}
                </Field>
                <Field id="companyType" label="Type of company" error={errors.companyType} hint="Optional">
                  <select id="companyType" name="companyType" defaultValue="" className={inputCls(errors.companyType)}>
                    <option value="">Not specified</option>
                    {companyTypes.map((t) => (
                      <option key={t} value={t}>
                        {companyTypeLabels[t]}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}
          </div>

          {formKind !== 'careers' && formKind !== 'incubation' && (
            <Field id="subject" label="Subject" error={errors.subject} hint="Optional">
              <input id="subject" name="subject" type="text" defaultValue={defaultSubject} className={inputCls(errors.subject)} />
            </Field>
          )}

          {categoryPicker && (
            <Field id="category" label="Machine category">
              <select
                id="category"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className={inputCls()}
              >
                {services
                  .filter((s) => s.kind === 'manufacturing' || s.kind === 'testing')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
              </select>
            </Field>
          )}

          {formKind === 'manufacturing' && (
            <div className="grid gap-5 sm:grid-cols-2 border-t border-rule pt-5">
              {PROCESS_OPTIONS[serviceId] && (
                <div className="sm:col-span-2">
                  <span className="text-[15px] font-semibold text-ink-900 block mb-2">
                    Technology / service required
                  </span>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {PROCESS_OPTIONS[serviceId].map((option) => (
                      <label key={option} className="flex items-center gap-2 text-[15px] text-ink-700">
                        <input
                          type="checkbox"
                          checked={Boolean(processChecks[option])}
                          onChange={(e) => setProcessChecks((prev) => ({ ...prev, [option]: e.target.checked }))}
                          className="size-4 shrink-0 accent-[var(--color-accent-700)]"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <Field id="partName" label="Part name" error={errors.partName} required>
                <input id="partName" name="partName" type="text" className={inputCls(errors.partName)} />
              </Field>
              <Field id="material" label="Material" error={errors.material} required>
                <input id="material" name="material" type="text" className={inputCls(errors.material)} />
              </Field>
              <Field id="quantity" label="Quantity" error={errors.quantity} required>
                <input id="quantity" name="quantity" type="text" className={inputCls(errors.quantity)} />
              </Field>
              <Field id="tolerance" label="Tolerance" error={errors.tolerance} hint="Optional">
                <input id="tolerance" name="tolerance" type="text" className={inputCls(errors.tolerance)} />
              </Field>
              <Field id="approxSize" label="Approximate size (mm)" error={errors.approxSize} hint="Optional">
                <input id="approxSize" name="approxSize" type="text" className={inputCls(errors.approxSize)} />
              </Field>
              <Field id="deliveryDate" label="Delivery date needed" error={errors.deliveryDate} required>
                <input id="deliveryDate" name="deliveryDate" type="date" className={inputCls(errors.deliveryDate)} />
              </Field>
              <Field
                id="specialRequirement"
                label="Colour / finish / special requirement"
                error={errors.specialRequirement}
                hint="Optional"
              >
                <input id="specialRequirement" name="specialRequirement" type="text" className={inputCls(errors.specialRequirement)} />
              </Field>
              {(serviceId === 'prototype-production' || serviceId === 'rapid-prototyping') && (
                <label htmlFor="cmmReportRequired" className="flex items-start gap-3 text-[15.5px] text-ink-700 sm:col-span-2">
                  <input
                    id="cmmReportRequired"
                    name="cmmReportRequired"
                    type="checkbox"
                    className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]"
                  />
                  <span>We need a CMM inspection report with this part.</span>
                </label>
              )}
              <Field id="cadFileFormat" label="CAD file format" error={errors.cadFileFormat} hint="Optional">
                <select id="cadFileFormat" name="cadFileFormat" defaultValue="" className={inputCls(errors.cadFileFormat)}>
                  <option value="">Not specified</option>
                  {cadFileFormats.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
              <FileField label="CAD / drawing" hint="PDF, DWG, DXF, STEP, IGES or ZIP, up to 25MB. Optional." upload={upload} onChange={onFileChange} className="sm:col-span-2" />
            </div>
          )}

          {formKind === 'testing' && (
            <div className="grid gap-5 sm:grid-cols-2 border-t border-rule pt-5">
              <Field id="sampleDescription" label="Sample description" error={errors.sampleDescription} required className="sm:col-span-2">
                <textarea id="sampleDescription" name="sampleDescription" rows={3} className={inputCls(errors.sampleDescription)} />
              </Field>
              <Field id="standardOrTest" label="Standard / test required" error={errors.standardOrTest} required>
                <input id="standardOrTest" name="standardOrTest" type="text" className={inputCls(errors.standardOrTest)} />
              </Field>
              <Field id="sampleCount" label="Number of samples" error={errors.sampleCount} required>
                <input id="sampleCount" name="sampleCount" type="text" className={inputCls(errors.sampleCount)} />
              </Field>
              <Field id="batchId" label="Batch / identification no." error={errors.batchId} hint="Optional">
                <input id="batchId" name="batchId" type="text" className={inputCls(errors.batchId)} />
              </Field>
              <label htmlFor="nablScope" className="flex items-start gap-3 text-[15.5px] text-ink-700 sm:col-span-2">
                <input id="nablScope" name="nablScope" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]" />
                <span>This test must be within our NABL ISO/IEC 17025:2017 scope.</span>
              </label>
              <label htmlFor="sampleReturnable" className="flex items-start gap-3 text-[15.5px] text-ink-700">
                <input id="sampleReturnable" name="sampleReturnable" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]" />
                <span>Please return the sample after testing.</span>
              </label>
              <label htmlFor="conformityRequired" className="flex items-start gap-3 text-[15.5px] text-ink-700">
                <input id="conformityRequired" name="conformityRequired" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]" />
                <span>We need a statement of conformity with this report.</span>
              </label>
              <label htmlFor="preConditioningRequired" className="flex items-start gap-3 text-[15.5px] text-ink-700">
                <input
                  id="preConditioningRequired"
                  name="preConditioningRequired"
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]"
                />
                <span>The sample needs pre-conditioning per the test standard.</span>
              </label>
              <Field
                id="conditioningParameters"
                label="Conditioning parameters"
                error={errors.conditioningParameters}
                hint="If pre-conditioning is needed"
              >
                <input
                  id="conditioningParameters"
                  name="conditioningParameters"
                  type="text"
                  className={inputCls(errors.conditioningParameters)}
                />
              </Field>
              <label htmlFor="witnessRequired" className="flex items-start gap-3 text-[15.5px] text-ink-700">
                <input id="witnessRequired" name="witnessRequired" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]" />
                <span>A third party needs to witness this test.</span>
              </label>
              <Field id="witnessBody" label="Witnessing body" error={errors.witnessBody} hint="If a witness is required">
                <input id="witnessBody" name="witnessBody" type="text" className={inputCls(errors.witnessBody)} />
              </Field>
              <FileField label="Drawing / spec" hint="PDF, DWG, DXF, STEP, IGES or ZIP, up to 25MB. Optional." upload={upload} onChange={onFileChange} className="sm:col-span-2" />
            </div>
          )}

          {formKind === 'incubation' && (
            <div className="grid gap-5 sm:grid-cols-2 border-t border-rule pt-5">
              <Field
                id="startupCategory"
                label="Startup category"
                error={errors.startupCategory}
                hint="e.g. Product, Manufacturing, Service"
                required
              >
                <input id="startupCategory" name="startupCategory" type="text" className={inputCls(errors.startupCategory)} />
              </Field>
              <Field
                id="sector"
                label="Sector"
                error={errors.sector}
                hint="e.g. IT, Agriculture, Automobile, Healthtech, Food"
                required
              >
                <input id="sector" name="sector" type="text" className={inputCls(errors.sector)} />
              </Field>
              <Field id="stage" label="Stage of startup" error={errors.stage} required>
                <select id="stage" name="stage" defaultValue="" className={inputCls(errors.stage)}>
                  <option value="" disabled>
                    Choose one
                  </option>
                  {startupStages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                id="registrationStatus"
                label="Registration status"
                error={errors.registrationStatus}
                hint='If registered, the date, otherwise "NA"'
                required
              >
                <input id="registrationStatus" name="registrationStatus" type="text" className={inputCls(errors.registrationStatus)} />
              </Field>
              <Field
                id="problemStatement"
                label="Problem statement"
                error={errors.problemStatement}
                required
                className="sm:col-span-2"
              >
                <textarea id="problemStatement" name="problemStatement" rows={3} className={inputCls(errors.problemStatement)} />
              </Field>
              <Field
                id="solution"
                label="Solution your startup provides"
                error={errors.solution}
                required
                className="sm:col-span-2"
              >
                <textarea id="solution" name="solution" rows={3} className={inputCls(errors.solution)} />
              </Field>
              <Field
                id="companyDetail"
                label="Startup / company detail"
                error={errors.companyDetail}
                hint="Any one or two: Udyam Aadhaar no., company PAN, incorporation certificate no., GST certificate no. Optional."
                className="sm:col-span-2"
              >
                <input id="companyDetail" name="companyDetail" type="text" className={inputCls(errors.companyDetail)} />
              </Field>
              <FileField
                id="pptFileToken"
                label="Pitch deck"
                hint="PDF or PowerPoint, up to 25MB. Optional."
                upload={upload}
                onChange={onFileChange}
                className="sm:col-span-2"
              />
            </div>
          )}

          {formKind === 'careers' && (
            <div className="grid gap-5 sm:grid-cols-2 border-t border-rule pt-5">
              <Field id="applicantType" label="You are" error={errors.applicantType} required>
                <select
                  id="applicantType"
                  name="applicantType"
                  defaultValue=""
                  className={inputCls(errors.applicantType)}
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {applicantTypes.map((t) => (
                    <option key={t} value={t}>
                      {applicantTypeLabels[t]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="position" label="Role you're applying for" error={errors.position} required>
                <input
                  id="position"
                  name="position"
                  type="text"
                  placeholder="e.g. NABL test engineer, machine operator, graduate trainee"
                  className={inputCls(errors.position)}
                />
              </Field>
              <Field
                id="education"
                label="Highest qualification"
                error={errors.education}
                hint="Optional"
                className="sm:col-span-2"
              >
                <input id="education" name="education" type="text" className={inputCls(errors.education)} />
              </Field>
              <FileField
                id="resumeFileToken"
                label="Résumé / CV"
                hint="PDF or Word, up to 25MB."
                required
                error={errors.resumeFileToken}
                upload={upload}
                onChange={onFileChange}
                className="sm:col-span-2"
              />
            </div>
          )}

          <Field
            id="message"
            label={
              formKind === 'careers'
                ? 'Cover letter'
                : formKind === 'incubation'
                  ? 'What kind of assistance and support are you looking to receive from the Incubation Centre?'
                  : 'What do you need?'
            }
            error={errors.message}
            hint={
              formKind === 'careers'
                ? "Why you'd be a good fit, your availability, and a portfolio or LinkedIn link if you have one."
                : formKind === 'incubation'
                  ? undefined
                  : "Anything above doesn't cover: deadline, budget, or context that helps us answer quickly."
            }
            required
          >
            <textarea id="message" name="message" rows={5} className={inputCls(errors.message)} />
          </Field>

          {/* Honeypot. Off-screen rather than display:none, which some bots detect. */}
          <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
            <label htmlFor="website">Leave this field empty</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="consent" className="flex items-start gap-3 text-[15.5px] text-ink-700">
              <input id="consent" name="consent" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--color-accent-700)]" />
              <span>
                {formKind === 'careers'
                  ? 'I agree that Auto Cluster may contact me about this application and retain my details for future openings.'
                  : 'I agree that Auto Cluster may contact me about this enquiry.'}
                <span className="text-error"> *</span>
              </span>
            </label>
            {errors.consent && (
              <p className="text-[14px] text-error m-0" id="consent-error">
                {errors.consent}
              </p>
            )}
          </div>

          <div>
            <Button type="submit" loading={status === 'submitting'} disabled={upload.status === 'uploading'}>
              {status === 'submitting'
                ? 'Sending…'
                : formKind === 'careers'
                  ? 'Submit application'
                  : formKind === 'incubation'
                    ? 'Submit registration'
                    : 'Send enquiry'}
            </Button>
          </div>
        </form>
      )}

      {!lockedServiceId && !categoryPicker && (
        // The picker's own height no longer competes with the form's for
        // top-of-column blank space the way it did as a fixed-width column
        // (see the grid template above) - `auto-fill` reflows it into
        // however many columns the now-flexible width holds, so it stays
        // short and wide instead of tall and narrow. `sticky` still follows
        // the page for whatever height it does end up at.
        <nav aria-label="Choose a service" className="lg:sticky lg:top-24">
          <p className="font-mono text-[12px] tracking-[0.1em] uppercase text-ink-400 mb-3">
            Choose a category
          </p>
          <p className="text-[14.5px] text-ink-500 mb-3 max-w-none">
            Pick the one closest to your enquiry: the fields on the left adjust to match it.
          </p>
          <Reveal
            as="div"
            stagger
            className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:pr-1"
          >
            {services.map((s) => {
              const icon = SERVICE_ICON[s.id]
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setServiceId(s.id)}
                  aria-current={s.id === serviceId ? 'true' : undefined}
                  className={cn(
                    'flex items-start gap-3 text-left rounded-md border px-4 py-3 transition-colors duration-150',
                    s.id === serviceId
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-rule bg-white hover:border-rule-strong',
                  )}
                >
                  {icon && (
                    <span className="relative shrink-0 size-10 rounded-sm bg-paper-2 overflow-hidden">
                      <Image src={icon.src} alt="" fill sizes="40px" className="object-contain p-1" />
                    </span>
                  )}
                  <span className="flex flex-col min-w-0">
                    <span className="block text-[15.5px] font-semibold text-ink-900">{s.label}</span>
                    <span className="block mt-0.5 text-[13.5px] leading-snug text-ink-500">
                      {s.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </Reveal>
        </nav>
      )}
    </div>
  )
}

function inputCls(error?: string) {
  return cn(
    'w-full min-h-11 px-3.5 py-2.5 bg-white rounded-md border text-[16px] text-ink-900',
    'transition-colors duration-150',
    error ? 'border-error' : 'border-rule-strong hover:border-ink-400',
  )
}

function Field({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[15px] font-semibold text-ink-900">
        {label}
        {required && <span className="text-error"> *</span>}
      </label>
      {/* Always rendered, even without a hint - a sibling field's "Optional"
          line would otherwise push its input down a row while this one's
          stays put, and the two no longer line up across the grid. */}
      <p
        className="text-[13.5px] text-ink-400 m-0 max-w-none"
        id={hint ? `${id}-hint` : undefined}
        aria-hidden={hint ? undefined : true}
      >
        {hint || '\u00A0'}
      </p>
      {children}
      {error && (
        <p className="text-[14px] text-error m-0 max-w-none" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function FileField({
  id = 'cadFile',
  label,
  hint,
  required,
  error,
  upload,
  onChange,
  className,
}: {
  /** Matches the payload's token field name (e.g. `resumeFileToken`) so a
   * server validation error can focus this input. */
  id?: string
  label: string
  hint?: string
  required?: boolean
  error?: string
  upload: UploadState
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[15px] font-semibold text-ink-900">
        {label}
        {required && <span className="text-error"> *</span>}
      </label>
      <p className="text-[13.5px] text-ink-400 m-0 max-w-none" aria-hidden={hint ? undefined : true}>
        {hint || ' '}
      </p>
      <input
        id={id}
        type="file"
        onChange={onChange}
        className="text-[14.5px] file:mr-3 file:min-h-11 file:px-4 file:rounded-md file:border file:border-rule-strong file:bg-white file:text-[14.5px] file:font-semibold file:cursor-pointer"
      />
      {upload.status === 'uploading' && (
        <p className="text-[14px] text-ink-500 m-0">
          Uploading {upload.name}…{upload.progress && upload.progress < 1 ? ` ${Math.round(upload.progress * 100)}%` : ''}
        </p>
      )}
      {upload.status === 'done' && (
        <p className="text-[14px] text-success m-0">Uploaded: {upload.name}</p>
      )}
      {upload.status === 'error' && (
        <p className="text-[14px] text-error m-0" role="alert">
          {upload.message}
        </p>
      )}
      {error && upload.status !== 'error' && (
        <p className="text-[14px] text-error m-0" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
