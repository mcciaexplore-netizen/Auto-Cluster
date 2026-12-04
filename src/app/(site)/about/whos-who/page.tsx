import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'
import { branches, leadership, managingDirector, type OrgPerson } from '@/content/orgChart'

export const metadata: Metadata = {
  title: "Who's Who — ACDRI",
  description:
    "ACDRI's team, department by department — leadership, department heads and the people behind every facility and support service.",
}

/**
 * One person: bold name (a mailto link where an email exists) and title,
 * no photo. The page otherwise shows no contact details, matching the
 * reference layout (MCCIA's own team page).
 */
function PersonCard({ person }: { person: OrgPerson }) {
  return (
    <div className="flex flex-col items-start text-left">
      <span className="block font-display font-semibold text-[18px] leading-snug text-brand-600">
        {person.email ? (
          <a href={`mailto:${person.email}`} className="no-underline hover:underline underline-offset-2">
            {person.name}
          </a>
        ) : (
          person.name
        )}
      </span>
      <span className="mt-0.5 text-[14.5px] leading-snug text-ink-500">{person.title}</span>
    </div>
  )
}

/**
 * The same person, as one line in a dense multi-column list — used for
 * department rosters instead of `PersonCard`'s grid, since a fixed-width
 * grid cell wastes space on both a one-person department and a long name
 * in a six-column row. `break-inside-avoid` keeps a name and its title from
 * splitting across the column break.
 */
function PersonRow({ person }: { person: OrgPerson }) {
  return (
    <div className="mb-4 break-inside-avoid">
      <span className="font-display font-semibold text-[16px] leading-snug text-brand-600">
        {person.email ? (
          <a href={`mailto:${person.email}`} className="no-underline hover:underline underline-offset-2">
            {person.name}
          </a>
        ) : (
          person.name
        )}
      </span>
      <span className="block text-[14px] leading-snug text-ink-500">{person.title}</span>
    </div>
  )
}

export default function WhosWhoPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Who's who"
        subtitle="ACDRI's team — leadership, department heads and the people behind every facility and support service."
      />

      <Section tone="white">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-400">Leadership</h2>
        <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 list-none m-0 p-0">
          <li>
            <PersonCard person={managingDirector} />
          </li>
          {leadership.map((person) => (
            <li key={person.name}>
              <PersonCard person={person} />
            </li>
          ))}
        </ul>
      </Section>

      {branches.map((branch) => (
        <Section key={branch.branch} tone="white" className="border-t border-rule">
          <h2 className="font-display font-semibold text-[20px] text-ink-900">{branch.branch}</h2>

          {branch.heads && branch.heads.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 list-none m-0 p-0">
              {branch.heads.map((head) => (
                <li key={head.name}>
                  <PersonCard person={head} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col gap-6">
            {branch.teams.map((team) => (
              <div key={team.dept}>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-400">{team.dept}</h3>
                <div className="mt-4 columns-1 sm:columns-2 lg:columns-3 gap-x-10">
                  {team.members.map((member) => (
                    <PersonRow key={member.name} person={member} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </>
  )
}
