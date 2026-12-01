import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'
import { testimonials } from '@/content/testimonials'

export const metadata: Metadata = {
  title: 'Achievements — ACDRI',
  description:
    'Feedback from the companies, institutes and exhibitors who have used Auto Cluster’s facilities.',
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
        subtitle="Feedback from the companies, institutes and exhibitors who have used our facilities."
      />

      <Section tone="white">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {testimonials.map((t) => (
            <li key={`${t.name}-${t.company}`} className="border border-rule rounded-md bg-paper-2 p-5 flex flex-col">
              <p className="text-[14.5px] leading-relaxed text-ink-700 m-0 grow">“{t.quote}”</p>
              <div className="mt-4 pt-3 border-t border-rule">
                <span className="block text-[13.5px] font-semibold text-ink-900">{t.name}</span>
                {t.role && <span className="block text-[12px] text-ink-500">{t.role}</span>}
                <span className="block text-[12px] text-ink-500">{t.company}</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
