import type { Testimonial } from '@/content/testimonials'
import { cn } from '@/lib/cn'
import styles from './TestimonialSlider.module.css'

function TestimonialCard({ t, hidden }: { t: Testimonial; hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className="shrink-0 w-[270px] sm:w-[300px] h-[200px] flex flex-col rounded-lg border border-rule bg-paper-2 p-5 shadow-[var(--shadow-card)]"
    >
      <p className="text-[14.5px] leading-relaxed text-ink-700 m-0 line-clamp-5">“{t.quote}”</p>
      <div className="mt-auto pt-3 border-t border-rule">
        <span className="block text-[14px] font-semibold text-ink-900 truncate">{t.name}</span>
        {t.role && <span className="block text-[12px] text-ink-500 truncate">{t.role}</span>}
        <span className="block text-[12px] text-ink-500 truncate">{t.company}</span>
      </div>
    </div>
  )
}

/**
 * One row of the marquee — `items` rendered twice back to back (the second
 * copy `aria-hidden`, so a screen reader hears each quote once, not twice)
 * and animated exactly half the track's width. That's what makes the loop
 * seamless: the moment the first copy has scrolled fully out of view, the
 * second copy is sitting exactly where the first one started, so there's no
 * jump or gap to paper over.
 */
function MarqueeRow({ items, reverse }: { items: Testimonial[]; reverse?: boolean }) {
  return (
    <div className={styles.rowViewport}>
      <div className={cn(styles.track, reverse && styles.trackReverse)}>
        {items.map((t, i) => (
          <TestimonialCard key={`${t.name}-${t.company}-a${i}`} t={t} />
        ))}
        {items.map((t, i) => (
          <TestimonialCard key={`${t.name}-${t.company}-b${i}`} t={t} hidden />
        ))}
      </div>
    </div>
  )
}

/**
 * All of `testimonials`, in two independently auto-scrolling rows rather
 * than one card stepped through at a time — the full set of client quotes
 * stays visible and skimmable instead of requiring 30 clicks to read.
 *
 * `Math.ceil(total / 2)` splits the set in two (15 + 15 for the current 30,
 * whatever the count becomes later); row 1 is the first half and runs
 * "left to right", row 2 the second half, running the other way, per spec.
 * Both pause on hover (`TestimonialSlider.module.css`) and stop animating
 * entirely under `prefers-reduced-motion`, the same as the rest of the
 * site's motion.
 *
 * No 'use client': the entire effect is CSS (an animation and a :hover
 * pause), so this stays a plain server component.
 */
export function TestimonialSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const mid = Math.ceil(testimonials.length / 2)
  const row1 = testimonials.slice(0, mid)
  const row2 = testimonials.slice(mid)

  return (
    // Full-bleed, not capped to the page's own max-width — the standard
    // "escape the centred container" trick (half-viewport negative margin),
    // so the marquee runs edge to edge like the design calls for, rather
    // than stopping at the Section's own gutter.
    <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen overflow-hidden flex flex-col gap-5">
      <MarqueeRow items={row1} reverse />
      <MarqueeRow items={row2} />
    </div>
  )
}
