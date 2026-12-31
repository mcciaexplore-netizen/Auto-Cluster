import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero, Prose, Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { EventPhoto } from '@/components/events/EventCard'
import { EventFacts } from '@/components/events/EventFacts'
import { fetchEvent, fetchEventPageHtml } from '@/lib/erp-events'
import { findAnnounced } from '@/lib/announced-events'

const DESCRIPTION_LIMIT = 160

/** An announced exhibition is not in the ERP, so the ERP is not asked about it. */
async function loadEvent(slug: string): ReturnType<typeof fetchEvent> {
  const announced = findAnnounced(slug)
  return announced ? { status: 'ok', data: announced } : fetchEvent(slug)
}

interface EventPageProps {
  params: Promise<{ slug: string }>
}

function shorten(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length <= DESCRIPTION_LIMIT ? flat : `${flat.slice(0, DESCRIPTION_LIMIT - 1).trimEnd()}…`
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params
  const result = await loadEvent(slug)
  if (result.status !== 'ok') return {}

  const event = result.data
  const body = event.summary ?? event.description
  const description = body ? shorten(body) : `${event.title} at the Auto Cluster Exhibition Centre, Chinchwad, Pune.`
  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: event.title,
      description,
      type: 'website',
      ...(event.posterUrl && { images: [{ url: event.posterUrl, alt: event.title }] }),
    },
    twitter: { card: event.posterUrl ? 'summary_large_image' : 'summary' },
  }
}

function BackLink() {
  return (
    <Link href="/events" className="inline-flex min-h-11 items-center text-[15px]">
      ← Back to all events
    </Link>
  )
}

/** Plain paragraphs from the event's description, for events staff gave no page of their own. */
function descriptionParagraphs(description: string | null): string[] {
  return (description ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { slug } = await params
  const [eventResult, pageResult] = await Promise.all([
    loadEvent(slug),
    findAnnounced(slug) ? Promise.resolve({ status: 'not-found' as const }) : fetchEventPageHtml(slug),
  ])

  if (eventResult.status === 'not-found') notFound()

  if (eventResult.status === 'error') {
    return (
      <Section tone="white">
        <div className="rounded-md border border-rule bg-paper-2 p-6 text-ink-700">
          <p className="m-0">This event could not be loaded right now. Please try again in a few minutes.</p>
        </div>
        <div className="mt-4">
          <BackLink />
        </div>
      </Section>
    )
  }

  const event = eventResult.data
  const registrationUrl = event.status === 'scheduled' ? event.registrationUrl : null
  const paragraphs = descriptionParagraphs(event.description)

  return (
    <>
      <PageHero eyebrow={event.category ?? 'Event'} title={event.title} compact />

      <Section tone="white">
        <div className="grid items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
          {/* Left column: the facts at a glance, and the way to sign up. It
              comes first so a phone shows date, time and place before the
              long text, and it stays in view on a wide screen. */}
          <aside aria-label="Event details" className="flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)]">
              <h2 className="m-0 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-600">
                Event details
              </h2>
              <div className="mt-4">
                <EventFacts event={event} />
              </div>
              {registrationUrl && (
                <ButtonLink href={registrationUrl} target="_blank" rel="noopener noreferrer" className="mt-5 w-full">
                  Register now
                </ButtonLink>
              )}
            </div>
            <BackLink />
          </aside>

          <article className="min-w-0 rounded-lg border border-rule bg-white p-5 shadow-[var(--shadow-card)] md:p-8">
            {event.status === 'cancelled' && (
              <p
                className="m-0 mb-5 rounded-md border border-error/30 bg-error/10 px-4 py-3 font-medium text-error"
                role="status"
              >
                This event has been cancelled.
              </p>
            )}
            {event.posterUrl && (
              <div className="mx-auto w-full max-w-2xl">
                <EventPhoto event={event} priority sizes="(min-width: 768px) 672px, 100vw" />
              </div>
            )}
            {event.summary && (
              <p className="m-0 mt-6 text-[18px] leading-relaxed text-ink-900">{event.summary}</p>
            )}
            {pageResult.status === 'ok' ? (
              // Staff-written page. The ERP strips scripts, event handlers and
              // unsafe links before publishing, so it is rendered as-is - but
              // only here, inside this container, never into <head>. The
              // utilities keep wide tables and images from forcing the page to
              // scroll sideways on a phone, and restore the spacing, lists and
              // table cells that the site's base styles reset.
              <div
                className="mt-6 max-w-none overflow-x-auto break-words text-[16px] leading-relaxed text-ink-700 [&_img]:h-auto [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_table]:max-w-full [&_td]:py-1.5 [&_td]:pr-4 [&_th]:py-1.5 [&_th]:pr-4 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-6"
                dangerouslySetInnerHTML={{ __html: pageResult.data }}
              />
            ) : (
              paragraphs.length > 0 && (
                <div className="mt-6">
                  <Prose paragraphs={paragraphs} />
                </div>
              )
            )}
            {registrationUrl && (
              <div className="mt-8 flex justify-center border-t border-rule pt-6">
                <ButtonLink href={registrationUrl} target="_blank" rel="noopener noreferrer">
                  Register now
                </ButtonLink>
              </div>
            )}
          </article>
        </div>
      </Section>
    </>
  )
}
