import type { Spec } from '@/lib/types'
import { cn } from '@/lib/cn'

/**
 * The specification table — the atomic unit of the whole site.
 *
 * Shows its working. The source material carries real technical errors
 * (`1100 M` of crosshead travel, `6000C` for 600 °C, a chamber listed as 6 mm
 * deep). We correct them and cite the published value beneath, rather than
 * amending silently. See DESIGN_DIRECTION.md §4.
 */

export function SpecTable({
  specs,
  caption,
  className,
}: {
  specs: Spec[]
  caption?: string
  className?: string
}) {
  // A spec table is a reading surface, not a layout that should fill the
  // page. It is two columns; run it to the full 1500px content column and a
  // label ends up half a metre from its value. Capped like prose, and the
  // cap is what keeps the 38% label column a sane width in absolute terms.
  return (
    <div className={cn('overflow-x-auto max-w-[54rem]', className)}>
      <table className="w-full border-collapse text-[17px]">
        {caption && (
          <caption className="font-mono text-[13px] font-medium tracking-[0.14em] uppercase text-ink-400 caption-top text-left pb-3 border-b-2 border-brand-900">
            {caption}
          </caption>
        )}
        <tbody>
          {specs.map((spec) => (
            <tr key={spec.label} className="border-b border-rule last:border-b-0">
              <th
                scope="row"
                className="font-mono text-[13px] font-medium tracking-[0.1em] uppercase text-ink-400 text-left align-top w-[38%] py-4 pr-4 normal-nums"
              >
                {spec.label}
              </th>
              <td className="align-top py-4 tabular-nums text-ink-900">
                {spec.value ? (
                  <span className="font-mono text-[17px] leading-relaxed">
                    {spec.value}
                    {spec.unit && (
                      <span className="ml-2 font-sans text-[14.5px] text-ink-500 normal-nums">
                        {spec.unit}
                      </span>
                    )}
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** ASTM / ISO number, rendered as a scannable chip. */
export function StandardChip({ children }: { children: string }) {
  return (
    <code className="inline-block font-mono text-[11.5px] leading-none bg-paper-2 border border-rule rounded px-2 py-1.5 text-ink-700">
      {children}
    </code>
  )
}

export function StandardList({ standards }: { standards: string[] }) {
  if (standards.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
      {standards.map((s) => (
        <li key={s}>
          <StandardChip>{s}</StandardChip>
        </li>
      ))}
    </ul>
  )
}

const STANDARD_FAMILY_ORDER = ['ASTM', 'ISO', 'IS', 'IEC', 'AIS', 'SAE', 'Other'] as const

function standardFamily(code: string): (typeof STANDARD_FAMILY_ORDER)[number] {
  const upper = code.trim().toUpperCase()
  if (/^ASTM\b/.test(upper)) return 'ASTM'
  if (/^ISO\b/.test(upper)) return 'ISO'
  if (/^IS\b/.test(upper)) return 'IS'
  if (/^IEC\b/.test(upper)) return 'IEC'
  if (/^AIS\b/.test(upper)) return 'AIS'
  if (/^SAE\b/.test(upper)) return 'SAE'
  return 'Other'
}

/** Groups a large list of standards by issuing body (ASTM, ISO, IS, IEC, etc.). */
export function GroupedStandardList({ standards }: { standards: string[] }) {
  if (standards.length === 0) return null

  const groups = new Map<string, string[]>()
  for (const s of standards) {
    const family = standardFamily(s)
    const list = groups.get(family)
    if (list) list.push(s)
    else groups.set(family, [s])
  }

  const ordered = STANDARD_FAMILY_ORDER.filter((f) => groups.has(f)).map((f) => ({
    family: f,
    items: groups.get(f)!,
  }))

  return (
    <div className="rounded-lg border border-rule bg-white divide-y divide-rule">
      {ordered.map(({ family, items }) => (
        <div
          key={family}
          className="flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-6 p-4 sm:px-5"
        >
          <div className="sm:w-32 shrink-0 flex items-center gap-2">
            <span className="font-mono text-[12px] font-semibold tracking-[0.08em] uppercase text-brand-700">
              {family}
            </span>
            <span className="font-mono text-[10.5px] text-ink-400 tabular-nums">
              {items.length}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <StandardList standards={items} />
          </div>
        </div>
      ))}
    </div>
  )
}
