import type { Metadata } from 'next'
import Image from 'next/image'
import { boardPhotos } from '@/content/images'
import { PageHero, Section } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: 'Board of Directors — ACDRI',
  description:
    'The governing board of the Auto Cluster Development and Research Institute, Chinchwad, Pune.',
}

// Roster and designations per ACDRI's own "BOD.pdf" — the prior list (carried
// over from the old WordPress site) misnamed two directors (Sanjay Kirloskar,
// S. G. Rajput) and misspelled a third (Regi → Reji Mathai).
//
// `slug` doubles as the key into `boardPhotos` (content/images.ts) — nine of
// the ten have a confirmed photo there; Rokade still renders an initials
// placeholder until ACDRI supplies one, since the live site's only candidate
// photo for that seat is of the *previous* office-holder, not this director —
// see the note in images.ts.
const board = [
  { slug: 'vijay-suryawanshi', name: 'Dr. Vijay Suryawanshi (IAS)', role: '(Chairman) Commissioner - PCMC' },
  { slug: 'prashant-girbane', name: 'Mr. Prashant Girbane', role: 'Director General, MCCIA' },
  { slug: 'arvind-goel', name: 'Mr. Arvind Goel', role: 'President of MCCIA' },
  { slug: 'manoj-lonkar', name: 'Mr. Manoj Lonkar', role: 'Joint Commissioner - PCMC' },
  { slug: 'deepak-karandikar', name: 'Mr. Deepak Karandikar', role: 'Representative of MCCIA' },
  { slug: 'shrikrishna-gadgil', name: 'Mr. Shrikrishna Gadgil', role: 'Managing Director, Auto Cluster' },
  { slug: 'ak-jindal', name: 'Dr. A. K. Jindal', role: 'Director' },
  { slug: 'sandeep-rokade', name: 'Mr. Sandeep Rokade', role: 'Present Joint Director of Industries (Pune Region)' },
  { slug: 'reji-mathai', name: 'Dr. Reji Mathai', role: 'Director, ARAI' },
  { slug: 'sunil-bhirud', name: 'Prof. Sunil Bhirud', role: 'Director - COEP' },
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
                <span className="mt-1 block text-[13px] leading-snug text-ink-500">
                  {member.role}
                </span>
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}
