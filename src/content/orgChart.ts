/**
 * ACDRI's organizational chart.
 *
 * Source: ACDRI's own "ORG Chart.xlsx" (Sheet1, drawn as a shape-based chart
 * rather than a cell grid). Reporting lines below are taken only from that
 * sheet's own connector lines and department-alias mailboxes (e.g.
 * `rplhod@`, `rpthod@` identify the two cross-department heads) - never
 * inferred from shape position alone, so a few departments (BDCO, Purchase /
 * Store / Maintenance) are listed without a named head where the sheet
 * itself doesn't draw one.
 */

export interface OrgPerson {
  name: string
  title: string
  email?: string
  phone?: string
}

export interface OrgTeam {
  dept: string
  members: OrgPerson[]
}

export interface OrgBranch {
  branch: string
  /** The leadership member this branch reports to, by name - see `leadership`. */
  reportsTo: string
  heads?: OrgPerson[]
  teams: OrgTeam[]
}

export const managingDirector: OrgPerson = {
  name: 'Mr. Shrikrishna Gadgil',
  title: 'Managing Director',
  email: 'md@autoclusterpune.org',
  phone: '8669637007',
}

/** Reports directly to the Managing Director. */
export const leadership: OrgPerson[] = [
  {
    name: 'Mr. Amit Desai',
    title: 'AGM',
    email: 'business@autoclusterpune.org',
    phone: '8669637011',
  },
  {
    name: 'Mr. Eaknath Bobade',
    title: 'Sr. Manager, Finance',
    email: 'finance@autoclusterpune.org',
    phone: '8669637001',
  },
  {
    name: 'Mr. Amol Joshi',
    title: 'Manager, HR & Admin',
    email: 'hr@autoclusterpune.org',
    phone: '8669602613',
  },
]

