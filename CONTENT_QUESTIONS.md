# Content Questions — for ACDRI

Everything on this list needs a decision or a fact from the client. Nothing here is guessed
silently: where a build could not wait, an interim value is in place and is marked `[VERIFY]`
in the page content so it is visible to anyone reviewing the site before launch.

**Legend** — `BLOCKER` cannot ship without an answer · `INTERIM` placeholder in place, marked
`[VERIFY]` on the page · `ASSET` a file or photograph is needed · `SCOPE` a decision about
what we build.

Maintained throughout the build. Last updated 30 November 2026: items fully resolved by the
`DATA FOR WEBSITE DEVELOPMENT/` drop (ACDRI's equipment deck, NABL scope, current rate cards,
responsible-persons list, customer testimonials, incubation-centre copy) have been removed from
this list. New contradictions that drop surfaced are folded into the remaining open items and the
priority list at the end.

---

## A. Contradictions in the current content

### CQ-01 · Auditorium seating configurations `INTERIM`
**Capacity resolved:** ACDRI's own "Website Data" document states 174 twice, consistently,
settling the old site's 170/172 split. Published as **174**.
**New data complicates this:** the new hall rate card also says 174 (consistent), but the new
Equipment INPUT DATA deck says **175** — see CQ-58 for the same conflict from a third source.
**Still needed:** seating configurations (theatre / classroom / conference) — the new data only
confirms "Theatre" style, since the venue page has a capacity table for more than one layout.

### CQ-04 · Is there one CMM or two? `BLOCKER`
The homepage claims *"we have 02 big Co-ordinate Measuring Machines (CMM)"*. The equipment
library catalogues one (Accurate / Cordimesur). If a second exists, we need its full record;
if not, the homepage claim must be corrected.

### CQ-05 · The machine labelled "Deep Hole Drilling" that does die sinking `BLOCKER`
Two machines share the title "Deep Hole Drilling". The second (`Service_01.7-1.png`) lists
`Machine Type: Z NC` and `Machine Application: Die Sinking` — almost certainly a **die-sinking
EDM**, not a drill. It needs its correct name, make and model before it can have a URL.

### CQ-06 · Equipment count reconciliation — 30, 31 or 32? `SCOPE`
The catalogue file totals "30 machines" in its section headers but lists 32 individual
records. The gap reconciles as follows, and we need confirmation:

- The **Xenon Test Chamber** is listed under both Environmental and RPL — one machine, two
  services. We will publish it once and relate it to both. (−1)
- The **second UTM** is assumed a duplicate pending CQ-03. (−1)
- The **HDT & VICAT Softening Temperature Tester** exists in the modal library but appears on
  no page at all — it is a real machine that is currently invisible. It should be published.
- Two PPF machines (**3+1 Axis VMC**, **5 Axis VMC**) appear on the page with images but have
  no specification record anywhere.

### CQ-08 · Board of directors — photo/name pairing `BLOCKER`
In the current markup the A.K. Jindal photograph renders *above* the Gadgil name block, with
both name blocks following. At least one photograph is paired with the wrong name. **We will
not publish the board grid until ACDRI verifies all ten pairings against their own records.**

Also: is it **Shrikrishna** (caption) or **Shreekrishna** (filename) Gadgil?

### CQ-09 · Rapid Prototyping team roster `INTERIM`
The current page lists six people. An earlier cached version listed a different roster
including Pritam Patil and Abhilash Dhamanskar. Using the current six `[VERIFY]`.

### CQ-10 · Name spellings across pages `INTERIM for 1 of original 4`
Resolved: Kiran **Gojare**, Prathamesh **Phansekar**, Geetali **Deshpande** — all confirmed against
the signed Nov 2026 rate card and `RESPONSIBLE PERSONS DATA.pdf`.
**Still open:** Pramod **dhade** (PPF) vs **Dhade** — not covered by the new data, still `[VERIFY]`.

Two blank bullets also render in the PPF team list — either two missing names or two stray
list items.

