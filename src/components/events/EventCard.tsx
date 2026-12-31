import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ErpEvent } from '@/lib/erp-events'

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true">
      <rect x="3" y="4.5" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M3 8h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

export function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 6v4.2l2.8 1.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PinIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true">
      <path
        d="M10 17s5.5-4.6 5.5-9A5.5 5.5 0 0 0 4.5 8c0 4.4 5.5 9 5.5 9Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

/** The event's photo at 16:9, cropped; a neutral block stands in when staff uploaded none. */
export function EventPhoto({
  event,
  sizes,
  priority = false,
  className = 'rounded-md',
}: {
  event: ErpEvent
  sizes: string
  priority?: boolean
  /** Corner rounding; a card passes none so the photo runs flush to its edges. */
  className?: string
}) {
  return (
    <div className={cn('relative aspect-video overflow-hidden bg-paper-2', className)}>
      {event.posterUrl ? (
        <Image
          src={event.posterUrl}
          alt={event.title}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-brand-400" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" className="size-12 opacity-50">
            <rect x="3" y="4.5" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1" />
            <path d="M3 8h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      )}
      {event.status === 'cancelled' && (
        <span className="absolute left-3 top-3 rounded-sm bg-error px-2.5 py-1 font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white">
          Cancelled
        </span>
      )}
    </div>
  )
}

/**
 * One card in the Events grid: photo, title, tag, date / time / place with the
 * fee on the right, and a full-width Register button. The title link is
 * stretched over the whole card so the card is one target and its accessible
 * name is just the title; Register sits above that layer so it stays its own
 * link. An event with no registration address (or a cancelled one) gets
 * "View details" in the same spot, which keeps every card the same shape.
 */
export function EventCard({ event, priority = false }: { event: ErpEvent; priority?: boolean }) {
  const registrationUrl = event.status === 'scheduled' ? event.registrationUrl : null

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-[var(--shadow-card)] transition-shadow duration-200 focus-within:ring-2 focus-within:ring-brand-600 hover:shadow-[var(--shadow-hover)]">
      <EventPhoto
        event={event}
        priority={priority}
        className="rounded-none"
        sizes="(min-width: 1280px) 28vw, (min-width: 768px) 45vw, 100vw"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="m-0 line-clamp-2 min-h-[3.4rem] font-display text-[19px] font-semibold leading-snug">
          <Link
            href={`/events/${event.slug}`}
            className="text-brand-600 no-underline after:absolute after:inset-0 after:content-[''] hover:text-brand-800"
          >
            {event.title}
          </Link>
        </h3>
        {event.category && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1.5 text-[13px] font-semibold text-white">
            <span aria-hidden="true">★</span>
            {event.category}
          </span>
        )}
        <div className="flex flex-col gap-1 text-[14.5px] text-ink-700">
          {event.cardDate && <p className="m-0 font-semibold text-ink-900">{event.cardDate}</p>}
          {event.cardTime && <p className="m-0 text-left">{event.cardTime}</p>}
          {(event.cardPlace || event.priceLabel) && (
            <div className="flex items-center justify-between gap-3">
              {event.cardPlace ? (
                <span className="flex min-w-0 items-center gap-1.5 font-medium">
                  <PinIcon />
                  <span className="min-w-0">{event.cardPlace}</span>
                </span>
              ) : (
                <span />
              )}
              {event.priceLabel && (
                <span className="shrink-0 text-[16px] font-semibold text-accent-700">{event.priceLabel}</span>
              )}
            </div>
          )}
        </div>
        <div className="relative z-10 mt-auto pt-2">
          {registrationUrl ? (
            <ButtonLink href={registrationUrl} target="_blank" rel="noopener noreferrer" className="w-full">
              Register
            </ButtonLink>
          ) : (
            <ButtonLink href={`/events/${event.slug}`} variant="secondary" className="w-full">
              View details
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  )
}