export const branches: OrgBranch[] = [
  {
    branch: 'Technical Operations',
    reportsTo: 'Mr. Amit Desai (AGM)',
    heads: [
      {
        name: 'Mr. Prathmesh Phansekar',
        title: 'Sr. Manager, Head of RPL / ENV / EV',
        email: 'rplhod@autoclusterpune.org',
        phone: '9867034122',
      },
      {
        name: 'Ms. Kiran Gojare',
        title: 'Manager, Head of RPT / PPF / Design',
        email: 'rpthod@autoclusterpune.org',
        phone: '9561485287',
      },
    ],
    teams: [
      {
        dept: 'Rapid Prototyping (RPT)',
        members: [
          { name: 'Mr. Raj Shenavi', title: 'Assistant Manager', email: 'rpt@autoclusterpune.org', phone: '8669637005' },
          { name: 'Mr. Abhilash Dhamanskar', title: 'Technician' },
          { name: 'Mr. Mohit Kakade', title: 'Technician' },
          { name: 'Mr. Prabhakar Bansode', title: 'Technician' },
          { name: 'Mr. Popat Kaitake', title: 'Jr. Technician' },
        ],
      },
      {
        dept: 'Prototype Production Facility (PPF)',
        members: [
          { name: 'Mr. Sagar Shemane', title: 'Asst. Manager', email: 'ppf@autoclusterpune.org', phone: '8669637006' },
          { name: 'Mr. Suresh Dalvi', title: 'Asst. Manager', email: 'ppf@autoclusterpune.org', phone: '7709456252' },
          { name: 'Mr. Pramod Dhade', title: 'Technician' },
          { name: 'Mr. Sandip Mohite', title: 'Technician' },
          { name: 'Mr. Shivanand Kokulwar', title: 'Technician' },
          { name: 'Mr. Sambhaji Khetmalis', title: 'Technician' },
          { name: 'Mr. Parag Patil', title: 'Jr. Technician' },
          { name: 'Mr. Saurabh Kumbhar', title: 'Jr. Technician' },
          { name: 'Mr. Nilesh Salunkhe', title: 'Jr. Technician' },
        ],
      },
      {
        dept: 'Design Centre',
        members: [
          { name: 'Ms. Sweety Naykodi', title: 'Design Engineer', email: 'design@autoclusterpune.org' },
        ],
      },
      {
        dept: 'Rubber & Polymer Lab (RPL)',
        members: [
          { name: 'Mrs. Geetali Deshpande', title: 'Sr. Technician', email: 'polymer@autoclusterpune.org', phone: '8669637010' },
          { name: 'Ms. Vrushali Thete', title: 'Jr. Technician' },
          { name: 'Mr. Swapnil Adagale', title: 'Technician' },
          { name: 'Mr. Awdhoot Mahadik', title: 'Jr. Technician' },
          { name: 'Mr. Prashant Patil', title: 'Technician' },
        ],
      },
      {
        dept: 'Environmental Testing Lab (ENV)',
        members: [
          { name: 'Mr. Abhijeet Shinde', title: 'Asst. Manager', email: 'env@autoclusterpune.org', phone: '7507460985' },
        ],
      },
      {
        dept: 'EV: Battery & Cell Testing Lab',
        members: [
          { name: 'Mr. Jayesh Wagh', title: 'Technician', email: 'ev@autoclusterpune.org', phone: '8446705783' },
        ],
      },
      {
        dept: 'BDCO: Business Development & Commercial Operations',
        members: [
          { name: 'Mr. Yogesh Apune', title: 'Asst. Manager', email: 'customersupport@autoclusterpune.org', phone: '8669637004' },
          { name: 'Mrs. Supriya Sattegiri', title: 'Sr. Technician', email: 'customersupport@autoclusterpune.org', phone: '8669637008' },
          { name: 'Mr. Amit Morbale', title: 'Sr. Technician', email: 'customersupport@autoclusterpune.org', phone: '8669637013' },
        ],
      },
      {
        dept: 'Purchase / Store / Maintenance',
        members: [
          { name: 'Mr. Aman Pataliya', title: 'Purchase Executive', email: 'purchase@autoclusterpune.org', phone: '8669637009' },
          { name: 'Mr. Suraj Dabade', title: 'Store Executive', email: 'store@autoclusterpune.org', phone: '9022535213' },
          { name: 'Mr. Rushikesh Tibile', title: 'Maintenance Jr. Technician', email: 'maintenance2@autoclusterpune.org', phone: '8669602614' },
        ],
      },
    ],
  },
  {
    branch: 'Finance & IT',
    reportsTo: 'Mr. Eaknath Bobade (Sr. Manager, Finance)',
    teams: [
      {
        dept: 'Accounts',
        members: [
          { name: 'Mr. Rajesh Javir', title: 'Asst. Manager', email: 'accounts@autoclusterpune.org', phone: '8669637002' },
          { name: 'Mr. Aditya Masare', title: 'Executive', email: 'accounts2@autoclusterpune.org', phone: '9145001383' },
        ],
      },
      {
        dept: 'IT',
        members: [
          { name: 'Mr. Pandurang Khandagale', title: 'Executive', email: 'it@autoclusterpune.org', phone: '9145001381' },
        ],
      },
    ],
  },
  {
    branch: 'HR & Admin',
    reportsTo: 'Mr. Amol Joshi (Manager, HR & Admin)',
    teams: [
      {
        dept: 'HR',
        members: [
          { name: 'Ms. Ishani Kulkarni', title: 'Executive', email: 'hr2@autoclusterpune.org', phone: '8669602615' },
        ],
      },
      {
        dept: 'Administration',
        members: [
          { name: 'Mr. Ram Tekale', title: 'Sr. Technician', email: 'admin@autoclusterpune.org', phone: '8669637012' },
          { name: 'Ms. Bhargavi Kakade', title: 'Executive', email: 'admin2@autoclusterpune.org' },
        ],
      },
      {
        dept: 'Skill Development',
        members: [
          { name: 'Mrs. Deepti Deshpande', title: 'Sr. Executive', email: 'skill@autoclusterpune.org', phone: '9145001380' },
        ],
      },
      {
        dept: 'Incubation Centre',
        members: [
          { name: 'Ms. Priyanka Gupta', title: 'Sr. Executive', email: 'incubation@autoclusterpune.org' },
        ],
      },
    ],
  },
]

/**
 * Which org-chart department (and, where one exists, which head) backs each
 * public facility page's (facilities.ts `slug`) "Meet the team" section.
 * Supersedes that page's own `team` field - a plain name list that only
 * ever carried a designation, resolved by matching the live site's own name
 * spellings (e.g. "Pramod dhade", "Shambhji Khetmali") against this org
 * chart's (e.g. "Mr. Pramod Dhade", "Mr. Sambhaji Khetmalis"), a mapping
 * that broke for any name not resolved with confidence (e.g. "Gajanan
 * Wadkar") - with this org chart's own name + title + email + phone for
 * every member, keyed by department instead.
 */
