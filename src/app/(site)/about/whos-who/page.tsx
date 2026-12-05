import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'
import { branches, leadership, managingDirector, type OrgPerson } from '@/content/orgChart'

export const metadata: Metadata = {
  title: "Who's Who: ACDRI",
  description:
    "ACDRI's team, department by department: leadership, department heads and the people behind every facility and support service.",
}

/**
 * One person, as a bordered card (a mailto link where an email exists).
 * Used throughout the page instead of bare text so a name and title read
 * as one grouped unit, with enough size to be legible from a glance.
 */
function PersonCard({ person }: { person: OrgPerson }) {
  return (
    <div className="h-full flex flex-col items-start text-left border border-rule rounded-md bg-white p-5">
      <span className="font-display font-semibold text-[20px] leading-snug text-brand-600">
        {person.email ? (
          <a href={`mailto:${person.email}`} className="no-underline hover:underline underline-offset-2">
            {person.name}
          </a>
        ) : (
          person.name
        )}
      </span>
      <span className="mt-1 text-[16px] leading-snug text-ink-500">{person.title}</span>
    </div>
  )
}

/**
 * The same person, as a smaller card in a dense roster grid — used for
 * department rosters instead of `PersonCard`'s larger leadership card,
 * since a department can list a dozen members at once.
 */
function PersonRow({ person }: { person: OrgPerson }) {
  return (
    <div className="h-full flex flex-col items-start text-left border border-rule rounded-md bg-white p-4">
      <span className="font-display font-semibold text-[17px] leading-snug text-brand-600">
        {person.email ? (
          <a href={`mailto:${person.email}`} className="no-underline hover:underline underline-offset-2">
            {person.name}
          </a>
        ) : (
          person.name
        )}
      </span>
      <span className="mt-0.5 text-[15px] leading-snug text-ink-500">{person.title}</span>
    </div>
  )
}

export default function WhosWhoPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Who's who"
        subtitle="ACDRI's team: leadership, department heads and the people behind every facility and support service."
      />

      <Section tone="white">
        <h2 className="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-400">Leadership</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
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
          <h2 className="font-display font-semibold text-[24px] text-ink-900">{branch.branch}</h2>

          {branch.heads && branch.heads.length > 0 && (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
              {branch.heads.map((head) => (
                <li key={head.name}>
                  <PersonCard person={head} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col gap-8">
            {branch.teams.map((team) => (
              <div key={team.dept}>
                <h3 className="font-mono text-[13px] uppercase tracking-[0.08em] text-ink-400">{team.dept}</h3>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
                  {team.members.map((member) => (
                    <li key={member.name}>
                      <PersonRow person={member} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </>
  )
}
