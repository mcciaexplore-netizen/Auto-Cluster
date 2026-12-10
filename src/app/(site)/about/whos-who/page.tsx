import type { Metadata } from 'next'
import { PageHero, Section, Stat } from '@/components/ui/Section'
import { branches, leadership, managingDirector, kiranGojarePPF, kiranGojareDesign } from '@/content/orgChart'
import { site } from '@/content/site'
import { boardPhotos } from '@/content/images'
import { FullTeamDirectory, type DirectorySection } from '@/components/people/FullTeamDirectory'
import { LeadershipChart } from '@/components/people/LeadershipChart'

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
 * chips in FullTeamDirectory; `shortLabel` is that chip's own text - the
 * same abbreviation used elsewhere on the site (e.g. the facility pages)
 * rather than the full `title`. `seniorContact` is that department's own
 * senior manager/head (the same person already listed first in `people`)
 * - the fallback phone/email for anyone in the section who has no direct
 * line of their own, rather than fabricating one. */
const tableSections: DirectorySection[] = [
  {
    id: 'rpt',
    title: 'Rapid Prototyping (RPT)',
    shortLabel: 'RPT',
    // The team's own Assistant Manager (its first member), not the
    // department head - the fallback contact for anyone here with no
    // direct line of their own, on request.
    seniorContact: teamOf('Rapid Prototyping (RPT)').members[0],
    people: [amitDesai, kiranGojare, ...teamOf('Rapid Prototyping (RPT)').members],
  },
  {
    id: 'ppf',
    title: 'Prototype Production Facility (PPF)',
    shortLabel: 'PPF',
    seniorContact: teamOf('Prototype Production Facility (PPF)').members[0],
    // `kiranGojarePPF`, not the plain `kiranGojare` (RPT's own email) -
    // she heads three departments behind three different alias mailboxes,
    // on request.
    people: [amitDesai, kiranGojarePPF, ...teamOf('Prototype Production Facility (PPF)').members],
  },
  {
    id: 'design',
    title: 'Design Centre',
    shortLabel: 'Design',
    // Kept as the department head, not this team's own (only) member: she
    // has no phone number of her own, so the head's is the only reason
    // her row shows one at all - switching would silently drop it.
    // `kiranGojareDesign`, not the plain `kiranGojare` (RPT's own email) -
    // see the PPF section above for why.
    seniorContact: kiranGojareDesign,
    people: [amitDesai, kiranGojareDesign, ...teamOf('Design Centre').members],
  },
  {
    id: 'rpl',
    title: 'Rubber & Polymer Lab (RPL)',
    shortLabel: 'RPL',
    seniorContact: teamOf('Rubber & Polymer Lab (RPL)').members[0],
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Rubber & Polymer Lab (RPL)').members],
  },
  {
    id: 'env',
    title: 'Environmental Testing Lab (ENV)',
    shortLabel: 'ENV',
    seniorContact: teamOf('Environmental Testing Lab (ENV)').members[0],
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Environmental Testing Lab (ENV)').members],
  },
  {
    id: 'ev',
    title: 'EV: Battery & Cell Testing Lab',
    shortLabel: 'EV',
    seniorContact: teamOf('EV: Battery & Cell Testing Lab').members[0],
    people: [amitDesai, prathmeshPhansekar, ...teamOf('EV: Battery & Cell Testing Lab').members],
  },
  {
    id: 'purchase-store-maintenance',
    title: 'Purchase / Store / Maintenance',
    shortLabel: 'Purchase',
    seniorContact: teamOf('Purchase / Store / Maintenance').members[0],
    people: [amitDesai, ...teamOf('Purchase / Store / Maintenance').members],
  },
  {
    id: 'bdco',
    title: 'BDCO: Business Development & Commercial Operations',
    shortLabel: 'BDCO',
    seniorContact: teamOf('BDCO: Business Development & Commercial Operations').members[0],
    people: [amitDesai, ...teamOf('BDCO: Business Development & Commercial Operations').members],
  },
  {
    id: 'it',
    title: 'IT',
    shortLabel: 'IT',
    seniorContact: teamOf('IT').members[0],
    people: [eaknathBobade, ...teamOf('IT').members],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    shortLabel: 'Accounts',
    seniorContact: teamOf('Accounts').members[0],
    people: [eaknathBobade, ...teamOf('Accounts').members],
  },
  {
    id: 'hr',
    title: 'HR',
    shortLabel: 'HR',
    seniorContact: teamOf('HR').members[0],
    people: [amolJoshi, ...teamOf('HR').members],
  },
  {
    id: 'admin',
    title: 'Administration',
    shortLabel: 'Admin',
    seniorContact: teamOf('Administration').members[0],
    people: [amolJoshi, ...teamOf('Administration').members],
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    shortLabel: 'Skill Dev',
    seniorContact: teamOf('Skill Development').members[0],
    people: [amolJoshi, ...teamOf('Skill Development').members],
  },
  {
    id: 'incubation',
    title: 'Incubation Centre',
    shortLabel: 'Incubation',
    // Kept as the department head, not this team's own (only) member, for
    // the same reason as Design Centre above: she has no phone number of
    // her own.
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
        title="Who's Who"
        subtitle="ACDRI's team: leadership, department heads and the people behind every facility and support service."
      >
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          <Stat label="Team" value={`${Math.floor(peopleCount / 10) * 10}+`} note="professionals" />
          <Stat label="Accreditation" value={site.accreditation.iso} />
          <Stat label="Testing" value="NABL-accredited" note={site.accreditation.nabl} />
        </div>
      </PageHero>

      {/* The Leadership Team org chart only - the Managing Director and the
          three people who report to them directly. No technicians, no
          assistants, no general staff, and no further level beneath them:
          that full roster is the separate "Full Team Directory" section
          below, not this chart. */}
      <Section tone="white">
        <h2 className="mt-3">Our Leadership</h2>
        <p className="mt-2 text-ink-700">Meet the people leading our organisation.</p>
        <LeadershipChart
          managingDirector={managingDirector}
          managingDirectorPhoto={boardPhotos['shrikrishna-gadgil']}
          leadership={leadership}
        />
      </Section>

      {/* The searchable, department-filterable directory covering everyone
          on this page - a client component (filter/search need state); see
          its own file for the rest of the design reasoning. */}
      <Section tone="white">
        <FullTeamDirectory sections={tableSections} />
      </Section>
    </>
  )
}
