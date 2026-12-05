import Image from 'next/image'
import Link from 'next/link'
import { credentials, promoters, site } from '@/content/site'
import { primaryFacilities } from '@/content/facilities'
import { venues } from '@/content/venues'
import { categories, equipment, getEquipmentByCategory } from '@/content/equipment'
import { ctaBadges, facilityPhotos, serviceTiles, venuePhotos } from '@/content/images'
import { Container, Section, Stat } from '@/components/ui/Section'
import { ServiceCard } from '@/components/ui/Card'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/motion/Reveal'
import { CountUp } from '@/components/motion/CountUp'
import styles from './home.module.css'

/**
 * Home.
 *
 * The hero answers "what is this place" in one line and routes three
 * different visitors in one glance. The credential strip carries only figures
 * ACDRI can evidence — the current site's five animated counters all render
 * `1 +` and stay off the page until real numbers arrive (CQ-57).
 */

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                              */}
      {/* ---------------------------------------------------------------- */}
      {/* Sized to its own content, not to a viewport-height minimum — a
          `min-h-[calc(100svh-4.5rem)]` floor used to sit here so a short
          copy+image pairing wouldn't look like a mere banner, but on any
          viewport taller than the hero's own content (most laptop/desktop
          widths, since the copy+video row doesn't scale with viewport
          height) `justify-between` pushed the promoted-by strip all the
          way down to fill that floor, leaving a dead gap between them
          instead of the two reading as one hero band. Flowing normally
          instead means the strip always sits right under the row above it,
          at any viewport height. */}
      <div className={`${styles.home} bg-white`}>
        <Container className="w-full py-6 lg:py-8">
          {/* Two columns on request: copy on the left, the collage on the
              right, rather than one centred column. Below `lg` there isn't
              room for both side by side, so it stacks — copy first, image
              second, same reading order as the two-column version, and
              `lg:h-full` drops out so the stack just flows at its own
              height the way any other stacked section does.

              Column 1 is `auto`, not a fixed fraction: the copy is already
              capped by its own `max-w-[22ch]`/`max-w-[46ch]`, so a fixed
              `3fr` share only matters once the container is wider than
              that cap — and since `--page-max` is `none` (this Container
              runs edge-to-edge on wide viewports), `3fr` of the full window
              width blows way past the copy's own cap, leaving a dead gap
              of empty track between the copy and the image. `auto` sizes
              the column to its (capped) content instead, so the image
              column starts right after the text at any viewport width. */}
          <div className="grid lg:grid-cols-[auto_1fr] gap-12 xl:gap-16 lg:h-full">
            <Reveal
              stagger
              className="flex flex-col items-start text-left lg:h-full lg:justify-center"
            >
              {/* The base h1 rule sizes against the full viewport (5.1vw), but
                  from `lg` this heading sits in a column only half that
                  width — at common laptop widths (~1024-1500px) that mismatch
                  wrapped it across 4-5 short lines instead of 2-3, pushing
                  the CTA below the fold. Below `lg` the column is full width
                  again, so the base clamp is kept there. */}
              <h1 className="max-w-[22ch] lg:text-[clamp(34px,3.0vw,60px)]">
                Engineering Innovation. Enabling Excellence.
              </h1>

              <p className="font-poppins text-[13px] font-medium tracking-[0.1em] uppercase text-brand-400 mt-3 max-w-none">
                Your Partner in Engineering, Technology, Testing &amp; Skill Development
              </p>

              <p className="mt-3 text-[clamp(16px,1.2vw,19px)] leading-relaxed text-ink-700 max-w-[48ch]">
                Auto Cluster Development &amp; Research Institute (ACDRI) is a comprehensive
                industrial support centre empowering industries, MSMEs, OEMs, Startups and
                professionals through advanced engineering infrastructure and technology-driven
                solutions.
              </p>

              <div className="mt-4 flex flex-wrap gap-4">
                <ButtonLink href="/contact">Send an enquiry</ButtonLink>
                <ButtonLink href="/services#equipment" variant="secondary">
                  Browse {equipment.length} machines
                </ButtonLink>
              </div>
            </Reveal>

            {/* Replaces the static hero-collage.png with the promotional
                video, as a plain rectangular frame rather than clipped into
                a gear silhouette. Muted + autoPlay + playsInline is required
                for autoplay in every major mobile/desktop browser; loop
                keeps it going without a pause/replay control, since there's
                no audio track to miss.

                `w-full h-full` (not `aspect-[1350/1165]` + `lg:w-auto`):
                the old image was sized *from the text column's height* via
                its own aspect ratio, which left it narrower than the `1fr`
                track whenever the row was taller than that ratio demanded.
                Filling the grid cell on both axes instead means the video
                always reaches the column's actual width and row height.

                Below `lg` the grid stacks to one column, so this block has
                no row height to inherit — `h-full` collapsed to a flat
                `min-h-[320px]` regardless of viewport width, cropping a
                narrow phone's frame far more than a wide tablet's for the
                same fixed height. `aspect-video` there scales the box with
                the column's own width instead, so the crop stays consistent
                across phone/tablet sizes; `lg:aspect-auto` drops it back to
                filling the grid row once the two-column layout kicks in. */}
            <Reveal className="relative w-full aspect-video lg:aspect-auto lg:h-full lg:min-h-[320px] bg-white rounded-2xl overflow-hidden">
              {/* `object-cover`, not `object-contain`: the box's own aspect
                  ratio shifts with viewport width (it tracks the text
                  column's height, not a fixed ratio), so `object-contain`
                  left a gap on whichever side happened to be narrower than
                  the video's fixed 16:9 at that width — sometimes the
                  sides, sometimes top/bottom. `object-cover` fills the box
                  at any ratio, so there's never a gap to color in the
                  first place, at the cost of cropping the video's edges
                  slightly instead of showing the full frame. */}
              <video
                src="/videos/hero.mp4"
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </Reveal>
          </div>
        </Container>

        {/* Promoted by — kept inside the hero band itself (same wrapper)
            rather than a separate section below it, so it shows right
            under the hero row instead of trailing after a gap. */}
        <Container className="w-full pt-8 pb-10 lg:pt-10 lg:pb-14">
          <p className="font-mono text-[10.5px] font-semibold tracking-[0.18em] uppercase text-brand-600 mb-4 max-w-none">
            Promoted &amp; supported by
          </p>
          <Reveal
            as="ul"
            stagger
            className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0"
          >
            {promoters.map((p) => (
              <li key={p.caption} className="min-w-0 h-full">
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full min-w-0 flex-col items-center gap-3 rounded-lg border border-rule p-4.5 text-center no-underline transition-all duration-300 hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5"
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
                  <span className="my-auto text-[14.5px] font-bold leading-snug text-ink-700 text-balance">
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
            className="shrink-0 text-[14px] font-semibold text-brand-800 no-underline hover:underline underline-offset-4"
          >
            View all services →
          </Link>
        </div>

        {/* Exactly 5 facilities, always — a fixed lg:grid-cols-5 rather than
            card-grid's auto-fit, which wrapped onto a new row once more than
            5 facilities carried a `category` (the "View all" link above
            covers the rest instead of growing this grid). */}
        <Reveal
          as="ul"
          stagger
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 list-none m-0 p-0"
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
                      { label: 'Machines', value: String(machines.length) },
                      ...(f.tests ? [{ label: 'Test methods', value: String(f.tests.length) }] : []),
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
          <Reveal stagger className="grid gap-8 grid-cols-2 md:grid-cols-3">
            {credentials.map((c) => (
              <Stat
                key={c.key}
                label={c.key}
                value={c.value}
                note={c.note}
                count={c.countUp}
              />
            ))}
          </Reveal>
        </Container>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Hall Booking                                                      */}
      {/* ---------------------------------------------------------------- */}
      <Section tone="white" compact>
        <h2>Auto Cluster Hall Booking</h2>
        <p className="mt-4 text-ink-700">
          Creating infrastructural support to promote innovation and collective learning.
          Our halls are designed to meet international standards, and have hosted more
          than 100 industrial exhibitions over the last ten years.
        </p>

        <Reveal
          as="ul"
          stagger
          className="mt-8 card-grid gap-5 list-none m-0 p-0"
        >
          {venues.map((v) => (
            <li key={v.slug}>
              <ServiceCard
                href={`/hall-booking/${v.slug}`}
                title={v.name}
                description={v.summary}
                image={venuePhotos[v.slug]}
                data={v.highlights
                  .filter((h) => h.value)
                  .slice(0, 2)
                  .map((h) => ({ label: h.label, value: h.value as string }))}
                cta="View hall"
              />
            </li>
          ))}
        </Reveal>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/* Impact & Product Development Journey                              */}
      {/* ---------------------------------------------------------------- */}
      <Section tone="white">
        <div className="max-w-[66ch]">
          <span className="label">Our Impact &amp; Achievements</span>
          <h2 className="mt-2">Creating Measurable Impact. Strengthening Industry.</h2>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
          {[
            { value: '5,000+', label: 'Industries & MSMEs Served', desc: 'Businesses supported through our facilities and services' },
            { value: '600+', label: 'Projects Completed', desc: 'Engineering, testing and development projects' },
            { value: '1,476+', label: 'Training Participants', desc: 'Individuals trained and skilled' },
            { value: '18+', label: 'Years of Excellence', desc: 'Supporting industrial development' },
          ].map((stat) => (
            <li key={stat.label} className="border border-rule rounded-md bg-paper-2 p-6">
              <CountUp
                value={stat.value}
                className="font-display font-semibold text-[32px] leading-none text-brand-600 tabular-nums block"
              />
              <span className="block mt-2 font-display font-semibold text-[16px] text-ink-900">
                {stat.label}
              </span>
              <p className="mt-1.5 text-[13.5px] text-ink-600 m-0">{stat.desc}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="max-w-[66ch]">
          <span className="label">A Complete Product Development Journey</span>
          <h2 className="mt-2">From Concept to Creation. From Testing to Confidence.</h2>
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {[
            { title: 'Concept & Innovation', desc: 'Idea development, innovation and technical consultation.' },
            { title: 'Design & Engineering', desc: 'CAD modelling, reverse engineering and simulation.' },
            { title: 'Prototyping', desc: '3D printing, machining, tooling and prototype development.' },
            { title: 'Testing & Validation', desc: 'Material testing, environmental testing, EV testing, and product validation.' },
            { title: 'Quality & Improvement', desc: 'Engineering evaluation, inspection and performance improvement.' },
            { title: 'Incubation & Skill Development', desc: 'Training, incubation, knowledge sharing and industry collaboration.' },
          ].map((step, idx) => (
            <li key={step.title} className="border border-rule rounded-md bg-white p-5">
              <span className="font-mono text-[12px] text-brand-600 block">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="block mt-1 font-display font-semibold text-[16px] text-ink-900">
                {step.title}
              </span>
              <p className="mt-2 text-[14px] text-ink-600 m-0">{step.desc}</p>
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
            <h2 className="text-[calc(clamp(29px,2.9vw,47px)-1.5px)]">Have an Idea? Let&rsquo;s Engineer It Together.</h2>
            <p className="mt-4 text-[18.5px] text-ink-700">
              Your Challenges. Our Expertise. Shared Success. Connect with Auto Cluster today
              to turn your engineering requirements into practical solutions.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Send an enquiry</ButtonLink>
              <ButtonLink href={site.phone.href} variant="secondary">
                Call {site.phone.display}
              </ButtonLink>
            </div>
          </div>

          {/* NABL/ISO badge collage — decorative reinforcement of the two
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
