import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { site } from '@/content/site'
import { aboutPhotos, badges } from '@/content/images'
import { PageHero, Prose, Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" />
    </svg>
  )
}

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 19 6v5.5c0 5-3 8-7 9-4-1-7-4-7-9V6l7-2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m9 12 2 2 4-4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const metadata: Metadata = {
  title: 'About ACDRI: Government-Promoted Automotive Cluster Institute in Pune',
  description:
    'Auto Cluster Development and Research Institute, established under the IIUS scheme of DIPP, Ministry of Commerce and Industry, with the initiative of MCCIA and support from PCMC and the Government of Maharashtra.',
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About The Institute"
        title="Auto Cluster: Pioneering In Providing Infrastructure Support"
        subtitle="Solutions that promote innovation and collective learning."
      />

      <Section id="overview" tone="white">
        <h2>About Auto Cluster</h2>
        <Prose
          className="mt-5"
          wide
          paragraphs={[
            'Located in the Chinchwad-Talegaon-Chakan automotive district of Pune, the Auto Cluster Development and Research Institute is a facility providing support to small and medium enterprises. It offers a common facility for validation, training, seminars, workshops and market promotional activities, especially for the automotive and engineering sector. The institute has helped establish Pune as host to some of the biggest events in the automobile sector.',
            // Source repeats the "supported by…" clause twice; stated once.
            // "ACDRIL" corrected to ACDRI, "MSEME\'s" to MSMEs.
            'ACDRI was established under the Industrial Infrastructure Up-gradation Scheme (IIUS) of the Department of Industrial Policy and Promotion (DIPP), Ministry of Commerce and Industry, Government of India, supported by the Government of Maharashtra and the Pimpri Chinchwad Municipal Corporation, with the initiative of the Mahratta Chamber of Commerce, Industries and Agriculture (MCCIA).',
            'ACDRI Pune is known for its model of technology infrastructure for innovation, technology up-gradation, new product development, prototyping and testing. We are working to support and develop key technologies such as e-mobility, and to open new design validation platforms for future mobility under expert guidance.',
            'Auto Cluster also acts as a catalyst for industry-academia collaboration, building a network through online platforms and running expert guidance series for future industry engineers. Our equipment and machinery serve MSMEs from concept stage through to product validation, while our infrastructure is widely used for exhibitions and seminars by industry, industry associations and government agencies.',
            // Source paragraph is present-tense about the 2020 pandemic.
            // Reframed as the historical achievement it is.
            'During the COVID-19 pandemic, Auto Cluster supported the development of prototype PPE kit parts and medical equipment components, and converted its Exhibition Centre into a COVID hospital for PCMC.',
          ]}
        />
      </Section>

      <Section id="certifications">
        <h2>Our Certifications</h2>
        <Prose
          className="mt-5"
          paragraphs={[
            'Our certifications support continuous growth and our commitment to excellence. They ensure our processes are aligned to national and international standards of quality and delivery.',
          ]}
        />
        {/* The marks sit beside the standard they stand for rather than in a
            row of logos at the foot of the page, which is where they were and
            where they said nothing. All three are decorative: the
            accreditation is spelled out in text on the same card. The
            certificate is the one 300×199 scan the source library has -
            legible enough to show the issuing body and our name on it and
            not enough to read the scope, so it sits at a readable thumbnail
            size rather than blown up to match the badges. Sized up twice now
            from the original w-12/w-20, per the client's repeated "make the
            logos more prominent" feedback - currently w-24/w-40. */}
        <ul className="mt-8 card-grid gap-4 list-none m-0 p-0">
          <li className="border border-rule rounded-md bg-paper-2 p-6 flex flex-col gap-4 lg:flex-row lg:items-start">
            <Image
              src={badges.nabl.src}
              alt=""
              width={badges.nabl.width}
              height={badges.nabl.height}
              className="w-24 h-24 shrink-0"
            />
            <div className="min-w-0">
              <span className="label block">Laboratory Accreditation</span>
              <span className="block mt-2 font-display font-semibold text-[21px] text-brand-600">
                {site.accreditation.nabl}
              </span>
              <p className="mt-2 text-[15px] text-ink-500 m-0">
                Certificate NABLT0926MH19496, for our Rubber Polymer, Environmental and
                Battery/Cell testing laboratories.
              </p>
            </div>
          </li>
          <li className="border border-rule rounded-md bg-paper-2 p-6 flex flex-col gap-4 lg:flex-row lg:items-start">
            <Image
              src={badges.iso9001.src}
              alt=""
              width={badges.iso9001.width}
              height={badges.iso9001.height}
              className="w-24 h-24 shrink-0"
            />
            <div className="min-w-0">
              <span className="label block">Quality Management</span>
              <span className="block mt-2 font-display font-semibold text-[21px] text-brand-600">
                {site.accreditation.iso}
              </span>
              <p className="mt-2 text-[15px] text-ink-500 m-0">
                Certified by TÜV SÜD South Asia for the provision and management of engineering
                services: development, inspection and testing, training
                services, auditorium and exhibition centres.
              </p>
            </div>
          </li>
          <li className="border border-rule rounded-md bg-paper-2 p-6 flex flex-col gap-4 lg:flex-row lg:items-start">
            <div className="relative shrink-0">
              <Image
                src={aboutPhotos.isoCertificate.src}
                alt=""
                width={aboutPhotos.isoCertificate.width}
                height={aboutPhotos.isoCertificate.height}
                className="w-40 h-auto rounded-sm border border-rule bg-white"
              />
            </div>
            <div className="min-w-0">
              <span className="label block">Certification Record</span>
              <span className="block mt-2 font-display font-semibold text-[21px] text-brand-600">
                ISO 9001 Certificate
              </span>
              <p className="mt-2 text-[15px] text-ink-500 m-0">
                Registration no. 99 100 18903, issued by TÜV SÜD South Asia: the document
                behind the badge above.
              </p>
            </div>
          </li>
        </ul>

        <div className="mt-8 flex justify-center">
          <ButtonLink href="/services/nabl-scope" variant="secondary" size="lg">
            View Our NABL Scope
          </ButtonLink>
        </div>
      </Section>

      <Section id="vision-mission" tone="white">
        <h2>Vision, Mission And Quality Policy</h2>
        {/* Three equal-height cards on a light-blue icon badge, a heading
            with its own small accent rule, and the body centred in the
            leftover space below - the same top-aligned-icon/heading,
            centred-paragraph trick as before, now on a visually heavier
            card (16px radius, soft two-layer shadow, hover lift) so the
            section reads as a deliberate feature rather than three bare
            text columns. */}
        <div className="mt-6 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: 'Vision',
              icon: EyeIcon,
              body: "Auto Cluster Development and Research Institute, Chinchwad represents a centre of excellence for component development support to nearby MSMEs, a state-of-the-art exhibition centre for showcasing products and services, and a knowledge hub providing training programmes and skill development initiatives.",
            },
            {
              label: 'Mission',
              icon: TargetIcon,
              body: 'ACDRI exists to promote innovation and collective learning in product design and development for local industry, by providing appropriate and focused support. We assist in improving confidence, competence and reliability through well-designed training programmes for employees and students, assist in technology transfer and the adoption of new technologies, and facilitate information sharing and continuous quality improvement.',
            },
            {
              label: 'Quality Policy',
              icon: ShieldCheckIcon,
              body: "We commit to providing MSMEs and the automotive and engineering industries with prototype development, testing, skill development, training and exhibition centre services that meet applicable requirements with consistent quality, confidentiality and reliability, achieved by working as a team, using best practices, and continually improving for our customers' satisfaction.",
            },
          ].map(({ label, icon: Icon, body }) => (
            // flex + h-full: the grid already stretches these three cards to
            // equal height (the tallest paragraph, Mission's, sets it), but
            // top-aligning all three left the shorter Vision/Quality-policy
            // paragraphs stranded above a dead gap at the bottom. Centring
            // the paragraph in the remaining space (icon + heading stay
            // pinned at the top) splits that leftover room evenly instead.
            <div
              key={label}
              className="h-full flex flex-col rounded-[16px] border border-rule bg-white p-7 sm:p-8 shadow-[var(--shadow-card)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[var(--shadow-hover)] motion-reduce:hover:translate-y-0"
            >
              <span className="inline-flex items-center justify-center size-12 rounded-2xl bg-brand-50 text-brand-600">
                <Icon className="size-6" />
              </span>
              <h3 className="font-display font-semibold text-[19px] text-ink-900 mt-5 mb-0">
                {label}
              </h3>
              <span className="block w-10 h-[3px] rounded-full bg-brand-600 mt-3 mb-4" aria-hidden="true" />
              <div className="flex-1 flex items-center">
                <p className="text-ink-700">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="facilities-services" tone="white">
        <h2>Our Integrated Facilities &amp; Services</h2>
        <p className="mt-4 text-ink-700 max-w-[66ch]">
          From initial concept to final product validation, Auto Cluster offers a wide range of
          facilities and services designed to support the complete product development and
          industrial growth journey.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {[
            'Design Centre',
            'Rapid Prototype Service (RPT)',
            'Prototype Production Facility – Machine Shop (PPF)',
            'Rubber & Polymer Testing Lab Service (RPL Lab)',
            'Environment Testing Lab Service (ENV Lab)',
            'EV Testing Lab Service (Battery & Cell Testing)',
            'Skill Development Program (for industry, especially MSMEs)',
            'Incubation Centre',
            'Exhibition Centre & Convention Facilities',
          ].map((item, idx) => (
            <li key={item} className="border border-rule rounded-md bg-paper-2 p-4 flex items-baseline gap-3">
              <span className="font-mono text-[13px] text-brand-600 shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-[16px] text-ink-900 font-medium">{item}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="industries">
        <h2>Industries We Serve</h2>
        <p className="mt-4 text-ink-700 max-w-[66ch]">
          Our infrastructure and technical capabilities support a wide range of industrial sectors,
          helping MSMEs address their product development, testing, quality and technology
          requirements.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {[
            'Automotive',
            'Electric Mobility',
            'Industrial Machinery',
            'Engineering & Manufacturing',
            'Aerospace & Defense',
            'Consumer Products',
          ].map((sector) => (
            <li key={sector} className="relative pl-6 text-ink-800 text-[16px] font-medium">
              <span
                aria-hidden="true"
                className="absolute left-0 top-[0.62em] w-2.5 h-px bg-rule-strong"
              />
              {sector}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] text-ink-500 max-w-[66ch]">
          Additional sectors include electrical, electronics, rubber, plastics, medical and allied
          industries, depending on the applicable facility and service scope.
        </p>
      </Section>

      <Section id="why-choose" tone="white">
        <h2>Why Choose Auto Cluster?</h2>
        <p className="mt-4 text-ink-700 max-w-[66ch]">
          We combine infrastructure, technical knowledge and industry-oriented support to help
          customers achieve their business and engineering objectives.
        </p>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {[
            {
              title: 'Integrated Infrastructure',
              desc: 'Engineering, testing, prototyping and training facilities in one ecosystem.',
            },
            {
              title: 'Technical Expertise',
              desc: 'Access to experienced professionals and specialized technical resources.',
            },
            {
              title: (
                <>
                  Competitive &amp;{' '}
                  {/* Hall rates used to be shown inline on the Hall Booking
                      section itself; moved to the rate card page on request,
                      reached from here instead - same link-a-word convention
                      equipment.ts's rateCardHrefFor already uses elsewhere. */}
                  <Link href="/hall-booking/k4x92pzq#halls" className="hover:text-brand-600">
                    Cost
                  </Link>
                  -Effective Solutions
                </>
              ),
              desc: 'Affordable access to advanced industrial infrastructure and technical services.',
            },
            {
              title: 'Industry-Focused Approach',
              desc: 'Solutions aligned with practical industry and customer requirements.',
            },
            {
              title: 'Faster Service Delivery',
              desc: 'Reduced waiting time and efficient project execution.',
            },
            {
              title: 'Quality & Reliability',
              desc: 'A commitment to quality systems, precision and dependable service.',
            },
            {
              title: 'Innovation & Technology',
              desc: 'Encouraging new product development, technology adoption and continuous improvement.',
            },
            {
              title: 'Skill & Knowledge Development',
              desc: 'Connecting industry requirements with practical learning and professional development.',
            },
            {
              title: 'Incubation Support',
              desc: 'Developing industry-ready talent and nurturing entrepreneurship.',
            },
          ].map((pillar, idx) => (
            <li key={idx} className="border border-rule rounded-md bg-white p-6">
              <span className="font-mono text-[14px] text-brand-600 block">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="block mt-1.5 font-display font-semibold text-[19px] text-ink-900">
                {pillar.title}
              </span>
              <p className="mt-2.5 text-[16px] text-ink-600 m-0">{pillar.desc}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Board of directors and Achievements each moved to their own page -
          this card just signposts them from here instead of repeating
          their content in-page. */}
      <Section tone="white">
        <h2>More About ACDRI</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 list-none m-0 p-0">
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="block font-display font-semibold text-[19px] text-ink-900">
              Board Of Directors
            </span>
            <p className="mt-2 text-[15px] text-ink-500">
              The governing board overseeing ACDRI, drawn from government, industry and
              academia.
            </p>
            <div className="mt-4">
              <ButtonLink href="/about/board-of-directors" variant="secondary" size="sm">
                View The Board
              </ButtonLink>
            </div>
          </li>
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="block font-display font-semibold text-[19px] text-ink-900">
              Who&rsquo;s Who
            </span>
            <p className="mt-2 text-[15px] text-ink-500">
              The department-wise contact directory for our facilities and support teams.
            </p>
            <div className="mt-4">
              <ButtonLink href="/about/whos-who" variant="secondary" size="sm">
                View The Directory
              </ButtonLink>
            </div>
          </li>
          <li className="border border-rule rounded-md bg-white p-6">
            <span className="block font-display font-semibold text-[19px] text-ink-900">
              Achievements
            </span>
            <p className="mt-2 text-[15px] text-ink-500">
              Feedback from the companies, institutes and exhibitors who have used our
              services.
            </p>
            <div className="mt-4">
              <ButtonLink href="/about/achievements" variant="secondary" size="sm">
                View Achievements
              </ButtonLink>
            </div>
          </li>
        </ul>
      </Section>
    </>
  )
}
