import type { Metadata } from 'next'
import { PageHero, Section, Stat } from '@/components/ui/Section'
import { branches, leadership, managingDirector, type OrgPerson } from '@/content/orgChart'
import { site } from '@/content/site'
import { boardPhotos } from '@/content/images'
import { PersonList } from '@/components/people/PeopleDirectory'
import { stripHonorific } from '@/lib/people'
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

/** One neutral bar colour for every department now (no longer one of three
 * branch colours) — with 14 sections, a same-coloured header reads as "one
 * consistent directory" rather than drawing attention to which of three
 * hues each one happens to be. The branch is still marked, just more
 * quietly: only the left-edge stripe down each section's rows still
 * changes colour by branch, so the grouping is still there to notice, not
 * the first thing competing for attention down the page. */
const BAR_CLASS = 'bg-brand-800'
const TECH_OPS_EDGE = 'border-l-brand-600'
const FINANCE_IT_EDGE = 'border-l-accent-700'
const HR_ADMIN_EDGE = 'border-l-ink-400'

/** Every department at ACDRI, broken out on its own rather than grouped
 * under its branch, in the order asked for. `id` anchors the jump-nav
 * chips above the table to each section; `shortLabel` is that chip's own
 * text — the same abbreviation used elsewhere on the site (e.g. the
 * facility pages) rather than the full `title`, so 14 chips wrap into a
 * tight grid instead of a few per ragged row. `seniorContact` is that
 * department's own senior manager/head (the same person already listed
 * first in `people`) — used below as the fallback phone/email for anyone
 * in the section who has no direct line of their own, rather than
 * fabricating one. */
