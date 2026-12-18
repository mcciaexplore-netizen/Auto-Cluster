import { z } from 'zod'
import { gstinProblem, type GstinProblem } from './gstin'

const GSTIN_MESSAGES: Record<GstinProblem, string> = {
  format: 'Enter a valid 15-character GSTIN.',
  state: 'This GSTIN has an unknown state code. Please check the first two digits.',
  checksum: 'This GSTIN looks mistyped (the check character does not match). Please re-check it.',
}

/**
 * Enquiry schema. Used on the client and re-validated on the server.
 *
 * Replaces the broken Contact Form 7 shortcode, the external Google Form
 * (`forms.gle/xYZnEyN2NqiF3ySD6`) the client uses as a workaround, the 30
 * non-functional "Our Machines Form" instances, and the dead "Request a Quote"
 * modal.
 *
 * One shape per service `kind` - manufacturing and testing services collect
 * different fields, per the requirement list. `venue` and `training` are not
 * representable here: those services hand off to their own flow before a
 * form is ever submitted (see EnquiryForm and src/content/services.ts), so
 * there is nothing for this schema to validate for them.
 */

export const departments = [
  'testing',
  'prototyping',
  'ev',
  'venue',
  'training',
  'careers',
  'incubation',
  'general',
] as const

export const departmentLabels: Record<(typeof departments)[number], string> = {
  testing: 'Testing: Environmental, Rubber & Polymer',
  prototyping: 'Designing & Prototyping: Designing, Machining & 3D Printing',
  ev: 'EV & Battery Testing',
  venue: 'Venue Hire: Exhibition, Auditorium, Training Hall',
  training: 'Training Programs',
  careers: 'Careers',
  incubation: 'Incubation Centre',
  general: 'General Enquiry',
}

export const companyTypes = ['MSME', 'MCCIA', 'OEM'] as const
export type CompanyType = (typeof companyTypes)[number]
export const companyTypeLabels: Record<CompanyType, string> = {
  MSME: 'MSME',
  MCCIA: 'MCCIA Member',
  OEM: 'OEM / Tier 1-2',
}

const base = {
  name: z.string().trim().min(2, 'Enter your name.').max(120),

  company: z.string().trim().max(160).optional().or(z.literal('')),

  /** "2. Address" on ACDRI's own 3D Printing and Prototype Production
   * service request forms. Optional here - not every enquiry is a firm
   * order yet. */
  companyAddress: z.string().trim().max(300).optional().or(z.literal('')),

  /** From ACDRI's own service/sample-submission request forms - optional, not every enquirer is GST-registered. */
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]\dZ[A-Z\d]$/, 'Enter a valid 15-character GSTIN.')
    .optional()
    .or(z.literal('')),
  // `.optional()` alone only accepts `undefined` - a <select> always submits
  // a value, so the "Not specified" option's '' must be accepted too.
  companyType: z.enum(companyTypes).optional().or(z.literal('')),

  email: z.string().trim().email('Enter an email address we can reply to.').max(200),

  // Indian mobile or landline, with or without +91.
  phone: z
    .string()
    .trim()
    .regex(
      /^(\+?91[\s-]?)?[0-9][0-9\s-]{7,14}$/,
      'Enter a phone number we can reach you on: 10 digits, no country code needed.',
    ),

  /** src/content/services.ts id. Resolves to a department server-side. */
  serviceId: z.string().min(1, 'Choose a service.'),

  subject: z.string().trim().max(200).optional().or(z.literal('')),

  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little about what you need: 10 characters or more.')
    .max(4000),

  consent: z.literal(true, {
    message: 'Please confirm we may contact you about this enquiry.',
  }),

  /**
   * Honeypot. Real users never fill this; bots usually do.
   *
   * Deliberately permissive: if zod rejected a filled honeypot, the request
   * would 422 with `website` named in the field errors, telling the bot
   * exactly which field caught it. The route handler checks it instead and
   * accepts silently.
   */
  website: z.string().optional(),

  /**
   * `Date.now()` captured when the form mounted, echoed back on submit. A
   * submission that arrives less than a couple of seconds after the form
   * rendered was not typed by a person - checked in the route handler, not
   * here, since the threshold is a timing policy rather than a shape rule.
   * Not a real bot challenge (no hCaptcha/Turnstile site key is configured
   * yet); it catches the fastest, dumbest bots and nothing more.
   */
  formRenderedAt: z.number(),
}

export const cadFileFormats = ['STL', 'STEP', 'IGES', 'Other'] as const

