/**
 * Exhibitions announced for 2027 that are not yet entered in the ERP.
 *
 * TEMPORARY: the ERP is the source of truth for events. Once a show is entered
 * there, delete it from this list. Until then, an ERP exhibition starting on
 * the same day replaces the entry here, so it is never listed twice.
 */
export interface AnnouncedExhibition {
  slug: string
  title: string
  organiser: string
  /** `YYYY-MM-DD`, India dates. */
  startDate: string
  endDate: string
  dateLabel: string
}

export const announcedExhibitions: readonly AnnouncedExhibition[] = [
  {
    slug: 'bharat-defence-expo-2027',
    title: 'Bharat Defence Expo',
    organiser: 'Crestal Exibitions Private Limited',
    startDate: '2027-01-06',
    endDate: '2027-01-08',
    dateLabel: '6 – 8 January 2027',
  },
  {
    slug: 'electronics-expo-2027',
    title: 'Electronics Expo',
    organiser: 'EFY Enterprises Private Limited',
    startDate: '2027-01-21',
    endDate: '2027-01-23',
    dateLabel: '21 – 23 January 2027',
  },
  {
    slug: 'fire-safety-security-exhibition-2027',
    title: 'Fire Safety & Security Products & Services Exhibition',
    organiser: 'Exponomics Events Private Limited',
    startDate: '2027-01-29',
    endDate: '2027-01-31',
    dateLabel: '29 – 31 January 2027',
  },
  {
    slug: 'erp-software-exhibition-2027',
    title: 'Enterprise Resource Planning & Software Exhibition',
    organiser: 'Exponomics Events Private Limited',
    startDate: '2027-02-04',
    endDate: '2027-02-06',
    dateLabel: '4 – 6 February 2027',
  },
  {
    slug: 'jewellery-expo-2027',
    title: 'Jewellery Expo',
    organiser: 'Stylus India',
    startDate: '2027-02-26',
    endDate: '2027-02-28',
    dateLabel: '26 – 28 February 2027',
  },
]
