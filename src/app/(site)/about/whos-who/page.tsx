import type { Metadata } from 'next'
import { PageHero, Section } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: "Who's Who — ACDRI",
  description:
    'The department-wise contact directory for the Auto Cluster Development and Research Institute, Chinchwad, Pune.',
}

// Roster per ACDRI's own "RESPONSIBLE PERSONS DATA.pdf" — a flat department
// contact directory, not a photo roster, so it renders as a table rather
// than the board-of-directors page's photo grid.
const directory = [
  { dept: 'Rapid Prototyping (RPT)', person: 'Mr. Raj Shenavi', hod: 'Ms. Kiran Gojre', email: 'rpt@autoclusterpune.org', phone: '8669637004' },
  { dept: 'Prototype Production Facility (PPF)', person: 'Mr. Sagar Shemane', hod: 'Ms. Kiran Gojre', email: 'ppf@autoclusterpune.org', phone: '8669637006' },
  { dept: 'Prototype Production Facility (PPF)', person: 'Mr. Suresh Dalvi', hod: 'Ms. Kiran Gojre', email: 'ppf@autoclusterpune.org', phone: '7709456252' },
  { dept: 'Design Centre', person: 'Ms. Sweety Naykodi', hod: 'Ms. Kiran Gojre', email: 'design@autoclusterpune.org', phone: undefined },
  { dept: 'Environmental Testing Lab (ENV)', person: 'Mr. Abhijeet Shinde', hod: 'Mr. Prathamesh Phansekar', email: 'env@autoclusterpune.org', phone: '7507460985' },
  { dept: 'Rubber & Polymer Lab (RPL)', person: 'Mrs. Geetali Deshpande', hod: 'Mr. Prathamesh Phansekar', email: 'polymer@autoclusterpune.org', phone: '8669637010' },
  { dept: 'EV Testing Lab', person: 'Mr. Jayesh Wagh', hod: 'Mr. Prathamesh Phansekar', email: 'ev@autoclusterpune.org', phone: '8446705783' },
  { dept: 'Administration', person: 'Mr. Ram Tekale', hod: 'Mr. Amol Joshi', email: 'admin2@autoclusterpune.org', phone: '8669637012' },
  { dept: 'Incubation Centre', person: 'Mrs. Priyanka Gupta', hod: 'Mr. Amol Joshi', email: 'incubation@autoclusterpune.org', phone: undefined },
  { dept: 'Skill Development', person: 'Mrs. Deepti Deshpande', hod: 'Mr. Amol Joshi', email: 'skill@autoclusterpune.org', phone: '9145001380' },
  { dept: 'Customer Support', person: 'Mrs. Supriya Sattigeri', hod: undefined, email: 'customersupport@autoclusterpune.org', phone: '8669637008' },
]

export default function WhosWhoPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Who's who"
        subtitle="The department-wise contact directory for Auto Cluster's facilities and support teams."
      />

      <Section tone="white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <caption className="sr-only">Department contact directory</caption>
            <thead>
              <tr className="border-b border-rule-strong/50">
                <th scope="col" className="py-3 pr-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                  Department
                </th>
                <th scope="col" className="py-3 pr-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                  Responsible person
                </th>
                <th scope="col" className="py-3 pr-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                  Head of department
                </th>
                <th scope="col" className="py-3 pr-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                  Email
                </th>
                <th scope="col" className="py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                  Phone
                </th>
              </tr>
            </thead>
            <tbody>
              {directory.map((row, i) => (
                <tr key={`${row.dept}-${row.person}-${i}`} className="border-b border-rule">
                  <td className="py-3 pr-4 text-ink-700">{row.dept}</td>
                  <td className="py-3 pr-4 font-semibold text-ink-900">{row.person}</td>
                  <td className="py-3 pr-4 text-ink-700">{row.hod ?? '—'}</td>
                  <td className="py-3 pr-4">
                    <a
                      href={`mailto:${row.email}`}
                      className="text-brand-800 no-underline hover:underline underline-offset-2 break-all"
                    >
                      {row.email}
                    </a>
                  </td>
                  <td className="py-3 text-ink-700">
                    {row.phone ? <a href={`tel:${row.phone}`} className="no-underline hover:underline">{row.phone}</a> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
