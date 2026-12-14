import type { Href, NavItem } from '@/lib/types'

/**
 * Sitewide settings, navigation and footer.
 * Becomes the Payload `siteSettings` / `navigation` / `footer` globals.
 */

export const site = {
  name: 'Auto Cluster Development and Research Institute',
  shortName: 'Auto Cluster',
  abbr: 'ACDRI',
  tagline: 'Enabling research, development and prototyping for India’s MSMEs.',

  // `||`, not `??`: an env var set to an empty string on the host still
  // isn't a usable URL, and `??` only falls back on null/undefined - an
  // empty `NEXT_PUBLIC_SITE_URL` passed `??`'s fallback straight through to
  // `new URL(site.url)` in layout.tsx, which threw `ERR_INVALID_URL` and
  // failed the entire build (every page collects root metadata).
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://autoclusterpune.org',

  /** Header phone is `href="#"` today. It is a tel: link everywhere now. */
  phone: {
    display: '+91 20 6633 3700',
    href: 'tel:+912066333700' as Href,
  },

  /**
   * Resolved CONTENT_QUESTIONS.md CQ-07 - ACDRI's own "Website Data" document
   * states the purpose of each address directly: marketing@/marketing2@ are
   * the general contact-page addresses; customersupport@ is where every
   * other department's enquiry form should land; admin2@ is specifically for
   * exhibition, auditorium and training-hall *bookings* (the venue-hire
   * service - see EMAIL_TO_VENUE in .env.example). Department routing lives
   * in src/server/routing.ts.
   */
  email: {
    marketing: 'marketing@autoclusterpune.org',
    marketing2: 'marketing2@autoclusterpune.org',
    customerSupport: 'customersupport@autoclusterpune.org',
    admin2: 'admin2@autoclusterpune.org',
  },

  address: {
    organisation: 'Auto Cluster Development and Research Institute',
    lines: ['H-Block, Plot No. C-181', 'Chinchwad East', 'Mumbai Pune Road'],
    city: 'Pune',
    postalCode: '411 019',
    region: 'Maharashtra',
    country: 'India',
    /**
     * The verified Google Business listing, not a geocoded address string -
     * resolved from the share link to its lat/lng so the embed points at
     * the actual plotted pin rather than whatever a plain-text address
     * search happens to guess.
     */
    mapsShareUrl: 'https://maps.app.goo.gl/5866wKibj3HxcfcMA',
    // `lat,lng(Label)` - not a bare coordinate (didn't reliably plot a
    // marker at every rendered size the responsive embed box ends up at)
    // and not a name search either (matched a nearby hotel instead of us -
    // real risk with a common-word name like "Auto Cluster" this close to
    // other businesses). This pins the exact verified coordinate from the
    // share link, which can't resolve to the wrong place, while still
    // attaching our name so it shows a labelled marker rather than a bare
    // dot.
    mapsEmbedSrc: `https://www.google.com/maps?q=18.6386498,73.8015426(${encodeURIComponent('Auto Cluster Development and Research Institute')})&z=16&output=embed`,
  },

  accreditation: {
    nabl: 'NABL ISO/IEC 17025:2017',
    nablCertificate: 'NABLT0926MH19496',
    iso: 'ISO 9001:2015',
  },

  /** ACDRI's own social channels (client feedback item 34) - linked from the Contact page. */
  social: {
    linkedin: 'https://www.linkedin.com/company/auto-cluster-development-research-institute/',
    instagram: 'https://www.instagram.com/autocluster_pune/',
    facebook: 'https://www.facebook.com/acdrinews/',
  },

  gtmId: process.env.NEXT_PUBLIC_GTM_ID,
} as const

/**
 * Main navigation.
 *
 * Every href resolves. The `Href` type makes `#` a compile error - seven items
 * are dead links on the current site (Facilities, Services, Design Centre,
 * Infrastructure Support, Knowledge Centre, Timeline, Careers), three of which
 * point at pages that already exist and are simply unlinked.
 */
