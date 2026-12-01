import Image from 'next/image'
import Link from 'next/link'
import { legalNav, logo, site } from '@/content/site'
import { Container } from '@/components/ui/Section'

/**
 * Contact block, a legal row and the masthead logo in the bottom-right
 * corner.
 *
 * Replaces the unstyled ~28-link WordPress "Pages" widget dump that sits below
 * the copyright on the current site, exposing both privacy policies and all
 * six orphaned equipment pages.
 */
export function Footer() {
  const { address } = site

  return (
    <footer className="bg-white border-t border-rule text-ink-700">
      <Container className="py-12">
        <div>
          <h2 className="text-solid font-mono text-[11.5px] font-medium tracking-[0.14em] uppercase text-brand-400 mb-4">
            Contact
          </h2>
          <address className="not-italic text-[14.5px] leading-relaxed text-ink-700">
            {address.organisation}
            <br />
            {address.lines.join(', ')}
            <br />
            {address.city} – {address.postalCode}
            <br />
            {address.region}, {address.country}
          </address>

          <div className="mt-4 flex flex-col gap-2 text-[14.5px]">
            <a href={site.phone.href} className="text-brand-800 font-semibold no-underline hover:underline">
              {site.phone.display}
            </a>
            <a
              href={`mailto:${site.email.marketing}`}
              className="text-ink-700 no-underline hover:text-brand-800 hover:underline"
            >
              {site.email.marketing}
            </a>
            <a
              href={`mailto:${site.email.customerSupport}`}
              className="text-ink-700 no-underline hover:text-brand-800 hover:underline"
            >
              {site.email.customerSupport}
            </a>
          </div>
        </div>

        {/* Legal row — the masthead logo sits bottom-right, above the NABL
            reference, so the footer still carries the mark without the
            nav columns that used to anchor it up top. */}
        <nav
          aria-label="Legal"
          className="mt-8 pt-6 border-t border-rule flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
        >
          <ul className="list-none m-0 p-0 flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[13px] text-ink-500 no-underline hover:text-brand-800 hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link href="/" className="flex flex-col items-end gap-2" aria-label={`${site.name} — home`}>
            <Image src={logo.src} alt={site.name} width={logo.width} height={logo.height} className="h-12 w-auto" />
            <span className="font-mono text-[11.5px] tracking-[0.05em] text-brand-400">
              {site.accreditation.nabl}
            </span>
          </Link>
        </nav>
      </Container>
    </footer>
  )
}
