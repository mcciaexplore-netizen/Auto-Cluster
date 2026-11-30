import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { serviceCatalog, getServiceItem } from '@/content/service-catalog'
import { FacilityDetail } from '../_facility-detail'
import { EquipmentDetail } from '../_equipment-detail'

export function generateStaticParams() {
  return serviceCatalog.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const item = getServiceItem(slug)
  if (!item) return {}

  if (item.kind === 'facility') {
    return { title: `${item.name} in Pune`, description: item.summary }
  }

  const makeModel = [item.make, item.model].filter(Boolean).join(' ')
  return {
    title: `${item.name}${makeModel ? ` — ${makeModel}` : ''} | Pune`,
    description: `${item.summary} Available at Auto Cluster, Chinchwad, Pune.${
      item.standards.length ? ` Tested to ${item.standards.join(', ')}.` : ''
    }`,
  }
}

/** /services/[slug] — one page per facility and per machine, same route tree. */
export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = getServiceItem(slug)
  if (!item) notFound()

  return item.kind === 'facility' ? <FacilityDetail facility={item} /> : <EquipmentDetail item={item} />
}
