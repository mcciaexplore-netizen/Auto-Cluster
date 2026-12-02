import type { Metadata } from 'next'
import Image from 'next/image'
import { boardPhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: 'Board of Directors — ACDRI',
  description:
    'The governing board of the Auto Cluster Development and Research Institute, Chinchwad, Pune.',
}

// Roster and designations per ACDRI's own "BOD.pdf" (latest round, 2026-12) —
// each director's role is exactly as that sheet lists it, including the
// multi-line designations (e.g. Goel's three roles, Mathai's two).
//
// `slug` doubles as the key into `boardPhotos` (content/images.ts) — nine of
// the ten have a confirmed photo there; Rokade still renders an initials
// placeholder until ACDRI supplies one, since the live site's only candidate
// photo for that seat is of the *previous* office-holder, not this director —
// see the note in images.ts.
const board = [
  {
    slug: 'vijay-suryawanshi',
    name: 'Dr. Vijay Suryawanshi (IAS)',
    role: ['Chairman - ACDRI', 'Commissioner – PCMC'],
  },
  {
    slug: 'deepak-karandikar',
    name: 'Mr. Deepak Karandikar',
    role: ['Director', 'Representative of MCCIA'],
  },
  {
    slug: 'prashant-girbane',
    name: 'Mr. Prashant Girbane',
    role: ['Director - ACDRI', 'Director General - MCCIA'],
  },
  { slug: 'reji-mathai', name: 'Dr. Reji Mathai', role: ['Director - ACDRI', 'Director - ARAI'] },
  { slug: 'shrikrishna-gadgil', name: 'Mr. Shrikrishna Gadgil', role: ['Managing Director'] },
  { slug: 'manoj-lonkar', name: 'Mr. Manoj Lonkar', role: ['Joint Commissioner, PCMC'] },
  {
    slug: 'sandeep-rokade',
    name: 'Mr. Sandeep Rokade',
    role: ['Director - ACDRI', 'Joint Director of Industries, Pune Region'],
  },
  {
    slug: 'sunil-bhirud',
    name: 'Prof. Sunil Bhirud',
    role: ['Director - ACDRI', 'Director - COEP, Pune'],
  },
  {
    slug: 'ak-jindal',
    name: 'Dr. A. K. Jindal',
    role: ['Director - ACDRI', 'Advisory, Tata AutoComp Systems'],
  },
  {
    slug: 'arvind-goel',
    name: 'Mr. Arvind Goel',
    role: ['Director - ACDRI', 'President - MCCIA', 'Chairman, Tata AutoComp Systems Ltd.'],
  },
]

/** "Dr. Vijay Suryawanshi (IAS)" → "VS" — for the placeholder photo. */
function initials(name: string): string {
  return name
    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.|Prof\.)\s*/, '')
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
}

export default function BoardOfDirectorsPage() {
  return (
    <>
      <PageHero
        eyebrow="About the institute"
        title="Board of directors"
        subtitle="The governing board overseeing ACDRI, drawn from government, industry and academia."
      />

      <Section tone="white">
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-10 list-none m-0 p-0">
          {board.map((member) => {
            const photo = boardPhotos[member.slug]
            return (
              <li key={member.slug} className="flex flex-col items-start text-left">
                <div className="relative w-full aspect-[4/5] overflow-hidden rounded-sm bg-paper-2 ring-1 ring-rule">
                  {photo ? (
                    <Image
                      src={photo.src}
                      alt={`Portrait of ${member.name}`}
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span
                      className="flex h-full w-full items-center justify-center font-display text-[28px] font-semibold text-ink-400"
                      aria-label={`${member.name} (no photo on file)`}
                    >
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <span className="mt-3 block font-display font-semibold text-[15px] leading-snug text-brand-600">
                  {member.name}
                </span>
                <span className="mt-1 flex flex-col text-[13px] leading-snug text-ink-500">
                  {member.role.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}
