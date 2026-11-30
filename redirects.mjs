/**
 * Legacy URL -> new URL map. Single source of truth.
 *
 * Sourced from docs/audit/01-CONTENT-INVENTORY.md and
 * docs/audit/00-ARCHITECTURE.md §4. Every URL that exists on
 * autoclusterpune.org today must resolve.
 *
 * Consumed twice:
 *   - src/middleware.ts   issues a single 301, before Next's trailing-slash
 *                         normalisation, so `/about-us/` reaches `/about` in
 *                         ONE hop rather than two. WordPress emitted trailing
 *                         slashes everywhere, so every inbound legacy backlink
 *                         carries one.
 *   - next.config.mjs     defence in depth, if middleware is ever bypassed.
 */

/** Exact-match map, written without trailing slashes. */
export const legacyMap = {
  // --- Main pages ---------------------------------------------------------
  '/about-us': '/about',
  '/contact-us': '/contact',
  '/life-at-autocluster': '/about', // Life at Auto Cluster section retired

  // --- Facilities (now under /services) -----------------------------------
  '/prototype-production-facility': '/services/prototype-production-facility',
  '/rapid-prototyping': '/services/rapid-prototyping',
  '/environmental-testing': '/services/environmental-testing',
  '/environment-lab-env': '/services/environmental-testing', // dedupe
  '/rubber-polymer-mechanical-testing': '/services/rubber-polymer-testing',
  '/rubber-polymer-rpl': '/services/rubber-polymer-testing', // dedupe
  '/large-bed-cmm-services': '/services/large-bed-cmm-services',
  '/design-centre': '/services/design-centre', // orphaned in nav today
  '/skill-development': '/services/skill-development',
  '/incubation-centre': '/services/incubation-centre',

  // --- Facilities + Equipment merge (this site's own prior URLs) ----------
  // /facilities and /equipment were themselves the site's URLs until the
  // Services merge; redirected directly to /services rather than chaining
  // through the prefix rules below, so a visitor's own bookmark or an
  // external backlink to either resolves in one hop, not two.
  '/facilities': '/services',
  '/equipment': '/services',

  // --- Venues (now under /hall-booking) ------------------------------------
  '/exhibition-centre-in-pune': '/hall-booking/exhibition-centre',
  '/exhibition-center': '/hall-booking/exhibition-centre', // 404 today, linked from home
  '/auditorium-hall-in-pune': '/hall-booking/auditorium',
  '/auditorium-hall': '/hall-booking/auditorium',
  '/training-seminar-hall-in-pune': '/hall-booking/training-seminar-hall',
  '/training-seminar-hall': '/hall-booking/training-seminar-hall',

  // --- Venues merge (this site's own prior URLs) ---------------------------
  // /venues was itself the site's URL until this rename; redirected directly
  // to /hall-booking rather than chaining through the prefix rule below.
  '/venues': '/hall-booking',

  // --- Equipment (now under /services) ------------------------------------
  // Six pages orphaned from navigation; 30 machine records trapped in a modal
  // library. These become one filterable catalogue.
  '/our-machines': '/services',
  '/prototype-production-facility-machines': '/services?category=prototype',
  '/rapid-prototyping-machines': '/services?category=rapid-prototyping',
  '/environment-testing-machines': '/services?category=environmental',
  '/rpl-testing-machines': '/services?category=rubber-polymer',
  '/metrology-cmm-machines': '/services?category=metrology',

  // --- Life at Auto Cluster (section retired; Achievements moved to About) -
  // Training/Employee Engagement/Internal Training/Annual Days & Outings had
  // no real content (all five were still "awaiting capture" placeholders) and
  // have no replacement page, so they fall back to home rather than a 404.
  '/announcement/our-achievements': '/about#achievements',
  '/announcement/training': '/',
  '/announcement/employee-engagement': '/',
  '/announcement/internal-training': '/',
  '/announcement/annual-days-and-outings': '/',

  // --- Legal --------------------------------------------------------------
  // Two privacy policies exist; the footer links to the second. Which text is
  // authoritative is CONTENT_QUESTIONS.md CQ-65.
  '/privacy-policy': '/legal/privacy-policy',
  '/privacy-policy-2': '/legal/privacy-policy',
}

/**
 * Prefix rules, applied after the exact map misses.
 * Catches any announcement slug not enumerated above.
 */
export const legacyPrefixes = [
  // The old catch-all `{ from: '/announcement/', to: '/life-at-auto-cluster/' }`
  // prefix rule is gone along with that section — the 5 known announcement
  // slugs above are exact-mapped individually instead, since a prefix rule
  // can't sensibly redirect an unknown slug to a single fixed page like `/`.
  //
  // No slug collides between the two source content arrays (checked), so a
  // bare prefix swap is safe here — every /facilities/x or /equipment/x
  // visited becomes the matching /services/x.
  { from: '/facilities/', to: '/services/' },
  { from: '/equipment/', to: '/services/' },
  { from: '/venues/', to: '/hall-booking/' },
]

/**
 * Resolve a legacy pathname to its destination, or null.
 * Accepts the path with or without a trailing slash.
 */
export function resolveLegacy(pathname) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  if (legacyMap[clean]) return legacyMap[clean]

  for (const { from, to } of legacyPrefixes) {
    if (clean.startsWith(from)) {
      const slug = clean.slice(from.length)
      if (slug) return to + slug
    }
  }
  return null
}

/** Shape next.config.mjs expects. 301, not 308, per the rebuild brief. */
const configRedirects = [
  ...Object.entries(legacyMap).map(([source, destination]) => ({
    source,
    destination,
    statusCode: 301,
  })),
  ...legacyPrefixes.map(({ from, to }) => ({
    source: `${from}:slug`,
    destination: `${to}:slug`,
    statusCode: 301,
  })),
]

export default configRedirects