const manufacturingSchema = z.object({
  ...base,
  kind: z.literal('manufacturing'),
  partName: z.string().trim().min(1, 'Enter the part name.').max(200),
  material: z.string().trim().min(1, 'Enter the material.').max(200),
  quantity: z.string().trim().min(1, 'Enter a quantity.').max(50),
  tolerance: z.string().trim().max(100).optional().or(z.literal('')),
  deliveryDate: z.string().trim().min(1, 'Enter the delivery date you need.'),
  /** From the 3D Printing and Prototype Production service request forms - which technology/process checkboxes were ticked, joined as text. */
  processRequested: z.string().trim().max(300).optional().or(z.literal('')),
  /** "Approx. Size (mm)" on both service request forms. */
  approxSize: z.string().trim().max(100).optional().or(z.literal('')),
  /** "Colour / Finish / Special Requirement" (3D Printing) and "Special Requirement" (PPF). */
  specialRequirement: z.string().trim().max(300).optional().or(z.literal('')),
  /** "CMM Report Required: Yes / No" - Prototype Production service request form only. */
  cmmReportRequired: z.boolean().default(false),
  cadFileFormat: z.enum(cadFileFormats).optional().or(z.literal('')),
  /** Token from a prior POST /api/upload, if a drawing was attached. */
  cadFileToken: z.string().optional().or(z.literal('')),
})

const testingSchema = z.object({
  ...base,
  kind: z.literal('testing'),
  sampleDescription: z.string().trim().min(1, 'Describe the sample.').max(1000),
  /** "Batch / Identification No" on the sample submission form. */
  batchId: z.string().trim().max(100).optional().or(z.literal('')),
  standardOrTest: z.string().trim().min(1, 'Enter the standard or test required.').max(300),
  sampleCount: z.string().trim().min(1, 'Enter how many samples.').max(50),
  nablScope: z.boolean().default(false),
  /** From the RPL/EV/ENV lab sample submission form (ACDRI/SRF/F-13). */
  sampleReturnable: z.boolean().default(false),
  /** "Pre-conditioning as per respective standard required" on the same form. */
  preConditioningRequired: z.boolean().default(false),
  conditioningParameters: z.string().trim().max(300).optional().or(z.literal('')),
  witnessRequired: z.boolean().default(false),
  witnessBody: z.string().trim().max(200).optional().or(z.literal('')),
  conformityRequired: z.boolean().default(false),
  cadFileToken: z.string().optional().or(z.literal('')),
})

const generalSchema = z.object({
  ...base,
  kind: z.literal('general'),
})

/** Design Centre's own enquiry form (Google Form the client already uses for
 * design/CAE work - concept design, reverse engineering, 3D modeling, 2D
 * drafting, FEA) - distinct from `manufacturingSchema`'s machining/printing
 * fields, which don't apply to a design-only engagement. */
export const preferredContactMethods = ['Email', 'Phone', 'WhatsApp'] as const

export const serviceRequirementOptions = [
  'Concept Design',
  'Reverse Engineering',
  '3D Modeling',
  '2D Drafting',
  'FEA',
] as const

export const fileInputOptions = [
  'Sketches (hand-drawn)',
  'Old 2D drawings',
  'Photos',
  'Existing CAD files (DWG, DXF, STEP, IGES, STL, etc.)',
  'Measurements (dimensions, tolerances)',
] as const

export const output2DFormats = ['DWG', 'PDF', 'Other'] as const
export const output3DFormats = ['STEP', 'IGES', 'Other'] as const
export const timelineOptions = ['Urgent', 'Flexible', 'Other'] as const
export const msmeTypeOptions = ['Micro', 'Small', 'Medium', 'MCCIA', 'OEM', 'Tier 1', 'Tier 2'] as const