export const mainNav: NavItem[] = [
  {
    label: 'Services',
    href: '/services',
    children: [
      {
        label: 'Prototype Production Facility',
        href: '/services/prototype-production-facility',
        description: 'VMC machining, fixturing, tooling and laser cutting',
      },
      {
        label: 'Rapid Prototyping',
        href: '/services/rapid-prototyping',
        description: 'SLA, SLS, FDM and vacuum casting',
      },
      {
        label: 'Environmental Testing',
        href: '/services/environmental-testing',
        description: 'Thermal shock, salt spray, humidity, water and dust ingress',
      },
      {
        label: 'Rubber & Polymer Testing',
        href: '/services/rubber-polymer-testing',
        description: 'FTIR, TGA, DSC, UTM, ozone and weathering',
      },
      {
        label: 'Battery & Cell Testing Lab',
        href: '/services/battery-cell-testing-lab',
        description: 'NABL-accredited EV cell, module and battery pack testing',
      },
      { label: 'Design Centre', href: '/services/design-centre' },
      { label: 'Incubation Centre', href: '/services/incubation-centre' },
      {
        label: 'Skill Development',
        href: '/services/skill-development',
        description: 'Training programmes for industry employees and students',
      },
      {
        label: 'NABL Scope',
        href: '/services/nabl-scope',
        description: 'Our accredited scope of testing',
      },
      {
        label: 'Equipment catalogue',
        href: '/services#equipment',
        description: '34 machines with full specifications',
      },
    ],
  },
  {
    label: 'Hall Booking',
    href: '/hall-booking',
    children: [
      {
        label: 'Exhibition Centre',
        href: '/hall-booking/exhibition-centre',
        description: '3,000 sq m across two halls, plus open display area',
      },
      {
        label: 'Auditorium',
        href: '/hall-booking/auditorium',
        description: '175 seats, air conditioned, VIP room',
      },
      {
        label: 'Training & Seminar Hall',
        href: '/hall-booking/training-seminar-hall',
        description: 'Seminar halls and a CAD/CAM training centre',
      },
      {
        label: 'Meeting Room 1',
        href: '/hall-booking/meeting-room-1',
        description: '10 seats, centralized AC, screen and whiteboard',
      },
      {
        label: 'Meeting Room 2',
        href: '/hall-booking/meeting-room-2',
        description: '10 seats, centralized AC, screen and whiteboard',
      },
      { label: 'Book a hall', href: '/hall-booking/book' },
    ],
  },
  // The first six entries are the desktop bar (Header.tsx slices to 6);
  // Events/Careers/Achievements sit ahead of About here so that's the order
  // that shows, rather than their position implying more importance than
  // Contact, which still renders in the mobile drawer and footer.
  { label: 'Events', href: '/events' },
  { label: 'Careers', href: '/careers' },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'Overview', href: '/about#overview' },
      { label: 'Certifications', href: '/about#certifications' },
      { label: 'Vision & Mission', href: '/about#vision-mission' },
      { label: 'Board of Directors', href: '/about/board-of-directors' },
      { label: "Who's Who", href: '/about/whos-who' },
      { label: 'Our Achievements', href: '/about/achievements' },
    ],
  },
  { label: 'Contact', href: '/contact' },
]

export const legalNav: NavItem[] = [
  { label: 'Data policy', href: '/legal/privacy-policy' },
  { label: 'Terms and conditions', href: '/legal/terms' },
  { label: 'Accessibility', href: '/legal/accessibility' },
]

/**
 * "Promoted and Supported by". Alt text is written from the caption, not from
 * the filename - the source assets are named `Govt-og-india.png` (sic),
 * `logo-mh.png`, `mccia`.
 *
 * Self-hosted from /public/logos. These were previously hot-linked from the
 * live WordPress install, which cost four cross-origin round-trips to a slow
 * host on every page render - the footer is global. Originals were also 2–4x
 * their display size; they are stored at 2x and served as AVIF/WebP.
 */
