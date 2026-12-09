import { erp } from './erp-client'

/** A job opening as /careers shows it. Managed in the ERP (Settings > Job openings); only published ones come back. */
export interface JobOpening {
  id: string
  title: string
  qualification: string
  experience: string
  summary: string
  vacancies: number | null
}

/** Published openings, in the order the ERP sets. If the ERP can't be reached the page simply shows none. */
export async function listActiveOpenings(): Promise<JobOpening[]> {
  try {
    const r = await erp<{ openings: JobOpening[] }>('GET', '/openings')
    return r.openings
  } catch (e) {
    if (typeof (e as { digest?: unknown } | null)?.digest === 'string') throw e
    console.error('[careers] openings could not be read from the ERP', e)
    return []
  }
}
