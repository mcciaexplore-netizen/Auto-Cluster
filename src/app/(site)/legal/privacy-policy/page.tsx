import type { Metadata } from 'next'
import { site } from '@/content/site'
import { PageHero, Prose, Section } from '@/components/ui/Section'
import { BuildNote } from '@/components/blocks/BuildNote'

export const metadata: Metadata = {
  title: 'Privacy Policy — Auto Cluster',
  description: 'How Auto Cluster Development and Research Institute collects, uses and protects the information visitors and customers give us.',
  robots: { index: true, follow: true },
}

/**
 * Resolves CQ-65. The live site's two privacy policies were compared
 * directly: `/privacy-policy-2/` is the dated (8 March 2023), complete one —
 * `/privacy-policy/` is an unfinished WordPress scaffold describing
 * WordPress-specific behaviour (comments, Gravatar, EXIF warnings) this site
 * doesn't have. Rather than migrate either verbatim, this is written fresh
 * against what the rebuilt site actually does: the enquiry and booking
 * forms, the file uploads they accept, the staff login cookie, and Razorpay
 * as the one third-party processor in use.
 */
export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="How we collect, use and protect the information you give us."
      />

      <Section tone="white">
        <Prose
          wide
          paragraphs={[
            `Last updated: 30 November 2026.`,
            `This policy covers autoclusterpune.org, operated by Auto Cluster Development and Research Institute ("ACDRI", "we", "us"). It explains what information we collect when you use this website, why, and what choices you have.`,
          ]}
        />

        <h2 className="mt-10">What we collect</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'When you submit an enquiry, apply for a role, or book a hall or exhibition space, we collect what you enter in that form — typically your name, company name and address, email, phone number, GSTIN (for a business enquiry), and the details of what you need. Enquiry and booking forms that accept a file let you upload a CAD file, résumé or similar document, which we store to act on your request.',
            'If you contact us by phone or email instead of a form, we keep a record of that correspondence the same way we would a form submission.',
            'Our servers automatically log standard technical information (such as IP address and request timing) for security purposes — for example, to detect and limit abusive login attempts on the staff sign-in page. We do not use this to track visitors across the site.',
          ]}
        />

        <h2 className="mt-10">Cookies</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'This site does not use advertising or analytics cookies. The only cookie it sets is a signed session cookie for staff members who sign in to the internal admin console — it identifies that staff session and is not set for ordinary visitors browsing the public site.',
          ]}
        />

        <h2 className="mt-10">How we use your information</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'We use the information you give us to respond to your enquiry, process your booking or job application, route your request to the right department, and send you confirmations and updates about it. We do not sell your information, and we do not use it for marketing you have not asked for.',
          ]}
        />

        <h2 className="mt-10">Who we share it with</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'Your enquiry or booking is visible to ACDRI staff in the department it concerns. We do not share your information with any outside organisation except where necessary to deliver the service you asked for:',
          ]}
        />
        <ul className="mt-4 ml-5 list-disc text-ink-700 max-w-[66ch]">
          <li className="mt-1">
            <strong>Razorpay</strong>, our payment processor, handles hall-booking payments
            directly — we do not store your card or bank details ourselves.
          </li>
        </ul>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'We may also disclose information where required by Indian law, such as in response to a valid request from a government or regulatory authority.',
          ]}
        />

        <h2 className="mt-10">How long we keep it</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'We keep enquiry, booking and application records for as long as needed to handle your request and for our own administrative and audit purposes afterwards. If you would like us to delete information we hold about you, contact us using the details below and we will do so unless we are required to keep it for a legal or administrative reason.',
          ]}
        />

        <h2 className="mt-10">Your rights</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            `To ask what information we hold about you, to correct it, or to ask us to delete it, email us at ${site.email.customerSupport} or call ${site.phone.display}.`,
          ]}
        />

        <h2 className="mt-10">Security</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'Staff passwords are stored using salted, one-way hashing, never in plain text, and the staff session cookie is cryptographically signed so it cannot be forged. Access to enquiry and booking records in the admin console is limited to staff whose role needs it.',
          ]}
        />

        <h2 className="mt-10">Changes to this policy</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            'If we make a material change to this policy, we will update the date at the top of this page.',
          ]}
        />

        <h2 className="mt-10">Contact us</h2>
        <Prose
          className="mt-4"
          wide
          paragraphs={[
            `Auto Cluster Development and Research Institute, ${site.address.lines.join(', ')}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}, ${site.address.country}. Email: ${site.email.customerSupport}. Phone: ${site.phone.display}.`,
          ]}
        />

        <BuildNote question="CQ-65">
          Drafted fresh against this site's actual data practices, replacing the live site's two
          conflicting WordPress templates — neither was migrated verbatim. This is not a
          substitute for legal review: confirm the retention-period wording and India's DPDP Act
          2023 position with counsel before launch.
        </BuildNote>
      </Section>
    </>
  )
}
