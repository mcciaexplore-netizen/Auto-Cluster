import { announcedExhibitions, type AnnouncedExhibition } from '@/content/announced-exhibitions'
import type { ErpEvent, EventWhen } from './erp-events'
import { eventKind } from './events-view'

const VENUE = 'Exhibition Centre'

/** Today's `YYYY-MM-DD` in India, where the shows are held. */
export function indiaToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now)
}

function timing(show: AnnouncedExhibition, today: string): ErpEvent['timing'] {
  if (show.endDate < today) return 'past'
  return show.startDate <= today ? 'today' : 'upcoming'
}

function toEvent(show: AnnouncedExhibition, today: string): ErpEvent {
  const organisedBy = `Organised by ${show.organiser}`
  return {
    slug: show.slug,
    title: show.title,
    category: 'Exhibition',
    summary: `${organisedBy}.`,
    description: null,
    startDate: show.startDate,
    endDate: show.endDate,
    startTime: null,
    endTime: null,
    venue: VENUE,
    address: null,
    posterUrl: null,
    registrationUrl: null,
    price: null,
    status: 'scheduled',
    timing: timing(show, today),
    dateLabel: show.dateLabel,
    timeLabel: '',
    placeLabel: VENUE,
    priceLabel: '',
    cardDate: show.dateLabel,
    // The card has no organiser line of its own; shows have no set times.
    cardTime: organisedBy,
    cardPlace: VENUE,
  }
}

export function findAnnounced(slug: string, today: string = indiaToday()): ErpEvent | null {
  const show = announcedExhibitions.find((item) => item.slug === slug)
  return show ? toEvent(show, today) : null
}

/** The ERP's events with the announced exhibitions merged in, in the feed's order. */
export function withAnnounced(events: ErpEvent[], when: EventWhen, today: string = indiaToday()): ErpEvent[] {
  const taken = new Set(events.filter((e) => eventKind(e) === 'exhibition').map((e) => e.startDate))
  const extra = announcedExhibitions
    .map((show) => toEvent(show, today))
    .filter((e) => (e.timing === 'past') === (when === 'past') && !taken.has(e.startDate))
  const direction = when === 'past' ? -1 : 1
  return [...events, ...extra].sort((a, b) => direction * a.startDate.localeCompare(b.startDate))
}
