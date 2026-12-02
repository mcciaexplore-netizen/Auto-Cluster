import Image from 'next/image'
import Link from 'next/link'
import type { HallRateLine } from '@/content/rates'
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
            <Link
              href="/hall-booking/rate-card"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-800 no-underline hover:underline underline-offset-2"
            >
              View rates on the rate card →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
