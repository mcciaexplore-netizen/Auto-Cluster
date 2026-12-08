import type { Metadata } from 'next'
import Image from 'next/image'
import { boardPhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { initials } from '@/lib/people'

export const metadata: Metadata = {
  title: 'Board of Directors: ACDRI',
  description:
    'The governing board of the Auto Cluster Development and Research Institute, Chinchwad, Pune.',
}

// Roster, order and designations per ACDRI's own BOD org chart ("19. BOD —
// PLEASE FOLLOW BELOW SEQUENCE WITH IMAGES") — supersedes the prior
// alphabetical-ish ordering and shorter per-seat role lines, every seat now
// carrying its own "Director - ACDRI" line alongside its outside role(s).
//
// `slug` doubles as the key into `boardPhotos` (content/images.ts) — all ten
// have a confirmed photo there; Rokade's photo was flagged "please check &
// confirm" on the same chart — reviewed and corrected (cropped two source
// artifacts out of it) rather than replaced, since it's confirmed to be him.
const board = [
  {
    slug: 'vijay-suryawanshi',
    name: 'Dr. Vijay Suryawanshi (IAS)',
    role: ['Chairman - ACDRI', 'Commissioner – PCMC'],
  },
  {
    slug: 'manoj-lonkar',
    name: 'Mr. Manoj Lonkar',
    role: ['Director - ACDRI', 'Joint Commissioner, PCMC'],
  },
  {
    slug: 'arvind-goel',
    name: 'Mr. Arvind Goel',
    role: ['Director - ACDRI', 'President - MCCIA', 'Chairman, Tata AutoComp Systems Ltd.'],
  },
  {
    slug: 'prashant-girbane',
    name: 'Mr. Prashant Girbane',
    role: ['Director - ACDRI', 'Director General - MCCIA'],
  },
  { slug: 'reji-mathai', name: 'Dr. Reji Mathai', role: ['Director - ACDRI', 'Director - ARAI'] },
  {
    slug: 'sandeep-rokade',
    name: 'Mr. Sandeep Rokade',
    role: ['Director - ACDRI', 'Joint Director of Industries, Pune Region'],
  },
  {
    slug: 'deepak-karandikar',
    name: 'Mr. Deepak Karandikar',
    role: ['Director - ACDRI', 'Representative of MCCIA'],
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
  { slug: 'shrikrishna-gadgil', name: 'Mr. Shrikrishna Gadgil', role: ['Managing Director - ACDRI'] },
]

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
                      className="flex h-full w-full items-center justify-center font-display text-[29px] font-semibold text-ink-400"
                      aria-label={`${member.name} (no photo on file)`}
                    >
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <span className="mt-3 block font-display font-semibold text-[16px] leading-snug text-brand-600">
                  {member.name}
                </span>
                <span className="mt-1 flex flex-col text-[14px] leading-snug text-ink-500">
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
