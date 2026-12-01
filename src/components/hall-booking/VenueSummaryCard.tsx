import Image from 'next/image'
import { formatRupees, type HallRateLine } from '@/content/rates'
import type { ImageRef } from '@/lib/types'

export interface VenueSummaryInfo {
  roomType: string
  summary: string
  facilities: string[]
  rates: HallRateLine[]
}

/** The venue card above the calendar — real data only, from the same `hallInfo` the old flat card used. */
export function VenueSummaryCard({ info, photo }: { info: VenueSummaryInfo; photo?: ImageRef }) {
  return (
    <div className="overflow-hidden rounded-lg border border-rule bg-white shadow-[var(--shadow-card)]">
      {photo && (
        <div className="relative aspect-[16/9] w-full">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="p-5">
        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-brand-600">{info.roomType}</span>
        <p className="mt-1.5 text-[14px] text-ink-700">{info.summary}</p>

        {info.facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {info.facilities.map((f) => (
              <span key={f} className="font-mono text-[11px] text-ink-700 border border-rule rounded-full px-3 py-1">
                {f}
              </span>
            ))}
          </div>
        )}

        {info.rates.length > 0 && (
          <div className="mt-4 pt-4 border-t border-rule">
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-ink-400">Rates (GST additional)</span>
            <div className={'mt-3 grid gap-4' + (info.rates.length > 1 ? ' sm:grid-cols-2' : '')}>
              {info.rates.map((line) => (
                <div key={line.facility}>
                  {info.rates.length > 1 && (
                    <span className="block text-[13px] font-semibold text-ink-900 mb-1.5">{line.facility}</span>
                  )}
                  <ul className="flex flex-col gap-1 list-none m-0 p-0">
                    {line.tiers.map((t) => (
                      <li key={t.label} className="flex items-baseline justify-between text-[13.5px]">
                        <span className="text-ink-700">{t.label}</span>
                        <span className="font-semibold tabular-nums">{formatRupees(t.rate)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