### CQ-11 · Team designations `PARTIALLY RESOLVED · still BLOCKER for the full team grids`
`RESPONSIBLE PERSONS DATA.pdf` gives department-level contacts and HODs for 10 departments (RPT,
PPF, Design, ENV, RPL, EV, Admin, Incubation, Skill, Customer Support), with emails and phone numbers
— enough for a "who to contact" directory. It does not cover the full ~30-person team rosters shown
on each service page, so those grids still need designations.

---

## B. Technical corrections applied — confirm before launch

These are being corrected because they are unambiguous errors. They are listed so ACDRI can
overrule any of them.

| # | Published | Publishing as | Note |
|---|---|---|---|
| CQ-12 | `1100 M` crosshead travel (UTM) | `1100 mm` | 1.1 km of travel is not possible |
| CQ-13 | `6000C`, `4500C`, `3000C`, `1000C` | `600 °C`, `450 °C`, `300 °C`, `100 °C` | Degree symbol stripped on 4 records |
| CQ-14 | `Shimatzu` ×2 | **Shimadzu** | TGA and DSC |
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
| CQ-32 | `ThermoElectron` | **Thermo Electron** (now Thermo Fisher Scientific) | |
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
| CQ-44 | Vacuum casting material listed as **"Renishaw (Flexible Rubber)"** — Renishaw is a metrology company, not a casting-resin supplier | Likely **Renshape** or similar urethane/tooling board. **Not published until confirmed** — a wrong supplier name is a credibility problem | Yes |
| CQ-45 | Vacuum casting "Materials" list contains Aerospace, Research and Medical — those are industries, not materials | Split into materials vs applications | Yes |
| CQ-46 | Accelerated weathering tester "Chamber Size: 75 × 150 × 6 mm" — that is a specimen size; a 24-sample QUV cannot be 6 mm deep | Relabelled **specimen size**; actual chamber size requested | Yes |
| CQ-47 | TGA resolution and measuring range given in "µ" — µg or µm? TGA measures mass, so probably µg | `µg` | Yes |
| CQ-48 | Ozone chamber make reads "In USA Inc, India" | — | Yes |
| CQ-49 | Ozone chamber "Gas Phase: 0 to 9999" has no unit | — | Yes |

---

## C. Missing data and assets

### CQ-50 · Specifications for the Instron Actuator `BLOCKER`
Make, model, chamber/platform size, calibration range and standards are still missing for the
Instron Actuator specifically — the rest of this item's original 8 machines are resolved. (The
"Impact Tester" sometimes confused with it is a separate, already-specified CEAST machine.)

### CQ-51 · A "Big Salt Spray" chamber and a vibration chamber `BLOCKER`
The Environmental Testing page copy refers to a **Big Salt Spray** chamber and a
**temperature-coupled vibration chamber**, distinct from the (now-specified) Mini Salt Spray and
Rain Test chambers. Neither appears in any data supplied so far — need confirmation these are
real, billable machines, and if so their full specs.

### CQ-52 · Two 3D printers that appear only on the rate card `BLOCKER`
The rate card prices **"Figure 4 – Standalone Pro black"** and **"Origin 1 SLA"** per cc. Neither
appears on the Rapid Prototyping page, which lists only four machines. Are these current
machines needing full records? Likewise, are **"SLA Imported"** and **"SLA Local"** material
grades on the existing SLA machine, or separate machines?

### CQ-53 · Standards reconciled against the full equipment count `SCOPE`
Standards are now in hand for every machine category (RPT, PPF, RPL, Environmental, EV) from the
equipment deck and NABL scope — but they still need reconciling line-by-line against the 30/32
equipment records (CQ-06) to confirm every individual catalogue machine maps to a standard before
the standards index page is built.

### CQ-55 · Remaining venue documents `ASSET`
Still missing: a seating plan and AV equipment inventory for the auditorium, and a photo gallery
of past exhibitions. (Guidelines PDF is now published and linked as a download on every venue page
and from the booking form's agreement checkbox; booking form, venue rate card and hall photos were
already in hand.)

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

