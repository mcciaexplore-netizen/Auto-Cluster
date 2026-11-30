# Content Questions — for ACDRI

Everything on this list needs a decision or a fact from the client. Nothing here is guessed
silently: where a build could not wait, an interim value is in place and is marked `[VERIFY]`
in the page content so it is visible to anyone reviewing the site before launch.

**Legend** — `BLOCKER` cannot ship without an answer · `INTERIM` placeholder in place, marked
`[VERIFY]` on the page · `ASSET` a file or photograph is needed · `SCOPE` a decision about
what we build.

Maintained throughout the build. Last updated 30 November 2026: fully resolved items are removed
from this list entirely rather than marked done, so what remains below is only what still needs
an answer.

---

## A. Contradictions in the current content

### CQ-04 · Is there one CMM or two? `BLOCKER`
The homepage claims *"we have 02 big Co-ordinate Measuring Machines (CMM)"*. The equipment
library catalogues one (Accurate / Cordimesur). Fetched the live Large Bed CMM page directly —
it has the exact same contradiction on its own: its capabilities line says **"2 Big Machines for
Inspection"**, but its own machine-spec section lists only the one (Accurate, Cordimesur). This
confirms the "02 CMMs" claim isn't a rebuild error — it's inherited from the live site, which
has never actually published a second machine's specs either. If a second exists, we need its
full record; if not, both the homepage and the live site's own claim need correcting.

### CQ-06 · Equipment count reconciliation `SCOPE`
- Whether ACDRI has a **4-axis VMC** — the equipment deck lists none, and the PPF page's own
  machine list has none either; but the PPF page's *prose* claims "3 Axis, 4 axis, and 3+2 Axis"
  machines, which its own machine list doesn't back up. The live site contradicts itself here
  too, not just the equipment deck — doesn't confirm a real 4-axis machine exists.
- The **HDT & VICAT Softening Temperature Tester** exists in the modal library but appears on
  no page at all — a real machine that is currently invisible. It should be published.
- Two PPF machines (**3+1 Axis VMC**, **5 Axis VMC**) appear on the page with images but have
  no specification record anywhere.
- The deck's "second high-low chamber" (`Ultra High Low & Humidity Chamber`, UTS08/UTS44, to
  +180 °C) alongside the one published (Zetatek ZHF-10C, to +200 °C) — same pattern as the
  second UTM turned out to be a real, separate machine. ACDRI should confirm whether both exist.

---

## B. Technical corrections applied — confirm before launch

These are being corrected because they are unambiguous errors. They are listed so ACDRI can
overrule any of them.

| # | Published | Publishing as | Note |
|---|---|---|---|
| CQ-12 | `1100 M` crosshead travel (UTM) | `1100 mm` | 1.1 km of travel is not possible |
| CQ-13 | `6000C`, `4500C`, `3000C`, `1000C` | `600 °C`, `450 °C`, `300 °C`, `100 °C` | Degree symbol stripped on 4 records |
| CQ-14 | `Shimatzu` | **Shimadzu** | DSC only — the old site also called the TGA "Shimatzu", but that machine's real maker is Perkin Elmer (see CQ-32); Shimadzu was never the correct name for it |
| CQ-15 | `Itly` ×3 | **Italy** | Impact tester, HDT/VICAT, hardness tester |
| CQ-16 | `Insert Gas` | **Inert Gas** | DSC atmosphere |
| CQ-17 | `Whethr-O-meter` | **Weather-Ometer** | Corroborated by the rate card's "QUV Weather-O-Meter" |
| CQ-18 | `Intron Actuator` ×2 | **Instron** | Machine card spells it correctly |
| CQ-19 | `birthing action` ×4 | **breathing action** | Standard term in temperature-humidity cycling |
| CQ-20 | `electronica` ×3 | **electronic** | |
| CQ-21 | `the atom shall examine` ×3 | **the item shall be examined** | "atom" is a corruption |
| CQ-22 | `the zone effect` | **the ozone effect** | |
| CQ-23 | `Audi system` | **audio system** | |
| CQ-24 | `strength o the material` | **strength of the material** | |
| CQ-25 | `Non-Continous` | **Non-Continuous** | |
| CQ-26 | `Turining` | **Turning** | |
| CQ-27 | `¢20`, `@ 250` | `⌀20`, `⌀250` | Diameter symbol lost to encoding |
| CQ-28 | `3 M * 2 M * 0.8 M` etc. | `3000 × 2000 × 800 mm` | Unit convention normalised to mm throughout |
| CQ-29 | `FTIR Spectroscope` | **FTIR Spectrometer** | FTIR instruments are spectrometers |
| CQ-30 | `Ceast, Spa` | **CEAST S.p.A.** | |
| CQ-31 | `Q Lab` | **Q-Lab** | |
| CQ-32 | `ThermoElectron` | **Perkin Elmer** (not a spelling fix) | The old site's maker attribution for the FTIR was itself wrong, not just mis-spelled — confirmed against `Equipment INPUT DATA01.pdf` |
| CQ-33 | `/li>` printing as visible text | removed | Leaked HTML in the "Deep Hole Drilling" record |
| CQ-34 | `Défense` / `Defense` / `Defence` | **Defence** | Three spellings sitewide |
| CQ-35 | `Center` / `Centre` | **Centre** | British spelling throughout, incl. "Jewellery" |
| CQ-36 | `MSEME's` | **MSMEs** | |
| CQ-37 | `ACDRIL` | **ACDRI** | |
| CQ-38 | `Tire 1 & 2` (rate card) | **Tier 1 & 2** | |
| CQ-39 | `Vision/Mision` (nav) | **Vision & Mission** | |
| CQ-40 | Duplicated clause "supported by Government of Maharashtra and Pimpri Chinchwad Municipal Corporation" (appears twice in one sentence, on Home **and** About) | stated once | |

