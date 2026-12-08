import type { Metadata } from 'next'
import { PageHero, Section, Stat } from '@/components/ui/Section'
import { branches, leadership, managingDirector, type OrgPerson } from '@/content/orgChart'
import { site } from '@/content/site'
import { boardPhotos } from '@/content/images'
import { Avatar } from '@/components/people/Avatar'
import { FullTeamDirectory, type DirectorySection } from '@/components/people/FullTeamDirectory'
import { stripHonorific } from '@/lib/people'
import type { ImageRef } from '@/lib/types'
import { cn } from '@/lib/cn'

function PhoneIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <path
        d="M4 3h3l1.5 4-2 1.5a9 9 0 0 0 4.5 4.5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A14 14 0 0 1 3 4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <rect x="3" y="5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="m3.5 5.5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

/** One org-chart node — avatar on the left, name/designation/contact to its
 * right (a horizontal "ID badge" layout, not the stacked/centred card used
 * elsewhere on this page). The Managing Director's card (`top`) reads as
 * the root: a larger avatar and a slightly stronger border, nothing louder
 * than that. The avatar+text group is centred within the card (`mx-auto`,
 * capped at `max-w-md`) rather than stretched to the card's own width — the
 * MD card in particular is wider than its content needs, and a left-packed
 * group inside it left a lopsided block of empty space on the right. */
function LeadershipCard({ person, photo, top = false }: { person: OrgPerson; photo?: ImageRef; top?: boolean }) {
  return (
    <div
      className={cn(
        'group rounded-2xl border bg-white px-7 py-7 transition-all duration-200',
        'shadow-[0_1px_3px_rgba(16,24,40,0.08)] hover:-translate-y-1 hover:shadow-[0_12px_24px_-8px_rgba(0,93,133,0.18)]',
        top ? 'border-brand-400' : 'border-brand-100 hover:border-brand-400',
      )}
    >
      <div className="mx-auto flex max-w-md items-center gap-6">
        <Avatar name={person.name} photo={photo} size={top ? 'lg' : 'md'} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[17px] font-semibold leading-snug text-ink-900">
            {stripHonorific(person.name)}
          </p>
          <span className="mt-1.5 inline-block rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-brand-700">
            {person.title}
          </span>
          <div className="mt-3 flex flex-col gap-1.5">
            {person.phone && (
              <a
                href={`tel:${person.phone}`}
                className="flex items-center gap-1.5 text-[13px] text-ink-600 no-underline hover:text-brand-600"
              >
                <PhoneIcon />
                {person.phone}
              </a>
            )}
            {person.email && (
              <a
                href={`mailto:${person.email}`}
                className="flex items-center gap-1.5 text-[13px] text-ink-600 no-underline hover:text-brand-600"
              >
                <MailIcon />
                <span className="break-all">{person.email}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  title: "Who's Who: ACDRI",
  description:
    "ACDRI's team, department by department: leadership, department heads and the people behind every facility and support service.",
}

const technicalOps = branches.find((b) => b.branch === 'Technical Operations')!

function teamOf(dept: string) {
  return branches.flatMap((b) => b.teams).find((t) => t.dept === dept)!
}

const kiranGojare = technicalOps.heads!.find((h) => h.name === 'Ms. Kiran Gojare')!
const prathmeshPhansekar = technicalOps.heads!.find((h) => h.name === 'Mr. Prathmesh Phansekar')!

/** The senior manager each branch reports to (`OrgBranch.reportsTo`), listed
 * by name instead of parsed out of that string. Shown at the top of every
 * department in their branch below, not just the ones that already had
 * their own department head. */
const amitDesai = leadership.find((p) => p.name === 'Mr. Amit Desai')!
const eaknathBobade = leadership.find((p) => p.name === 'Mr. Eaknath Bobade')!
const amolJoshi = leadership.find((p) => p.name === 'Mr. Amol Joshi')!

/** Every department at ACDRI, broken out on its own rather than grouped
 * under its branch, in the order asked for. `id` also backs the filter
 * chips in FullTeamDirectory; `shortLabel` is that chip's own text — the
 * same abbreviation used elsewhere on the site (e.g. the facility pages)
 * rather than the full `title`. `seniorContact` is that department's own
 * senior manager/head (the same person already listed first in `people`)
 * — the fallback phone/email for anyone in the section who has no direct
 * line of their own, rather than fabricating one. */
const tableSections: DirectorySection[] = [
  {
    id: 'rpt',
    title: 'Rapid Prototyping (RPT)',
    shortLabel: 'RPT',
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Rapid Prototyping (RPT)').members],
  },
  {
    id: 'ppf',
    title: 'Prototype Production Facility (PPF)',
    shortLabel: 'PPF',
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Prototype Production Facility (PPF)').members],
  },
  {
    id: 'design',
    title: 'Design Centre',
    shortLabel: 'Design',
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Design Centre').members],
  },
  {
    id: 'rpl',
    title: 'Rubber & Polymer Lab (RPL)',
    shortLabel: 'RPL',
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Rubber & Polymer Lab (RPL)').members],
  },
  {
    id: 'env',
    title: 'Environmental Testing Lab (ENV)',
    shortLabel: 'ENV',
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Environmental Testing Lab (ENV)').members],
  },
  {
    id: 'ev',
    title: 'EV: Battery & Cell Testing Lab',
    shortLabel: 'EV',
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('EV: Battery & Cell Testing Lab').members],
  },
  {
    id: 'purchase-store-maintenance',
    title: 'Purchase / Store / Maintenance',
    shortLabel: 'Purchase',
    seniorContact: amitDesai,
    people: [amitDesai, ...teamOf('Purchase / Store / Maintenance').members],
  },
  {
    id: 'bdco',
    title: 'BDCO: Business Development & Commercial Operations',
    shortLabel: 'BDCO',
    seniorContact: amitDesai,
    people: [amitDesai, ...teamOf('BDCO: Business Development & Commercial Operations').members],
  },
  {
    id: 'it',
    title: 'IT',
    shortLabel: 'IT',
    seniorContact: eaknathBobade,
    people: [eaknathBobade, ...teamOf('IT').members],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    shortLabel: 'Accounts',
    seniorContact: eaknathBobade,
    people: [eaknathBobade, ...teamOf('Accounts').members],
  },
  {
    id: 'hr',
    title: 'HR',
    shortLabel: 'HR',
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('HR').members],
  },
  {
    id: 'admin',
    title: 'Administration',
    shortLabel: 'Admin',
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('Administration').members],
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    shortLabel: 'Skill Dev',
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('Skill Development').members],
  },
  {
    id: 'incubation',
    title: 'Incubation Centre',
    shortLabel: 'Incubation',
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('Incubation Centre').members],
  },
]

