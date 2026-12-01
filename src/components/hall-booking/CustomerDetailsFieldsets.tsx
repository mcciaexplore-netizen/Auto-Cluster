type GstLookupState = 'idle' | 'loading' | 'found' | 'not-found'

const inputClass =
  'border border-rule rounded-md px-3 py-2.5 text-[14px] transition-colors focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600'
const labelClass = 'flex flex-col gap-1.5 text-[13px] font-medium text-ink-700'

/**
 * Billing / Contact / Event — same three field groups the flat form always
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
}) {
  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[14px] font-semibold px-1">Billing address</legend>
        <label className={labelClass}>
          GSTIN <span className="font-normal text-ink-400">(optional — fills in company details once valid)</span>
          <input
            value={gstin}
            onChange={(e) => onGstinChange(e.target.value.toUpperCase())}
            placeholder="22AAAAA0000A1Z5"
            className={`${inputClass} font-mono`}
          />
          {gstLookupState === 'loading' && <span className="text-ink-500 text-[12.5px]">Checking…</span>}
          {gstLookupState === 'found' && (
            <span className="text-success text-[12.5px]">Found — company details filled in.</span>
          )}
          {gstLookupState === 'not-found' && (
            <span className="text-warning text-[12.5px]">Could not find that GSTIN — fill details in manually.</span>
          )}
        </label>
        <label className={labelClass}>
          Company / organiser name <span className="text-error">*</span>
          <input value={companyName} onChange={(e) => onCompanyNameChange(e.target.value)} required className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`${labelClass} sm:col-span-2`}>
            Address
            <input value={address} onChange={(e) => onAddressChange(e.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            State
            <input value={state} onChange={(e) => onStateChange(e.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            Pincode
            <input value={pincode} onChange={(e) => onPincodeChange(e.target.value)} className={inputClass} />
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[14px] font-semibold px-1">Contact details</legend>
        <label className={labelClass}>
          Your name <span className="text-error">*</span>
          <input value={contactName} onChange={(e) => onContactNameChange(e.target.value)} required className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Email <span className="text-error">*</span>
            <input type="email" value={email} onChange={(e) => onEmailChange(e.target.value)} required className={inputClass} />
          </label>
          <label className={labelClass}>
            Phone <span className="text-error">*</span>
            <input value={phone} onChange={(e) => onPhoneChange(e.target.value)} required className={inputClass} />
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
        <legend className="text-[14px] font-semibold px-1">Event details</legend>
        <label className={labelClass}>
          Event name / nature of exhibition <span className="text-error">*</span>
          <input
            value={eventName}
            onChange={(e) => onEventNameChange(e.target.value)}
            required
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Short description of proposed programme <span className="font-normal text-ink-400">(optional)</span>
          <textarea
            value={programmeDescription}
            onChange={(e) => onProgrammeDescriptionChange(e.target.value)}
            rows={3}
            className={inputClass}
          />
        </label>
      </fieldset>
    </div>
  )
}