### Corrections we are *not* confident enough to make alone

| # | Issue | Interim | `VERIFY` |
|---|---|---|---|
| CQ-41 | UTM standard published as `ASTM D 683` — not a current standard | **ASTM D638** (tensile properties of plastics) | Yes |
| CQ-42 | Hardness tester cites `ISO 43-1987` — withdrawn | **ISO 48** | Yes |
| CQ-43 | UTM capacity `100 N to 23 Tons` | `0.1 – 225 kN`, assuming metric tonnes | Yes |
| CQ-45 | Vacuum casting "Materials" list contains Aerospace, Research and Medical — those are industries, not materials | Split into materials vs applications | Yes |

---

## C. Missing data and assets

### CQ-52 · "SLA Imported" / "SLA Local" on the rate card `ASSET`
Whether these are material grades on an existing SLA machine or separate machines — checked the
live Rapid Prototyping page directly; neither term appears anywhere on it. Still not addressed
by any document or page supplied so far.

### CQ-55 · Exhibition photo gallery `ASSET`
Checked the live Exhibition Centre page directly — **confirmed it has no photo gallery either**,
despite its own copy claiming "more than 100 industrial exhibitions" hosted. Its images are all
venue/expo-category graphics, not event photography. This is a genuine missing asset, not an
uncaptured one. (Guidelines PDF is now published and linked as a download on every venue page
and from the booking form's agreement checkbox; booking form, venue rate card and hall photos
were already in hand.)

### CQ-56 · Correct photographs `ASSET`
| Machine | Problem |
|---|---|
| Dust Spray Chamber | Illustrated with `Vibration-Shaker-with-chamber.jpg` |
| Impact Tester | Modal reuses `Ozone-Chamber.jpg` |
| Second UTM | `Picture2.jpg` — default Office filename |
| 3+1 Axis VMC | File named `3-AXIS.jpg` — is the label or the image wrong? |
| 5 Axis VMC | An animated GIF; needs a still or a proper video |
| Rapid Prototyping | No sample-part photography at all — the primary selling tool for 3D printing |

Most remaining photography dates from 2020. Anything not replaced ships with a visible
`[NEEDS PHOTOGRAPHY]` placeholder rather than being upscaled.

**Board of directors:** needs a confirmed photo per director — the About page has a slot ready
for each (`/public/images/about/board/<slug>.jpg`, registered in `boardPhotos`,
`src/content/images.ts`), showing an initials placeholder until filled. 7 old photo files exist
but under names since corrected or dropped, so which director each face actually belongs to is
unconfirmed — not reused.

