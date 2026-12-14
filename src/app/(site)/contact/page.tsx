import type { Metadata } from 'next'
import { site } from '@/content/site'
import { departments, departmentLabels } from '@/lib/validation'
import { serviceIdForCategory, serviceIdForDepartment } from '@/content/services'
import { getServiceItem } from '@/content/service-catalog'
import { departmentContacts } from '@/content/orgChart'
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

  const serviceId =
    params.service ??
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
        <h2>Send an Enquiry</h2>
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
        <h2>Address and Contact</h2>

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
            <h3 className="text-solid label mb-3">Postal address</h3>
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
                  className="text-[17px] text-brand-800 no-underline hover:underline"
                >
                  {site.email.marketing}
                </a>
                <a
                  href={`mailto:${site.email.customerSupport}`}
                  className="text-[17px] text-brand-800 no-underline hover:underline"
                >
                  {site.email.customerSupport}
                </a>
              </div>
            </div>
            {/* Client feedback item 34 - ACDRI's social channels, each
                opening in a new tab. */}
            <div>
              <h3 className="text-solid label mb-2">Follow us</h3>
              <div className="flex items-center gap-3">
                <a
                  href={site.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Auto Cluster on LinkedIn"
                  className="flex size-9 items-center justify-center rounded-full border border-rule text-brand-800 no-underline hover:border-brand-400 hover:text-brand-600"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
                    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.63 4.75 6.05V21h-4v-5.7c0-1.36-.02-3.1-1.89-3.1-1.9 0-2.19 1.48-2.19 3V21h-4V9Z" />
                  </svg>
                </a>
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Auto Cluster on Instagram"
                  className="flex size-9 items-center justify-center rounded-full border border-rule text-brand-800 no-underline hover:border-brand-400 hover:text-brand-600"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="size-4.5" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href={site.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Auto Cluster on Facebook"
                  className="flex size-9 items-center justify-center rounded-full border border-rule text-brand-800 no-underline hover:border-brand-400 hover:text-brand-600"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
                    <path d="M14 22v-8h2.7l.4-3.3H14V8.4c0-.96.27-1.6 1.65-1.6H17V3.84C16.7 3.8 15.7 3.7 14.5 3.7c-2.47 0-4.16 1.5-4.16 4.27V10.7H7.6V14h2.74v8H14Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-solid label mb-3">Find us</h3>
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
        {/* flex-wrap, not tile-grid: 7 departments don't divide evenly into
            tile-grid's fixed column count, which left the trailing row's
            empty tracks as a wide blank gap. grow fills a short row; centre
            it once grow hits the width cap below. */}
        <ul className="mt-5 flex flex-wrap justify-center gap-3 list-none m-0 p-0">
          {departments.map((d) => {
            const contact = departmentContacts[d]
            return (
              <li
                key={d}
                className="grow basis-[13rem] max-w-[17rem] border border-rule rounded-md bg-white p-4"
              >
                <span className="block font-display font-semibold text-[16px] text-brand-600">
                  {departmentLabels[d]}
                </span>
                <span className="block mt-2 text-[14.5px] text-ink-900">{contact.name}</span>
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="block mt-0.5 text-[14px] text-brand-800 no-underline hover:underline"
                  >
                    {contact.email}
                  </a>
                )}
                {contact.phone && (
                  <a
                    href={`tel:+91${contact.phone}`}
                    className="block mt-0.5 text-[14px] text-brand-800 no-underline hover:underline"
                  >
                    {contact.phone}
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}
