import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { legalNav, logo, site } from '@/content/site'
import { Container } from '@/components/ui/Section'
import { cn } from '@/lib/cn'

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

/** ACDRI's social channels (client feedback item 34). */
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

/** A footer nav link. */
function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-1 text-ink-700 no-underline',
        'hover:text-brand-800 hover:underline underline-offset-4',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 rounded-sm',
      )}
    >
      {children}
    </Link>
  )
}

/**
 * Site footer.
 *
 * Three zones on desktop, in reading order: the logo and copyright; the
 * address, contact details and legal links; then "Follow Us" with the social
 * channels. Stacks to one column below `lg`. Colours and text styles are the
 * site's own.
 */
export function Footer() {
  const { address } = site
  const year = new Date().getFullYear()

  return (
    <footer className="bg-paper-2 border-t border-rule text-ink-700">
      <Container className="py-4 lg:py-5">
        <div className="grid gap-y-5 lg:grid-cols-[1fr_1.4fr_1fr] lg:gap-y-0">
          {/* Logo & copyright */}
          <div className="flex flex-col items-start gap-3 lg:pr-10">
            <Link href="/" className="inline-block" aria-label={`${site.name}: home`}>
              <Image src={logo.src} alt={site.name} width={logo.width} height={logo.height} className="h-14 w-auto sm:h-20" />
            </Link>
            <p className="m-0 text-left text-[16px] leading-snug font-semibold text-ink-700 lg:text-justify lg:[text-align-last:justify]">
              {site.name}
            </p>
          </div>

          {/* Address, contact & legal */}
          <div className="flex flex-col gap-5 lg:px-10">
            <div>
              <div className="flex gap-3">
                <LocationIcon className="size-4.5 shrink-0 mt-0.5 text-brand-600" />
                <address className="not-italic text-[14.5px] leading-snug text-ink-700">
                  {address.lines.join(', ')}
                  <br />
                  {address.city} – {address.postalCode}, {address.region}, {address.country}
                </address>
              </div>

              <div className="mt-2 flex flex-col gap-1.5 text-[14.5px]">
                <div className="flex items-center gap-3">
                  <PhoneIcon className="size-4.5 shrink-0 text-brand-600" />
                  <a href={site.phone.href} className="text-brand-800 font-semibold no-underline hover:underline underline-offset-2">
                    {site.phone.display}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MailIcon className="size-4.5 shrink-0 mt-0.5 text-brand-600" />
                  <div className="min-w-0">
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
                    <a
                      href={`mailto:${site.email.customerSupport}`}
                      className="text-ink-700 no-underline hover:text-brand-800 hover:underline underline-offset-2 break-all"
                    >
                      {site.email.customerSupport}
                    </a>
                  </div>
                </div>
              </div>
            </div>          </div>

          {/* Follow us */}
          <div className="flex flex-col items-start gap-3 lg:pl-10">
            <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1.5 p-0 text-[14px] sm:gap-x-4">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href}>{item.label}</FooterLink>
                </li>
              ))}
            </ul>
            <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-ink-500">Follow Us</span>
            <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <SocialLinks />
              <p className="m-0 text-[14px] text-ink-500">
                © {year} {site.name}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  )
}
