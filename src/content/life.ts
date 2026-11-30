/**
 * Legal pages still pending. Privacy Policy is no longer one of these — it
 * has its own real page at src/app/(site)/legal/privacy-policy/page.tsx,
 * which a static route takes precedence over this dynamic [slug] route for.
 */
export const legalPages = [
  {
    slug: 'terms',
    title: 'Terms of Use',
    summary: 'The terms under which this website and our services are provided.',
    reason: 'No terms of use page exists on the current site. Copy needs to be supplied or drafted.',
    question: 'CQ-65',
  },
  {
    slug: 'accessibility',
    title: 'Accessibility Statement',
    summary:
      'Our commitment to WCAG 2.1 AA and GIGW 3.0, and how to report an accessibility problem.',
    reason:
      'A GIGW requirement for a government-promoted body, and absent from the current site. This statement will be published once the full WCAG audit completes in the final build phase.',
  },
] as const

export function getLegalPage(slug: string) {
  return legalPages.find((p) => p.slug === slug)
}
