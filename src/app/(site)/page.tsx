import Image from 'next/image'
import Link from 'next/link'
import { credentials, promoters, site } from '@/content/site'
import { primaryFacilities } from '@/content/facilities'
import { pickHeadline, venues } from '@/content/venues'
import { categories, equipment, getEquipmentByCategory } from '@/content/equipment'
import { ctaBadges, facilityPhotos, serviceTiles, venuePhotos } from '@/content/images'
import { Container, Section, Stat } from '@/components/ui/Section'
import { ServiceCard } from '@/components/ui/Card'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/motion/Reveal'
import styles from './home.module.css'

/**
 * Home.
 *
 * The hero answers "what is this place" in one line and routes three
 * different visitors in one glance. The credential strip carries only figures
 * ACDRI can evidence - all six are now real, ACDRI-supplied counts (CQ-57
 * resolved; it used to document these as `1 +` placeholders).
 */

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                              */}
      {/* ---------------------------------------------------------------- */}
      {/* A `min-h-[calc(100svh-4.5rem)]` floor used to sit here with
          `justify-between`, so on any viewport taller than the hero's own
          content it pushed the promoted-by strip all the way down to fill
          that floor, leaving a dead gap between the hero row and the strip.
          That was removed in favour of flowing at natural height - but the
          Services section below then started bleeding into view on first
          load on most laptop/desktop screens, which is its own problem: the
          "fold" should be the end of the hero, not partway through it.
          `justify-center` is the fix for both at once - the floor keeps
          Services off-screen until the hero is scrolled past, and centering
          the content within it (instead of `-between`) splits any leftover
          space evenly above and below the block as a whole, rather than
          punching it specifically between the hero row and the strip.
          `6.25rem`, not the old `4.5rem`: the header's own height changed
          since that figure was set (now `py-5` plus a `h-14` logo = 6rem
          exactly) - the extra quarter-rem on top of that exact figure is
          slack for sub-pixel rendering/scrollbar-width variance across
          browsers, so a sliver of Services can't still peek through on
          some screens even when the maths above is otherwise exact. */}
      <div className={`${styles.home} bg-white flex flex-col justify-center min-h-[calc(100svh-6.25rem)]`}>
        <Container className="w-full py-5 lg:py-7">
          {/* Two columns on request: copy on the left, the collage on the
              right, rather than one centred column. Below `md` there isn't
              room for both side by side, so it stacks - copy first, image
              second, same reading order as the two-column version, and
              `md:h-full` drops out so the stack just flows at its own
              height the way any other stacked section does.

              `grid-cols-[45%_55%]` from `md` up (one split, not a
              narrower desktop step), not `auto 1fr`: a content-sized
              ("auto") first column left a wide, variable dead gap between
              the copy's own wrapped width and the video whenever the
              column ended up wider than the text itself. A fixed
              percentage split keeps that gap to just the column gap
              below, at any viewport width — and giving the video the
              larger 55% share (not a narrower 52%) on desktop too is what
              lets it actually grow bigger there, rather than being
              capped back down once the screen gets wide enough for a
              desktop-specific split to kick in. `gap-5` (20px), down from
              the previous 24px, frees a little more of that space for the
              video itself. */}
          <div className="grid gap-8 md:grid-cols-[45%_55%] md:items-center md:gap-5 md:h-full lg:gap-5">
            <Reveal
              stagger
              className="flex flex-col items-start text-left md:h-full md:justify-center"
            >
              {/* The base h1 rule sizes against the full viewport (5.1vw), but
                  from `md` this heading sits in a column only about half that
                  width - at tablet and common laptop widths that mismatch
                  wrapped it across 4-5 short lines instead of 2-3, pushing
                  the CTA below the fold. Below `md` the column is full width
                  again, so the base clamp is kept there. `lg` gets a second,
                  slightly larger step since that column has a bit more room
                  than tablet's. */}
              <h1 className="max-w-[22ch] md:text-[clamp(28px,4vw,48px)] lg:text-[clamp(35px,3.0vw,61px)]">
                Engineering Innovation. Enabling Excellence.
              </h1>

              <p className="font-poppins text-[14px] font-medium tracking-[0.1em] uppercase text-brand-400 mt-3 max-w-none">
                Your Partner In Engineering, Technology, Testing &amp; Skill Development
              </p>

              {/* `max-w-[48ch]`, not `max-w-none`: the grid's text column is
                  sized by `auto` (max-content of whatever it contains), and
                  this paragraph is much longer running text than the h1 or
                  the short tagline above it - removing its cap let the
                  column try to grow to this paragraph's full *unwrapped*
                  width, starving the video's `1fr` column down to nothing.
                  The two blocks' left edges already line up (same flex
                  column, no indent); only their wrapped *line width*
                  differs, which a readable body-text measure like 48ch is
                  meant to do against a short all-caps tagline. */}
              <p className="mt-3 text-[clamp(17px,1.2vw,20px)] leading-relaxed text-ink-700 max-w-[48ch]">
                Auto Cluster Development &amp; Research Institute (ACDRI) is a comprehensive
                industrial support centre empowering industries, MSMEs, OEMs, Startups and
                professionals through advanced engineering infrastructure and technology-driven
                solutions.
              </p>

              {/* The secondary "Browse N+ Services" button was removed on
                  request (client feedback item 1) - redundant with the
                  Services section directly below and its own "View all
                  services" link. */}
              <div className="mt-4 flex flex-wrap gap-4">
                <ButtonLink href="/contact">Send An Enquiry</ButtonLink>
              </div>
            </Reveal>

            {/* Replaces the static hero-collage.png with the promotional
                video, as a plain rectangular frame rather than clipped into
                a gear silhouette. Muted + autoPlay + playsInline is required
                for autoplay in every major mobile/desktop browser; loop
                keeps it going without a pause/replay control, since there's
                no audio track to miss.

                No `aspect-video` any more, and `w-full` unconditionally
                (not a width cap derived from height): aspect-video ties
                the box's height to its width at a fixed 16:9, so the only
                way to stop the video growing taller on a wide column was
                to also stop it growing *wider* - capping width by height
                (`min(100%, calc(Xvh*16/9))`, tried at several Xvh values)
                kept the box safely short, but on a wide 55% column that
                cap was often narrower than the column itself, leaving the
                unused space on the video's right that this was built to
                fix. Decoupling width from height instead - width always
                100% of the column, height fixed independently at
                `md:h-[42vh]` below - lets the video actually fill the
                column at any viewport width, with the vh figure alone
                still doing the same job the old cap did (keeping the
                hero row plus the "Promoted by" strip under the viewport
                at common window heights), instead of also throttling
                width as a side effect. `object-contain`, not `object-
                cover`, on the `<video>` itself: a box that's no longer
                locked to 16:9 doesn't exactly match the source's own
                ratio any more, so one of cropping (`cover`) or
                letterboxing (`contain`) is now unavoidable whenever the
                column's actual width/height ratio isn't 16:9 - `contain`
                was chosen on request, to keep the full frame always
                visible over filling the box edge-to-edge.

                `hero.mp4` itself was trimmed (ffmpeg, same 1600x900/16:9,
                re-encoded libx264 ~1.4Mbps) to cut its first ~4s: the
                source file opened on a static white title card (the
                "AUTO CLUSTER" logo alone on a blank background) before the
                building footage started, which is what read as "blank
                space around the video" on autoplay/loop - not a CSS or
                aspect-ratio issue, since the box already matched the
                source's own ratio exactly. The file now starts directly on
                full-bleed footage. */}
            <Reveal className="relative w-full aspect-video md:aspect-auto md:h-[42vh] bg-white rounded-3xl overflow-hidden md:self-center">
              <video
                src="/videos/hero.mp4"
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain"
              />
            </Reveal>
          </div>
        </Container>

        {/* Promoted by - kept inside the hero band itself (same wrapper)
            rather than a separate section below it, so it shows right
            under the hero row instead of trailing after a gap. */}
        <Container className="w-full pt-6 pb-8 lg:pt-8 lg:pb-10">
          {/* "...with a thin horizontal divider extending alongside it" -
              the label stays a fixed-width flex item and an `hr` fills the
              rest of the row, rather than a `::after` on the <p> itself,
              so it reads as one continuous rule beside the text at any
              viewport width without a fixed magic-number offset. */}
          <div className="mb-4 flex items-center gap-4">
            <p className="font-mono text-[11.5px] font-semibold tracking-[0.18em] uppercase text-brand-600 m-0 max-w-none shrink-0">
              Promoted &amp; Supported By
            </p>
            <hr className="h-px flex-1 shrink border-none bg-rule" />
          </div>
          {/* `repeat(auto-fit, minmax(220px, 1fr))`, not a fixed
              `sm:grid-cols-2 lg:grid-cols-4`: the browser works out how
              many 220px-plus columns actually fit the row at any width
              and stretches them evenly to fill it, rather than this list
              only ever having the two column counts the old breakpoints
              named - the four cards still land one-per-column on a
              normal desktop width since four 220px+ columns already fill
              it, with no explicit `lg:` rule saying so. */}
          <Reveal
            as="ul"
            stagger
            className="grid auto-rows-fr gap-4 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] list-none m-0 p-0"
          >
            {promoters.map((p) => (
              <li key={p.caption} className="min-w-0 h-full">
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full min-w-0 flex-col items-center gap-3 rounded-2xl border border-rule bg-white p-4.5 text-center no-underline transition-all duration-300 hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5"
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    width={p.width}
                    height={p.height}
                    style={{ aspectRatio: `${p.width} / ${p.height}` }}
                    className="h-16.5 w-auto max-w-full shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                  <hr className="w-full shrink-0 border-rule" />
                  <span className="my-auto text-[15.5px] font-bold leading-snug text-ink-700 text-balance">
                    {p.caption}
                  </span>
                </a>
              </li>
            ))}
          </Reveal>
        </Container>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Services                                                          */}
      {/* ---------------------------------------------------------------- */}
      <Section tone="glow" border={false} compact>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Auto Cluster Services</h2>
            <p className="mt-4 text-ink-700 max-w-[66ch]">
              Auto Cluster provides its expertise to MSMEs looking for cost-effective
              infrastructure support and help with innovation. We ensure that products are
              tested, are of the highest quality, and meet the requirements of our clients.
            </p>
          </div>
          <Link
            href="/services"
            className="shrink-0 text-[15px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
          >
            View All Services →
          </Link>
        </div>

        {/* Exactly 5 facilities, always - a fixed lg:grid-cols-5 rather than
            card-grid's auto-fit, which wrapped onto a new row once more than
            5 facilities carried a `category` (the "View all" link above
            covers the rest instead of growing this grid). */}
        <Reveal
          as="ul"
          stagger
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 list-none m-0 p-0"
        >
          {primaryFacilities
            .filter((f) => f.category)
            .slice(0, 5)
            .map((f) => {
              const machines = f.category ? getEquipmentByCategory(f.category) : []
              return (
                <li key={f.slug}>
                  <ServiceCard
                    href={`/services/${f.slug}`}
                    title={f.name}
                    description={f.summary}
                    eyebrow={categories.find((c) => c.id === f.category)?.label}
                    image={(f.category ? serviceTiles[f.category] : undefined) ?? facilityPhotos[f.slug]?.[0]}
                    badge={f.isAccredited ? 'NABL 17025' : undefined}
                    data={[
                      { label: 'Machines', value: `${machines.length}+` },
                      ...(f.tests ? [{ label: 'Test methods', value: `${f.tests.length}+` }] : []),
                    ]}
                  />
                </li>
              )
            })}
        </Reveal>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/* Credentials                                                       */}
      {/* ---------------------------------------------------------------- */}
      <div className="bg-white border-b border-rule">
        <Container className="py-16 md:py-20 xl:py-24">
          {/* Same heading/subheading/paragraph as /about/achievements
              (client feedback item 3) - the two pages now share this intro
              copy, not just the `credentials` data beneath it. */}
          <div className="max-w-[66ch]">
            <h2>18+ Years Of Impact &amp; Achievements</h2>
            <p className="mt-2 font-poppins text-[14px] font-medium tracking-[0.1em] uppercase text-brand-400">
              Driving Industrial Growth, Innovation &amp; Skill Development
            </p>
            <p className="mt-4 text-ink-700">
              With over 18 years of dedicated service, Auto Cluster has been contributing to
              industrial growth, technological advancement and workforce development by
              supporting industries, delivering projects and empowering individuals through
              skill development initiatives.
            </p>
          </div>
          {/* One card per financial year (content/site.ts's `fy` field),
              each stacking that year's own Customers/Projects/Skill Dev.
              figures - replaces the old single 3-column grid of all six
              figures. */}
          <Reveal stagger className="mt-8 grid gap-5 grid-cols-1 lg:grid-cols-2">
            {(['FY 2025-26', 'FY 2026-27'] as const).map((fy) => (
              <div key={fy} className="border border-rule rounded-md bg-paper-2 p-6 lg:p-8">
                <span className="inline-block font-mono text-[16px] font-semibold tracking-[0.1em] uppercase text-white bg-brand-600 rounded-full px-4 py-1.5">
                  {fy}
                </span>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {credentials
                    .filter((c) => c.fy === fy)
                    .map((c) => (
                      <Stat
                        key={c.key}
                        label={c.shortLabel ?? c.key}
                        value={c.value}
                        note={c.note}
                        count={c.countUp}
                      />
                    ))}
                </div>
              </div>
            ))}
          </Reveal>
          {/* Lifetime totals, not tied to either financial year. */}
          {credentials.some((c) => !c.fy) && (
            <div className="mt-5 grid gap-5 grid-cols-1 sm:grid-cols-2">
              {credentials
                .filter((c) => !c.fy)
                .map((c) => (
                  <div key={c.key} className="border border-rule rounded-md bg-paper-2 p-6">
                    <Stat label={c.key} value={c.value} note={c.note} count={c.countUp} />
                  </div>
                ))}
            </div>
          )}
        </Container>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Hall Booking                                                      */}
      {/* ---------------------------------------------------------------- */}
      <Section tone="white" compact>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Auto Cluster Hall Booking</h2>
            <p className="mt-4 text-ink-700 max-w-[66ch]">
              Creating infrastructural support to promote innovation and collective learning.
              Our halls are designed to meet international standards, and have hosted more
              than 100 industrial exhibitions over the last ten years.
            </p>
          </div>
          <Link
            href="/hall-booking"
            className="shrink-0 text-[15px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
          >
            View All Halls →
          </Link>
        </div>

        {/* Same ServiceCard and fixed 5-column grid as the Services section
            above, rather than the bigger HallListingCard the full
            /hall-booking listing uses - all 5 venues fit this row exactly,
            same as the 5 facilities above it. */}
        <Reveal
          as="ul"
          stagger
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 list-none m-0 p-0"
        >
          {venues.map((v) => {
            const headline = pickHeadline(v)
            return (
              <li key={v.slug}>
                <ServiceCard
                  href={`/hall-booking/${v.slug}`}
                  title={v.name}
                  description={v.summary}
                  eyebrow={v.roomType}
                  image={venuePhotos[v.slug]}
                  data={headline ? [{ label: headline.label, value: headline.value }] : []}
                  cta="View details"
                />
              </li>
            )
          })}
        </Reveal>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/* Product Development Journey                                       */}
      {/* ---------------------------------------------------------------- */}
      <Section>
        <div className="max-w-[66ch]">
          <span className="label">A Complete Product Development Journey</span>
          <h2 className="mt-2">From Concept To Creation. From Testing To Confidence.</h2>
        </div>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {[
            { title: 'Concept & Innovation', desc: 'Idea development, innovation and technical consultation.' },
            { title: 'Design & Engineering', desc: 'CAD modelling, reverse engineering and simulation.' },
            { title: 'Prototyping', desc: '3D printing, machining, tooling and prototype development.' },
            { title: 'Testing & Validation', desc: 'Material testing, environmental testing, EV testing, and product validation.' },
            { title: 'Quality & Improvement', desc: 'Engineering evaluation, inspection and performance improvement.' },
            { title: 'Incubation & Skill Development', desc: 'Training, incubation, knowledge sharing and industry collaboration.' },
          ].map((step, idx) => (
            <li key={step.title} className="border border-rule rounded-md bg-white p-6">
              <span className="font-mono text-[14px] text-brand-600 block">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="block mt-1.5 font-display font-semibold text-[19px] text-ink-900">
                {step.title}
              </span>
              <p className="mt-2.5 text-[16px] text-ink-600 m-0">{step.desc}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/* CTA                                                               */}
      {/* ---------------------------------------------------------------- */}
      <Section tone="accent" compact>
        <div className="grid lg:grid-cols-2 gap-10 lg:items-center">
          <div>
            <h2 className="text-[calc(clamp(30px,2.9vw,48px)-1.5px)]">Have An Idea? Let&rsquo;s Engineer It Together.</h2>
            <p className="mt-4 text-[19.5px] text-ink-700">
              Your Challenges. Our Expertise. Shared Success. Connect with Auto Cluster today
              to turn your engineering requirements into practical solutions.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Send An Enquiry</ButtonLink>
              <ButtonLink href={site.phone.href} variant="secondary">
                Call {site.phone.display}
              </ButtonLink>
            </div>
          </div>

          {/* NABL/ISO badge collage - decorative reinforcement of the two
              accreditation lines already in the copy elsewhere on the site,
              so it carries an empty alt via `Reveal`'s wrapper rather than
              repeating the marks' meaning a screen reader has already heard.
              aspect-[3/2] matches the source file exactly (1536x1024), so
              object-contain has nothing to letterbox. */}
          <Reveal className="relative aspect-[3/2] w-full max-w-[420px] justify-self-center lg:justify-self-end">
            <Image
              src={ctaBadges.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 420px, 90vw"
              className="object-contain"
            />
          </Reveal>
        </div>
      </Section>
    </>
  )
}
