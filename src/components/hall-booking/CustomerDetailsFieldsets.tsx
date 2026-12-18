import { cn } from '@/lib/cn'
import { GST_LOOKUP_MESSAGES, type GstLookupState } from '@/lib/gst-lookup-state'

const inputClass =
  'border border-rule rounded-md px-3 py-2.5 text-[15px] transition-colors focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600'
const labelClass = 'flex flex-col gap-1.5 text-[14px] font-medium text-ink-700'

/** Red border once a server-side field error exists for this key - cleared the moment the server-returned error map itself clears (on the next submit attempt). */
function fieldInputClass(error?: string) {
  return cn(inputClass, error && 'border-error focus:border-error focus:ring-error')
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <span role="alert" className="text-error text-[13.5px]">
      {message}
    </span>
  )
}

/**
 * Billing / Contact / Event - same three field groups the flat form always
 * had (company.*, contact.*, event.* in the pencilBookingSchema), just
 * grid-arranged. No field added, removed or renamed.
 */
export function CustomerDetailsFieldsets({
  gstin,
  onGstinChange,
  gstLookupState,
  companyName,
  onCompanyNameChange,
  address,
  onAddressChange,
  state,
  onStateChange,
  pincode,
  onPincodeChange,
  contactName,
  onContactNameChange,
  email,
  onEmailChange,
  phone,
  onPhoneChange,
  eventName,
  onEventNameChange,
  programmeDescription,
  onProgrammeDescriptionChange,
  guests = '',
  onGuestsChange,
  layout = '',
  onLayoutChange,
  layouts = [],
  needs = '',
  onNeedsChange,
  errors = {},
}: {
  gstin: string
  onGstinChange: (v: string) => void
  gstLookupState: GstLookupState
  companyName: string
  onCompanyNameChange: (v: string) => void
  address: string
  onAddressChange: (v: string) => void
  state: string
  onStateChange: (v: string) => void
  pincode: string
  onPincodeChange: (v: string) => void
  contactName: string
  onContactNameChange: (v: string) => void
  email: string
  onEmailChange: (v: string) => void
  phone: string
  onPhoneChange: (v: string) => void
  eventName: string
  onEventNameChange: (v: string) => void
  programmeDescription: string
  onProgrammeDescriptionChange: (v: string) => void
  /** Optional, sent to the ERP with the booking (shown on its booking and confirmation). Hidden when no handler is given. */
  guests?: string
  onGuestsChange?: (v: string) => void
  layout?: string
  onLayoutChange?: (v: string) => void
  /** The hall's seating layouts from the ERP; free text when it lists none. */
  layouts?: string[]
  needs?: string
  onNeedsChange?: (v: string) => void
  /** Keyed by the server's dot-joined Zod path, e.g. "company.gstin" - see `fieldErrors()` in lib/validation.ts. */
  errors?: Record<string, string>
}) {
  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[15px] font-semibold px-1">Billing Address</legend>
        <label className={labelClass}>
          <span>
            GSTIN <span className="font-normal text-ink-400">(optional: fills in company details once valid)</span>
          </span>
          <input
            value={gstin}
            onChange={(e) => onGstinChange(e.target.value.toUpperCase())}
            placeholder="22AAAAA0000A1Z5"
            className={cn(fieldInputClass(errors['company.gstin']), 'font-mono')}
          />
          {gstLookupState === 'loading' && <span className="text-ink-500 text-[13.5px]">Checking…</span>}
          {gstLookupState === 'found' && (
            <span className="text-success text-[13.5px]">Found: company details filled in.</span>
          )}
          {GST_LOOKUP_MESSAGES[gstLookupState] && (
            <span className="text-warning text-[13.5px]">{GST_LOOKUP_MESSAGES[gstLookupState]}</span>
          )}
          <FieldError message={errors['company.gstin']} />
        </label>
        <label className={labelClass}>
          <span>
            Company / Organiser Name <span className="text-error">*</span>
          </span>
          <input
            value={companyName}
            onChange={(e) => onCompanyNameChange(e.target.value)}
            required
            className={fieldInputClass(errors['company.name'])}
          />
          <FieldError message={errors['company.name']} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`${labelClass} sm:col-span-2`}>
            Address
            <input
              value={address}
              onChange={(e) => onAddressChange(e.target.value)}
              className={fieldInputClass(errors['company.address'])}
            />
            <FieldError message={errors['company.address']} />
          </label>
          <label className={labelClass}>
            State
            <input
              value={state}
              onChange={(e) => onStateChange(e.target.value)}
              className={fieldInputClass(errors['company.state'])}
            />
            <FieldError message={errors['company.state']} />
          </label>
          <label className={labelClass}>
            Pincode
            <input
              value={pincode}
              onChange={(e) => onPincodeChange(e.target.value)}
              className={fieldInputClass(errors['company.pincode'])}
            />
            <FieldError message={errors['company.pincode']} />
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[15px] font-semibold px-1">Contact Details</legend>
        <label className={labelClass}>
          <span>
            Your Name <span className="text-error">*</span>
          </span>
          <input
            value={contactName}
            onChange={(e) => onContactNameChange(e.target.value)}
            required
            className={fieldInputClass(errors['contact.name'])}
          />
          <FieldError message={errors['contact.name']} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            <span>
              Email <span className="text-error">*</span>
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
              className={fieldInputClass(errors['contact.email'])}
            />
            <FieldError message={errors['contact.email']} />
          </label>
          <label className={labelClass}>
            <span>
              Phone <span className="text-error">*</span>
            </span>
            <input
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              required
              className={fieldInputClass(errors['contact.phone'])}
            />
            <FieldError message={errors['contact.phone']} />
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[15px] font-semibold px-1">Event Details</legend>
        <label className={labelClass}>
          <span>
            Event Name / Nature Of Exhibition <span className="text-error">*</span>
          </span>
          <input
            value={eventName}
            onChange={(e) => onEventNameChange(e.target.value)}
            required
            className={fieldInputClass(errors['event.name'])}
          />
          <FieldError message={errors['event.name']} />
        </label>
        <label className={labelClass}>
          <span>
            Short Description Of Proposed Programme <span className="font-normal text-ink-400">(optional)</span>
          </span>
          <textarea
            value={programmeDescription}
            onChange={(e) => onProgrammeDescriptionChange(e.target.value)}
            rows={3}
            className={inputClass}
          />
        </label>
        {onGuestsChange && onLayoutChange ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              <span>
                Expected guests <span className="font-normal text-ink-400">(optional)</span>
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                value={guests}
                onChange={(e) => onGuestsChange(e.target.value)}
                className={fieldInputClass(errors['guests'])}
              />
              <FieldError message={errors['guests']} />
            </label>
            <label className={labelClass}>
              <span>
                Layout <span className="font-normal text-ink-400">(optional)</span>
              </span>
              {layouts.length ? (
                <select value={layout} onChange={(e) => onLayoutChange(e.target.value)} className={inputClass}>
                  <option value="">No preference</option>
                  {layouts.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : (
                <input value={layout} onChange={(e) => onLayoutChange(e.target.value)} maxLength={60} className={inputClass} />
              )}
            </label>
          </div>
        ) : null}
        {onNeedsChange ? (
          <label className={labelClass}>
            <span>
              Special needs <span className="font-normal text-ink-400">(optional: accessibility, equipment, catering, power)</span>
            </span>
            <textarea value={needs} onChange={(e) => onNeedsChange(e.target.value)} rows={2} maxLength={1000} className={inputClass} />
          </label>
        ) : null}
      </fieldset>
    </div>
  )
}