const designSchema = z.object({
  ...base,
  kind: z.literal('design'),
  // Required for a design engagement, unlike the base (optional) fields.
  company: z.string().trim().min(1, 'Enter the company name.').max(160),
  companyAddress: z.string().trim().min(1, 'Enter the company address.').max(300),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]\dZ[A-Z\d]$/, 'Enter a valid 15-character GSTIN.'),
  preferredContactMethod: z.enum(preferredContactMethods).optional().or(z.literal('')),
  /** Checked boxes (plus a free-text "Other"), joined as text client-side - same convention as `processRequested`. */
  serviceRequirements: z.string().trim().min(1, 'Choose at least one service requirement.'),
  fileInputs: z.string().trim().min(1, 'Tell us what sketches, drawings or data you can share.'),
  output2DFormat: z.string().trim().min(1, 'Choose a 2D output format.'),
  output3DFormat: z.string().trim().min(1, 'Choose a 3D output format.'),
  needsAssemblyOutputs: z.boolean().default(false),
  overallDimensions: z.string().trim().max(200).optional().or(z.literal('')),
  manufacturingTolerances: z.string().trim().max(200).optional().or(z.literal('')),
  units: z.string().trim().max(100).optional().or(z.literal('')),
  timeline: z.string().trim().max(200).optional().or(z.literal('')),
  budgetRange: z.string().trim().min(1, 'Enter a budget range.').max(200),
  msmeType: z.string().trim().min(1, 'Choose your MSME / company type.').max(200),
  ndaRequired: z.enum(['Yes', 'No'], { message: 'Tell us if you need an NDA.' }),
  referralSource: z.string().trim().max(200).optional().or(z.literal('')),
  cadFileToken: z.string().optional().or(z.literal('')),
})

export const applicantTypes = ['student', 'graduate', 'professional'] as const
export type ApplicantType = (typeof applicantTypes)[number]

export const applicantTypeLabels: Record<ApplicantType, string> = {
  student: 'Currently Studying',
  graduate: 'Fresh Graduate',
  professional: 'Working Professional',
}

const careersSchema = z.object({
  ...base,
  kind: z.literal('careers'),
  applicantType: z.enum(applicantTypes, {
    message: 'Tell us which of these best describes you.',
  }),
  position: z.string().trim().min(2, 'Enter the role you are applying for.').max(200),
  /** The ERP's id of the opening, set by "Apply for this role" so the application files under it even if its title changes. Empty for a general application. */
  openingId: z.string().trim().uuid().optional().or(z.literal('')),
  education: z.string().trim().max(200).optional().or(z.literal('')),
  /** Token from a prior POST /api/upload. Required - a job application without a résumé isn't one. */
  resumeFileToken: z.string().min(1, 'Attach your résumé.'),
})

/** From the Incubation Centre's own Google Form ("Stage of Startup"). */
export const startupStages = [
  'Ideation',
  'Proof Of Concept',
  'Minimum Viable Product',
  'Early Revenue',
  'Scaling',
] as const

const incubationSchema = z.object({
  ...base,
  kind: z.literal('incubation'),
  /** "Startup category (e.g. Product, Manufacturing, Service, etc.)" - free text on the source form, not a fixed list. */
  startupCategory: z.string().trim().min(1, 'Enter the startup category.').max(200),
  /** "Sector of Startups (e.g. IT, Agriculture, Automobile, Healthtech, Food etc.)" - same reasoning. */
  sector: z.string().trim().min(1, 'Enter the sector.').max(200),
  stage: z.enum(startupStages, { message: 'Choose the stage of your startup.' }),
  problemStatement: z.string().trim().min(1, 'Describe the problem your startup addresses.').max(2000),
  solution: z.string().trim().min(1, 'Describe your solution.').max(2000),
  /** "If you are registered? Then mention date of registration else NA." Kept free text - a real date wouldn't accept "NA". */
  registrationStatus: z.string().trim().min(1, 'Enter your registration date, or "NA".').max(200),
  /** "Startup / Company Detail": Udyam Aadhaar no., company PAN, incorporation certificate no. or GST certificate no. - any one or two, so optional. */
  companyDetail: z.string().trim().max(500).optional().or(z.literal('')),
  /** Token from a prior POST /api/upload. Optional, per the source form ("Attach your PPT" has no required asterisk). */
  pptFileToken: z.string().optional().or(z.literal('')),
})

export const enquirySchema = z.discriminatedUnion('kind', [
  manufacturingSchema,
  testingSchema,
  careersSchema,
  incubationSchema,
  designSchema,
  generalSchema,
])

export type EnquiryInput = z.infer<typeof enquirySchema>

/**
 * Hall booking order request - one hall, one whole-day date, the company and
 * contact details the confirmation/invoice needs. A GSTIN is optional (not
 * every hirer is GST-registered) but validated to the standard 15-character
 * format when given, since it is also the lookup key for company autofill.
 */
export const gstinSchema = z
  .string()
  .trim()
  .toUpperCase()
  .superRefine((value, ctx) => {
    const problem = gstinProblem(value)
    if (problem) ctx.addIssue({ code: 'custom', message: GSTIN_MESSAGES[problem] })
  })

