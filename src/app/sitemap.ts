import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { serviceCatalog } from '@/content/service-catalog'
import { venues } from '@/content/venues'
import { legalPages } from '@/content/life'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, '')
  const now = new Date()

  const staticRoutes = [
    '/',
    '/about',
    '/about/board-of-directors',
    '/about/achievements',
    '/services',
    '/hall-booking',
    '/hall-booking/book',
    '/hall-booking/rate-card',
    '/events',
    '/careers',
    '/contact',
  ]

  return [
    ...staticRoutes.map((path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : 0.8,
    })),
    // Facilities keep their 0.9 priority, equipment its 0.7 — the 30 machine
    // records that only gained a URL at all when /equipment first shipped,
    // and are still the highest-value pages on the site for search.
    ...serviceCatalog.map((s) => ({
      url: `${base}/services/${s.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: s.kind === 'facility' ? 0.9 : 0.7,
    })),
    ...venues.map((v) => ({
      url: `${base}/hall-booking/${v.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...legalPages.map((p) => ({
      url: `${base}/legal/${p.slug}`,
      lastModified: now,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ]
}
