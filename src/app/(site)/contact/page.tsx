import type { Metadata } from 'next'
import { site } from '@/content/site'
import { departmentLabels } from '@/lib/validation'
import { getService, serviceIdForCategory, serviceIdForDepartment } from '@/content/services'
import { getServiceItem } from '@/content/service-catalog'
import { departmentContacts, environmentalTestingContact } from '@/content/orgChart'
import { PageHero, Section } from '@/components/ui/Section'
import { EnquiryForm } from '@/components/EnquiryForm'
import { cn } from '@/lib/cn'

export const metadata: Metadata = {
  title: 'Contact: Testing, Prototyping & Venue Enquiries',
  description:
    'Contact Auto Cluster Development and Research Institute, H-Block, Plot No. C-181, Chinchwad East, Pune 411 019. Phone +91 20 6633 3700.',
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; department?: string; machine?: string; facility?: string }>
}) {
  const params = await searchParams
  const { address } = site

  // `?machine=` and `?facility=` both resolve against the one merged
  // catalogue now - the slugs never collide, so either param name reaches
  // the right record regardless of which kind it actually is.
  const resolved = params.machine
    ? getServiceItem(params.machine)
    : params.facility
      ? getServiceItem(params.facility)
      : undefined

  // `resolved?.slug` first: a facility like Incubation Centre, Venue Hire,
  // Training or Careers has no equipment `category` to map through
  // serviceIdForCategory - but its own slug already is the service id, so
  // checking it directly is what actually resolves those (?facility=
  // incubation-centre was previously falling through everything to
  // 'general').
  const serviceId =
    params.service ??
    (resolved?.slug ? getService(resolved.slug)?.id : undefined) ??
    serviceIdForCategory(resolved?.category) ??
    (params.department ? serviceIdForDepartment(params.department) : undefined) ??
    'general'

  const subject = params.machine
    ? `Enquiry about ${params.machine.replace(/-/g, ' ')}`
    : params.facility
      ? `Enquiry about ${params.facility.replace(/-/g, ' ')}`
      : ''

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact Auto Cluster"
        subtitle="Chinchwad East, on the Mumbai–Pune Road. Call us, email us, or send an enquiry and it will reach the team that can answer it."
      />

      <Section tone="white">
        <h2>Send An Enquiry</h2>
        <p className="mt-4 text-ink-700">
          One form for every department. We store your enquiry, route it to the right team
          and send you an acknowledgement.
        </p>
        {/* Left-aligned, not `mx-auto` - the page itself runs edge to edge
            with no max width (see --page-max in globals.css), so a centred
            wrapper here floated the form away from the "Send an enquiry"
            heading above it on anything wider than ~1600px, with the gap
            growing to hundreds of pixels on an ultrawide monitor. Starting
            flush with the heading's own left edge instead keeps the two
            reading as one block regardless of viewport width.

            Only the machine-scoped case still caps its own width - that
            layout has no sidebar to absorb extra space, so an uncapped form
            would just stretch its inputs. The full picker+form layout below
            caps the form internally (EnquiryForm's own grid columns) and
            lets the picker fill whatever width is left instead. */}
        <div className={cn('mt-8', params.machine && 'max-w-[680px]')}>
          <EnquiryForm
            defaultServiceId={serviceId}
            defaultSubject={subject}
            categoryPicker={Boolean(params.machine)}
          />
        </div>
      </Section>

      <Section compact>
        <h2>Address And Contact</h2>

        {/* One text style throughout - 16px, the body sans - rather than
            the address, the phone (previously font-mono) and the emails
            each carrying their own size. Colour is the only thing that
            still varies: ink-900 for the address (not a link), brand-800
            for phone/email (are links), which is a real distinction worth
            keeping rather than a leftover inconsistency. */}
        {/* `items-start`: a grid row's cells stretch to the tallest one by
            default. The map's own box was that tallest cell - 4:3, so
            noticeably taller than the two text columns' natural height -
            which stretched the address/phone/email columns down with it and
            left visible blank space under their actual content. Left to its
            own height instead, each column is only as tall as it needs. */}
        <div className="mt-5 grid gap-8 items-start md:grid-cols-3">
          <div>
            <h3 className="text-solid label mb-3">Postal Address</h3>
            <address className="not-italic text-[17px] leading-relaxed text-ink-900">
              {address.organisation}
              <br />
              {address.lines.join(', ')}
              <br />
              {address.city} – {address.postalCode}
              <br />
              {address.region}, {address.country}
            </address>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <h3 className="text-solid label mb-2">Phone</h3>
              <a
                href={site.phone.href}
                className="text-[17px] text-brand-800 no-underline hover:underline"
              >
                {site.phone.display}
              </a>
            </div>
            <div>
              <h3 className="text-solid label mb-2">Email</h3>
              <div className="flex flex-col gap-1.5">
                <a
                  href={`mailto:${site.email.marketing}`}
                  className="break-all text-[17px] text-brand-800 no-underline hover:underline"
                >
                  {site.email.marketing}
                </a>
                <a
                  href={`mailto:${site.email.customerSupport}`}
                  className="break-all text-[17px] text-brand-800 no-underline hover:underline"
                >
                  {site.email.customerSupport}
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-solid label mb-3">Find Us</h3>
            <div className="rounded-md overflow-hidden border border-rule aspect-[2/1]">
              <iframe
                src={address.mapsEmbedSrc}
                title={`Map showing ${address.organisation}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>
            <a
              href={address.mapsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[17px] text-brand-800 no-underline hover:underline"
            >
              Open in Google Maps ↗
            </a>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <h2 className="text-[23px]">Who Handles What</h2>
        {/* Tile-grid, not flex-wrap: splitting `testing` into two cards
            below brought the total to 9, which now divides evenly into 3
            columns with no trailing-row gap or orphaned last card - the
            flex-wrap workaround this comment used to describe is no longer
            needed.

            `testing` expands into two cards here - Environmental and
            Rubber & polymer are both run by the same RPL/ENV/EV head (see
            orgChart.ts), but readers scanning this list by lab name expect
            each lab to get its own entry rather than one merged "Testing"
            card, so the single department contact is just shown twice.

            Display order is its own explicit list, not `departments` -
            the client asked for this specific reading order (prototyping,
            then the two testing cards, then ev, venue, training,
            incubation, careers, general); `departments` itself is left
            untouched since it still drives the enquiry-form dropdown. */}
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {(
            [
              { key: 'prototyping', label: departmentLabels.prototyping, contact: departmentContacts.prototyping },
              { key: 'rubber-polymer', label: 'Rubber & Polymer Testing', contact: departmentContacts.testing },
              { key: 'environmental', label: 'Environmental Testing', contact: environmentalTestingContact },
              { key: 'ev', label: departmentLabels.ev, contact: departmentContacts.ev },
              { key: 'venue', label: departmentLabels.venue, contact: departmentContacts.venue },
              { key: 'training', label: departmentLabels.training, contact: departmentContacts.training },
              { key: 'incubation', label: departmentLabels.incubation, contact: departmentContacts.incubation },
              { key: 'careers', label: departmentLabels.careers, contact: departmentContacts.careers },
              { key: 'general', label: departmentLabels.general, contact: departmentContacts.general },
            ] as const
          )
            .map(({ key, label, contact }) => (
              <li
                key={key}
                className="border border-rule rounded-md bg-white p-6"
              >
                <span className="block font-display font-semibold text-[19px] text-brand-600">
                  {label}
                </span>
                <span className="block mt-3 text-[17px] text-ink-900">{contact.name}</span>
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="block mt-1 break-all text-[16px] text-brand-800 no-underline hover:underline"
                  >
                    {contact.email}
                  </a>
                )}
                {contact.phone && (
                  <a
                    href={`tel:+91${contact.phone}`}
                    className="block mt-1 text-[16px] text-brand-800 no-underline hover:underline"
                  >
                    {contact.phone}
                  </a>
                )}
              </li>
            ))}
        </ul>
      </Section>
    </>
  )
}
