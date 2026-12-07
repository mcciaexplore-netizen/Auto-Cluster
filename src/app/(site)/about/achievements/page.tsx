import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'
import { testimonials } from '@/content/testimonials'
import { TestimonialSlider } from '@/components/blocks/TestimonialSlider'
import { CountUp } from '@/components/motion/CountUp'

/** Moved here from the homepage — same subject as this page's own name,
 * and showing it twice on the site meant the same four numbers appeared
 * twice. Verbatim figures, unchanged. */
const impactStats = [
  { value: '5,000+', label: 'Industries & MSMEs Served', desc: 'Businesses supported through our facilities and services' },
  { value: '600+', label: 'Projects Completed', desc: 'Engineering, testing and development projects' },
  { value: '1,476+', label: 'Training Participants', desc: 'Individuals trained and skilled' },
  { value: '18+', label: 'Years of Excellence', desc: 'Supporting industrial development' },
]

export const metadata: Metadata = {
  title: 'Achievements: ACDRI',
  description:
    'Feedback from the companies, institutes and exhibitors who have used Auto Cluster’s services.',
}

/**
 * The old site's own "Our Achievements" page (/announcement/our-achievements/)
 * 404s and never had published content — confirmed against its sitemap,
 * which lists no such page. Until ACDRI supplies real awards/milestones,
 * this page carries the one piece of content that was already filling this
 * slot on the About page: customer testimonials.
 */
export default function AchievementsPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Achievements"
        subtitle="Feedback from the companies, institutes and exhibitors who have used our services."
      />

      <Section tone="white">
        <div className="max-w-[66ch]">
          <span className="label">Our Impact &amp; Achievements</span>
          <h2 className="mt-2">Creating Measurable Impact. Strengthening Industry.</h2>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
          {impactStats.map((stat) => (
            <li key={stat.label} className="border border-rule rounded-md bg-paper-2 p-6">
              <CountUp
                value={stat.value}
                className="font-display font-semibold text-[33px] leading-none text-brand-600 tabular-nums block"
              />
              <span className="block mt-2 font-display font-semibold text-[17px] text-ink-900">
                {stat.label}
              </span>
              <p className="mt-1.5 text-[14.5px] text-ink-600 m-0">{stat.desc}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white">
        <TestimonialSlider testimonials={testimonials} />
      </Section>
    </>
  )
}
