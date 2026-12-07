import type { Metadata } from 'next'
import { PageHero, Section, Stat } from '@/components/ui/Section'
import { branches, leadership, managingDirector } from '@/content/orgChart'
import { boardPhotos } from '@/content/images'
import { site } from '@/content/site'
import { PeopleDirectory, type PeopleCategory } from '@/components/people/PeopleDirectory'

export const metadata: Metadata = {
  title: "Who's Who: ACDRI",
  description:
    "ACDRI's team, department by department: leadership, department heads and the people behind every facility and support service.",
}

const technicalOps = branches.find((b) => b.branch === 'Technical Operations')!
const financeIt = branches.find((b) => b.branch === 'Finance & IT')!
const hrAdmin = branches.find((b) => b.branch === 'HR & Admin')!

function teamOf(dept: string) {
  return technicalOps.teams.find((t) => t.dept === dept)!
}

/**
 * Five categories drive both the filter chips and the sections below —
 * chosen over the raw `branches`/`teams` shape so a one-person team (ENV's
 * Abhijeet Shinde, EV's Jayesh Wagh) lands in a shared "Testing Labs"
 * roster instead of sitting alone as its own section, and so a department
 * head (Phansekar, Gojare) reads as the anchor of their group rather than
 * one more card in an undifferentiated row.
 */
const categories: PeopleCategory[] = [
  {
    id: 'leadership',
    label: 'Leadership',
    heading: 'Leadership',
    featured: true,
    groups: [{ dept: '', members: [managingDirector, ...leadership] }],
  },
  {
    id: 'testing',
    label: 'Testing Labs',
    heading: 'Testing labs: RPL, ENV and EV',
    heads: [technicalOps.heads!.find((h) => h.name === 'Mr. Prathmesh Phansekar')!],
    groups: [
      teamOf('Rubber & Polymer Lab (RPL)'),
      teamOf('Environmental Testing Lab (ENV)'),
      teamOf('EV: Battery & Cell Testing Lab'),
    ],
  },
  {
    id: 'prototyping',
    label: 'Prototyping',
    heading: 'Prototyping: RPT and PPF',
    heads: [technicalOps.heads!.find((h) => h.name === 'Ms. Kiran Gojare')!],
    groups: [teamOf('Rapid Prototyping (RPT)'), teamOf('Prototype Production Facility (PPF)')],
  },
  {
    id: 'design',
    label: 'Design',
    heading: 'Design Centre',
    groups: [teamOf('Design Centre')],
  },
  {
    id: 'admin',
    label: 'Admin & Support',
    heading: 'Admin, finance and support teams',
    groups: [
      teamOf('BDCO: Business Development & Commercial Operations'),
      teamOf('Purchase / Store / Maintenance'),
      ...financeIt.teams,
      ...hrAdmin.teams,
    ],
  },
]

const peopleCount = new Set(
  [managingDirector, ...leadership, ...branches.flatMap((b) => [...(b.heads ?? []), ...b.teams.flatMap((t) => t.members)])].map(
    (p) => p.name,
  ),
).size

// Only the Managing Director has a confirmed portrait on file (see
// `boardPhotos` in content/images.ts) — everyone else gets an initials
// avatar until ACDRI supplies more.
const photos = {
  [managingDirector.name]: boardPhotos['shrikrishna-gadgil']!,
}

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

      <Section tone="white">
        <PeopleDirectory categories={categories} photos={photos} />
      </Section>
    </>
  )
}
