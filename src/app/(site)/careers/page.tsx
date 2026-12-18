import type { Metadata } from 'next'
import { site } from '@/content/site'
import { PageHero, Section } from '@/components/ui/Section'
import { EnquiryForm } from '@/components/EnquiryForm'
import { listActiveOpenings } from '@/server/erp-openings'

export const metadata: Metadata = {
  title: 'Careers: Work at Auto Cluster',
  description:
    'Apply for a role at the Auto Cluster Development and Research Institute, Chinchwad, Pune: testing laboratories, the machining facility and venue operations.',
}

/** The openings come from the ERP (Settings > Job openings) on each visit, so a newly published role shows at once. */
export const dynamic = 'force-dynamic'

export default async function CareersPage({ searchParams }: { searchParams: Promise<{ opening?: string | string[] }> }) {
  const openings = await listActiveOpenings()
  // "Apply for this role" links here with ?opening=<ERP id>: the form starts with that role filled in.
  const wanted = (await searchParams).opening
  const chosen = openings.find((o) => o.id === (Array.isArray(wanted) ? wanted[0] : wanted))

  return (
    <>
      <PageHero
        eyebrow="Careers"
        title="Work At Auto Cluster"
        subtitle="Roles across our testing laboratories, machining facility and venue operations, in the Chinchwad–Talegaon–Chakan automotive belt of Pune."
      />

      {openings.length > 0 && (
        <Section tone="white">
          <h2>Current Openings</h2>
          <p className="mt-4 text-ink-700">
            Use Apply For This Role to fill in the form below for that opening, or type any role there for a general
            application.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 list-none m-0 p-0">
            {openings.map((o) => (
              <li key={o.id} className="border border-rule rounded-md bg-white p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[19px] m-0">{o.title}</h3>
                  {o.vacancies && (
                    <span className="shrink-0 font-mono text-[13px] tracking-[0.1em] uppercase text-brand-600">
                      {o.vacancies} {o.vacancies === 1 ? 'opening' : 'openings'}
                    </span>
                  )}
                </div>
                {(o.qualification || o.experience) && (
                  <p className="mt-2.5 text-[16px] text-ink-500 m-0">{[o.qualification, o.experience].filter(Boolean).join(' · ')}</p>
                )}
                <p className="mt-3.5 text-[17px] text-ink-700 m-0">{o.summary}</p>
                <a href={`?opening=${encodeURIComponent(o.id)}#apply`} className="mt-3.5 inline-block text-[16px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4">
                  Apply for this role →
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section tone="white">
        <h2>What You'd Be Part Of</h2>
        <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <li>
            <h3 className="text-[18px] mb-1.5">NABL-Accredited Testing Labs</h3>
            <p className="text-ink-700 m-0">
              Environmental and rubber &amp; polymer labs working to{' '}
              {site.accreditation.nabl}.
            </p>
          </li>
          <li>
            <h3 className="text-[18px] mb-1.5">A Working Machining Facility</h3>
            <p className="text-ink-700 m-0">
              VMC machining, wire EDM, laser cutting and 3D printing producing real parts for
              regional manufacturers.
            </p>
          </li>
          <li>
            <h3 className="text-[18px] mb-1.5">Exhibition &amp; Training Venues</h3>
            <p className="text-ink-700 m-0">
              An exhibition centre, auditorium and training halls that host industry events
              through the year.
            </p>
          </li>
          <li>
            <h3 className="text-[18px] mb-1.5">A Govt.-Promoted Institute</h3>
            <p className="text-ink-700 m-0">
              Backed by the Ministry of Commerce and Industry, PCMC, the Government of
              Maharashtra and MCCIA.
            </p>
          </li>
        </ul>
      </Section>

      <Section id="apply">
        <h2>Apply At Auto Cluster</h2>
        <p className="mt-4 text-ink-700">
          Applying for one of the roles above? Enter its title in "Role you're applying for"
          below. Don't see a fit? This also works as an open application: tell us the role
          you're interested in and attach your résumé, and it reaches our HR team directly.
          Students, fresh graduates and working professionals are all welcome to apply.
        </p>
        {/* Left-aligned, not `mx-auto` - see the same fix on /contact for why:
            the page runs edge to edge, so a centred wrapper here floats away
            from the heading above it on anything wider than ~1600px. */}
        <div className="mt-8 max-w-[680px]">
          <EnquiryForm key={chosen?.id ?? 'general'} lockedServiceId="careers" opening={chosen ? { id: chosen.id, title: chosen.title } : undefined} />
        </div>
      </Section>

      <Section tone="white">
        <h2 className="text-[23px]">After You Apply</h2>
        <ol className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3 list-none m-0 p-0">
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="font-mono text-[13px] tracking-[0.14em] uppercase text-brand-600">
              Step 1
            </span>
            <p className="mt-2.5 text-[17px] text-ink-700 m-0">
              You get an emailed acknowledgement with a reference number, straight away.
            </p>
          </li>
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="font-mono text-[13px] tracking-[0.14em] uppercase text-brand-600">
              Step 2
            </span>
            <p className="mt-2.5 text-[17px] text-ink-700 m-0">
              Our HR team reviews it against current and upcoming openings in that area.
            </p>
          </li>
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="font-mono text-[13px] tracking-[0.14em] uppercase text-brand-600">
              Step 3
            </span>
            <p className="mt-2.5 text-[17px] text-ink-700 m-0">
              If there's a fit, we call or email you to take it further. We keep applications
              on file for future openings too.
            </p>
          </li>
        </ol>
        <p className="mt-6 text-[15.5px] text-ink-500">
          Questions in the meantime? Call{' '}
          <a href={site.phone.href} className="text-brand-800">
            {site.phone.display}
          </a>{' '}
          or email{' '}
          <a href={`mailto:${site.email.customerSupport}`} className="text-brand-800">
            {site.email.customerSupport}
          </a>
          .
        </p>
      </Section>
    </>
  )
}