### CQ-59 · Business details for procurement `ASSET`
GST number, registration/CIN details, and reception/office hours including sample drop-off
times. Procurement teams ask for these routinely and none appears on the site.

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
- Confirmation that tender notices can be published publicly (our strong recommendation)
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
| Facilities | `#` | Real hub page `/facilities` |
| Services | `#` | Becomes `/venues` |
| Design Centre | `#` | Link the existing page — it already exists, just unlinked |
| Careers | `#` | Link the existing page |
| **Infrastructure Support** | `#` | **Does a page exist? Build or remove — need a decision** |
| **Timeline** | `#` | **Build as an About section, or remove?** Needs founding date and milestones if built |

Knowledge Centre has been removed from the nav and deleted entirely (page, nav entries, sitemap)
rather than linked — it was a pending stub with no real content behind it.

### CQ-65 · Which privacy policy is authoritative? `BLOCKER for /legal/privacy-policy`
Two exist — `/privacy-policy/` and `/privacy-policy-2/` — and the footer links to the second.
Both redirect to one URL on the new site; we need to know which text is current. A terms-of-use
page does not exist at all and needs to be supplied or drafted.

### CQ-67 · Pages not yet captured `SCOPE · affects Phase 3–7 sequencing`
**Resolved for three of the original nine** — Design Centre, Skill Development and Incubation
Centre now carry real, signed-off content.
**One contradiction to flag:** the Incubation Centre copy states **95 graduated startups**; a
separate ACDRI source states **85 alumni startups**. Needs ACDRI's current figure.

Still outstanding: Large Bed CMM services, Training & Seminar Hall (hall capacity and floor
area — see CQ-01), Life at Auto Cluster plus its five announcement sub-pages, Knowledge Centre,
Careers. Large Bed CMM and Training & Seminar Hall are both commercial pages and are the
priority — I will capture them from the live site before Phase 3 unless ACDRI is supplying
replacement copy.

### CQ-68 · Training & Seminar Hall — "30 CAD/CAM workstations" `INTERIM`
This figure was already live on the site (no source noted) but does not appear anywhere in
ACDRI's "Website Data" document — the only nearby number there is an unrelated hall-seating
count ("30 and 15"), which is itself contradicted by a second figure ("10 and 35") in the same
section. Possibly a misattribution from the rebuild.

**Interim:** withheld from all visitor-facing copy (page title, summary, intro, highlights,
nav description) pending confirmation. Flagged in the data as `kind: 'verify'`.

### CQ-69 · Battery and Cell Testing Lab — new facility, no photography `ASSET · BLOCKER for /facilities/battery-cell-testing-lab`
Not part of the original nine-page audit — this facility doesn't exist on the current live
site at all. It was added from ACDRI's "Website Data" document (NABL-accredited EV cell,
module and battery pack testing, −70 °C to +200 °C). Two gaps remain:
- **No photography exists anywhere** — no asset in the raw image library (`Images/`, which has
  a numbered folder for every other facility) and none in `src/content/images.ts`. The page
  currently ships with no hero image or figure at all rather than a stock substitute.
- **Copy is a transcription, not a confirmation.** The test-method breakdown (capacity &
  efficiency, cycle life, DCIR, dynamic performance, thermal/environmental stress, BMS
  integration, electrical abuse, mechanical integrity) is taken directly from the document but
  has not been signed off by ACDRI as web copy.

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
  copy-pasted from the entry above it and never rewritten, and it ends by saying the Instron
  Actuator is used "for conducting Flexural Testing". Being rewritten to describe endurance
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

1. **CQ-08** — board photograph pairings, so the About page can ship.
2. **CQ-63** — export and import the historical Google Form responses before decommissioning
   the old form. This remains time-sensitive and independent of everything else.
3. **CQ-60** — the hosting/data-residency answer, because it is cheapest to act on now.
4. **Three small contradictions, all needing one-line confirmations:** auditorium capacity
   (174 vs 175, now from three sources — see CQ-01), incubation alumni count (85 vs 95 — see
   CQ-67), and whether ACDRI has a 4-axis VMC (the equipment deck says no, but the PPF intake
   form lists it as a selectable option).
5. **CQ-04 / CQ-05 / CQ-06** — CMM count, the Deep Hole Drilling/die-sinking identity, and the
   30-vs-32 equipment reconciliation. Still needs ACDRI's full catalogue, not just the equipment
   highlights deck.
6. **CQ-59** — GST/CIN and business registration details, still not supplied anywhere.