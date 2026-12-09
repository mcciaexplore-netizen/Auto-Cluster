import { findOne, insert, update, type Stamped } from './store'

/**
 * Our own GSTIN -> company-details cache. Checked before ever calling the
 * external GST verification provider (src/server/gst.ts) - "if any company
 * info is there in database then it fetch it automatically" without a
 * network call or a repeat charge against the provider's per-lookup pricing.
 */

const COLLECTION = 'companies'
const STALE_AFTER_MS = 180 * 24 * 60 * 60 * 1000 // ~6 months - a GSTIN's registered address rarely changes sooner

export interface CompanyRecord extends Stamped {
  gstin: string
  legalName: string
  tradeName: string
  address: string
  state: string
  pincode: string
  status: string
  lastVerifiedAt: string
}

export async function getCachedCompany(gstin: string): Promise<CompanyRecord | undefined> {
  const record = await findOne<CompanyRecord>(COLLECTION, (c) => c.gstin === gstin)
  if (!record) return undefined
  const isStale = Date.now() - new Date(record.lastVerifiedAt).getTime() > STALE_AFTER_MS
  return isStale ? undefined : record
}

export async function upsertCompany(
  data: Omit<CompanyRecord, keyof Stamped | 'lastVerifiedAt'>,
): Promise<CompanyRecord> {
  const existing = await findOne<CompanyRecord>(COLLECTION, (c) => c.gstin === data.gstin)
  const lastVerifiedAt = new Date().toISOString()

  if (existing) {
    const updated = await update<CompanyRecord>(COLLECTION, existing.id, { ...data, lastVerifiedAt })
    return updated ?? existing
  }

  return insert<CompanyRecord>(COLLECTION, { ...data, lastVerifiedAt })
}
