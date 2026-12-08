'use client'

import { useState } from 'react'
import type { Testimonial, TestimonialCategory } from '@/content/testimonials'
import { cn } from '@/lib/cn'

const CATEGORY_STYLES: Record<TestimonialCategory, string> = {
  '3D Printing & RPT': 'bg-sky-50 text-sky-700',
  'Testing Labs': 'bg-emerald-50 text-emerald-700',
  Prototyping: 'bg-violet-50 text-violet-700',
  Incubation: 'bg-amber-50 text-amber-700',
  'Exhibition Centre': 'bg-rose-50 text-rose-700',
  'Academic & CSR': 'bg-indigo-50 text-indigo-700',
  'Machine Shop': 'bg-orange-50 text-orange-700',
  Partnership: 'bg-slate-100 text-slate-700',
}

function initialsOf(name: string): string {
  const words = name.replace(/^(Dr|Mr|Mrs|Ms)\.?\s+/i, '').split(/\s+/).filter(Boolean)
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}

function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-7 shrink-0 text-brand-100" aria-hidden="true">
      <path d="M7.5 6C4.5 6 2 8.5 2 11.5c0 2.8 2.2 5 5 5h.3c-.4 1.5-1.5 2.7-3.3 3.4a1 1 0 0 0 .4 1.9c4.3-.9 6.6-3.9 6.6-7.8V11c0-2.8-1.6-5-3.5-5Zm11 0c-3 0-5.5 2.5-5.5 5.5 0 2.8 2.2 5 5 5h.3c-.4 1.5-1.5 2.7-3.3 3.4a1 1 0 0 0 .4 1.9c4.3-.9 6.6-3.9 6.6-7.8V11c0-2.8-1.6-5-3.5-5Z" />
    </svg>
  )
}

function TestimonialCard({ t }: { t: Testimonial }) {
  const showCompany = t.company.trim().toLowerCase() !== t.name.trim().toLowerCase()

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(16,24,40,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'inline-block rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.04em]',
            CATEGORY_STYLES[t.category],
          )}
        >
          {t.category}
        </span>
        <QuoteIcon />
      </div>
      <p className="mt-4 flex-1 text-[14.5px] leading-relaxed text-ink-700 m-0">
        “{t.quote}”
      </p>
      <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 font-mono text-[12px] font-semibold text-brand-700"
        >
          {initialsOf(t.name)}
        </span>
        <div className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-ink-900">{t.name}</span>
          {t.role && <span className="block text-[12px] text-ink-500">{t.role}</span>}
          {showCompany && <span className="block text-[12px] text-ink-500">{t.company}</span>}
        </div>
      </div>
    </div>
  )
}

const INITIAL_COUNT = 6

export function TestimonialSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const [selected, setSelected] = useState<'All' | TestimonialCategory>('All')
  const [showAll, setShowAll] = useState(false)
  const categories = Array.from(new Set(testimonials.map((t) => t.category)))
  const filtered = selected === 'All' ? testimonials : testimonials.filter((t) => t.category === selected)
  const visible = selected === 'All' && !showAll ? filtered.slice(0, INITIAL_COUNT) : filtered
  const remaining = filtered.length - visible.length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter testimonials by category">
        <button
          type="button"
          role="tab"
          aria-selected={selected === 'All'}
          onClick={() => {
            setSelected('All')
            setShowAll(false)
          }}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer border',
            selected === 'All'
              ? 'bg-brand-600 text-white border-brand-600'
              : 'bg-white text-ink-700 border-rule hover:border-brand-400',
          )}
        >
          All ({testimonials.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selected === cat}
            onClick={() => {
              setSelected(cat)
              setShowAll(false)
            }}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer border',
              selected === cat
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-ink-700 border-rule hover:border-brand-400',
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((t, i) => (
          <TestimonialCard key={`${t.name}-${t.company}-${i}`} t={t} />
        ))}
      </div>

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mx-auto rounded-full border border-rule bg-white px-5 py-2 text-[13px] font-medium text-ink-700 transition-colors cursor-pointer hover:border-brand-400"
        >
          Show all ({remaining} more)
        </button>
      )}
    </div>
  )
}