const peopleCount = new Set(
  [managingDirector, ...leadership, ...branches.flatMap((b) => [...(b.heads ?? []), ...b.teams.flatMap((t) => t.members)])].map(
    (p) => p.name,
  ),
).size

export default function WhosWhoPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Who's who"
        subtitle="ACDRI's team: leadership, department heads and the people behind every facility and support service."
      >
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          <Stat label="Team" value={`${Math.floor(peopleCount / 10) * 10}+`} note="professionals" />
          <Stat label="Accreditation" value={site.accreditation.iso} />
          <Stat label="Testing" value="NABL-accredited" note={site.accreditation.nabl} />
        </div>
      </PageHero>

      {/* The organisational chart: Managing Director at the root, the AGM,
          Finance and HR & Admin heads reporting to that one card below —
          a hierarchy, not a flat roster, so it keeps a connecting line
          between the two levels. The fan-out horizontal line only draws at
          the `lg` (true 3-in-a-row) breakpoint: at 2 columns or 1 column,
          precisely centring it over every card's own column stops being
          possible without the exact column math breaking on the next
          breakpoint down, and the stacked order already reads as a
          hierarchy on its own there (requirement: mobile stacks with
          "a clear hierarchy", not necessarily a drawn line). */}
      <Section tone="white">
        {/* Both `h2` and `p` get a global `max-width` (28ch / 66ch) with no
            auto margins — `text-center` alone only centres each element's
            text inside its own now-narrower-than-the-section box, which
            still sits flush left. `mx-auto` centres the box itself. */}
        <h2 className="mx-auto mt-3 text-center">Our Leadership</h2>
        <p className="mx-auto mt-2 text-center text-ink-700">Meet the people leading our organisation.</p>
        <div className="mt-12 flex flex-col items-center">
          <div className="w-full max-w-2xl">
            <LeadershipCard person={managingDirector} photo={boardPhotos['shrikrishna-gadgil']} top />
          </div>
          <div aria-hidden="true" className="h-10 w-1 rounded-full bg-brand-400" />
          <div className="relative w-full max-w-6xl">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-0 left-[16.666%] right-[16.666%] h-1 rounded-full bg-brand-400"
            />
            <div className="grid grid-cols-1 gap-8 pt-8 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((person) => (
                <div key={person.name} className="relative">
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute -top-8 left-1/2 h-8 w-1 -translate-x-1/2 rounded-full bg-brand-400"
                  />
                  <LeadershipCard person={person} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* The searchable, department-filterable directory covering everyone
          on this page — a client component (filter/search need state); see
          its own file for the rest of the design reasoning. */}
      <Section tone="white">
        <FullTeamDirectory sections={tableSections} />
      </Section>
    </>
  )
}
