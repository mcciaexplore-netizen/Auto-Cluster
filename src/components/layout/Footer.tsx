import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { legalNav, logo, mainNav, site } from '@/content/site'
import { Container } from '@/components/ui/Section'
import { cn } from '@/lib/cn'

/** The top-level site sections - same 6 entries the desktop header bar shows (mainNav.slice(0,6)), Contact excluded since it's in its own column. */
const exploreNav = mainNav.slice(0, 6)

const quickLinks = [
  { label: 'Testing Labs', href: '/services/environmental-testing' },
  { label: 'Prototyping', href: '/services/prototype-production-facility' },
  { label: 'Book A Hall', href: '/hall-booking/book' },
  { label: 'Send An Enquiry', href: '/contact' },
]

const iconCommon = {
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  'aria-hidden': true as const,
}
const iconStroke = {
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function LocationIcon({ className }: { className?: string }) {
  return (
    <svg {...iconCommon} className={className}>
      <path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21Z" {...iconStroke} />
      <circle cx="12" cy="9.5" r="2.4" {...iconStroke} />
    </svg>
  )
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg {...iconCommon} className={className}>
      <path
        d="M7 4h2.5l1.2 4-2 1.3a9.5 9.5 0 0 0 5 5l1.3-2 4 1.2V16a2 2 0 0 1-2.2 2A15 15 0 0 1 5 5.2 2 2 0 0 1 7 4Z"
        {...iconStroke}
      />
    </svg>
  )
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg {...iconCommon} className={className}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" {...iconStroke} />
      <path d="m4.5 7 7 5.2L18.5 7" {...iconStroke} />
    </svg>
  )
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg {...iconCommon} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" {...iconStroke} />
    </svg>
  )
}

/** ACDRI's social channels (client feedback item 34) - moved here from the
 * Contact page's own "Follow us" block so they show on every page, not just
 * /contact. */
function SocialLinks() {
  return (
    <div className="flex items-center gap-3">
      <a
        href={site.social.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Auto Cluster on LinkedIn"
        className="flex size-9 items-center justify-center rounded-full border border-rule-strong/50 bg-white text-brand-800 no-underline transition-colors hover:border-brand-600 hover:text-brand-600"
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
        className="flex size-9 items-center justify-center rounded-full border border-rule-strong/50 bg-white text-brand-800 no-underline transition-colors hover:border-brand-600 hover:text-brand-600"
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
        className="flex size-9 items-center justify-center rounded-full border border-rule-strong/50 bg-white text-brand-800 no-underline transition-colors hover:border-brand-600 hover:text-brand-600"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4.5" aria-hidden="true">
          <path d="M14 22v-8h2.7l.4-3.3H14V8.4c0-.96.27-1.6 1.65-1.6H17V3.84C16.7 3.8 15.7 3.7 14.5 3.7c-2.47 0-4.16 1.5-4.16 4.27V10.7H7.6V14h2.74v8H14Z" />
        </svg>
      </a>
    </div>
  )
}

/** A compact accreditation badge - a small check mark plus the certification label. */
function CertBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-white px-3.5 py-1.5 font-mono text-[13.5px] tracking-[0.05em] text-brand-700">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-3 shrink-0 text-accent-700">
        <path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </span>
  )
}

/** A nav column heading - small, uppercase, deep-teal label with restrained tracking. */
function ColumnHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-solid font-mono text-[15px] font-semibold tracking-[0.14em] uppercase text-brand-800 mb-3">
      {children}
    </h2>
  )
}

/** A footer nav link. `arrow` adds the quiet directional-arrow hover used by Quick Links. */
function FooterLink({ href, children, arrow }: { href: string; children: ReactNode; arrow?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        'group/link inline-flex items-center gap-1 text-ink-700 no-underline',
        'hover:text-brand-800 focus-visible:text-brand-800',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 rounded-sm',
      )}
    >
      {children}
      {arrow && (
        <ArrowIcon className="size-3.5 shrink-0 -translate-x-1 opacity-0 transition-[transform,opacity] duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100 motion-reduce:transition-none" />
      )}
    </Link>
  )
}

/** A small pill-style CTA for "Get directions" / "Send an enquiry" - lighter than a full Button, but still a clear call to action. */
function FooterCta({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  const className =
    'inline-flex items-center gap-2.5 rounded-full border border-rule-strong/50 bg-white px-4 py-2 ' +
    'text-[14px] font-semibold text-brand-800 no-underline transition-colors duration-150 ' +
    'hover:border-brand-600 hover:bg-brand-50 ' +
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600'
  const content = (
    <>
      {children}
      <ArrowIcon className="size-3.5 shrink-0" />
    </>
  )
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  )
}

