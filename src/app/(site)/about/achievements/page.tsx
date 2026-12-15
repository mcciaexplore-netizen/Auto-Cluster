import type { Metadata } from 'next'
import { PageHero, Section, Stat } from '@/components/ui/Section'
import { credentials } from '@/content/site'
import { testimonials } from '@/content/testimonials'
import { TestimonialSlider } from '@/components/blocks/TestimonialSlider'
import { Reveal } from '@/components/motion/Reveal'

export const metadata: Metadata = {
  title: 'Achievements: ACDRI',
  description:
    '18+ years of industrial growth, innovation and skill development at Auto Cluster: real, audited figures by financial year.',
}

/**
 * Reuses the same `credentials` (content/site.ts) the homepage's "Our Impact
 * & Achievements" block draws from - this page used to carry its own
 * hardcoded, stale totals (5,000+/600+/1,476+/18+) that no longer matched
 * the homepage's real FY-split figures (CQ: client-flagged mismatch between
 * Home and this page). One data source now, so the two pages can't drift
 * apart again.
 */
export default function AchievementsPage() {
  return (
    <>
      <PageHero
        eyebrow="About The Institute"
        title="18+ Years Of Impact & Achievements"
        subtitle="Driving Industrial Growth, Innovation & Skill Development"
        compact
      />

      <Section tone="white">
        <p className="max-w-[66ch] text-ink-700">
          With over 18 years of dedicated service, Auto Cluster has been contributing to
          industrial growth, technological advancement and workforce development by supporting
          industries, delivering projects and empowering individuals through skill development
          initiatives.
        </p>

        <div className="mt-10 max-w-[66ch]">
          <h2>Our Impact At A Glance</h2>
        </div>

        <Reveal stagger className="mt-6 grid gap-5 grid-cols-1 lg:grid-cols-2">
          {(['FY 2025-26', 'FY 2026-27'] as const).map((fy) => (
            <div key={fy} className="border border-rule rounded-md bg-paper-2 p-6 lg:p-8">
              <span className="inline-block font-mono text-[16px] font-semibold tracking-[0.1em] uppercase text-white bg-brand-600 rounded-full px-4 py-1.5">
                {fy}
                {fy === 'FY 2026-27' && ' (Ongoing)'}
              </span>
              <div className="mt-5 grid grid-cols-1 xs:grid-cols-3 gap-5">
                {credentials
                  .filter((c) => c.fy === fy)
                  .map((c) => (
                    <Stat
                      key={c.key}
                      label={c.shortLabel ?? c.key}
                      value={c.value}
                      note={c.note}
                      count={c.countUp}
                    />
                  ))}
              </div>
            </div>
          ))}
        </Reveal>

        {/* Lifetime totals, not tied to either financial year. */}
        {credentials.some((c) => !c.fy) && (
          <div className="mt-5 grid gap-5 grid-cols-1 sm:grid-cols-2">
            {credentials
              .filter((c) => !c.fy)
              .map((c) => (
                <div key={c.key} className="border border-rule rounded-md bg-paper-2 p-6">
                  <Stat label={c.key} value={c.value} note={c.note} count={c.countUp} />
                </div>
              ))}
          </div>
        )}
      </Section>

      <Section tone="white">
        <TestimonialSlider testimonials={testimonials} />
      </Section>
    </>
  )
}
