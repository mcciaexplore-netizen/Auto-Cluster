'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { logo, mainNav, site } from '@/content/site'
import { aboutPhotos, facilityMegaPhotos, venuePhotos } from '@/content/images'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'
import { cn } from '@/lib/cn'
import type { ImageRef, NavItem } from '@/lib/types'

type MegaItem = { label: string; href: string; image?: ImageRef }

/** The slug at the end of a href - `/facilities/design-centre` → `design-centre`. */
function slugFromHref(href: string): string {
  return href.split('/').filter(Boolean).pop() ?? ''
}

function buildMegaItems(
  children: NavItem[],
  imageFor: (child: NavItem) => ImageRef | undefined,
): MegaItem[] {
  return children.map((c) => ({ label: c.label, href: c.href, image: imageFor(c) }))
}

const servicesNav = mainNav.find((i) => i.href === '/services')
const venuesNav = mainNav.find((i) => i.href === '/hall-booking')
const aboutNav = mainNav.find((i) => i.href === '/about')

/* Every child except NABL Scope and the trailing "Equipment catalogue" link
   (neither is its own facility page) - the five equipment facilities plus
   Design Centre, Incubation Centre and Skill Development, on request. The
   latter three have no photo of their own (client feedback items 25, 28,
   29 asked those removed) and so render without an image, same as Hall
   Booking's image-less rows already do (see venuesMegaItems above): the
   panel keeps showing the last real photo instead of going blank, rather
   than dropping the item from the list entirely. */
const servicesMegaItems: MegaItem[] = buildMegaItems(servicesNav?.children ?? [], (c) =>
  facilityMegaPhotos[slugFromHref(c.href)],
).filter((item) => !item.href.endsWith('nabl-scope') && !item.href.endsWith('#equipment'))

/* Every bookable space, not filtered down to only the photographed ones -
   unlike servicesMegaItems. Meeting Room 1/2 and Open Space have no
   photograph yet and render without one, same as "Book a hall" always has. */
const venuesMegaItems: MegaItem[] = buildMegaItems(venuesNav?.children ?? [], (c) =>
  venuePhotos[slugFromHref(c.href)],
)

/* About's children are anchors on one page, not separate destinations, and
   only one has anything to show a picture of. */
const aboutMegaItems: MegaItem[] = buildMegaItems(aboutNav?.children ?? [], (c) => {
  if (c.href.endsWith('#certifications')) return aboutPhotos.isoCertificate
  return undefined
})

const megaMenus: Record<string, { items: MegaItem[]; viewAllLabel: string }> = {
  '/services': { items: servicesMegaItems, viewAllLabel: 'View all services' },
  '/hall-booking': { items: venuesMegaItems, viewAllLabel: 'View all halls' },
  '/about': { items: aboutMegaItems, viewAllLabel: 'View full page' },
}

/** `/services` matches `/services` and `/services/anything`, but `/` only
 *  matches the home page itself - otherwise every route would count as a
 *  match for it. */
function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * Sticky dark header with a two-level mega nav on desktop and a full-screen
 * drawer on mobile.
 *
 * Every item resolves - the `Href` type makes `#` a compile error. Seven
 * navigation items are dead links on the current site.
 */