export const promoters = [
  {
    caption: 'Ministry of Commerce and Industry, Govt. of India',
    alt: 'Emblem of the Ministry of Commerce and Industry, Government of India',
    src: '/logos/govt-india.png',
    width: 112,
    height: 112,
    url: 'https://commerce.gov.in',
  },
  {
    caption: 'Government of Maharashtra',
    alt: 'Emblem of the Government of Maharashtra',
    src: '/logos/maharashtra.png',
    width: 156,
    height: 112,
    url: 'https://www.maharashtra.gov.in',
  },
  {
    caption: 'Pimpri-Chinchwad Municipal Corporation',
    alt: 'Logo of the Pimpri-Chinchwad Municipal Corporation',
    src: '/logos/pcmc.png',
    width: 156,
    height: 112,
    url: 'https://www.pcmcindia.gov.in',
  },
  {
    caption: 'Mahratta Chamber of Commerce, Industries and Agriculture',
    alt: 'Logo of the Mahratta Chamber of Commerce, Industries and Agriculture',
    src: '/logos/mccia.png',
    // Enlarged on request (client feedback item 2) - was 156x112, same as
    // the other three promoter logos; this one now renders larger than its
    // neighbours in the "Promoted & supported by" strip.
    width: 195,
    height: 140,
    url: 'https://www.mcciapune.com',
  },
]

/** The masthead logo. Self-hosted for the same reason as the promoters.
 *
 * A higher-resolution master supplied directly by the client ("use this
 * logo everywhere"), replacing the earlier Arial-Bold "®" composite - this
 * one carries no trademark mark, matching the file as supplied. Served at
 * its real pixel size (453x239) rather than the old 236x124 so the masthead
 * stays crisp on high-DPI displays; Header/Footer still render it at a
 * fixed CSS height with `w-auto`. */
export const logo = {
  src: '/logos/logo-new-w.png',
  width: 453,
  height: 239,
}

/**
 * Statistics with a verifiable source, and only those.
 *
 * Resolved CONTENT_QUESTIONS.md CQ-57 / CQ-70 - these four figures were
 * supplied by ACDRI directly (superseding an earlier, slightly different
 * set from a draft marketing brief).
 *
 * The customer/project pair is sourced from ACDRI's "ORG Chart.xlsx" (Impact
 * Number sheet) and kept per financial year rather than collapsed into a
 * single lifetime total: FY 2025-26 is closed (a constant, final count),
 * FY 2026-27 is the current year and still accumulating (shown with a "+").
 */
// `fy` groups the two per-year figures into their own card on the homepage
// (see page.tsx) - one card for the closed FY 2025-26, one for the running
// FY 2026-27. Training Participants and Years of Excellence are lifetime
// totals, not tied to either year, so they carry no `fy` and render outside
// the two FY cards instead.
export const credentials = [
  {
    key: 'Customers Served, FY 2025-26',
    // Shown inside the FY 2025-26 card, whose own header already names the
    // year, so the in-card label drops the "FY 2025-26" suffix `key` carries.
    shortLabel: 'Customers Served',
    value: '811',
    note: 'Industries and MSMEs supported, final count for the closed year',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2025-26',
  },
  {
    key: 'Projects Completed, FY 2025-26',
    shortLabel: 'Projects Completed',
    value: '2898',
    note: 'Engineering, testing and development projects, final count for the closed year',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2025-26',
  },
  {
    key: 'Skill Development Training Beneficiary, FY 2025-26',
    shortLabel: 'Skill Dev. Beneficiaries',
    value: '364',
    note: 'Individuals trained and skilled, final count for the closed year',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2025-26',
  },
  {
    key: 'Customers Served, FY 2026-27',
    shortLabel: 'Customers Served',
    value: '533+',
    note: 'Industries and MSMEs supported so far this year, still counting',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2026-27',
  },
  {
    key: 'Projects Completed, FY 2026-27',
    shortLabel: 'Projects Completed',
    value: '1974+',
    note: 'Engineering, testing and development projects so far this year, still counting',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2026-27',
  },
  {
    key: 'Skill Development Training Beneficiary, FY 2026-27',
    shortLabel: 'Skill Dev. Beneficiaries',
    value: '439+',
    note: 'Individuals trained and skilled so far this year, still counting',
    source: 'Provided by ACDRI',
    countUp: true,
    fy: 'FY 2026-27',
  },
  // "Training Participants" (1476+) was removed on request (client feedback
  // item 3) - it duplicated "Skill Dev. Beneficiaries" above, just not
  // split by financial year.
  {
    key: 'Years of Excellence',
    value: '18+',
    note: 'Supporting industrial development',
    source: 'Provided by ACDRI',
    countUp: true,
  },
]
