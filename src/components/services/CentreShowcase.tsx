import Image from 'next/image'
import type { CentreIcon, Facility, FacilitySection } from '@/lib/types'
import { Prose, Section } from '@/components/ui/Section'
import { cn } from '@/lib/cn'

/**
 * The designed body of a "centre" page (Design, Skill Development,
 * Incubation). Every block is still plain data in content/facilities.ts;
 * each section's `layout` only picks how it is drawn. Card and step items
 * read "Title | description" and stat items "value | label".
 */

const ICON_PATHS: Record<CentreIcon, string> = {
  factory: 'M3 21V10l6 4v-4l6 4V5h6v16H3Zm4-3h2m4 0h2',
  cap: 'M12 4 2 9l10 5 10-5-10-5ZM6 11.5V17c3 2.5 9 2.5 12 0v-5.5M22 9v6',
  briefcase: 'M3 8h18v12H3V8Zm6 0V5h6v3M3 13h18',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  bulb: 'M9 18h6m-5 3h4m-2-18a6 6 0 0 0-3.5 10.9c.6.5.9 1.2 1 2.1h5c.1-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
  cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9',
  scan: 'M4 8V4h4m8 0h4v4m0 8v4h-4M8 20H4v-4M4 12h16',
  pen: 'M4 20l4-1L20 7l-3-3L5 16l-1 4Zm11-14 3 3',
  wave: 'M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0c1.2-3 2.5-4.5 5-4.5',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10v-1a6 6 0 0 1 14 0v1m0-17.5a4 4 0 0 1 0 7.5m2 3a6 6 0 0 1 4 5.5v1.5',
  desk: 'M3 4h18v11H3V4Zm6 16h6m-3-5v5',
  link: 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5',
}

const iconBadge = 'grid size-12 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600'
const card = 'rounded-lg border border-rule bg-white p-6'
const listReset = 'list-none m-0 p-0'

function IconBadge({ name }: { name: CentreIcon }) {
  return (
    <span className={iconBadge}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        <path d={ICON_PATHS[name]} />
      </svg>
    </span>
  )
}

function splitItem(item: string): [string, string] {
  const [head, ...rest] = item.split(' | ')
  return [head, rest.join(' | ')]
}

