# Auto Cluster (ACDRI) — website rebuild

Rebuild of [autoclusterpune.org](https://autoclusterpune.org) for the Auto Cluster
Development and Research Institute, Chinchwad, Pune.

- **Design direction:** [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md)
- **Open questions for the client:** [CONTENT_QUESTIONS.md](./CONTENT_QUESTIONS.md)
- **Site audit (14 files):** [docs/audit/](./docs/audit/)
- **Content recovered from images:** [docs/extracted/](./docs/extracted/)
- **Deploying to production (Hostinger KVM 2):** [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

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

No database or mail provider is needed for the pages themselves. Every form, hall
booking, payment, GST lookup, job opening and file upload talks to the **ERP** (ERPOne):
set `ERP_API_URL`, `ERP_API_KEY_ID` and `ERP_API_SECRET` (see `.env.example`) to point at
an ERP copy, for example one running on your Mac at `http://localhost:3001`.

---

## The ERP connection

The website keeps no data of its own. Each route makes a signed call to the ERP's
`/api/public/v1/...`:

| Website | ERP | Lands in the ERP as |
|---|---|---|
| `/contact` form, all kinds (`POST /api/enquiry`): department, facility (`?facility=`), machine (`?machine=`) and general enquiries | `POST /enquiries` | CRM enquiry, source Website, topic = the service id (routed in Settings > Website) |
| Careers application (`/careers`, service id `careers`) | `POST /enquiries` | CRM enquiry, topic "Careers", résumé attached |
| Incubation Centre registration (service id `incubation-centre`) | `POST /enquiries` | CRM enquiry, topic "Incubation Centre", pitch deck attached |
| Attachments (`POST /api/upload`, 2.5 MB parts, 25 MB max) | `POST /uploads`, `/uploads/parts` | Files in the ERP's storage, linked to the enquiry |
| Job openings on `/careers` | `GET /openings` | Settings > Job openings (published ones) |
| GST autofill (`/api/gst/<gstin>`) | `GET /gst/<gstin>` | |
| Halls, calendar and price (`/hall-booking/book`, `/api/hall-booking/availability`, `pencil-availability`) | `GET /halls`, `/booking-rules`, `/halls/<slug>/availability`, `/halls/<slug>/range` | Venues > Halls ("Show on website") and Settings > Venues / Website |
| Booking or request (`pencil-order`), paying (`pencil-balance`, `pencil-verify`, `simulate-payment`) | `POST /hall-bookings`, `/hall-bookings/<code>/payment-order`, `/verify`, `/simulate-payment` | Venue booking |
| Manage booking (`/hall-booking/manage/<code>`), confirmation PDF | `GET /hall-bookings/<code>`, `/confirmation` | |
| `/staff`, `/staff/...` | Redirect to `<ERP origin>/sign-in` | |

With online payments off in the ERP (the go-live default) the booking button reads
"Request booking" and the booking page shows the amount and the bank details once the
booking is approved. Razorpay's webhook, holds that run out and enquiry reminders are
all handled by the ERP, so this site has no cron jobs. `src/server/erp-signing.ts` must
stay identical in behaviour to the ERP's `lib/public-api/signing.ts` (a test checks a
signature made by the ERP).

### Events (ERP feed)

The `/events` pages are driven by the ERP's public, read-only events feed - staff register an
event in the ERP (with "Show on the website" on) and it appears here within about a minute. No
event is stored or hard-coded in this repo.

| Variable | Meaning |
|---|---|
| `ERP_BASE_URL` | ERP address with no trailing slash, e.g. `https://autocluster-erp.vercel.app` (test). The site calls `GET <ERP_BASE_URL>/api/public/events` and also allows that host for event photos. |

Set `ERP_BASE_URL` in **every** environment: local (`.env.local`), staging and production (the
host's environment settings). Image hosts are fixed at build time, so **rebuild after changing
it**. Before go-live, confirm `GET <ERP_BASE_URL>/api/public/events` answers JSON on the
production ERP (a 404 means that deployment lacks the Events module). If the variable is unset or
the ERP is unreachable, the rest of the site is unaffected and `/events` shows a friendly
"temporarily unavailable" message (or the last good list, if the server saw one).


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
├── lib/           types, validation, email, flags
└── middleware.ts  legacy URL redirects
redirects.mjs      legacy URL map — single source of truth
```

### The content seam

Pages read from typed modules in `src/content/` — no component touches raw data shapes,
so a future CMS swap is a one-line change per page rather than a rewrite.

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
