# Auto Cluster (ACDRI) — website rebuild

Rebuild of [autoclusterpune.org](https://autoclusterpune.org) for the Auto Cluster
Development and Research Institute, Chinchwad, Pune.

- **Design direction:** [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md)
- **Open questions for the client:** [CONTENT_QUESTIONS.md](./CONTENT_QUESTIONS.md)
- **Site audit (14 files):** [docs/audit/](./docs/audit/)
- **Content recovered from images:** [docs/extracted/](./docs/extracted/)

---

## Running it

```bash
npm install
cp .env.example .env.local     # nothing is required for the site to run
npm run dev                    # http://localhost:3000
```

```bash
npm run build      # production build
npm start          # serve the build
npm run typecheck  # tsc --noEmit
```

No database or mail provider is needed for the pages themselves. The enquiry form,
hall booking, payments, GST lookup and file uploads talk to the **ERP** (ERPOne): set
`ERP_API_URL`, `ERP_API_KEY_ID` and `ERP_API_SECRET` (see `.env.example`) to point at an
ERP copy, for example one running on your Mac at `http://localhost:3001`.

---

## The ERP connection

Since the `erp-connect` branch, the website keeps no data of its own for these:

| Website | ERP (signed call to `/api/public/v1/...`) |
|---|---|
| `/contact` enquiry form (`POST /api/enquiry`) | `POST /enquiries`: filed in the CRM, routed, emails sent by the ERP |
| Attachments (`POST /api/upload`) | `POST /uploads/sign`: the browser then uploads straight to the ERP's private storage (25 MB max) |
| GST autofill (`/api/gst/<gstin>`) | `GET /gst/<gstin>` |
| Hall calendar and price (`/api/hall-booking/availability`, `pencil-availability`) | `GET /halls`, `/halls/<slug>/availability`, `/halls/<slug>/range` |
| Booking (`pencil-order`), paying (`pencil-balance`, `pencil-verify`) | `POST /hall-bookings`, `/hall-bookings/<code>/payment-order`, `/verify` |
| Manage booking (`/hall-booking/manage/<code>`) | `GET /hall-bookings/<code>` |
| Confirmation PDF download (`/api/hall-booking/confirmation/<code>`, on the booking page and the "booked" screen once paid) | `GET /hall-bookings/<code>/confirmation`: the same PDF the ERP's staff download |
| Test payment (`simulate-payment`) | `POST /hall-bookings/<code>/simulate-payment`: only works on an ERP copy without real Razorpay keys |
| `/staff/...` | Redirects to the ERP's sign-in page; the old staff console is gone |

Razorpay's webhook goes to the ERP (`/api/webhooks/razorpay`), and holds that run out
are released by the ERP's own scheduled jobs, so this site has no cron jobs. The
`src/server/erp-signing.ts` file must stay identical in behaviour to the ERP's
`lib/public-api/signing.ts` (a test checks a signature made by the ERP).

### Hosting on Hostinger instead of Vercel

The site is a normal Next.js app, so it runs on any Node host (Hostinger's Node.js
hosting or a VPS): `npm ci && npm run build && npm start`, with the same `ERP_*`
variables set in the host's panel. Leave `ERP_VERCEL_BYPASS` empty when the ERP is the
live (unprotected) copy. File uploads go from the visitor's browser straight to the
ERP's storage, so the host's upload size limit doesn't matter.

---

## Structure

```
src/
├── app/
│   ├── (site)/            public site — shared header/footer shell
│   │   ├── page.tsx                     Home
│   │   ├── about/                       Overview, certifications, vision, MD video, board
│   │   ├── facilities/[slug]/           9 facility pages
│   │   ├── equipment/[slug]/            30 machine records
│   │   ├── venues/[slug]/               3 venues + /book + /rate-card
│   │   ├── life-at-auto-cluster/        + [category]
│   │   ├── tenders/                     public list + [ref] + /portal
│   │   └── legal/[slug]/                privacy, terms, accessibility
│   ├── api/enquiry/route.ts             validated, rate-limited, department-routed
│   ├── globals.css                      ALL design tokens live here
│   ├── sitemap.ts  robots.ts  not-found.tsx
│   └── layout.tsx                       fonts + sitewide metadata
├── components/
│   ├── layout/    Header (mega nav + mobile drawer), Footer
│   ├── ui/        Button, Card, Section, SpecTable
│   ├── forms/     EnquiryForm
│   └── blocks/    PendingPage, BuildNote
├── content/       typed content modules — the CMS seam
├── payload/       Payload CMS schema (see "Connecting Payload")
├── lib/           types, validation, email, flags
└── middleware.ts  legacy URL redirects
redirects.mjs      legacy URL map — single source of truth
```

### The content seam

Pages read from typed modules in `src/content/`, which mirror the Payload collections
exactly. Swapping a static import for a Payload query is a one-line change per page —
no component touches raw data shapes.

| Module | Contents |
|---|---|
| `equipment.ts` | 30 machines, full specs, corrections and provenance |
| `facilities.ts` | 9 facilities, 26 test methods with standards |
| `venues.ts` | 3 venues, all 12 expo categories |
| `rates.ts` | 20 priced operations, transcribed from the rate-card JPEG |
| `site.ts` | Navigation, contact, promoters, verified statistics |
| `life.ts` | Life-at-Auto-Cluster categories, legal pages |

---

## Design tokens

Everything visual is a CSS custom property in [`src/app/globals.css`](./src/app/globals.css).
No component hard-codes a colour, so a change of direction is a change to one file.

The palette is sampled from the ACDRI logo artwork — indigo `#393185`, cyan `#00A0E3`,
green `#009846` — and every pair is contrast-measured. See DESIGN_DIRECTION.md §3 for the
measured ratios and the three rules that follow from them.

---

## Build notes in the UI

Pages awaiting content render an amber note explaining what is blocked and on which
`CONTENT_QUESTIONS.md` item. These are **internal** and never appear in production.

```bash
NEXT_PUBLIC_SHOW_BUILD_NOTES=true    # force on  (staging review)
NEXT_PUBLIC_SHOW_BUILD_NOTES=false   # force off (development)
```

Default: on outside production, off in production. See `src/lib/flags.ts`.

---

## Redirects

Every legacy URL resolves in a **single 301**. WordPress emitted trailing slashes
everywhere, so `/about-us/` must reach `/about` in one hop, not two.

Next's own `redirects()` runs *after* trailing-slash normalisation, which would make every
inbound legacy backlink a two-hop chain. So `skipTrailingSlashRedirect` is on and
`src/middleware.ts` handles both: legacy URLs get one 301, everything else gets its slash
normalised with a 308.

The map lives in [`redirects.mjs`](./redirects.mjs) and is consumed by both the middleware
and `next.config.mjs` (as defence in depth). Add legacy URLs there and nowhere else.

---

## Connecting Payload

The schema is complete and type-checked in `src/payload/` — 13 collections and 3 globals,
per `docs/audit/00-ARCHITECTURE.md` §3. **It is not yet wired into the app**, because that
needs a running PostgreSQL instance.

To connect it:

```bash
npm i @payloadcms/next @payloadcms/db-postgres @payloadcms/richtext-lexical sharp
```

1. Uncomment the `db:` adapter in `src/payload/payload.config.ts`.
2. Set `DATABASE_URI` and `PAYLOAD_SECRET` in `.env.local`.
3. Wrap the export in `next.config.mjs` with `withPayload()`.
4. Add the `src/app/(payload)/` admin route group.
5. Migrate `src/content/*` into the collections, then switch page imports to Payload queries.

Two schema-level guarantees worth keeping:

- **`navigation` rejects `href="#"`.** Dead nav links are a validation error, not a QA
  finding — the current site has seven.
- **`media.alt` rejects filenames**, `null`, and bare words like "image". The current site
  has roughly 24 of 30 machine images with no alt text at all.

---

## What is verified

| Check | Status |
|---|---|
| `npm run build` | Passes — 70 static pages |
| `npm run typecheck` | Clean |
| First-load JS | 102 kB shared, 122 kB peak (budget: 130 kB) |
| One `h1` per page | Verified across 24 routes |
| Heading level skips | None |
| `href="#"` or `href=""` | None — prevented by the `Href` type |
| Images without `alt` | None |
| `localhost` / staging URLs | None |
| Legacy redirects | 301, single hop, verified |
| Trailing-slash normalisation | 308, single hop, verified |

## What is not built yet

Phases 5–8 of the brief. Named honestly rather than stubbed silently:

- Tender list, detail and vendor portal — blocked on access to the existing PHP application
- Nine pages awaiting a verbatim capture (`CQ-67`)
- Structured data beyond `Organization`, `LocalBusiness`, `Service`, `Product`, `EventVenue`
- GTM container, image migration off WordPress, full WCAG audit