function Stats({ items }: { items: string[] }) {
  return (
    <ul className={cn(listReset, 'mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3')}>
      {items.map((item) => {
        const [value, label] = splitItem(item)
        return (
          <li key={item} className={cn(card, 'border-t-4 border-t-brand-600')}>
            <span className="block font-display font-semibold text-[clamp(30px,3vw,44px)] leading-none tabular-nums text-brand-800">
              {value}
            </span>
            <span className="mt-3 block text-[15px] leading-snug text-ink-500">{label}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** The first figure large on a brand panel, the rest as icon tiles beside it. */
function Spotlight({ items, icons }: { items: string[]; icons: CentreIcon[] }) {
  const [[leadValue, leadLabel], ...rest] = items.map(splitItem)
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col justify-between gap-8 rounded-lg bg-brand-600 p-8 text-white">
        {icons[0] && <IconBadge name={icons[0]} />}
        <p className="m-0">
          <span className="block font-display font-semibold text-[clamp(44px,6vw,84px)] leading-none tabular-nums">
            {leadValue}
          </span>
          <span className="mt-3 block text-[18px] leading-snug">{leadLabel}</span>
        </p>
      </div>
      <ul className={cn(listReset, 'grid gap-4 sm:grid-cols-2')}>
        {rest.map(([value, label], i) => (
          <li key={label} className={cn(card, 'flex items-center gap-4')}>
            {icons[i + 1] && <IconBadge name={icons[i + 1]} />}
            <span>
              <span className="block font-display font-semibold text-[clamp(30px,3vw,42px)] leading-none tabular-nums text-brand-800">
                {value}
              </span>
              <span className="mt-2 block text-[15px] leading-snug text-ink-500">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Cards({ items, icons }: { items: string[]; icons: CentreIcon[] }) {
  return (
    <ul className={cn(listReset, 'mt-8 flex flex-wrap gap-4')}>
      {items.map((item, i) => {
        const [title, text] = splitItem(item)
        return (
          <li key={item} className={cn(card, 'grow basis-[16rem]')}>
            {icons.length > 0 && <IconBadge name={icons[i % icons.length]} />}
            <span className="mt-4 block font-display font-semibold text-[18px] leading-tight text-brand-800">{title}</span>
            {text && <span className="mt-2 block text-[15px] leading-relaxed text-ink-500">{text}</span>}
          </li>
        )
      })}
    </ul>
  )
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className={cn(listReset, 'mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4')}>
      {items.map((item, i) => {
        const [title, text] = splitItem(item)
        return (
          <li key={item} className={card}>
            <span className="grid size-10 place-items-center rounded-full bg-brand-600 font-display font-semibold text-white">
              {i + 1}
            </span>
            <span className="mt-4 block font-display font-semibold text-[17px] leading-tight text-brand-800">{title}</span>
            {text && <span className="mt-2 block text-[14.5px] leading-relaxed text-ink-500">{text}</span>}
          </li>
        )
      })}
    </ol>
  )
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className={cn(listReset, 'mt-6 flex flex-wrap gap-2.5')}>
      {items.map((item) => (
        <li key={item} className="rounded-full border border-rule bg-brand-50 px-4 py-2 text-[14.5px] text-brand-900">
          {item}
        </li>
      ))}
    </ul>
  )
}

/** A `checks` section: a half-width panel, so neighbouring ones pair up side by side. */
function Panel({ section }: { section: FacilitySection }) {
  return (
    <div className={card}>
      <div className="flex items-center gap-3">
        {section.icons?.[0] && <IconBadge name={section.icons[0]} />}
        <h2 className="text-[21px]">{section.title}</h2>
      </div>
      {section.subtitle && <p className="mt-3 text-[15px] text-ink-500">{section.subtitle}</p>}
      <ul className={cn(listReset, 'mt-5 flex flex-col gap-3')}>
        {section.items.map((item) => (
          <li key={item} className="flex gap-3 text-[15.5px] text-ink-700">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-accent-700">
              <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

const FULL_WIDTH_LAYOUTS = { stats: Stats, spotlight: Spotlight, cards: Cards, steps: Steps, chips: Chips }

/** Runs of consecutive `checks` sections share one band; every other section gets its own. */
function groupSections(sections: FacilitySection[]): FacilitySection[][] {
  const isPanel = (section: FacilitySection) => (section.layout ?? 'checks') === 'checks'
  return sections.reduce<FacilitySection[][]>((groups, section) => {
    const previous = groups.at(-1)
    const joins = previous && isPanel(section) && isPanel(previous[0])
    return joins ? [...groups.slice(0, -1), [...previous, section]] : [...groups, [section]]
  }, [])
}

function Band({ group }: { group: FacilitySection[] }) {
  const [first] = group
  if (!first.layout || first.layout === 'checks') {
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        {group.map((section) => (
          <Panel key={section.title} section={section} />
        ))}
      </div>
    )
  }
  const Layout = FULL_WIDTH_LAYOUTS[first.layout]
  return (
    <>
      <h2>{first.title}</h2>
      {first.subtitle && <p className="mt-3 text-ink-700 max-w-[72ch]">{first.subtitle}</p>}
      <Layout items={first.items} icons={first.icons ?? []} />
    </>
  )
}

export function CentreShowcase({ facility }: { facility: Facility }) {
  const image = facility.showcaseImage
  return (
    <>
      <Section tone="white">
        <div className={cn('grid gap-10 items-center', image && 'lg:grid-cols-2 lg:gap-14')}>
          <div>
            <h2>About Our {facility.name}</h2>
            <Prose className="mt-5" wide={Boolean(image)} paragraphs={facility.intro} />
          </div>
          {image && (
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full rounded-lg shadow-[var(--shadow-card)]"
            />
          )}
        </div>
      </Section>

      {groupSections(facility.sections ?? []).map((group, i) => (
        <Section key={group[0].title} tone={i % 2 === 0 ? 'accent' : 'white'}>
          <Band group={group} />
        </Section>
      ))}
    </>
  )
}