export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [isStuck, setIsStuck] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navRef = useRef<HTMLElement>(null)

  // A heavier shadow once the page has scrolled past the header's own
  // height - the same "is the bar now floating over content" cue MCCIA's
  // navbar gives, so this header reads the same way while scrolling.
  useEffect(() => {
    function onScroll() {
      setIsStuck(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Closing a mega menu waits 120ms after the pointer leaves it, so moving
  // the mouse diagonally from the link down into the panel below doesn't
  // flash it shut mid-crossing - the same hover-out delay MCCIA's menus use.
  function openMegaMenu(href: string) {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpenMenu(href)
  }
  function closeMegaMenuSoon() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenMenu(null), 120)
  }

  // Escape closes whichever mega menu is open and returns focus to its
  // trigger link, rather than leaving focus stranded inside a now-hidden panel.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape' || !openMenu) return
      const trigger = navRef.current?.querySelector<HTMLAnchorElement>(`a[href="${openMenu}"]`)
      setOpenMenu(null)
      trigger?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [openMenu])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 bg-white text-ink-700 shadow-[0_2px_12px_rgba(0,86,122,0.10)] transition-shadow duration-200',
        isStuck && 'shadow-[0_4px_18px_rgba(0,86,122,0.14)]',
      )}
    >
      {/* A mega-menu panel is a fixed 640px, and whichever direction it opens
          it ends up overlapping real page content - the hero video, in
          particular, is busy and brightly lit, and a plain white panel
          sitting on top of it with no transition between the two reads as
          misplaced rather than as a menu that's deliberately in focus. Dimming
          everything else while one is open is the standard fix: it gives the
          panel a backdrop to visually separate from, wherever it lands. */}
      {openMenu && (
        <div className="fixed inset-0 z-40 bg-ink-900/30" aria-hidden="true" onClick={() => setOpenMenu(null)} />
      )}

      {/* relative z-50: the backdrop above is `fixed inset-0`, which covers the
          whole viewport - this header's own bar included, not just the page
          content behind it. Without an explicit z-index here, the nav's links,
          logo and Enquire button (all z-index:auto) painted *underneath* the
          backdrop's explicit z-40 the moment a menu opened, even though they
          sit later in the DOM - auto doesn't out-stack an explicit value. That
          silently ate every click and hover on the rest of the nav while any
          dropdown was open. z-50 here lifts this whole block above it again. */}
      <Container
        className={cn(
          'relative z-50 flex items-center gap-6 py-5 transition-[padding] duration-200',
          isStuck && 'py-3.5',
        )}
      >
        <Link href="/" className="shrink-0" aria-label={`${site.name}: home`}>
          {/* The masthead sits in a sticky bar on every page, so it is the
              first thing painted. Hot-linking it from the WordPress install
              put a cross-origin round-trip on that critical path.

              Sized by height, not width (h-14 = 56px) - leaves more vertical
              space for page content above the fold than a full-width logo
              would, while still giving the bar enough presence to not read
              as a cramped utility strip. Shrinks one step (h-12) once
              `isStuck`, the same "compact on scroll" most sticky bars do,
              so the saved space isn't only a one-time gain at the top of
              the page. */}
          <Image
            src={logo.src}
            alt={site.name}
            width={logo.width}
            height={logo.height}
            priority
            className={cn('w-auto transition-[height] duration-200', isStuck ? 'h-12' : 'h-14')}
          />
        </Link>

        {/* Desktop nav */}
        {/* `flex-1` on the nav plus `justify-between` on its list, not a
            content-sized cluster: the Container runs edge-to-edge on wide
            viewports (`--page-max: none`), so the nav now stretches to
            fill the whole band between the logo and the Enquire button,
            with its links spread evenly across that space - logo pinned
            left, button pinned right, nav owning everything between.
            `max-w-[900px]` on the nav itself stops that spread from growing
            without bound on an ultra-wide monitor - past 900px the six
            links would otherwise sit so far apart that the bar stops
            reading as one nav.

            `justify-center`, not `justify-end`: with `-end`, every pixel of
            slack between the logo and that 900px cap landed on the left -
            a lopsided gap between the logo and SERVICES, with CONTACT
            crowding the Enquire button on the right. Centered, the same
            slack splits evenly on both sides instead.

            `gap-6`/`text-[15px]` at `lg`, stepping up to `gap-10`/`text-[17px]`
            only at `xl` (1280px): the six links at full size need roughly
            1090px of room - logo, Enquire button and Container padding
            included - which is more than the 1024px viewport that first
            turns this nav on. Without this, 1024–1279px (common laptop and
            iPad-Pro-landscape widths) is exactly where it would overflow. */}
        <nav aria-label="Main" className="hidden lg:flex lg:flex-1 lg:justify-center" ref={navRef}>
          <ul className="flex items-center justify-between gap-6 xl:gap-10 w-full max-w-[900px] list-none m-0 p-0">
            {mainNav.slice(0, 6).map((item) => {
              const mega = megaMenus[item.href]
              const active = isNavItemActive(pathname, item.href)
              return (
                <li
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => mega && openMegaMenu(item.href)}
                  onMouseLeave={() => mega && closeMegaMenuSoon()}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenMenu(null)
                  }}
                >
                  <Link
                    href={item.href}
                    onFocus={() => mega && openMegaMenu(item.href)}
                    aria-haspopup={mega ? 'true' : undefined}
                    aria-expanded={mega ? openMenu === item.href : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      // px-2 -mx-2: room for the open-state tint below without
                      // nudging where each link actually sits in the row - the
                      // negative margin cancels the padding back out spacing-wise.
                      'flex items-center gap-1.5 px-2 -mx-2 py-1.5 rounded-md text-[15px] xl:text-[17px] font-bold uppercase tracking-wide no-underline border-b-2 transition-colors',
                      active
                        ? 'text-brand-600 border-brand-600'
                        : 'text-brand-800 border-transparent hover:text-brand-600',
                      // A plain color change on the trigger wasn't enough of a
                      // cue that THIS is the one whose panel is open, once more
                      // than one dropdown is visible in the row at a glance.
                      mega && openMenu === item.href && 'bg-paper-2',
                    )}
                  >
                    {item.label}
                    {mega && (
                      // An SVG, not the "▾" glyph it replaces - a text character
                      // for an icon renders at a different weight and baseline on
                      // every OS/browser font, never quite centred against the
                      // label next to it. `stroke="currentColor"` picks up the
                      // link's own text color automatically (brand-600 active,
                      // brand-800 otherwise), so no separate color class is
                      // needed for it to match either state.
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 10 6"
                        className={cn(
                          'w-2.5 h-2.5 shrink-0 transition-transform duration-200',
                          openMenu === item.href && 'rotate-180',
                        )}
                      >
                        <path
                          d="M1 1L5 5L9 1"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </svg>
                    )}
                  </Link>

                  {/* Only the active item's panel is ever mounted, so two
                      adjacent 640px-wide panels can never paint over each
                      other mid-transition when the pointer moves quickly
                      between nav items - the previous CSS-only
                      group-hover/group-focus-within toggle left both
                      visible during their 150ms opacity fade. */}
                  {mega && openMenu === item.href && (
                    <NavMegaMenu
                      items={mega.items}
                      viewAllHref={item.href}
                      viewAllLabel={mega.viewAllLabel}
                      onClose={() => setOpenMenu(null)}
                      // ABOUT sits at the right-hand end of the nav row, and the
                      // panel is a fixed 640px wide - anchored to its trigger's
                      // left edge like the others, it ran off the right edge of
                      // the viewport. Anchoring it to the trigger's right edge
                      // instead keeps it fully on-screen.
                      align={item.href === '/about' ? 'right' : 'left'}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <span
            aria-hidden="true"
            className="hidden lg:block text-rule-strong select-none"
          >
            |
          </span>
          {/* sm, not the default md - md's 46px-tall pill sat a couple of
              pixels taller than the 44px logo/toggle row around it. */}
          <ButtonLink href="/contact" size="sm" className="hidden sm:inline-flex">
            Enquire
          </ButtonLink>

          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center size-11 rounded-md border border-rule-strong"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            {/* Three bars that animate into an X, matching MCCIA's header toggle
                rather than swapping between two text glyphs. */}
            <span aria-hidden="true" className="flex flex-col justify-center gap-[5px] w-[22px]">
              <span
                className={cn(
                  'block h-[2px] w-full rounded-full bg-brand-800 transition-transform duration-200',
                  open && 'translate-y-[7px] rotate-45',
                )}
              />
              <span
                className={cn(
                  'block h-[2px] w-full rounded-full bg-brand-800 transition-opacity duration-150',
                  open && 'opacity-0',
                )}
              />
              <span
                className={cn(
                  'block h-[2px] w-full rounded-full bg-brand-800 transition-transform duration-200',
                  open && '-translate-y-[7px] -rotate-45',
                )}
              />
            </span>
          </button>
        </div>
      </Container>

      {/* Mobile drawer */}
      {open && (
        <div
          id="mobile-nav"
          className="lg:hidden border-t border-rule max-h-[75vh] overflow-y-auto"
        >
          <Container className="py-4">
            <nav aria-label="Mobile">
              <ul className="list-none m-0 p-0 flex flex-col">
                {mainNav.map((item) => (
                  <MobileNavItem
                    key={item.href}
                    item={item}
                    active={isNavItemActive(pathname, item.href)}
                    expanded={expanded === item.href}
                    onToggle={() =>
                      setExpanded((cur) => (cur === item.href ? null : item.href))
                    }
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </ul>
            </nav>

            <div className="mt-5 pt-5 border-t border-rule flex flex-col gap-3">
              <ButtonLink href="/contact" onClick={() => setOpen(false)}>
                Send an enquiry
              </ButtonLink>
              <a
                href={site.phone.href}
                className="font-mono text-[14px] text-ink-500 hover:text-brand-800"
              >
                Call {site.phone.display}
              </a>
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}

function MobileNavItem({
  item,
  active,
  expanded,
  onToggle,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  expanded: boolean
  onToggle: () => void
  onNavigate: () => void
}) {
  return (
    <li className="border-b border-rule last:border-b-0">
      <div className="flex items-center">
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'flex-1 py-3.5 text-[16px] no-underline',
            active ? 'font-semibold text-brand-600' : 'text-brand-800',
          )}
        >
          {item.label}
        </Link>
        {item.children && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="size-11 shrink-0 text-ink-500 hover:text-brand-800"
          >
            <span className="sr-only">
              {expanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
            </span>
            {/* The same chevron as the desktop dropdowns above, not a separate
                "›" glyph - one icon style across the whole header instead of
                two. Sits rotated -90° (pointing right, a closed disclosure
                triangle) and turns to point down, matching the desktop
                chevron's own rest state, once expanded. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 10 6"
              className={cn('w-2.5 h-2.5 transition-transform duration-200', expanded ? 'rotate-0' : '-rotate-90')}
            >
              <path
                d="M1 1L5 5L9 1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </button>
        )}
      </div>

      {item.children && expanded && (
        <ul className="list-none m-0 py-2 px-2 mb-2 flex flex-col rounded-md bg-brand-800">
          {item.children.map((child) => (
            <li key={child.href}>
              <Link
                href={child.href}
                onClick={onNavigate}
                className="block px-3 py-2.5 rounded text-[15.5px] text-white/90 no-underline hover:bg-white/10 hover:text-white"
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

/**
 * A navbar item's mega-menu dropdown - every child on the left, the hovered
 * (or focused) one's illustration on the right. Shared by every top-level
 * item that has one; each section supplies its own `items`, built above
 * from whatever imagery actually exists for it.
 *
 * A child with no image (Hall Booking's Meeting Room 1/2, for instance -
 * unlike servicesMegaItems, venuesMegaItems isn't filtered down to only
 * the photographed children) still highlights on hover via plain CSS -
 * but `activeImage` only updates when the hovered child actually has one,
 * so the panel keeps showing the last real image instead of going blank.
 */
function NavMegaMenu({
  items,
  viewAllHref,
  viewAllLabel,
  onClose,
  align = 'left',
}: {
  items: MegaItem[]
  viewAllHref: string
  viewAllLabel: string
  onClose: () => void
  /** Which edge of the trigger the panel's own edge lines up with. */
  align?: 'left' | 'right'
}) {
  const firstWithImage = items.find((i) => i.image) ?? items[0]
  const [activeImage, setActiveImage] = useState(firstWithImage.image)

  // Only the photo pane is React state - which item "looks hovered" is left
  // entirely to Tailwind's :hover/:focus-visible pseudo-classes below, which
  // track the real cursor/focus directly. An earlier version also drove the
  // highlight from this same state (set on mouseenter), and the two could
  // fall out of sync for a frame when the pointer crossed rows quickly,
  // leaving a stray, half-transitioned highlight on a row that wasn't
  // actually under the cursor.
  const handleEnter = (item: MegaItem) => {
    if (item.image) setActiveImage(item.image)
  }

  return (
    // z-50: above the z-40 dimming backdrop in Header, or it would paint
    // underneath that overlay instead of above it.
    <div className={cn('absolute top-full pt-2 w-[640px] z-50', align === 'right' ? 'right-0' : 'left-0')}>
      <div className="flex bg-white rounded-2xl shadow-[0_10px_28px_rgba(0,0,0,0.22)] overflow-hidden">
        <ul className="w-[280px] shrink-0 border-r border-rule p-2 list-none m-0 flex flex-col">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onMouseEnter={() => handleEnter(item)}
                onFocus={() => handleEnter(item)}
                onClick={onClose}
                className="block px-3 py-2 rounded-[10px] text-[16.5px] font-medium text-ink-900 no-underline transition-colors hover:bg-brand-600 hover:text-white focus-visible:bg-brand-600 focus-visible:text-white focus-visible:outline-none"
              >
                {item.label}
              </Link>
            </li>
          ))}

          <li className="mt-1 pt-2 border-t border-rule">
            <Link
              href={viewAllHref}
              onClick={onClose}
              className="block px-3 py-2 text-[14px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
            >
              {viewAllLabel} →
            </Link>
          </li>
        </ul>

        <div className="relative flex-1 min-h-[280px] bg-paper-2">
          {activeImage && (
            <Image
              key={activeImage.src}
              src={activeImage.src}
              alt={activeImage.alt}
              fill
              sizes="360px"
              className="object-contain p-8"
            />
          )}
        </div>
      </div>
    </div>
  )
}