export const hallBookingSchema = z.object({
  hallSlug: z.string().min(1, 'Choose a hall.'),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.'),
  /** Required for hourly-priced halls (auditorium, training hall, meeting rooms) - ignored for day-priced halls. */
  tierHours: z.number().int().positive().optional(),
  startTime: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, 'Choose a start time.')
    .optional(),
  company: z.object({
    name: z.string().trim().min(2, 'Enter the company or organiser name.').max(200),
    gstin: gstinSchema.optional().or(z.literal('')),
    address: z.string().trim().max(300).optional().or(z.literal('')),
    state: z.string().trim().max(100).optional().or(z.literal('')),
    pincode: z.string().trim().max(10).optional().or(z.literal('')),
  }),
  contact: z.object({
    name: z.string().trim().min(2, 'Enter your name.').max(120),
    email: z.string().trim().email('Enter an email address we can reply to.').max(200),
    phone: z
      .string()
      .trim()
      .regex(
        /^(\+?91[\s-]?)?[0-9][0-9\s-]{7,14}$/,
        'Enter a phone number we can reach you on.',
      ),
  }),
  expoType: z.string().trim().max(100).optional().or(z.literal('')),
  /** "Event name / nature of exhibition" and "short description of
   * proposed programme" on ACDRI's own Exhibition Space Inquiry Form. */
  event: z.object({
    name: z.string().trim().min(2, 'Enter the event name or nature of the exhibition.').max(200),
    description: z.string().trim().max(1000).optional().or(z.literal('')),
  }),
})

export type HallBookingInput = z.infer<typeof hallBookingSchema>

/**
 * Pencil-booking's unified creation schema - covers both day-priced halls
 * (a real eventStartDate/eventEndDate range) and hourly-priced halls (where
 * eventStartDate === eventEndDate and tierHours/startTime are also required).
 * Reuses the same company/contact/event shapes as `hallBookingSchema`.
 */
export const pencilBookingSchema = z.object({
  hallSlug: z.string().min(1, 'Choose a hall.'),
  eventStartDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date.'),
  eventEndDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose an end date.'),
  paymentChoice: z.enum(['later', 'part', 'full']),
  /** Rupees. Only read for `paymentChoice: 'part'` - clamped server-side to the 50% minimum, never trusted outright. */
  depositAmount: z.number().positive().optional(),
  tierHours: z.number().int().positive().optional(),
  startTime: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, 'Choose a start time.')
    .optional(),
  company: z.object({
    name: z.string().trim().min(2, 'Enter the company or organiser name.').max(200),
    gstin: gstinSchema.optional().or(z.literal('')),
    address: z.string().trim().max(300).optional().or(z.literal('')),
    state: z.string().trim().max(100).optional().or(z.literal('')),
    pincode: z.string().trim().max(10).optional().or(z.literal('')),
  }),
  contact: z.object({
    name: z.string().trim().min(2, 'Enter your name.').max(120),
    email: z.string().trim().email('Enter an email address we can reply to.').max(200),
    phone: z
      .string()
      .trim()
      .regex(
        /^(\+?91[\s-]?)?[0-9][0-9\s-]{7,14}$/,
        'Enter a phone number we can reach you on.',
      ),
  }),
  expoType: z.string().trim().max(100).optional().or(z.literal('')),
  event: z.object({
    name: z.string().trim().min(2, 'Enter the event name or nature of the exhibition.').max(200),
    description: z.string().trim().max(1000).optional().or(z.literal('')),
  }),
  /** Optional details for the venue team, stored on the ERP booking. */
  guests: z.number().int().min(1, 'Enter at least 1 guest.').max(100000, 'Enter at most 1,00,000 guests.').optional(),
  layout: z.string().trim().max(60).optional().or(z.literal('')),
  needs: z.string().trim().max(1000).optional().or(z.literal('')),
  /** Descriptive only - the organiser's planned hours per day for a multi-day event. Never used for pricing or availability. */
  dailySchedule: z
    .array(
      z.object({
        date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
        startTime: z.string().trim().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().trim().regex(/^\d{2}:\d{2}$/),
      }),
    )
    .optional(),
})

export type PencilBookingInput = z.infer<typeof pencilBookingSchema>

export const pencilBalanceSchema = z.object({
  bookingId: z.string().min(1),
})

/**
 * Field-keyed errors, shaped for inline rendering next to each input. The
 * key is the issue's full dot-joined path (e.g. "company.gstin"), not just
 * its first segment - for a flat schema (one path segment) this is
 * identical to before; for a nested one (company/contact/event objects, as
 * in `pencilBookingSchema`) it's what lets the UI highlight the actual
 * failing sub-field instead of collapsing every nested error onto one
 * generic top-level key.
 */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'form'
    if (!out[key]) out[key] = issue.message
  }
  return out
}
