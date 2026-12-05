'use client'

import { useState } from 'react'
import type { Testimonial } from '@/content/testimonials'
import { cn } from '@/lib/cn'

/**
 * One testimonial at a time, with prev/next controls and a dot per entry.
 * The achievements page used to lay all of these out as a grid — with the
 * full set of client quotes that reads as a wall of boxes rather than
 * something worth reading, so this steps through them one at a time instead.
 */
export function TestimonialSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0)
  const total = testimonials.length
  const t = testimonials[index]

  const goTo = (next: number) => setIndex((next + total) % total)

  return (
    <div className="mx-auto max-w-[720px]">
      <div className="min-h-[220px] border border-rule rounded-md bg-paper-2 p-8 flex flex-col justify-center">
        <p className="text-[18px] leading-relaxed text-ink-700 m-0">“{t.quote}”</p>
        <div className="mt-6 pt-4 border-t border-rule">
          <span className="block text-[15px] font-semibold text-ink-900">{t.name}</span>
          {t.role && <span className="block text-[13.5px] text-ink-500">{t.role}</span>}
          <span className="block text-[13.5px] text-ink-500">{t.company}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="Previous testimonial"
          className="h-9 w-9 flex items-center justify-center rounded-full border border-rule text-ink-700 hover:bg-paper-2"
        >
          ‹
        </button>

        <span className="font-mono text-[12px] text-ink-400">
          {index + 1} / {total}
        </span>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label="Next testimonial"
          className="h-9 w-9 flex items-center justify-center rounded-full border border-rule text-ink-700 hover:bg-paper-2"
        >
          ›
        </button>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {testimonials.map((item, i) => (
          <button
            key={`${item.name}-${item.company}`}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to testimonial ${i + 1}`}
            aria-current={i === index}
            className={cn(
              'h-2 w-2 rounded-full',
              i === index ? 'bg-brand-600' : 'bg-rule hover:bg-ink-400',
            )}
          />
        ))}
      </div>
    </div>
  )
}
