import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'
import { testimonials } from '@/content/testimonials'
import { TestimonialSlider } from '@/components/blocks/TestimonialSlider'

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
        <TestimonialSlider testimonials={testimonials} />
      </Section>
    </>
  )
}
