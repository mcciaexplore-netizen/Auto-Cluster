/**
 * ACDRI's organizational chart.
 *
 * Source: ACDRI's own "ORG Chart.xlsx" (Sheet1, drawn as a shape-based chart
 * rather than a cell grid). Reporting lines below are taken only from that
 * sheet's own connector lines and department-alias mailboxes (e.g.
 * `rplhod@`, `rpthod@` identify the two cross-department heads) — never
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
  /** The leadership member this branch reports to, by name — see `leadership`. */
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
          { name: 'Mr. Aditya Masare', title: 'Executive', email: 'accounts1@autoclusterpune.org', phone: '9145001383' },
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
 * Job titles for the facility-page "Meet the team" rosters (`facilities.ts`
 * `team` arrays), keyed by the exact name string as it appears there — those
 * arrays carry the live site's own name spellings (e.g. "Pramod dhade",
 * "Shambhji Khetmali"), which don't always match this org chart's spelling
 * of the same person (e.g. "Mr. Pramod Dhade", "Mr. Sambhaji Khetmalis") or
 * the 2024 chart it was drawn from.
 *
 * Only names resolved with confidence are listed here. A roster name left
 * out (e.g. "Gajanan Wadkar", "Pritam Patil", "Priyanka Pawar", "Rohit
 * Raserao", "Digvijay Jagtap") doesn't appear in the org chart at all, so it
 * keeps the honest "Designation pending" fallback rather than a guess.
 */
export const facilityTeamTitles: Record<string, string> = {
  'Amit Desai': leadership[0].title,
  'Kiran Gojare': 'Manager, Head of RPT / PPF / Design',
  'Sagar Shemane': 'Asst. Manager',
  'Pramod dhade': 'Technician',
  'Parag Patil': 'Jr. Technician',
  'Shivanand Kokulwar': 'Technician',
  'Suresh Dalavi': 'Asst. Manager',
  'Sandeep Mohite': 'Technician',
  'Shambhji Khetmali': 'Technician',
  'Raj Shenvi': 'Assistant Manager',
  'Abhilash Dhamanskar': 'Technician',
  'Mohit Kakade': 'Technician',
  'Popat Kaitke': 'Jr. Technician',
  'Prabhakar Bansod': 'Technician',
  'Abhijit Shinde': 'Asst. Manager',
  'Prathamesh Phansekar': 'Sr. Manager, Head of RPL / ENV / EV',
  'Prashant Patil': 'Technician',
  'Jayesh Wagh': 'Technician',
  'Geetali Deshpande': 'Sr. Technician',
  'Supriya Sattigeri': 'Sr. Technician',
  'Vrushali Thete': 'Jr. Technician',
  'Swapnil Adagale': 'Technician',
  'Awadhoot Mahadik': 'Jr. Technician',
}

/**
 * Named contact per public-facing department, for the Contact page's "Who
 * handles what" list. Mapped from this same org chart — each entry is the
 * person who actually owns that department's mailbox, not a guess:
 * `testing`/`ev` to the RPL/ENV/EV head, `prototyping` to the RPT/PPF/Design
 * head, `venue` to BDCO (the commercial-operations team that handles hall
 * hire enquiries), `training` to Skill Development, `careers` to HR, and
 * `general` to the AGM's own business mailbox.
 */
export const departmentContacts: Record<
  'testing' | 'prototyping' | 'ev' | 'venue' | 'training' | 'careers' | 'general',
  OrgPerson
> = {
  testing: branches[0].heads![0],
  prototyping: branches[0].heads![1],
  ev: branches[0].teams.find((t) => t.dept === 'EV: Battery & Cell Testing Lab')!.members[0],
  venue: branches[0].teams.find((t) => t.dept === 'BDCO: Business Development & Commercial Operations')!.members[0],
  training: branches[2].teams.find((t) => t.dept === 'Skill Development')!.members[0],
  careers: leadership[2],
  general: leadership[0],
}