### CQ-59 · Business details for procurement `ASSET`
GST number, registration/CIN details, and reception/office hours including sample drop-off
times. Checked the live Contact Us and About Us pages directly — **confirmed none of these
appear anywhere on the current site either.** Procurement teams ask for these routinely; this
is a genuine gap, not an uncaptured one.

### CQ-73 · Internal image library is a Drive link, not a file `ASSET`
`INTERNAL Images ACDRI.txt` only points to a Google Drive folder
(`drive.google.com/drive/folders/1XG2zLxlN2DQgIVXXx9fwVJZSJsc94A4j`) — an authenticated link
this build process can't fetch. ACDRI needs to export/share the actual files for any of
CQ-56's missing photography to be sourced from it.

---

## D. Scope and platform decisions

### CQ-60 · Data residency — Vercel or India-hosted? `SCOPE · affects Phase 1`
Default plan is Vercel. ACDRI is promoted by the Ministry of Commerce and Industry and
supported by PCMC and the Government of Maharashtra. **If India data residency is a hard
requirement, we need to know now** — it changes hosting to self-hosted Docker on an Indian VPS
and affects the database and media-storage choices. Related: the DPDP Act position on enquiry
data and its storage location (CQ-63).

### CQ-61 · Marathi / Hindi edition — in scope? `SCOPE`
Affects the build from Phase 1 onward (routing, CMS field structure, `next-intl`). The type
system already carries Devanagari so no rework is needed there, but retrofitting i18n routing
later is expensive.

### CQ-62 · Tenders — can notices be public? `SCOPE · BLOCKER for Phase 6`
Today `/tenders/` is a separate PHP application where **no tender is visible without
registering an account**. For a government-promoted body this inverts the normal expectation:
registration should be required to *submit* a bid, not to *read* a notice.

Needed from the procurement team:
- Confirmation that tender notices can be published publicly (our strong recommendation —
  title, reference number, department, dates, the PDF itself, eligibility, EMD, pre-bid
  details and award results are all normally public; only the bid submission stays behind login)
- Source code and database access for the existing PHP application
- Who maintains it — it may be a different vendor from the WordPress site
- Existing vendor registrations, for migration with a password-reset flow
- Historical tenders, to republish as a public archive

### CQ-63 · Export historical Google Form responses before decommissioning `EXPORT PENDING · time-sensitive`
The rebuilt Contact page now uses an in-site enquiry form that submits to `/api/enquiry`,
records new enquiries in the site's enquiry system, and routes them to the appropriate team.
Do not direct new enquiries to the external Google Form (`forms.gle/xYZnEyN2NqiF3ySD6`).

**The Google Form's existing response sheet is still the historical enquiry record.** Export it
as CSV or Excel and import those responses into the site's enquiry history before the old form
is decommissioned. The export and import are still outstanding; the new in-site form does not
migrate existing responses.

### CQ-64 · Dead nav items — build or remove? `SCOPE`
| Menu label | Today | Proposed |
|---|---|---|
| **Infrastructure Support** | `#` | Checked three likely live-site URLs directly — all 404. No real page exists anywhere, same situation Knowledge Centre was in before it was dropped entirely. **Recommend removing it the same way** unless ACDRI says otherwise. |
| **Timeline** | `#` | **Build as an About section, or remove?** Needs ACDRI's founding date and milestones if built — the "18+ years" homepage figure implies roughly 2008, but that's an inference, not a date to publish as fact. |

### CQ-65 · Privacy policy needs legal sign-off `BLOCKER for launch`
`/legal/privacy-policy` is drafted against what this site actually does, not migrated from
either of the live site's two conflicting templates — but it is a draft, not a legal review.
Needs counsel to confirm the retention-period wording and India's DPDP Act 2023 position before
launch. Separately, no terms-of-use page exists anywhere (confirmed 404 on the live site, no
footer link to one) — `/legal/terms` stays a pending placeholder until ACDRI decides it wants
one and supplies or approves the text.

### CQ-67 · Pages not yet captured `SCOPE · affects Phase 3–7 sequencing`
Still outstanding: Life at Auto Cluster plus its five announcement sub-pages.

### CQ-68 · Training & Seminar Hall contradicts itself on capacity `INTERIM`
The live page gives "30 and 15" in its body copy and "10 and 35" in its Highlights list for
hall seating — two different pairs of numbers on the same page. No floor area is published
anywhere either. The rebuilt site's capacity (50, from the signed rate card) doesn't match
either figure. ACDRI's current number is needed for all three.

