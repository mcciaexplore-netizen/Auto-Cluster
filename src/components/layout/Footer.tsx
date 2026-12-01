import Image from 'next/image'
import Link from 'next/link'
import { legalNav, logo, mainNav, site } from '@/content/site'
import { Container } from '@/components/ui/Section'

/** The top-level site sections — same 6 entries the desktop header bar shows (mainNav.slice(0,6)), Contact excluded since it's in its own column. */
const exploreNav = mainNav.slice(0, 6)

const quickLinks = [
  { label: 'Testing Labs', href: '/services/environmental-testing' },
  { label: 'Prototyping', href: '/services/prototype-production-facility' },
  { label: 'Book a Hall', href: '/hall-booking/book' },
  { label: 'Send an Enquiry', href: '/contact' },
]

/**
 * Three-column site footer:
 * - Left: brand mark, tagline, and NABL / ISO accreditations
 * - Middle: Explore navigation and quick service/action links
 * - Right: address with Google Maps directions, labelled contact channels, and enquiry link
 * Followed by the legal links and copyright bar.
 */
export function Footer() {
  const { address } = site
  const year = new Date().getFullYear()

  return (
    <footer className="bg-paper-2 border-t border-rule text-ink-700">
      <Container className="py-10 lg:py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.2fr] sm:items-start">
          {/* Left: Brand & Accreditation */}
          <div className="flex flex-col items-start gap-3">
            <Link href="/" className="inline-block" aria-label={`${site.name} — home`}>
              <Image
                src={logo.src}
                alt={site.name}
                width={logo.width}
                height={logo.height}
                className="h-12 w-auto"
              />
            </Link>
            <p className="text-[13.5px] leading-relaxed text-ink-700 m-0 max-w-[36ch]">
              {site.tagline}
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded border border-rule bg-white px-2.5 py-1 font-mono text-[10.5px] tracking-[0.05em] text-brand-700">
                {site.accreditation.nabl}
              </span>
              <span className="inline-flex items-center rounded border border-rule bg-white px-2.5 py-1 font-mono text-[10.5px] tracking-[0.05em] text-brand-700">
                {site.accreditation.iso}
              </span>
            </div>
          </div>

          {/* Middle: Explore & Quick Links */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h2 className="text-solid font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-brand-400 mb-3">
                Explore
              </h2>
              <ul className="list-none m-0 p-0 flex flex-col gap-2 text-[13.5px]">
                {exploreNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-700 no-underline hover:text-brand-800 hover:underline underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-solid font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-brand-400 mb-3">
                Quick links
              </h2>
              <ul className="list-none m-0 p-0 flex flex-col gap-2 text-[13.5px]">
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-700 no-underline hover:text-brand-800 hover:underline underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Contact */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h2 className="text-solid font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-brand-400 mb-3">
              Contact
            </h2>
            <address className="not-italic text-[13.5px] leading-snug text-ink-700">
              {address.organisation}
              <br />
              {address.lines.join(', ')}
              <br />
              {address.city} – {address.postalCode}, {address.region}, {address.country}
            </address>

            <a
              href={address.mapsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[13px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
            >
              Get directions →
            </a>

            <dl className="mt-4 flex flex-col gap-1.5 text-[13.5px] m-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-500">
                  Phone:
                </dt>
                <dd className="m-0">
                  <a
                    href={site.phone.href}
                    className="text-brand-800 font-semibold no-underline hover:underline"
                  >
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-500">
                  General / Marketing:
                </dt>
                <dd className="m-0">
                  <a
                    href={`mailto:${site.email.marketing}`}
                    className="text-ink-700 no-underline hover:text-brand-800 hover:underline"
                  >
                    {site.email.marketing}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-500">
                  Support:
                </dt>
                <dd className="m-0">
                  <a
                    href={`mailto:${site.email.customerSupport}`}
                    className="text-ink-700 no-underline hover:text-brand-800 hover:underline"
                  >
                    {site.email.customerSupport}
                  </a>
                </dd>
              </div>
            </dl>

            <Link
              href="/contact"
              className="mt-3 inline-block text-[13px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
            >
              Send an enquiry →
            </Link>
          </div>
        </div>

        {/* Legal & copyright row */}
        <nav
          aria-label="Legal"
          className="mt-6 pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
        >
          <ul className="list-none m-0 p-0 flex flex-wrap gap-x-5 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[12.5px] text-ink-500 no-underline hover:text-brand-800 hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="m-0 max-w-none text-[12.5px] text-ink-500">
            © {year} {site.name}
          </p>
        </nav>
      </Container>
    </footer>
  )
}