/** Kiran Gojare heads three departments, each behind its own alias mailbox
 * (rpthod@/ppfhod@/designhod@) - `branches[0].heads![1]` (used directly
 * below for RPT) carries the RPT one; these two variants keep her same
 * name, title and phone, with only the email swapped to match whichever
 * department she's shown as the contact for, so her PPF/Design Centre
 * facility pages (and the Full Team Directory's own per-department
 * sections) don't all show her RPT address regardless of which
 * department they're actually about. */
export const kiranGojarePPF: OrgPerson = { ...branches[0].heads![1], email: 'ppfhod@autoclusterpune.org' }
export const kiranGojareDesign: OrgPerson = { ...branches[0].heads![1], email: 'designhod@autoclusterpune.org' }

const facilityDepartments: Record<string, { head?: OrgPerson; dept: string }> = {
  'prototype-production-facility': { head: kiranGojarePPF, dept: 'Prototype Production Facility (PPF)' },
  'rapid-prototyping': { head: branches[0].heads![1], dept: 'Rapid Prototyping (RPT)' },
  'design-centre': { head: kiranGojareDesign, dept: 'Design Centre' },
  'environmental-testing': { head: branches[0].heads![0], dept: 'Environmental Testing Lab (ENV)' },
  'rubber-polymer-testing': { head: branches[0].heads![0], dept: 'Rubber & Polymer Lab (RPL)' },
  'battery-cell-testing-lab': { head: branches[0].heads![0], dept: 'EV: Battery & Cell Testing Lab' },
  'skill-development': { dept: 'Skill Development' },
  'incubation-centre': { dept: 'Incubation Centre' },
}

/** The head (if this department has one) followed by its team, for one facility page's "Meet the team" section. */
export function teamForFacility(slug: string): OrgPerson[] {
  const entry = facilityDepartments[slug]
  if (!entry) return []
  const members = branches.flatMap((b) => b.teams).find((t) => t.dept === entry.dept)?.members ?? []
  return entry.head ? [entry.head, ...members] : members
}

/** HR & Admin's own manager - the fallback contact for Skill Development and
 * Incubation Centre, the two `facilityDepartments` entries with no head of
 * their own (same reasoning as /about/whos-who's `seniorContact` for those
 * two table sections). */
const amolJoshi = leadership.find((p) => p.name === 'Mr. Amol Joshi')!

/**
 * The contact to fall back to for anyone in this facility's team who has no
 * direct phone or email of their own - the department head where one
 * exists, otherwise `amolJoshi`. Mirrors /about/whos-who's own
 * `seniorContact` per department, so a team member missing their own line
 * shows the same borrowed contact on both pages instead of going blank on
 * one and "via" the right person on the other.
 */
export function facilitySeniorContact(slug: string): OrgPerson | undefined {
  const entry = facilityDepartments[slug]
  if (!entry) return undefined
  return entry.head ?? amolJoshi
}

/**
 * Named contact per public-facing department, for the Contact page's "Who
 * handles what" list. Mapped from this same org chart - each entry is the
 * person who actually owns that department's mailbox, not a guess:
 * `testing`/`ev` to the RPL/ENV/EV head, `prototyping` to the RPT/PPF/Design
 * head, `venue` to BDCO (the commercial-operations team that handles hall
 * hire enquiries), `training` to Skill Development, `careers` to HR, and
 * `general` to the AGM's own business mailbox.
 */
/** ENV's own asst. manager, not the shared RPL/ENV/EV head - for the Contact
 * page's "Who Handles What" list, which splits `testing` into an
 * Environmental card and a Rubber & Polymer card (see contact/page.tsx). */
export const environmentalTestingContact: OrgPerson = branches[0].teams.find(
  (t) => t.dept === 'Environmental Testing Lab (ENV)',
)!.members[0]

export const departmentContacts: Record<
  'testing' | 'prototyping' | 'ev' | 'venue' | 'training' | 'careers' | 'incubation' | 'general',
  OrgPerson
> = {
  testing: branches[0].heads![0],
  prototyping: branches[0].heads![1],
  ev: branches[0].teams.find((t) => t.dept === 'EV: Battery & Cell Testing Lab')!.members[0],
  venue: branches[0].teams.find((t) => t.dept === 'BDCO: Business Development & Commercial Operations')!.members[0],
  training: branches[2].teams.find((t) => t.dept === 'Skill Development')!.members[0],
  careers: leadership[2],
  incubation: branches[2].teams.find((t) => t.dept === 'Incubation Centre')!.members[0],
  general: leadership[0],
}
