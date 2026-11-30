import { insert, transaction, update, type Stamped } from './store'

/**
 * Job openings shown on /careers. Editable from /staff/openings rather than
 * hardcoded, so HR can add, change or retire a role without a deploy.
 *
 * Soft-delete only — `active: false` instead of removing the record — so a
 * closed role's history (and any enquiry that named it) isn't erased, same
 * reasoning as `StaffUser.active` elsewhere in this codebase.
 */

const COLLECTION = 'job-openings'

export interface JobOpening extends Stamped {
  title: string
  qualification: string
  experience: string
  summary: string
  vacancies: number | null
  active: boolean
}

// The six roles ACDRI's own CAREER INPUT/ job descriptions gave at launch —
// seeded once so the page isn't empty before anyone touches /staff/openings.
const SEED_OPENINGS: Omit<JobOpening, keyof Stamped>[] = [
  {
    title: 'BDCO — Enquiry & Documentation',
    qualification: 'Graduate, any stream',
    experience: 'Fresher with good Excel skills, or 1–3 years',
    summary:
      'Logs customer enquiries, quotation status and PO progress in the master tracker, and chases follow-ups across the quotation, lab and prototype teams.',
    vacancies: null,
    active: true,
  },
  {
    title: 'BDCO — Quotation & ERP Executive',
    qualification: 'Graduate / Diploma (Mechanical)',
    experience: '1–3 years preferred',
    summary:
      'Prepares customer quotations from technical inputs, processes approved orders and invoices in ERP, and coordinates with HODs and the lab team.',
    vacancies: null,
    active: true,
  },
  {
    title: 'Business Development Executive',
    qualification: 'Marketing department',
    experience: 'Not specified',
    summary:
      'Promotes the machine shop, 3D printing, rubber & polymer and environmental testing facilities — customer visits, exhibitions, website/social updates and payment follow-ups.',
    vacancies: null,
    active: true,
  },
  {
    title: 'Lab Assistant — Rubber & Polymer Lab',
    qualification: 'M.Sc (Polymer) / B.Sc (Chemistry)',
    experience: 'Fresher',
    summary:
      'Supports polymer and material testing on FTIR, TGA, DSC, UTM, Xenon, UV and Gloss Meter instruments under ISO 17025/9001 and NABL procedures.',
    vacancies: 3,
    active: true,
  },
  {
    title: 'VMC Machine Operator (Fresher)',
    qualification: 'Diploma (Mechanical/Automobile) or ITI (Machinist)',
    experience: 'Fresher',
    summary:
      'On-the-job training on Fanuc/Siemens/Mazak/Mitsubishi VMCs — drilling, milling and tapping under supervision, with a path to Operator and Machine Setter.',
    vacancies: null,
    active: true,
  },
  {
    title: 'VMC Operator',
    qualification: 'ITI (NCVT) / Diploma',
    experience: '3–5 years',
    summary:
      'Sets up and runs VMC machines from technical drawings; hands-on 5-axis (Mazak) experience gets additional weightage.',
    vacancies: 2,
    active: true,
  },
]

/** Seeds the six launch roles on first use, same pattern as routing.ts. */
async function ensureSeeded(): Promise<JobOpening[]> {
  return transaction<JobOpening, JobOpening[]>(COLLECTION, (records) => {
    if (records.length > 0) return { records, result: records }
    const now = new Date().toISOString()
    const seeded = SEED_OPENINGS.map(
      (opening, i): JobOpening => ({
        ...opening,
        id: `seed-${i}`,
        createdAt: now,
        updatedAt: now,
      }),
    )
    return { records: seeded, result: seeded }
  })
}

/** Every opening, active or not — for the admin list. */
export async function listOpenings(): Promise<JobOpening[]> {
  const all = await ensureSeeded()
  return all.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

/** Active openings only, in listed order — for the public /careers page. */
export async function listActiveOpenings(): Promise<JobOpening[]> {
  const all = await listOpenings()
  return all.filter((o) => o.active)
}

export async function createOpening(
  data: Omit<JobOpening, keyof Stamped | 'active'>,
): Promise<JobOpening> {
  await ensureSeeded()
  return insert<JobOpening>(COLLECTION, { ...data, active: true })
}

export async function updateOpening(
  id: string,
  patch: Partial<Omit<JobOpening, keyof Stamped>>,
): Promise<JobOpening | undefined> {
  await ensureSeeded()
  return update<JobOpening>(COLLECTION, id, patch)
}

export async function setOpeningActive(id: string, active: boolean): Promise<JobOpening | undefined> {
  return updateOpening(id, { active })
}
