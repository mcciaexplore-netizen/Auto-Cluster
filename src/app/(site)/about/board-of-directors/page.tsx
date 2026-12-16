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

// Roster, order and designations per ACDRI's own BOD org chart ("19. BOD -
// PLEASE FOLLOW BELOW SEQUENCE WITH IMAGES") - supersedes the prior
// alphabetical-ish ordering and shorter per-seat role lines, every seat now
// carrying its own "Director - ACDRI" line alongside its outside role(s).
//
// `slug` doubles as the key into `boardPhotos` (content/images.ts) - all ten
// have a confirmed photo there; Rokade's photo was flagged "please check &
// confirm" on the same chart - reviewed and corrected (cropped two source
// artifacts out of it) rather than replaced, since it's confirmed to be him.
const board = [
  {
    slug: 'vijay-suryawanshi',
    name: 'Dr. Vijay Suryawanshi (IAS)',
    role: ['Chairman, ACDRI', 'Commissioner – PCMC'],
  },
  {
    slug: 'manoj-lonkar',
    name: 'Mr. Manoj Lonkar',
    role: ['Director, ACDRI', 'Joint Commissioner, PCMC'],
  },
  {
    slug: 'arvind-goel',
    name: 'Mr. Arvind Goel',
    role: ['Director, ACDRI', 'President, MCCIA', 'Chairman, Tata AutoComp Systems Ltd.'],
  },
  {
    slug: 'prashant-girbane',
    name: 'Mr. Prashant Girbane',
    role: ['Director, ACDRI', 'Director General, MCCIA'],
  },
  { slug: 'reji-mathai', name: 'Dr. Reji Mathai', role: ['Director, ACDRI', 'Director, ARAI'] },
  {
    // TODO(needs input): client re-flagged this exact photo for
    // confirmation again (client feedback item 33) - kept as-is, not
    // removed, pending that confirmation.
    slug: 'sandeep-rokade',
    name: 'Mr. Sandeep Rokade',
    role: ['Director, ACDRI', 'Joint Director of Industries, Pune Region'],
  },
  {
    slug: 'deepak-karandikar',
    name: 'Mr. Deepak Karandikar',
    role: ['Director, ACDRI', 'Representative of MCCIA'],
  },
  {
    slug: 'sunil-bhirud',
    name: 'Prof. Sunil Bhirud',
    role: ['Director, ACDRI', 'Director, COEP, Pune'],
  },
  {
    slug: 'ak-jindal',
    name: 'Dr. A. K. Jindal',
    role: ['Director, ACDRI', 'Advisory, Tata AutoComp Systems'],
  },
  { slug: 'shrikrishna-gadgil', name: 'Mr. Shrikrishna Gadgil', role: ['Managing Director, ACDRI'] },
]

/** One box - a photo, then name and every role line, centred. Same box for
 * all three rows; only the row's own column count differs.
 *
 * `object-contain`, not `object-cover`: a round `object-cover` frame crops
 * in tight on the face, reading as over-zoomed against the reference's
 * plain, roomier portraits - `contain` shows the whole supplied photo
 * instead, "zoomed out" relative to that crop, at the cost of a little
 * flat background showing at the frame's own corners/edges for a photo
 * whose own crop isn't already a perfect circle. */
function BoardBox({ member }: { member: (typeof board)[number] }) {
  const photo = boardPhotos[member.slug]
  return (
    <li className="flex min-h-full flex-col items-center justify-center gap-3 rounded-lg border border-rule bg-white px-5 py-5 text-center">
      {/* Image and font sizes increased on request (client feedback item
          33) - was size-20/80px photo, 16px name, 14px role. */}
      <div className="relative size-28 shrink-0 overflow-hidden rounded-full bg-paper-2 ring-1 ring-rule">
        {photo ? (
          <Image
            src={photo.src}
            alt={`Portrait of ${member.name}`}
            fill
            sizes="112px"
            className="object-contain"
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center font-display text-[26px] font-semibold text-ink-400"
            aria-label={`${member.name} (no photo on file)`}
          >
            {initials(member.name)}
          </span>
        )}
      </div>
      <span className="font-display text-[18px] font-semibold leading-snug text-ink-900">{member.name}</span>
      <span className="flex flex-col text-[15.5px] leading-snug text-ink-600">
        {member.role.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    </li>
  )
}

export default function BoardOfDirectorsPage() {
  // Three tiers, per ACDRI's own BOD chart: the Chairman alone, then the
  // four other seats carrying an outside Director-level role, then the
  // five seats below them - not one flat grid, so the hierarchy reads at
  // a glance the way the org chart itself shows it.
  const [chairman, ...rest] = board
  const secondRow = rest.slice(0, 4)
  const thirdRow = rest.slice(4)

  return (
    <>
      <PageHero
        eyebrow="About The Institute"
        title="Board Of Directors"
        subtitle="The governing board overseeing ACDRI, drawn from government, industry and academia."
      />

      <Section tone="white">
        <div className="flex flex-col items-center gap-10">
          <ul className="grid w-full max-w-[420px] grid-cols-1 list-none m-0 p-0">
            <BoardBox member={chairman} />
          </ul>

          <ul className="grid w-full grid-cols-2 gap-5 md:grid-cols-4 list-none m-0 p-0">
            {secondRow.map((member) => (
              <BoardBox key={member.slug} member={member} />
            ))}
          </ul>

          <ul className="grid w-full grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-5 list-none m-0 p-0">
            {thirdRow.map((member) => (
              <BoardBox key={member.slug} member={member} />
            ))}
          </ul>
        </div>
      </Section>
    </>
  )
}
