import type { Metadata } from 'next'
import Image from 'next/image'
import { boardPhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'
import { BuildNote } from '@/components/blocks/BuildNote'

export const metadata: Metadata = {
  title: 'Board of Directors — ACDRI',
  description:
    'The governing board of the Auto Cluster Development and Research Institute, Chinchwad, Pune.',
}

// Roster and designations per ACDRI's own "BOD.pdf" — the prior list (carried
// over from the old WordPress site) misnamed two directors (Sanjay Kirloskar,
// S. G. Rajput) and misspelled a third (Regi → Reji Mathai).
//
// `slug` doubles as the key into `boardPhotos` (content/images.ts) — eight of
// the ten have a confirmed photo there; the other two (Goel, Rokade) render
// an initials placeholder until ACDRI supplies one, since the live site's
// only candidate photos for those two seats are of the *previous*
// office-holders, not these directors — see the note in images.ts.
const board = [
  { slug: 'vijay-suryawanshi', name: 'Dr. Vijay Suryawanshi (IAS)', role: 'Chairman — Commissioner, PCMC' },
  { slug: 'deepak-karandikar', name: 'Mr. Deepak Karandikar', role: 'Representative of MCCIA' },
  { slug: 'prashant-girbane', name: 'Mr. Prashant Girbane', role: 'Director General, MCCIA' },
  { slug: 'reji-mathai', name: 'Dr. Reji Mathai', role: 'Director, ARAI' },
  { slug: 'shrikrishna-gadgil', name: 'Mr. Shrikrishna Gadgil', role: 'Managing Director, Auto Cluster' },
  { slug: 'manoj-lonkar', name: 'Mr. Manoj Lonkar', role: 'Joint Commissioner, PCMC' },
  { slug: 'sandeep-rokade', name: 'Mr. Sandeep Rokade', role: 'Joint Director of Industries, Pune Region' },
  { slug: 'sunil-bhirud', name: 'Prof. Sunil Bhirud', role: 'Director, COEP' },
  { slug: 'ak-jindal', name: 'Dr. A. K. Jindal', role: 'Director, Advisory, Tata AutoComp Systems' },
  { slug: 'arvind-goel', name: 'Mr. Arvind Goel', role: 'President, MCCIA — Chairman, Tata AutoComp Systems' },
]

/** "Dr. Vijay Suryawanshi (IAS)" → "VS" — for the placeholder avatar. */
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
        <ul className="tile-grid gap-4 list-none m-0 p-0">
          {board.map((member) => {
            const photo = boardPhotos[member.slug]
            return (
              <li key={member.slug} className="border border-rule rounded-md bg-white p-5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-paper-2">
                  {photo ? (
                    <Image src={photo.src} alt="" fill sizes="64px" className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-display text-[18px] font-semibold text-ink-400">
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <span className="block mt-3 font-display font-semibold text-[16px] text-ink-900">
                  {member.name}
                </span>
                <span className="block mt-1 text-[13.5px] leading-snug text-ink-500">
                  {member.role}
                </span>
              </li>
            )
          })}
        </ul>
        <BuildNote question="CQ-08">
          Photographs for Mr. Arvind Goel and Mr. Sandeep Rokade are pending from ACDRI — each
          currently shows an initials placeholder rather than a guessed likeness. Add a file at
          /public/images/about/board/&lt;slug&gt;.jpg and an entry in boardPhotos (images.ts) once
          confirmed.
        </BuildNote>
      </Section>
    </>
  )
}