/**
 * Site footer.
 *
 * A CTA strip ("Planning an event…") sits above the four-column body -
 * Brand, Explore, Quick links, Contact - followed by a legal/copyright bar.
 * All existing links, contact destinations and certifications are unchanged;
 * only the presentation (hierarchy, icons, hover states) is new.
 */
export function Footer() {
  const { address } = site
  const year = new Date().getFullYear()

  return (
    <footer className="bg-paper-2 border-t border-rule text-ink-700">
      {/* py-5/lg:py-6, not the old py-5.5/lg:py-6.5: every text size in this
          footer went up a notch on request, without changing the footer's
          overall height - trimming a little padding and a few of the
          internal gaps below is what pays for the extra line-height. */}
      <Container className="py-5 lg:py-6">
        <div className="grid gap-x-5.5 gap-y-5.5 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.85fr_0.9fr_1.05fr]">
          {/* Brand & Accreditation */}
          <div className="flex flex-col items-start gap-3 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block" aria-label={`${site.name}: home`}>
              <Image
                src={logo.src}
                alt={site.name}
                width={logo.width}
                height={logo.height}
                className="h-14 w-auto"
              />
            </Link>
            <p className="text-[16px] leading-relaxed text-ink-600 m-0 max-w-[36ch]">{site.tagline}</p>
            <div className="flex flex-wrap gap-3">
              <CertBadge label={site.accreditation.nabl} />
              <CertBadge label={site.accreditation.iso} />
            </div>
            <div>
              <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-ink-500 mb-2">
                Follow Us
              </span>
              <SocialLinks />
            </div>
          </div>

          {/* Explore */}
          <div>
            <ColumnHeading>Explore</ColumnHeading>
            <ul className="list-none m-0 p-0 flex flex-col gap-2.5 text-[16px]">
              {exploreNav.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href}>{item.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <ColumnHeading>Quick Links</ColumnHeading>
            <ul className="list-none m-0 p-0 flex flex-col gap-2.5 text-[16px]">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href} arrow>
                    {item.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-1">
            <ColumnHeading>Contact</ColumnHeading>

            <div className="flex gap-3">
              <LocationIcon className="size-4.5 shrink-0 mt-0.5 text-brand-600" />
              <div className="min-w-0">
                <address className="not-italic text-[14.5px] leading-snug text-ink-700">
                  {address.organisation}
                  <br />
                  {address.lines.join(', ')}
                  <br />
                  {address.city} – {address.postalCode}, {address.region}, {address.country}
                </address>
                <div className="mt-2">
                  <FooterCta href={address.mapsShareUrl} external>
                    Get Directions
                  </FooterCta>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-col gap-2 text-[14.5px]">
              <div className="flex items-center gap-3">
                <PhoneIcon className="size-4.5 shrink-0 text-brand-600" />
                <a href={site.phone.href} className="text-brand-800 font-semibold no-underline hover:underline underline-offset-2">
                  {site.phone.display}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MailIcon className="size-4.5 shrink-0 mt-0.5 text-brand-600" />
                <div className="min-w-0">
                  <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-ink-500">
                    General / Marketing
                  </span>
                  <a
                    href={`mailto:${site.email.marketing}`}
                    className="text-ink-700 no-underline hover:text-brand-800 hover:underline underline-offset-2 break-all"
                  >
                    {site.email.marketing}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MailIcon className="size-4.5 shrink-0 mt-0.5 text-brand-600" />
                <div className="min-w-0">
                  <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-ink-500">
                    Support
                  </span>
                  <a
                    href={`mailto:${site.email.customerSupport}`}
                    className="text-ink-700 no-underline hover:text-brand-800 hover:underline underline-offset-2 break-all"
                  >
                    {site.email.customerSupport}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & copyright row */}
        <nav
          aria-label="Legal"
          className="mt-4 pt-3.5 border-t border-rule flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <ul className="list-none m-0 p-0 flex flex-wrap gap-x-4.5 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[14px] text-ink-500 no-underline hover:text-brand-800 hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="m-0 max-w-none text-[14px] text-ink-500">
            © {year} {site.name}
          </p>
        </nav>
      </Container>
    </footer>
  )
}