### CQ-69 · Battery and Cell Testing Lab — copy not signed off `BLOCKER for /facilities/battery-cell-testing-lab`
Not part of the original nine-page audit — this facility doesn't exist on the current live
site at all. It was added from ACDRI's "Website Data" document (NABL-accredited EV cell,
module and battery pack testing, −70 °C to +200 °C). Copy is a transcription, not a
confirmation — the test-method breakdown (capacity & efficiency, cycle life, DCIR, dynamic
performance, thermal/environmental stress, BMS integration, electrical abuse, mechanical
integrity) is taken directly from the document but has not been signed off by ACDRI as web copy.

---

## E. Decided without asking

Recorded here so they can be overruled, not because they need an answer.

- **Menu label "Employment Engagement"** contradicts its own slug and page heading, both of
  which read "Employee Engagement". Using **Employee Engagement**.
- **Auditorium stage `35.00 ft * 16.60 ft`** — the only imperial measurement on an otherwise
  metric site. Publishing as **10.67 m × 5.06 m (35 ft × 16.6 ft)**.
- **"Request for book Exhibition Centre"** → **"Request a booking"**. The same broken phrase
  appears on the Auditorium page with sub-copy that was never localised away from the
  Exhibition Centre.
- **Exhibition Centre booking will offer all 12 expo categories.** The current dropdown offers
  four — Plasto, Renewable Energy, Rubber Die & Mould, Consumer, Dental, Education, Property
  and Jewellery are advertised on the page but cannot be selected when booking.
- **The COVID-era content moves to past tense.** Both the About page ("Our team… ensures the
  following of social responsibilities in this pandemic situation") and Rapid Prototyping
  ("Recently our team completed… Oximeter, Temperature Gun, Face shield, masks") describe 2020
  work in the present tense. The exhibition centre's conversion into a PCMC COVID hospital is a
  genuinely strong credibility story — it is being reframed as a dated case study, not deleted.
- **"(Oximeter, Temperature, Gun)"** reads as three items where it means two. Publishing as
  **Oximeter, temperature gun**.
- **Duplicate "Heavy engineering"** across both PPF industry columns → one deduplicated list.
- **RPL "Endurance Testing"** currently describes flexural testing verbatim — the body text was
  copy-pasted from the entry above it and never rewritten. Being rewritten to describe endurance
  testing. Flagged here because it is a rewrite, not a typo fix.
- **Near-duplicate test descriptions consolidated.** Environmental items 1/2/3/10 are ~90%
  identical; Water Spray and Rain are near-duplicates; RPL items 9/15 (both "stress v/s strain
  via UTM") and 12/13 (both "Heat, Fuel and Oil") substantially overlap. Content is being
  merged where the tests are genuinely the same and differentiated where they are not — no test
  is dropped.
- **`© Custom Copyright`** (a live placeholder in production) → `© 2026 Auto Cluster
  Development and Research Institute. All rights reserved.`
- **The footer page dump** — an unstyled alphabetical list of ~28 links left over from a
  WordPress Pages widget, exposing both privacy policies and all six orphaned equipment pages —
  is removed and replaced with a curated three-column footer.
- **The `localhost` tender modal** (`http://localhost/staging/…/dummy-PDF.pdf`) and the
  `ivl-staging.com` chat icon do not carry over. Neither does the duplicate SLA block whose
  image loads from `localhost` with `alt="null"`.
- **Google Maps** moves from `z=10` (which shows most of the Pune district) to a Place
  ID-pinned static map at `z=17` that upgrades to interactive on click.

---

## Priority for the client

If ACDRI can only action a few things, these unlock the most:

1. **CQ-63** — export and import the historical Google Form responses before decommissioning
   the old form. This remains time-sensitive and independent of everything else.
2. **CQ-60** — the hosting/data-residency answer, because it is cheapest to act on now.
3. **CQ-04 / CQ-06** — is there a second CMM, a 4-axis VMC, and a second high-low chamber (a
   live homepage claim and two equipment questions). Needs ACDRI's full catalogue, not just the
   equipment highlights deck.
4. **CQ-59** — GST/CIN and business registration details, still not supplied anywhere.