const tableSections: {
  id: string
  title: string
  shortLabel: string
  people: OrgPerson[]
  barClassName: string
  edgeClassName: string
  seniorContact: OrgPerson
}[] = [
  {
    id: 'rpt',
    title: 'Rapid Prototyping (RPT)',
    shortLabel: 'RPT',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Rapid Prototyping (RPT)').members],
  },
  {
    id: 'ppf',
    title: 'Prototype Production Facility (PPF)',
    shortLabel: 'PPF',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Prototype Production Facility (PPF)').members],
  },
  {
    id: 'design',
    title: 'Design Centre',
    shortLabel: 'Design',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: kiranGojare,
    people: [amitDesai, kiranGojare, ...teamOf('Design Centre').members],
  },
  {
    id: 'rpl',
    title: 'Rubber & Polymer Lab (RPL)',
    shortLabel: 'RPL',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Rubber & Polymer Lab (RPL)').members],
  },
  {
    id: 'env',
    title: 'Environmental Testing Lab (ENV)',
    shortLabel: 'ENV',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('Environmental Testing Lab (ENV)').members],
  },
  {
    id: 'ev',
    title: 'EV: Battery & Cell Testing Lab',
    shortLabel: 'EV',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: prathmeshPhansekar,
    people: [amitDesai, prathmeshPhansekar, ...teamOf('EV: Battery & Cell Testing Lab').members],
  },
  {
    id: 'purchase-store-maintenance',
    title: 'Purchase / Store / Maintenance',
    shortLabel: 'Purchase',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: amitDesai,
    people: [amitDesai, ...teamOf('Purchase / Store / Maintenance').members],
  },
  {
    id: 'bdco',
    title: 'BDCO: Business Development & Commercial Operations',
    shortLabel: 'BDCO',
    barClassName: BAR_CLASS,
    edgeClassName: TECH_OPS_EDGE,
    seniorContact: amitDesai,
    people: [amitDesai, ...teamOf('BDCO: Business Development & Commercial Operations').members],
  },
  {
    id: 'it',
    title: 'IT',
    shortLabel: 'IT',
    barClassName: BAR_CLASS,
    edgeClassName: FINANCE_IT_EDGE,
    seniorContact: eaknathBobade,
    people: [eaknathBobade, ...teamOf('IT').members],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    shortLabel: 'Accounts',
    barClassName: BAR_CLASS,
    edgeClassName: FINANCE_IT_EDGE,
    seniorContact: eaknathBobade,
    people: [eaknathBobade, ...teamOf('Accounts').members],
  },
  {
    id: 'hr',
    title: 'HR',
    shortLabel: 'HR',
    barClassName: BAR_CLASS,
    edgeClassName: HR_ADMIN_EDGE,
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('HR').members],
  },
  {
    id: 'admin',
    title: 'Administration',
    shortLabel: 'Admin',
    barClassName: BAR_CLASS,
    edgeClassName: HR_ADMIN_EDGE,
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('Administration').members],
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    shortLabel: 'Skill Dev',
    barClassName: BAR_CLASS,
    edgeClassName: HR_ADMIN_EDGE,
    seniorContact: amolJoshi,
    people: [amolJoshi, ...teamOf('Skill Development').members],
  },
  {
    id: 'incubation',
    title: 'Incubation Centre',
    shortLabel: 'Incubation',
    barClassName: BAR_CLASS,
    edgeClassName: HR_ADMIN_EDGE,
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

      {/* A tree, not a row in the table below: the Managing Director →
          AGM/Finance/HR reporting line reads as a hierarchy, not a flat
          roster, so it gets the same connector-line treatment as the
          reference org chart. Each node reuses PersonList (already a
          bordered card) rather than a bespoke card, so name/title/phone/email
          formatting stays identical to every other roster on this page. */}
      <Section tone="white">
        <h2>Leadership</h2>
        <p className="mt-4 text-ink-700 max-w-[66ch]">
          The reporting line from the Managing Director to the AGM, Finance and HR &amp; Admin
          heads.
        </p>
        <div className="mt-16 flex flex-col items-center">
          <div className="w-full max-w-xl md:w-[34rem] md:max-w-none">
            <PersonList
              people={[managingDirector]}
              photos={{ [managingDirector.name]: boardPhotos['shrikrishna-gadgil']! }}
              avatarSize="lg"
              // Brand-coloured, not the children's neutral ring — the one
              // visual cue (beyond size/position) that this card is the top
              // of the hierarchy, not just another node in the row below.
              className="ring-2 ring-brand-600"
            />
          </div>
          <div aria-hidden="true" className="h-16 w-px bg-rule-strong" />
          <div className="relative w-full md:w-fit">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 left-52 right-52 h-px bg-rule-strong"
            />
            <div className="flex flex-col items-center gap-14 md:flex-row md:items-start md:gap-24">
              {leadership.map((person) => (
                <div key={person.name} className="w-full max-w-xl md:w-[26rem]">
                  <div aria-hidden="true" className="h-16 w-px bg-rule-strong mx-auto" />
                  <PersonList people={[person]} avatarSize="lg" className="ring-2 ring-rule-strong" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* A single table, not another set of cards — the tree above already
          shows the Leadership slice of this same data a different way; this
          is the Name / Designation / Contact list, covering everyone, in
          the banded-header style of the reference directory supplied — one
          header bar per department (same colour on every one — see
          tableSections' BAR_CLASS comment), with a left-edge stripe down
          its rows that still changes colour by branch, so a department
          reads as its own block, and its branch is still visible, once
          you've scrolled past the bar itself. With 14 sections, a jump-nav
          row of chips lets you skip straight to one instead of scrolling.
          Below sm, each row drops the table grid and stacks
          Name / Designation / Contact, since three columns of a
          4-column-equivalent table get too cramped on a phone width.
          No Address column, unlike that reference: this data has none per
          person (only the institute's own address, already on the Contact
          page), and none is invented here. */}
      <Section tone="white">
        <h2>Full Team Directory</h2>
        <p className="mt-4 text-ink-700 max-w-[66ch]">
          Every name on this page, grouped by department: designation, phone and email.
        </p>
        <nav aria-label="Jump to department" className="mt-6 flex flex-wrap gap-2">
          {tableSections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              title={section.title}
              className="font-mono text-[12px] uppercase tracking-[0.08em] rounded-full border border-rule px-4 py-2 text-ink-600 no-underline transition-colors hover:border-brand-400 hover:text-brand-600"
            >
              {section.shortLabel}
            </a>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-6">
          {tableSections.map((section) => (
            <div
              key={section.id}
              id={section.id}
              className="overflow-hidden rounded-md border border-rule scroll-mt-[calc(var(--header-h)+1rem)]"
            >
              <div className={cn('px-4 py-2.5 font-mono text-[12.5px] font-semibold uppercase tracking-[0.08em] text-white', section.barClassName)}>
                {section.title}
              </div>
              <table className="w-full table-fixed border-collapse text-[14.5px] max-sm:table-auto">
                <colgroup>
                  <col className="w-[28%]" />
                  <col className="w-[32%]" />
                  <col className="w-[40%]" />
                </colgroup>
                <thead className="max-sm:hidden">
                  <tr className="bg-brand-50 text-left">
                    <th className="px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-brand-700">Name</th>
                    <th className="px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-brand-700">
                      Designation
                    </th>
                    <th className="px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-brand-700">
                      Contact
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {section.people.map((person) => {
                    // No direct line of their own (mostly technicians/jr.
                    // technicians, per the org chart) — route through the
                    // department's own senior contact instead of a bare
                    // "—", labelled so it reads as "reach them via," not as
                    // a number invented for this person.
                    const phone = person.phone ?? section.seniorContact.phone
                    const email = person.email ?? section.seniorContact.email
                    const borrowed = !person.phone || !person.email
                    return (
                      <tr
                        key={person.name}
                        className={cn(
                          'border-t border-rule border-l-4 transition-colors hover:bg-brand-50 max-sm:flex max-sm:flex-col max-sm:gap-1.5 max-sm:py-3',
                          section.edgeClassName,
                        )}
                      >
                        <td className="px-4 py-3 align-top font-display font-semibold text-ink-900 max-sm:block max-sm:px-4 max-sm:py-0">
                          {stripHonorific(person.name)}
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-500 max-sm:block max-sm:px-4 max-sm:py-0">
                          {person.title}
                        </td>
                        <td className="px-4 py-3 align-top max-sm:block max-sm:px-4 max-sm:py-0">
                          {phone || email ? (
                            <div className="flex flex-col gap-1">
                              {phone && (
                                <a
                                  href={`tel:${phone}`}
                                  className="flex items-center gap-2 text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
                                >
                                  <PhoneIcon />
                                  {phone}
                                </a>
                              )}
                              {email && (
                                <a
                                  href={`mailto:${email}`}
                                  className="flex items-center gap-2 text-[13.5px] text-ink-600 no-underline hover:text-brand-600"
                                >
                                  <MailIcon />
                                  <span className="break-all">{email}</span>
                                </a>
                              )}
                              {borrowed && (
                                <span className="text-[11px] text-ink-400">
                                  via {stripHonorific(section.seniorContact.name)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-ink-400">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
