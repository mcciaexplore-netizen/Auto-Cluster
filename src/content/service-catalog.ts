import type { CatalogItem, Equipment, EquipmentCategory } from '@/lib/types'
import { facilities, primaryFacilities } from '@/content/facilities'
import { equipment } from '@/content/equipment'

/**
 * The merged Facilities + Equipment catalogue that backs `/services`.
 *
 * Deliberately a thin layer over the two existing content modules rather
 * than a new flattened one: `facilities.ts` and `equipment.ts` remain the
 * single source of truth for their own records (and keep their own
 * `getFacility`/`getEquipment` lookups for any code that only ever dealt
 * with one side), this just tags each record with `kind` and exposes one
 * array and one lookup across both.
 */
export const serviceCatalog: CatalogItem[] = [
  ...facilities.map((f) => ({ ...f, kind: 'facility' as const })),
  ...equipment.map((e) => ({ ...e, kind: 'equipment' as const })),
]

/** The catalogue items shown on the `/services` hub grid — excludes the NABL scope document page, same as the old facilities hub. */
export const primaryCatalog: CatalogItem[] = [
  ...primaryFacilities.map((f) => ({ ...f, kind: 'facility' as const })),
  ...equipment.map((e) => ({ ...e, kind: 'equipment' as const })),
]

export function getServiceItem(slug: string): CatalogItem | undefined {
  return serviceCatalog.find((s) => s.slug === slug)
}

export function getServiceEquipmentByCategory(category: EquipmentCategory): Equipment[] {
  return serviceCatalog.filter(
    (s): s is Equipment & { kind: 'equipment' } =>
      s.kind === 'equipment' && (s.category === category || s.alsoIn?.includes(category) === true),
  )
}
