import type { Equipment, EquipmentCategory, ImageRef } from '@/lib/types'

/**
 * THE EQUIPMENT CATALOGUE - 34 machines.
 *
 * Source: docs/audit/12-equipment-catalogue.md, itself extracted from the
 * global modal library that renders in the DOM of every page on the current
 * site, reconciled down to only the machines `Equipment INPUT DATA01.pdf`
 * (ACDRI's own equipment data sheet) actually lists - the user's explicit
 * choice, since the modal library includes machines no ACDRI document
 * confirms. Removed entirely: 5+1 Axis Laser, Turn Mill Centre, Deep Hole
 * Drilling, Die Sinking EDM, Wire EDM (PPF); FDM (RPT); Melt Flow Indexer,
 * HDT & VICAT Tester, Multi Head Micro Hardness Tester (RPL); the Metrology/CMM
 * record and its "Large Bed CMM & Metrology" category - ACDRI confirmed it
 * runs no such machine or service.
 *
 * COUNT RECONCILIATION (CONTENT_QUESTIONS.md CQ-06)
 *   Prototype production      4   (the 3+1-axis VMC's make corrected TAI -> Mazak; a true
 *                                  5-axis Mazak VMC added, previously unpublished)
 *   Rapid prototyping         7
 *   Environmental             6   (the data sheet's second "Ultra High-Low" chamber added)
 *   Rubber & polymer         11   (Xenon's home category; cross-listed to Environmental)
 *   EV & battery testing      5
 *                            ──
 *                            34
 *
 * CORRECTIONS. Every technical error in the source is corrected here and the
 * published value is retained on the record so the page can show its working.
 * See DESIGN_DIRECTION.md §4.
 */

export const categories: {
  id: EquipmentCategory
  label: string
  facility: string
  /** The isometric illustration on the category's map card. Omitted rather
   * than reusing another category's icon under a false caption - 'battery'
   * has none of its own yet. */
  image?: ImageRef
  /**
   * A signed rate-card PDF for this category, for the one category
   * `/hall-booking/k4x92pzq` doesn't cover (battery - no published figures
   * exist in `content/rates.ts` for it). Unset until ACDRI supplies one -
   * place the file at /public/documents/rate-cards/<category-id>.pdf and
   * set this to that path once it exists; do not fabricate a figure or a
   * link in the meantime. The other four categories link to their own
   * section of the in-site rate card instead - see `rateCardHrefFor`
   * below.
   */
  rateCardUrl?: string
}[] = [
  {
    id: 'prototype',
    label: 'Prototype production',
    facility: 'prototype-production-facility',
    image: {
      src: '/images/equipment/categories/prototype-production.png',
      alt: 'Isometric illustration of a five-axis vertical machining centre',
    },
  },
  {
    id: 'rapid-prototyping',
    label: 'Rapid prototyping',
    facility: 'rapid-prototyping',
    image: {
      src: '/images/equipment/categories/rapid-prototyping.png',
      alt: 'Isometric illustration of an FDM 3D printer',
    },
  },
  {
    id: 'environmental',
    label: 'Environmental testing',
    facility: 'environmental-testing',
    image: {
      src: '/images/equipment/categories/environmental-testing.png',
      alt: 'Isometric illustration of an environmental test chamber',
    },
  },
  {
    id: 'rubber-polymer',
    label: 'Rubber & polymer',
    facility: 'rubber-polymer-testing',
    image: {
      src: '/images/equipment/categories/rubber-polymer.png',
      alt: 'Isometric illustration of a two-roll rubber mill',
    },
  },
  {
    id: 'battery',
    label: 'EV & battery testing',
    facility: 'battery-cell-testing-lab',
    // No `image` - this category previously reused the now-removed
    // Metrology/CMM category's icon under an incorrect "battery pack
    // cycler" caption. The facility's own facilityPhotos entry (a real
    // chamber photo) covers the card instead.
  },
]

/** The four categories `/hall-booking/k4x92pzq` publishes real figures for - matches `RateLine['department']` in lib/types.ts. */
const PUBLISHED_RATE_DEPARTMENTS: EquipmentCategory[] = ['environmental', 'rubber-polymer', 'rapid-prototyping', 'prototype']

/**
 * Where to send a visitor who wants this category's pricing - the in-site
 * rate card's own section for the four categories it covers, or this
 * category's own signed PDF once one exists. `undefined` (never a
 * fabricated link) for battery until ACDRI supplies a rate card.
 */
export function rateCardHrefFor(categoryId: EquipmentCategory): string | undefined {
  if (PUBLISHED_RATE_DEPARTMENTS.includes(categoryId)) return `/hall-booking/k4x92pzq#${categoryId}`
  return categories.find((c) => c.id === categoryId)?.rateCardUrl
}

export const equipment: Equipment[] = [
  // =========================================================================
  // A. PROTOTYPE PRODUCTION FACILITY - 4
  // =========================================================================
  {
    slug: 'five-axis-vmc-rambaudi',
    name: 'VMC, 3+2 Axis (Non-Continuous)',
    category: 'prototype',
    make: 'Rambaudi',
    model: 'MG260',
    machineType: 'Vertical machining centre',
    summary:
      'Large-envelope 3+2-axis vertical machining for casting, dies and moulds, 2D and 3D profile work, boring, drilling and reaming.',
    specs: [
      { label: 'Make', value: 'Rambaudi' },
      { label: 'Model', value: 'MG260' },
      {
        label: 'Axis',
        value: '3 + 2 (non-continuous)',
        flag: {
          kind: 'corrected',
          published: 'Listed on the live site as "5-Axis"',
          note: 'ACDRI\'s own 2026 equipment data sheet names this machine (Rambaudi MG260) as 3+2 axis, non-continuous - not simultaneous 5-axis. A separate, genuinely 5-axis simultaneous machine (Mazak, ⌀700mm × 500mm platform) is also listed there and is now published as its own record (see "five-axis-vmc-mazak" below).',
        },
      },
      {
        label: 'Platform size',
        value: '3000 × 2000 × 800 mm',
        flag: {
          kind: 'corrected',
          published: '3 M * 2 M * 0.8 M',
          note: 'Unit convention normalised to millimetres across the catalogue. Labelled "Platform size", not "Max. job size" - the user\'s own machine data sheet gives this figure under "Platform Size".',
        },
      },
      { label: 'Max. workpiece weight', value: '10,000 kg' },
      { label: 'Suitable for', value: 'Casting, MS, fixture-making and all machinable engineering parts' },
    ],
    applications: [
      'Casting machining',
      'Dies and moulds',
      '2D and 3D profile machining',
      'Boring',
      'Drilling',
      'Reaming',
      'Side-face operations',
    ],
    standards: [],
    // Photo replaced with ACDRI's own 2026 equipment data sheet photo of this machine.
    image: { src: '/images/equipment/five-axis-vmc-rambaudi.jpg', alt: 'Rambaudi five-axis vertical machining centre', width: 1141, height: 760 },
    isAccredited: false,
  },
  {
    slug: 'three-axis-vmc-hartford',
    name: '3-Axis VMC',
    category: 'prototype',
    make: 'Hartford',
    machineType: 'Vertical machining centre',
    summary:
      'Three-axis vertical machining with a 16-tool automatic tool changer, for profile work, boring, drilling and reaming.',
    specs: [
      { label: 'Make', value: 'Hartford' },
      { label: 'Axis', value: '3 axis' },
      {
        label: 'Platform size',
        value: '3000 × 1500 × 650 mm',
        flag: {
          kind: 'corrected',
          published: '3 M * 1.4 M * 0.75 M (old site); 3000mm × 1500mm × 650mm (ACDRI\'s 2026 equipment data sheet)',
          note: 'Updated to match ACDRI\'s own 2026 equipment data sheet. Labelled "Platform size", not "Max. job size" - the user\'s own machine data sheet gives this figure under "Platform Size".',
        },
      },
      {
        label: 'Tool changer',
        value: '16-tool ATC',
        flag: { kind: 'corrected', published: '16 Number tool ATC' },
      },
      { label: 'Suitable for', value: 'Casting, MS, fixture-making and all machinable engineering parts' },
    ],
    applications: ['Casting machining', 'Dies and moulds', '2D and 3D profile machining', 'Boring', 'Drilling', 'Reaming'],
    standards: [],
    image: { src: '/images/equipment/three-axis-vmc-hartford.jpg', alt: 'Hartford three-axis vertical machining centre', width: 915, height: 684 },
    isAccredited: false,
  },
  {
    // New record - `Equipment INPUT DATA01.pdf` lists a true 5-axis Mazak
    // VMC (distinct from the 3+2-axis Rambaudi above) that previously had
    // no specification record at all, per CQ-06.
    slug: 'five-axis-vmc-mazak',
    name: '5-Axis VMC',
    category: 'prototype',
    make: 'MAZAK',
    machineType: 'Vertical machining centre',
    summary: 'Simultaneous 5-axis vertical machining for high-accuracy, high-speed work on multiple surfaces.',
    specs: [
      { label: 'Make', value: 'MAZAK' },
      { label: 'Axis', value: 'Simultaneous 5 axis' },
      { label: 'Platform size', value: '⌀700 mm × 500 mm width' },
      { label: 'Max. workpiece size', value: '⌀850 × 500 mm' },
      { label: 'Max. load', value: '700 kg' },
      { label: 'Tool changer', value: '30-tool ATC' },
      { label: 'Suitable for', value: 'All types of machinable metals' },
    ],
    applications: ['High-accuracy, high-speed machining of multiple surfaces'],
    standards: [],
    image: { src: '/images/equipment/five-axis-vmc-mazak.jpg', alt: 'Mazak five-axis vertical machining centre', width: 860, height: 573 },
    isAccredited: false,
  },
  {
    // `Equipment INPUT DATA01.pdf`'s only 3+1-axis VMC is Mazak, not TAI -
    // no TAI machine appears anywhere in that document. Corrected rather
    // than kept as an unconfirmed make.
    slug: 'three-plus-one-axis-vmc-tai',
    // "(Rotary Attachment)" dropped from the name, and from the summary
    // below - client feedback item 15: this machine is 3+1 axis only, with
    // no rotary attachment.
    name: '3+1 Axis VMC',
    category: 'prototype',
    make: 'MAZAK',
    machineType: 'Vertical machining centre',
    summary:
      'Three-plus-one axis vertical machining with a 24-tool automatic tool changer.',
    specs: [
      {
        label: 'Make',
        value: 'MAZAK',
        flag: {
          kind: 'corrected',
          published: 'TAI',
          note: '`Equipment INPUT DATA01.pdf`\'s only 3+1-axis VMC is Mazak - no TAI machine appears anywhere in that document.',
        },
      },
      { label: 'Axis', value: '3+1 axis' },
      {
        label: 'Platform size',
        value: '950 × 410 mm',
        flag: {
          kind: 'corrected',
          published: '1 M * 0.5 M * 0.65 M',
          note: 'Labelled "Platform size", not "Max. job size" - the user\'s own machine data sheet gives this figure under "Platform Size".',
        },
      },
      { label: 'Max. workpiece size', value: '762 × 410 × 510 mm' },
      { label: 'Max. load', value: '700 kg' },
      {
        label: 'Tool changer',
        value: '24-tool ATC',
        flag: {
          kind: 'corrected',
          published: 'Max. Job Size : Machine Application : … 20 Number Tool ATC Capacity',
          note: '`Equipment INPUT DATA01.pdf` gives 24 tools for this machine.',
        },
      },
      { label: 'Suitable for', value: 'All types of machinable metals' },
    ],
    // Previously 2D and 3D profile machining, boring, drilling, reaming - ACDRI's equipment
    // data sheet gives this 3+1-axis Mazak the same application wording as the 5-axis Mazak
    // above, not the Rambaudi/Hartford profile-machining list this record carried before,
    // which looks like it was copied from the wrong record.
    applications: ['High-accuracy, high-speed machining of multiple surfaces'],
    standards: [],
    image: { src: '/images/equipment/three-plus-one-axis-vmc-tai.jpg', alt: 'Mazak VC-Ez 410 IP three-plus-one axis vertical machining centre', width: 1212, height: 807 },
    isAccredited: false,
  },

  // =========================================================================
  // B. RAPID PROTOTYPING - 7
  // =========================================================================
  {
    slug: 'sla-3d-systems-7000-hd',
    name: 'SLA: 3D Systems 7000 HD',
    category: 'rapid-prototyping',
    make: '3D Systems',
    model: '7000 HD',
    machineType: 'Stereolithography',
    summary:
      'Stereolithography for high-detail production parts and investment casting patterns.',
    specs: [
      { label: 'Make', value: '3D Systems' },
      { label: 'Model', value: '7000 HD' },
      { label: 'Platform size', value: '380 × 380 × 250 mm' },
      {
        label: 'Materials',
        value: 'Visijet SL Flex, Accura Phoenix (Translucent)',
        flag: {
          kind: 'corrected',
          published: 'Accura Phoenix (SLA), Visijet SL Flex',
          note: 'ACDRI\'s equipment data sheet describes the Accura Phoenix resin as "(Translucent)", not "(SLA)" - SLA is this machine\'s process, not a material variant.',
        },
      },
      {
        label: 'Max. job size',
        value: 'No size limitation, with split parts',
      },
      {
        label: 'Suitable for',
        value: 'Aesthetics, fitment and design validation',
      },
    ],
    applications: [
      'Automotive',
      'Aerospace',
      'Research',
      'Medical',
      'Investment casting patterns',
    ],
    standards: [],
    // Photo replaced with ACDRI's own 2026 equipment data sheet photo of this machine.
    image: { src: '/images/equipment/sla-3d-systems-7000-hd.jpg', alt: '3D Systems ProJet 7000 stereolithography machine', width: 546, height: 820 },
    isAccredited: false,
  },
  {
    slug: 'sls-eos-p385',
    name: 'SLS: EOS P385',
    category: 'rapid-prototyping',
    make: 'EOS',
    model: 'P385',
    machineType: 'Selective laser sintering',
    summary:
      'Selective laser sintering in polyamide, for functional engineering parts and medical and architectural models.',
    specs: [
      { label: 'Make', value: 'EOS' },
      { label: 'Model', value: 'P385' },
      {
        label: 'Platform size',
        value: '320 × 320 × 620 mm',
        flag: {
          kind: 'corrected',
          published: 'Platform : 320 mm * 320 mm * 520 mm (this entry\'s own prior figure)',
          note: "Corrected to 620 mm per ACDRI's own machine data sheet, which lists one combined spec for both the EOS P385 and P396 units - now matching the P396 entry below.",
        },
      },
      { label: 'Material', value: 'PA 2200 (polyamide)' },
      { label: 'Max. job size', value: 'No size limitation, with split parts' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: [
      'Engineering functional parts',
      'Automotive parts',
      'Medical: skull and knee-cap models',
      'Architectural models',
      'Styling models',
    ],
    standards: [],
    image: { src: '/images/equipment/sls-eos-p385.jpg', alt: 'EOS P385 selective laser sintering machine', width: 834, height: 556 },
    isAccredited: false,
  },
  {
    slug: 'vacuum-casting-klm',
    name: 'Vacuum Casting: KLM',
    category: 'rapid-prototyping',
    make: 'KLM',
    machineType: 'Vacuum casting',
    summary: 'Silicone-tool vacuum casting for short-run flexible and rigid parts.',
    specs: [
      { label: 'Make', value: 'KLM', unit: 'GmbH' },
      {
        label: 'Platform size',
        value: '2 × 1 × 1 m',
        flag: {
          kind: 'corrected',
          published: '360 × 400 × 460 mm (this entry\'s own prior figure, as "Chamber dimensions")',
          note: 'This entry previously flagged ACDRI\'s 2026 equipment data sheet figure (2 M × 1 M × 1 M) as unconfirmed, suspecting it was mixed up with another machine\'s row. Confirmed by the user as correct for this machine.',
        },
      },
      {
        label: 'Material',
        value: 'PR 700 (PU)',
        flag: {
          kind: 'corrected',
          published: 'ABS-M30, ABS-M30i, ASA (Acrylonitrile Styrene Acrylate)',
          note: 'Client-supplied correction (client feedback item 14): this machine runs PR 700 (PU), not the ABS/ASA materials this record previously carried.',
        },
      },
      { label: 'Max. job size', value: '2 × 1 × 1 m' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Multiple components at low cost'],
    standards: [],
    // Photo shows a visible "NOT IN USE" sign on the unit - crop or reshoot before this
    // goes live; using it as-is until a cleaner shot is available.
    image: { src: '/images/equipment/vacuum-casting-klm.jpg', alt: 'KLM vacuum casting machine', width: 1118, height: 745 },
    isAccredited: false,
  },
  {
    slug: 'sls-eos-p396',
    name: 'SLS: EOS P396',
    category: 'rapid-prototyping',
    make: 'EOS',
    model: 'P396',
    machineType: 'Selective laser sintering',
    summary:
      'A second selective laser sintering unit alongside the EOS P385, in polyamide, for functional engineering parts and medical and architectural models.',
    specs: [
      { label: 'Make', value: 'EOS' },
      { label: 'Model', value: 'P396' },
      { label: 'Platform size', value: '320 × 320 × 620 mm' },
      { label: 'Material', value: 'PA 2200 (polyamide)' },
      { label: 'Max. job size', value: 'No size limitation, with split parts' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: [
      'Engineering functional parts',
      'Automotive parts',
      'Medical: skull and knee-cap models',
      'Architectural models',
      'Styling models',
    ],
    standards: [],
    image: { src: '/images/equipment/sls-eos-p396.jpg', alt: 'EOS P396 selective laser sintering machine mid-print', width: 370, height: 556 },
    isAccredited: false,
  },
  {
    slug: 'dlp-3d-systems-fig4',
    name: 'DLP: 3D Systems Figure 4 Standalone',
    category: 'rapid-prototyping',
    make: '3D Systems',
    model: 'Figure 4 Standalone',
    machineType: 'Digital light processing',
    summary: 'Digital light processing in engineering-grade resins, for small, high-detail parts.',
    specs: [
      { label: 'Make', value: '3D Systems' },
      { label: 'Model', value: 'Figure 4 Standalone' },
      { label: 'Platform size', value: '124 × 70 × 196 mm' },
      { label: 'Materials', value: 'Pro Black 10, Rubber 65, Rubber 90' },
      { label: 'Max. job size', value: 'No size limitation, with split parts' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    image: { src: '/images/equipment/dlp-3d-systems-fig4.jpg', alt: '3D Systems Figure 4 Standalone printer mid-print', width: 504, height: 756 },
    isAccredited: false,
  },
  {
    slug: 'dlp-stratasys-origin-one',
    name: 'DLP: Stratasys Origin One',
    category: 'rapid-prototyping',
    make: 'Stratasys',
    model: 'Origin One',
    machineType: 'Digital light processing',
    summary: 'Digital light processing in Stratasys-validated engineering resins.',
    specs: [
      { label: 'Make', value: 'Stratasys' },
      { label: 'Model', value: 'Origin One' },
      { label: 'Platform size', value: '162 × 108 × 370 mm' },
      { label: 'Materials', value: 'Dura 56, ST 45B' },
      { label: 'Max. job size', value: 'No size limitation, with split parts' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    image: { src: '/images/equipment/dlp-stratasys-origin-one.jpg', alt: 'Stratasys Origin One digital light processing printer', width: 587, height: 881 },
    isAccredited: false,
  },
  {
    slug: 'sla-uniontech-lite-600',
    name: 'SLA: UnionTech Lite 600',
    category: 'rapid-prototyping',
    make: 'UnionTech',
    model: 'Lite 600',
    machineType: 'Stereolithography',
    summary: 'Large-platform stereolithography for bigger parts and multi-part build plates.',
    specs: [
      { label: 'Make', value: 'UnionTech' },
      { label: 'Model', value: 'Lite 600' },
      { label: 'Platform size', value: '600 × 600 × 450 mm' },
      { label: 'Material', value: 'UTR 9000' },
      { label: 'Max. job size', value: 'No size limitation, with split parts' },
      { label: 'Suitable for', value: 'Aesthetics, fitment and design validation' },
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    image: { src: '/images/equipment/sla-uniontech-lite-600.jpg', alt: 'UnionTech Lite 600 stereolithography machine', width: 666, height: 1000 },
    isAccredited: false,
  },

  // =========================================================================
  // C. ENVIRONMENTAL TESTING - 6
  // Every one of these has a title and a photograph and nothing else. This is
  // the most damaging gap in the catalogue: ACDRI markets this service to
  // aeronautical, space and automotive customers, and these are precisely the
  // numbers an engineer needs to know whether their part fits. CQ-50.
  //
  // The Xenon Test Chamber is cross-listed into this category but lives under
  // D. RUBBER & POLYMER TESTING below - confirmed by the user as a Rubber
  // Polymer Lab (RPL) machine, not an Environmental Testing Lab one.
  // =========================================================================
  {
    slug: 'xenon-test-chamber',
    name: 'Xenon Test Chamber',
    category: 'rubber-polymer',
    // No longer cross-listed into Environmental - the client confirmed
    // (client feedback item 10) it does not belong in the ENV Lab at all,
    // only RPL.
    make: 'Q-Lab Corporation',
    model: 'Xe-3',
    machineType: 'Xenon-arc weathering chamber',
    summary:
      'Xenon-arc weathering, reproducing the effect of sunlight, moisture, heat and water spray on a sample.',
    specs: [
      { label: 'Make', value: 'Q-Lab Corporation', unit: 'USA' },
      { label: 'Model', value: 'Xe-3' },
      { label: 'Light source', value: 'Air-cooled xenon arc lamp' },
      { label: 'Sample compartment', value: '450 × 700 mm' },
      { label: 'Irradiance sensors', value: '340 nm, 420 nm, TUV' },
      {
        label: 'Suitable for',
        value: 'Rubber and polymer parts',
      },
    ],
    applications: [
      'Rubber and polymer',
      'Paint and coatings',
      'Cosmetics',
      'Adhesives and sealants',
      'Printing ink, artist material and paper',
      'Packaging',
      'Textile',
      'Pharmaceuticals',
    ],
    standards: [
      'ASTM D1248',
      'ASTM D2565',
      'ASTM D3424',
      'ASTM D3451',
      'ASTM D3794',
      'ASTM D4101',
      'ASTM D4303',
      'ASTM D4459',
      'ASTM D4798',
      'ASTM D5010',
      'ASTM D5071',
      'ASTM D7869',
      'ASTM G151',
      'ASTM G155',
      'ISO 11341',
      'ISO 4892-2',
      'DIN 53387',
    ],
    image: { src: '/images/equipment/xenon-test-chamber.jpg', alt: 'Xenon arc weathering test chamber', width: 1212, height: 808 },
    isAccredited: true,
  },
  {
    // Page copy used to refer to both a "Mini Salt Spray" and a "Big Salt
    // Spray"; the rate card only ever priced a Mini Salt Spray Chamber, and
    // ACDRI's own equipment data sheet lists only this one unit, with full
    // specs - resolves CQ-51.
    slug: 'salt-spray-test-chamber',
    name: 'Mini Salt Spray Chamber',
    category: 'environmental',
    model: 'Kasco 03/04/2k18',
    summary:
      'Accelerated corrosion testing of metals and coated metals in a controlled salt fog atmosphere.',
    specs: [
      { label: 'Model', value: 'Kasco 03/04/2k18' },
      { label: 'Work space', value: '600 × 450 × 450 mm' },
      { label: 'Internal volume', value: '120 litres' },
      { label: 'Temperature range', value: '+5 °C above ambient to +50 °C, ±1 °C' },
      { label: 'Humidity', value: 'Saturated condition' },
      { label: 'Control system', value: 'PPI Humitherm-C' },
      { label: 'Communication', value: 'Manual' },
      { label: 'Rate of fog collection', value: '0.5 – 2 ml/hour' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Coated metals', 'Fasteners'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'ASTM B117', 'ISO 9227'],
    image: { src: '/images/equipment/salt-spray-test-chamber.jpg', alt: 'Mini salt spray corrosion test chamber, asset tag AC/MC/096', width: 761, height: 469 },
    isAccredited: true,
  },
  {
    // Specs and standards from Equipment INPUT DATA01.pdf - resolves CQ-53
    // for this machine.
    slug: 'dust-spray-test-chamber',
    name: 'Dust Spray Chamber', // client feedback item 9
    category: 'environmental',
    model: 'Kasco 76/12/2K5',
    summary:
      'Dust ingress testing, determining the stability of automotive, electronic and electrical items under dust-laden conditions.',
    specs: [
      { label: 'Model', value: 'Kasco 76/12/2K5' },
      { label: 'Work space', value: '1000 × 1000 × 1000 mm' },
      { label: 'Internal volume', value: '1000 litres' },
      { label: 'Temperature range', value: '+5 °C above ambient to +80 °C, ±1 °C' },
      { label: 'Control system', value: 'PPI Humitherm-C and Eurotherm 3216' },
      { label: 'Communication', value: 'Manual' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Electronic assemblies', 'Electrical items'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'JIS D0207'],
    image: {
      src: '/images/equipment/dust-spray-test-chamber.jpg',
      alt: 'Dust ingress test chamber', width: 517, height: 777,
    },
    isAccredited: true,
  },
  {
    // The old site's "Water Spray" and "Rain" tests were near-duplicates
    // (see CQ §E) describing the same chamber. Equipment INPUT DATA01.pdf
    // calls it the Rain Test Chamber - specs and standards from there.
    slug: 'water-spray-test-chamber',
    name: 'Rain Test Chamber', // already matches the client's requested name (item 9)
    category: 'environmental',
    model: 'Kasco 77/12/2k5',
    summary:
      'Water ingress and rain testing, determining stability under rain and shower spray conditions.',
    specs: [
      { label: 'Model', value: 'Kasco 77/12/2k5' },
      { label: 'Work space', value: '1000 × 1000 × 1000 mm' },
      { label: 'Temperature range', value: 'Ambient' },
      { label: 'Water flow rate', value: '24.5 litres/min at 1 kg/cm²' },
      { label: 'Water storage tank', value: '500 × 500 × 450 mm' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Electronic assemblies', 'Electrical items'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'JIS D0203'],
    image: { src: '/images/equipment/water-spray-test-chamber.jpg', alt: 'Rain and water spray ingress test chamber', width: 715, height: 1073 },
    isAccredited: true,
  },
  {
    slug: 'thermal-shock-test-chamber',
    name: 'Thermal Shock Chamber', // client feedback item 9
    category: 'environmental',
    model: 'Kasco 71/12/2k5',
    summary:
      'Rapid transition between two temperature extremes, to reveal failures caused by sudden temperature change.',
    specs: [
      { label: 'Model', value: 'Kasco 71/12/2k5' },
      { label: 'Work space', value: '750 × 750 × 750 mm' },
      { label: 'Internal volume', value: '750 litres' },
      { label: 'Temperature range', value: '−65 °C to +150 °C, ±1.5 °C' },
      { label: 'Heat-up / pull-down rate', value: '2 °C/minute average' },
      { label: 'Control system', value: '2604 Eurotherm' },
      { label: 'Communication', value: 'Manual' },
      { label: 'Data acquisition system', value: 'Suitable' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Electrical components', 'Electronic assemblies'],
    standards: ['JSS 55555', 'IS 9000', 'IEC 60068-2-14'],
    image: { src: '/images/equipment/thermal-shock-test-chamber.jpg', alt: 'Thermal shock test chamber', width: 583, height: 876 },
    isAccredited: true,
  },
  {
    slug: 'high-low-temperature-chamber',
    name: 'High-Low Humidity Chamber', // client feedback item 9
    category: 'environmental',
    make: 'Zetatek',
    model: 'ZHF-10C',
    summary:
      'Cyclic high and low temperature with controlled relative humidity, for climatic and ageing tests.',
    specs: [
      { label: 'Make', value: 'Zetatek' },
      { label: 'Model', value: 'ZHF-10C' },
      { label: 'Work space', value: '1000 × 1000 × 1000 mm' },
      { label: 'Internal volume', value: '1000 litres' },
      { label: 'Temperature range', value: '−70 °C to +200 °C, ±0.5 °C' },
      { label: 'Humidity range', value: 'Up to 97% RH, ±3% RH' },
      { label: 'Heat-up / pull-down rate', value: '5 °C/minute average, adjustable' },
      { label: 'Control system', value: 'Touch screen LCD' },
      { label: 'Communication', value: 'Digital' },
      { label: 'Data acquisition system', value: 'Suitable' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Electrical components', 'Electronic assemblies'],
    standards: [
      'JSS 55555',
      'MIL 202',
      'IS 9000',
      'IEC 60068-2-1',
      'IEC 60068-2-2',
      'IEC 60068-2-30',
      'IEC 60068-2-38',
      'IEC 60068-2-78',
      'IEC 60068-3-1',
    ],
    image: { src: '/images/equipment/high-low-temperature-chamber.jpg', alt: 'Zetatek high-low temperature and humidity chamber, door open showing the interior fans', width: 574, height: 862 },
    isAccredited: true,
  },
  {
    // `Equipment INPUT DATA01.pdf` lists this as a distinct second chamber
    // from the Zetatek above (same document, next entry) - previously
    // withheld pending confirmation it was a real, separate unit (CQ-53).
    slug: 'ultra-high-low-humidity-chamber',
    name: 'Ultra-High Low & Humidity Chamber', // client feedback item 9
    category: 'environmental',
    model: 'UTS08/0724-25 & UTS44/022526',
    summary:
      'Cyclic high and low temperature with controlled relative humidity, for climatic and ageing tests.',
    specs: [
      { label: 'Model', value: 'UTS08/0724-25 & UTS44/022526' },
      { label: 'Work space', value: '1000 × 1000 × 1000 mm' },
      { label: 'Internal volume', value: '1000 litres' },
      { label: 'Temperature range', value: '−70 °C to +180 °C, ±0.5 °C' },
      { label: 'Humidity range', value: 'Up to 97% RH, ±3% RH' },
      { label: 'Heat-up / pull-down rate', value: '5 °C/minute average, adjustable' },
      { label: 'Control system', value: 'Touch screen LCD' },
      { label: 'Communication', value: 'Digital' },
      { label: 'Data acquisition system', value: 'Suitable' },
      { label: 'Safety devices', value: 'Emergency stop, alarms, etc.' },
    ],
    applications: ['Automotive components', 'Electrical components', 'Electronic assemblies'],
    standards: [
      'JSS 55555',
      'MIL 202',
      'IS 9000',
      'IEC 60068-2-1',
      'IEC 60068-2-2',
      'IEC 60068-2-30',
      'IEC 60068-2-38',
      'IEC 60068-2-78',
      'IEC 60068-3-1',
    ],
    image: { src: '/images/equipment/ultra-high-low-humidity-chamber.jpg', alt: 'Ultra Thermal Scientific climatic test chamber in the Environmental Testing Lab', width: 1018, height: 952 },
    isAccredited: true,
  },

  // =========================================================================
  // D. RUBBER & POLYMER TESTING - 11 (includes the Xenon Test Chamber above,
  // physically kept in the Environmental section with the rest of the
  // chambers it's grouped with on the data sheet; cross-listed back here)
  // =========================================================================
  {
    slug: 'universal-testing-machine-tinius-olsen',
    name: 'Universal Testing Machine (UTM)',
    category: 'rubber-polymer',
    make: 'Tinius Olsen',
    model: 'H25KS',
    machineType: 'Universal testing machine with environment chamber and extensometer',
    summary:
      'Tensile, flexural and mechanical property testing of rubber, polymer and metal specimens, with an attached environment chamber.',
    specs: [
      { label: 'Make', value: 'Tinius Olsen', unit: 'United Kingdom' },
      {
        label: 'Model',
        value: 'H25KS',
        flag: {
          kind: 'corrected',
          published: 'Missing - "absent from all source material"',
          note: 'Filled in from ACDRI\'s 2026 equipment data sheet, which also matches this record\'s crosshead travel (1100 mm) and horizontal clearance (405 mm) exactly - high confidence this is the same machine.',
        },
      },
      {
        label: 'Load cell capacity',
        value: '25 kN, 0.5 kN, 0.01 kN',
        flag: {
          kind: 'corrected',
          published: '0.1 – 225 kN (converted from "100 N to 23 Tons", CQ-43)',
          note: 'ACDRI\'s 2026 equipment data sheet gives three interchangeable load cells for this exact machine (model H25KS) - 25 kN, 0.5 kN and 0.01 kN - rather than one 225 kN cell.',
        },
      },
      {
        label: 'Crosshead travel, excl. grips',
        value: '1100 mm',
        flag: {
          kind: 'corrected',
          published: '1100 M',
          note: '1.1 km of crosshead travel is not physically possible.',
        },
      },
      { label: 'Horizontal clearance', value: '405 mm' },
      { label: 'Speed range', value: '0.001 – 1000 mm/min' },
      {
        label: 'Speed at max capacity',
        value: '500 mm/min',
        flag: { kind: 'corrected', published: '1000 mm/min', note: 'Per ACDRI\'s 2026 equipment data sheet.' },
      },
      {
        label: 'Calibration range',
        value: '2 – 250 mm',
      },
      {
        label: 'Environment chamber temperature range',
        value: '−70 to 200 °C',
      },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, soft metal, composite',
      },
    ],
    applications: ['Tensile testing', 'Flexural testing', 'Mechanical testing', 'Tear strength', 'Lap shear strength', 'Compressive testing'],
    standards: ['ASTM D638', 'ASTM D412', 'ASTM D624', 'ASTM D790', 'ASTM D1002', 'ASTM D695', 'ISO 178', 'ISO 527-2', 'IS 3400'],
    image: { src: '/images/equipment/universal-testing-machine-tinius-olsen.jpg', alt: 'Tinius Olsen H25KS universal testing machine with data-logging workstation', width: 710, height: 1066 },
    isAccredited: true,
  },
  {
    // Previously excluded as a suspected duplicate of the Tinius Olsen UTM
    // above (CQ-03). ACDRI's own equipment data sheet lists it immediately
    // after that machine, under a different make and a different load-cell
    // capacity - a second, real machine, not a duplicate entry.
    slug: 'universal-testing-machine-unitech',
    name: 'Universal Testing Machine (UTM): UNITECH',
    category: 'rubber-polymer',
    make: 'UNITECH',
    machineType: 'Universal testing machine',
    summary: 'Tensile, flexural and mechanical property testing of rubber, polymer and metal specimens.',
    specs: [
      { label: 'Make', value: 'UNITECH' },
      { label: 'Load cell capacity', value: '50 kN, 0.5 kN, 0.01 kN' },
      { label: 'Calibration range', value: '2 – 250 mm' },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, soft metal, composite',
      },
    ],
    applications: ['Tensile testing', 'Flexural testing', 'Mechanical testing', 'Tear strength', 'Lap shear strength', 'Compressive testing'],
    standards: ['ASTM D638', 'ASTM D412', 'ASTM D624', 'ASTM D790', 'ASTM D1002', 'ASTM D695', 'ISO 178', 'ISO 527-2', 'IS 3400'],
    image: { src: '/images/equipment/universal-testing-machine-unitech.jpg', alt: 'UNITECH universal testing machine', width: 719, height: 1079 },
    isAccredited: true,
  },
  {
    slug: 'thermogravimetric-analyser-shimadzu',
    name: 'Thermogravimetric Analyser (TGA/DTG)',
    category: 'rubber-polymer',
    make: 'Perkin Elmer',
    model: 'STA 6000',
    machineType: 'Thermal analyser',
    summary:
      'Composition analysis by mass change with temperature: polymer content, filler content and ash content.',
    specs: [
      {
        label: 'Make',
        value: 'Perkin Elmer',
        unit: 'USA',
        flag: {
          kind: 'corrected',
          published: 'Shimadzu / Shimatzu',
          note: 'ACDRI\'s own equipment data sheet names this machine\'s maker as Perkin Elmer, model STA 6000 - resolves CQ-47; the Shimadzu attribution was the old site\'s error. (Shimadzu does make the separate DSC 60 - see that record.)',
        },
      },
      { label: 'Model', value: 'STA 6000' },
      {
        label: 'Temperature range',
        value: 'Room temperature to 1000 °C',
      },
      {
        label: 'Resolution',
        value: '± 0.5 °C',
        flag: {
          kind: 'corrected',
          published: '1 µ (resolution), ± 200 µ (measuring range)',
          note: 'Those figures came from the old site\'s Shimadzu-attributed record. ACDRI\'s own data sheet gives this machine a temperature resolution, not a mass resolution.',
        },
      },
      { label: 'Atmosphere', value: 'Air, oxygen and nitrogen' },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, composite, resin, powders',
      },
    ],
    applications: ['Polymer content', 'Filler content', 'Ash content', 'Material identification'],
    standards: ['ASTM D1131', 'ASTM D6370', 'ASTM E794', 'ASTM D3418'],
    // Client-supplied replacement photo (client feedback item 20): cropped to
    // just the instrument (the client's own photo paired it with a second,
    // unrelated bench shot in the same file) - lower resolution than the
    // other equipment photos, but client-confirmed.
    image: { src: '/images/equipment/thermogravimetric-analyser-shimadzu.jpg', alt: 'Perkin Elmer STA 6000 thermogravimetric analyser, asset tag AC/MC/105', width: 619, height: 517 },
    isAccredited: true,
  },
  {
    slug: 'ozone-test-chamber',
    name: 'Ozone Test Chamber',
    category: 'rubber-polymer',
    model: 'In 2000 – L2 (low concentration)',
    machineType: 'Ozone chamber',
    summary:
      'Ozone resistance testing, determining cracking criteria for rubber in an ozone atmosphere.',
    specs: [
      {
        label: 'Make',
        value: 'Future Foundation',
        unit: 'Delhi, Ozone Analyzer, USA design',
        flag: {
          kind: 'corrected',
          published: 'In USA Inc, India',
          note: 'ACDRI\'s own equipment data sheet names the maker "Future Foundation, Delhi Ozone Analyzer, USA" - resolves CQ-48.',
        },
      },
      {
        label: 'Model',
        value: 'in-2000-L2-LC',
        flag: { kind: 'corrected', published: 'In 2000 – L2 (low concentration)', note: 'ACDRI\'s 2026 equipment data sheet gives the model as "in-2000-L2-LC" - matches closely enough to confirm it\'s the same machine, correcting the punctuation/casing.' },
      },
      {
        label: 'Temperature range',
        value: 'Ambient to 1000 °C',
        flag: {
          kind: 'corrected',
          published: 'Room Temp to 1000C (old site); "Room temperature to 100 °C" shown here previously, on the assumption the degree symbol had been stripped',
          note: 'Reverted: ACDRI\'s 2026 equipment data sheet independently states "Ambient to 1000°C" for this exact machine (same model, same chamber size, same measuring range and gas phase) - the prior assumption that "1000C" meant a stripped-degree-symbol "100°C" was wrong.',
        },
      },
      { label: 'Chamber size', value: '500 × 500 × 600 mm' },
      {
        label: 'Measuring range',
        value: '0 – 200 pphm, multiple ranges',
        flag: {
          kind: 'corrected',
          published: 'Listed twice with near-identical values; a separate "Gas phase: 0 to 9999" field dropped',
          note: 'Duplicate field in the source record, consolidated. The "Gas phase" figure carried no unit in either the old site or ACDRI\'s own equipment data sheet (CQ-49) - dropped rather than published unexplained.',
        },
      },
      {
        label: 'Suitable for',
        value: 'Rubber and polymer',
      },
    ],
    applications: ['Ozone cracking resistance', 'Rubber ageing'],
    standards: ['ASTM D1171', 'ASTM D1149', 'IS 3400 (P-20)', 'ISO 1431-1'],
    // Photo replaced with the client-supplied close-up of the chamber itself
    // (client feedback item 24) - was a distant, through-the-glass-door shot
    // of the lab that barely showed the machine.
    image: { src: '/images/equipment/ozone-test-chamber.jpg', alt: 'Ozone resistance test chamber, control panel and viewing window', width: 654, height: 981 },
    isAccredited: true,
  },
  {
    slug: 'impact-tester-ceast',
    name: 'Impact Tester',
    category: 'rubber-polymer',
    make: 'CEAST S.p.A.',
    model: 'Resil Impactor',
    machineType: 'Pendulum impact tester',
    summary:
      'Izod, Charpy and tensile impact testing, notched and un-notched, with microprocessor control.',
    specs: [
      {
        label: 'Make',
        value: 'CEAST S.p.A.',
        unit: 'Italy',
        flag: { kind: 'corrected', published: 'Ceast, Spa, Itly' },
      },
      {
        label: 'Model',
        value: 'Resil Impactor',
        flag: {
          kind: 'verify',
          published: '0967:000, per ACDRI\'s 2026 equipment data sheet',
          note: 'That figure reads like an internal asset/serial tag rather than a product model name, so "Resil Impactor" (the actual CEAST product line) is kept - flagging the discrepancy rather than overwriting.',
        },
      },
      {
        label: 'Test types',
        value: 'Izod, Charpy and tensile impact; resilience (notched and un-notched)',
        flag: { kind: 'corrected', published: 'Tensile Impact text' },
      },
      {
        label: 'Hammer range',
        value: '4 J, 7.5 J, 25 J',
        flag: {
          kind: 'corrected',
          published: '1to 25 Joules (old site); "1 – 25 J for Izod; 4 – 25 J" shown here previously',
          note: 'ACDRI\'s 2026 equipment data sheet gives three fixed interchangeable hammer weights (4 J, 7.5 J, 25 J) rather than a continuous range.',
        },
      },
      { label: 'Control', value: 'Microprocessor controlled' },
      {
        label: 'Suitable for material',
        value: 'Polymer, composite',
      },
    ],
    applications: ['Impact strength', 'Resilience'],
    standards: ['ISO 180', 'ISO 179', 'ASTM D256', 'ASTM D6110'],
    // Client-supplied correction (client feedback items 17/18): the photo
    // previously here was a wheel-hub-bearing workbench, unrelated equipment -
    // replaced with the client's own photo of the Resil Impactor (lower
    // resolution than the other equipment photos, but confirmed correct).
    image: {
      src: '/images/equipment/impact-tester-ceast.jpg',
      alt: 'CEAST Resil Impactor pendulum impact tester', width: 610, height: 916,
    },
    isAccredited: true,
  },
  {
    slug: 'accelerated-weathering-tester-quv',
    name: 'Accelerated Weathering Tester',
    category: 'rubber-polymer',
    make: 'Q-Lab',
    model: 'QUV/Spray',
    machineType: 'UV weathering tester',
    summary:
      'Accelerated weathering under UV light, condensation, heat and water spray, with irradiance control.',
    specs: [
      { label: 'Make', value: 'Q-Lab', unit: 'USA', flag: { kind: 'corrected', published: 'Q Lab' } },
      { label: 'Model', value: 'QUV/Spray' },
      {
        label: 'Chamber size',
        value: '700 × 400 mm',
        flag: {
          kind: 'corrected',
          published: 'Chamber Size : 75 mm * 150 mm * 6 mm',
          note: 'That figure is the specimen size, not the chamber size - confirmed by ACDRI\'s own equipment data sheet (CQ-46), which gives the chamber/platform as 700 × 400 mm.',
        },
      },
      { label: 'Specimen size', value: '75 × 150 × 6 mm' },
      { label: 'Irradiance range', value: '0 – 1.60 W/m² at 340 nm' },
      { label: 'Lamp', value: 'UVB 313 EL' },
      { label: 'Irradiance control', value: 'Solar Eye' },
      { label: 'Max. sample capacity', value: '24 specimens' },
      { label: 'Fault recognition', value: 'Alarms' },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, paint, composite',
      },
    ],
    applications: ['UV weathering', 'Colour and gloss retention'],
    standards: [
      'ASTM G154',
      'SAE J2020',
      'EN 927-6',
      'ASTM D4587',
      'ASTM D5894',
      'GB/T 16585',
      'ISO 11507',
      'ISO 16474-1',
      'ISO 20340',
      'ASTM D4674',
      'GB/T 16422.3',
      'ISO 4892-3',
      'JIS K 7350-3',
      'JIS D 0205',
    ],
    image: { src: '/images/equipment/accelerated-weathering-tester-quv.jpg', alt: 'Q-Lab QUV accelerated weathering tester', width: 682, height: 454 },
    isAccredited: true,
  },
  {
    slug: 'differential-scanning-calorimeter-shimadzu',
    name: 'Differential Scanning Calorimeter (DSC)',
    category: 'rubber-polymer',
    make: 'Shimadzu',
    model: 'DSC 60',
    machineType: 'Thermal analyser',
    summary:
      'Melting point, crystallisation and degradation behaviour as a function of temperature and time.',
    specs: [
      {
        label: 'Make',
        value: 'Shimadzu',
        unit: 'Japan',
        flag: { kind: 'corrected', published: 'Shimatzu' },
      },
      { label: 'Model', value: 'DSC 60' },
      {
        label: 'Temperature range',
        value: '−100 to 600 °C',
        flag: {
          kind: 'corrected',
          published: 'Room Temp to 6000C (old site); "Room temperature to 600 °C" shown here previously',
          note: 'ACDRI\'s 2026 equipment data sheet gives a wider range for this exact machine (same make and model, DSC 60) - the room-temperature lower bound was incomplete, not wrong.',
        },
      },
      { label: 'Measuring range', value: '± 40 mW' },
      {
        label: 'Resolution',
        value: '± 1 mg',
        flag: {
          kind: 'verify',
          published: 'Resolution: ±1 Mg (ACDRI\'s equipment data sheet); shown here previously as "1 mW" with no source',
          note: 'A mass resolution is an unusual figure for a DSC (a heat-flow instrument, hence its mW measuring range above) - this may be a mistyped power unit rather than a mass. No machine-specific datasheet confirms either reading.',
        },
      },
      {
        label: 'Atmosphere',
        value: 'Air, inert gas (N₂)',
        flag: { kind: 'corrected', published: 'Air, Insert Gas (N2)' },
      },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, composite, resin, powders',
      },
    ],
    applications: ['Melting point', 'Crystallisation', 'Degradation'],
    // Previously ASTM E928/D1525/D648 - D1525 (Vicat softening point) and D648 (heat
    // deflection temperature) are standards for the HDT & VICAT Tester this catalogue's
    // own header note says was removed from the site, not for a DSC. ACDRI's equipment
    // data sheet gives this exact machine (Shimadzu DSC 60) the standards below instead.
    standards: ['ASTM E794', 'ASTM D3418', 'ASTM E2160'],
    // Same thermal-analysis bench photo as the TGA above (DSC 60 sits on the same bench,
    // no separate close-up exists yet) - swap for a dedicated shot if one is taken later.
    // Client-supplied replacement photo (client feedback item 21): lower
    // resolution than the other equipment photos, but client-confirmed.
    image: { src: '/images/equipment/differential-scanning-calorimeter-shimadzu.jpg', alt: 'Shimadzu DSC-60 differential scanning calorimeter on the bench', width: 960, height: 989 },
    isAccredited: true,
  },
  {
    slug: 'ftir-spectrometer-nicolet-380',
    name: 'FTIR Spectrometer',
    category: 'rubber-polymer',
    make: 'Perkin Elmer',
    machineType: 'FTIR spectrometer',
    summary:
      'Polymer and material identification by infrared spectroscopy, against four reference libraries.',
    specs: [
      {
        label: 'Make',
        value: 'Perkin Elmer',
        unit: 'USA',
        flag: {
          kind: 'corrected',
          published: 'ThermoElectron / Nicolet 380 (old site)',
          note: 'ACDRI\'s own equipment data sheet names this machine\'s maker as Perkin Elmer, with a calibration range of 4000–400 cm⁻¹ - it does not give a model number, so the old site\'s "Nicolet 380" (a Thermo product line, inconsistent with Perkin Elmer) is dropped rather than corrected to a guess.',
        },
      },
      { label: 'Calibration range', value: '4000 – 400 cm⁻¹' },
      { label: 'Polymer & plasticiser library', value: '1' },
      { label: 'Hummel polymer library', value: '1' },
      { label: 'Lubrication oil library', value: '1' },
      {
        label: 'Rubber compounding library',
        value: '1',
        flag: {
          kind: 'verify',
          published: 'Rubber Compounding Library',
          note: 'Published without the "– 01 No" count carried by the other three libraries.',
        },
      },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, composite, resin, powders',
      },
    ],
    applications: ['Polymer identification', 'Reverse engineering', 'Material identification'],
    // ACDRI's own equipment data sheet also lists "ASTM D1252" alongside D3677 for this
    // machine. D1252 is "Air Content of Rubber Latex" - unrelated to IR spectroscopy - and
    // reads like a mis-transcription of the E1252 already listed here (same digits, different
    // ASTM committee letter), so it isn't duplicated as a separate standard.
    standards: ['ASTM E1252', 'ASTM D3677'],
    // Client-supplied replacement photo (client feedback item 19): lower
    // resolution than the other equipment photos, but client-confirmed.
    image: { src: '/images/equipment/ftir-spectrometer-nicolet-380.jpg', alt: 'Perkin Elmer FTIR spectrometer, asset tag AC/MC/104', width: 534, height: 925 },
    isAccredited: true,
  },
  {
    slug: 'muffle-furnace-sensoheat',
    name: 'Muffle Furnace',
    category: 'rubber-polymer',
    make: 'Sensoheat Engineering Equipments',
    model: 'i-therm AI-7981',
    machineType: 'Muffle furnace',
    summary: 'High-temperature ashing for filler and ash content determination in rubber and polymer.',
    specs: [
      { label: 'Make', value: 'Sensoheat Engineering Equipments' },
      { label: 'Model', value: 'i-therm AI-7981' },
      { label: 'Calibration range', value: 'Ambient to 1000 °C' },
      { label: 'Heat load', value: '3500 W, 230 VAC, 1-phase, 50 Hz' },
      {
        label: 'Suitable for material',
        value: 'Rubber, polymer, composite',
      },
    ],
    applications: ['Filler content (%)', 'Ash content (%)', 'Material identification'],
    standards: ['ASTM D297', 'IS 3400', 'ASTM D5630', 'ISO 3451', 'ISO 1172'],
    image: { src: '/images/equipment/muffle-furnace-sensoheat.jpg', alt: 'Sensoheat muffle furnace', width: 960, height: 925 },
    isAccredited: false,
  },
  {
    slug: 'spectro-guide-byk-gardner',
    name: 'Spectro Guide',
    category: 'rubber-polymer',
    make: 'BYK-Gardner',
    machineType: 'Spectrophotometer',
    summary: 'Colour measurement for painted, coated and polymer parts.',
    specs: [
      { label: 'Make', value: 'BYK-Gardner', unit: 'Germany' },
      { label: 'Calibration range', value: '0 to 100' },
      {
        label: 'Suitable for material',
        value: 'Polymer, any painted or coated part',
      },
    ],
    applications: ['Delta E value', 'Lab colour value'],
    standards: [],
    image: { src: '/images/equipment/spectro-guide-byk-gardner.jpg', alt: 'BYK-Gardner Spectro-guide sphere colour spectrophotometer in its case', width: 1280, height: 960 },
    isAccredited: false,
  },
  {
    slug: 'micro-tri-gloss-meter-byk-gardner',
    name: 'Micro Tri Gloss Meter',
    category: 'rubber-polymer',
    make: 'BYK-Gardner',
    machineType: 'Gloss meter',
    summary: 'Gloss measurement of rubber and polymer surfaces at three geometries.',
    specs: [
      { label: 'Make', value: 'BYK-Gardner', unit: 'Germany' },
      { label: 'Calibration range', value: '20°, 60°, 85°' },
      {
        label: 'Suitable for material',
        value: 'Rubber and polymer',
      },
    ],
    applications: ['Gloss measurement'],
    standards: [],
    image: { src: '/images/equipment/micro-tri-gloss-meter-byk-gardner.jpg', alt: 'BYK-Gardner micro-TRI-gloss meter', width: 605, height: 534 },
    isAccredited: false,
  },

  // =========================================================================
  // F. EV & BATTERY TESTING - 5
  // =========================================================================
  // Source: "Equipment INPUT DATA01.pdf" (ACDRI, 2026) - the EV Testing Lab
  // had facility-page narrative content with zero catalogued machines until
  // this PDF supplied full specs for all five instruments.
  {
    slug: 'data-acquisition-system-2d',
    name: 'Data Acquisition System',
    category: 'battery',
    make: '2D Debus & Diebold',
    machineType: 'Data acquisition system',
    summary:
      'A 12-channel, 8-sensor data logger for EV two-wheeler road testing: speed, braking, suspension and GPS, stored on the device.',
    specs: [
      { label: 'Make', value: '2D Debus & Diebold' },
      { label: 'Channels', value: '12' },
      { label: 'Sensors', value: '8' },
      {
        label: 'Sensor types',
        value:
          'Pressure, angle potentiometer, level force, linear potentiometer, IMU, static accelerometer, GPS, isolated voltage/current',
      },
      { label: 'Suitable for', value: 'EV two-wheelers' },
    ],
    applications: [
      'Vehicle speed',
      'Brake lever pressure',
      'Brake shoe lever moment',
      'Suspension linear moment',
      'Angular moment of handle',
      'GPS real-time location',
    ],
    standards: [],
    // The one image available for this machine anywhere (ACDRI's own equipment data
    // sheet, p.33) is 2D Debus & Diebold's own catalog photo of their sensor/logger
    // product line, not a photo of ACDRI's specific installed unit - kept anyway, on
    // request, as the closest thing to a real photo of the actual make.
    image: { src: '/images/equipment/data-acquisition-system-2d.jpg', alt: '2D Debus & Diebold data acquisition sensors and logger product line', width: 830, height: 556 },
    isAccredited: false,
  },
  {
    slug: 'cell-tester-neware',
    name: 'Cell Tester',
    category: 'battery',
    make: 'Semco Infratech (Neware)',
    machineType: 'Cell cycler',
    summary:
      'An 8-channel cell cycler with a thermal environment chamber, for charge/discharge, pulse, ramp and endurance testing of individual cells.',
    specs: [
      { label: 'Make', value: 'Semco Infratech (Neware)' },
      { label: 'Voltage', value: '5 V' },
      { label: 'Current', value: '30 A' },
      { label: 'Channels', value: '8 (up to 120 A)' },
      { label: 'Thermal chamber range', value: '−70 to 200 °C' },
      { label: 'Cell sizing', value: '18650–33140' },
      { label: 'Cell type', value: 'Cylindrical, pouch, prismatic' },
      { label: 'Cell chemistry', value: 'NMC, LFP, sodium-ion' },
    ],
    applications: [
      'Charge and discharge',
      'Pause and pulse',
      'Ramp (increasing/decreasing current)',
      'CV, CC, CVCC',
      'DCIR',
      'Endurance test',
      'Drive cycle',
    ],
    standards: ['AIS 156', 'AIS 0038', 'IEC 62133-2', 'IS 16046', 'IS 17882', 'IEC 62620', 'UN 38.3'],
    image: { src: '/images/equipment/cell-tester-neware.jpg', alt: 'Neware cell cycler with cell holders and pouch cells on the bench, asset tag AC/MC/117', width: 983, height: 561 },
    isAccredited: false,
  },
  {
    slug: 'battery-tester-ador-digatron',
    name: 'Battery Tester',
    category: 'battery',
    make: 'Ador Digatron',
    machineType: 'Battery pack cycler',
    summary:
      'A 4-channel battery pack cycler with CAN communication and a thermal environment chamber, for Li-ion and lead-acid pack testing.',
    specs: [
      { label: 'Make', value: 'Ador Digatron' },
      { label: 'Voltage', value: '120 V' },
      { label: 'Current', value: '100 A' },
      { label: 'Channels', value: '4 (up to 400 A)' },
      { label: 'Thermal chamber range', value: '−70 to 200 °C' },
      { label: 'Suitable for', value: 'Li-ion battery pack, lead-acid battery' },
    ],
    applications: [
      'Charge and discharge',
      'Pause and cycles',
      'Ramp (increasing/decreasing current)',
      'CV, CC',
      'DCIR',
      'Endurance test',
      'Drive cycle',
    ],
    standards: ['AIS 156', 'AIS 038', 'IEC 62133-2', 'IEC 60068', 'IEC 62620', 'UN 38.3', 'IS 17882'],
    image: { src: '/images/equipment/battery-tester-ador-digatron.jpg', alt: 'Ador Digatron battery pack cycler cabinet', width: 447, height: 672 },
    isAccredited: false,
  },
  {
    slug: 'battery-drop-immersion-test',
    name: 'Battery Drop & Immersion Test',
    category: 'battery',
    make: 'In-house',
    machineType: 'Drop and immersion test rig',
    summary: 'A 1 m drop rig and immersion tank for IPX7 and drop testing of batteries and logistics boxes.',
    specs: [
      { label: 'Make', value: 'In-house' },
      { label: 'Drop height', value: '1 m' },
      { label: 'Immersion tank', value: '1.3 × 1.3 × 1.2 m' },
      { label: 'Max. weight', value: '250 kg' },
      {
        label: 'Suitable for',
        value: 'EV battery logistics boxes, water drums, barrels, Li-ion battery, Li-ion cell, Li-ion battery container, automotive components',
      },
    ],
    applications: ['IPX7 ingress test', 'Drop test'],
    standards: ['IEC 62133', 'IS 16046', 'UN 38.3', 'AIS 156', 'AIS 038', 'IEC 60068-2'],
    image: { src: '/images/equipment/battery-drop-immersion-test.jpg', alt: 'Drop-test gantry with hoist and stainless steel immersion tank', width: 843, height: 886 },
    isAccredited: false,
  },
  {
    slug: 'high-low-humidity-chamber-indeecon',
    name: 'High-Low Humidity Chamber (EV Lab)',
    category: 'battery',
    make: 'Indeecon Equipments & Instruments',
    model: 'INDEE-CETC',
    machineType: 'High-low & thermal shock chamber',
    summary:
      'A dedicated high-low and thermal shock chamber for the EV lab: thermal cycling, damp heat and cold testing of automotive and battery components.',
    specs: [
      { label: 'Make', value: 'Indeecon Equipments & Instruments' },
      { label: 'Model', value: 'INDEE-CETC' },
      { label: 'Platform size', value: '1 × 1 × 1 m' },
      { label: 'Temperature range', value: '−70 to +200 °C' },
      { label: 'Humidity range', value: '10% to 95% RH' },
      { label: 'Accuracy', value: '±0.5 °C / ±3% RH' },
      {
        label: 'Suitable for',
        value: 'Environmental testing of automotive parts, electronics and electrical testing, cells and battery pack testing (charging and discharging)',
      },
    ],
    applications: ['Thermal cycle', 'Thermal shock', 'Damp heat', 'Cold test'],
    standards: [
      'AIS 156',
      'AIS 038',
      'UN 38.3',
      'JSS 55555',
      'MIL 202',
      'IS 9000',
      'IEC 60068-2-1',
      'IEC 60068-2-2',
      'IEC 60068-2-30',
      'IEC 60068-2-38',
      'IEC 60068-2-78',
      'IEC 60068-3-1',
      'IEC 60068-3-5',
    ],
    image: { src: '/images/equipment/high-low-humidity-chamber-indeecon.jpg', alt: 'Indeecon high-low humidity and thermal shock chamber in the EV lab', width: 677, height: 1017 },
    isAccredited: false,
  },
]

// ---------------------------------------------------------------------------
// Queries. These are the seams that become Payload calls.
// ---------------------------------------------------------------------------

export function getEquipment(slug: string): Equipment | undefined {
  return equipment.find((e) => e.slug === slug)
}

export function getEquipmentByCategory(category: EquipmentCategory): Equipment[] {
  return equipment.filter((e) => e.category === category || e.alsoIn?.includes(category))
}

/** Every distinct ASTM/ISO number in the catalogue, for the standards index. */
export function allStandards(): string[] {
  return [...new Set(equipment.flatMap((e) => e.standards))].sort()
}

export function allMakes(): string[] {
  return [...new Set(equipment.map((e) => e.make).filter((m): m is string => Boolean(m)))].sort()
}

/** Records still awaiting data from ACDRI - drives the CONTENT_QUESTIONS list. */
export function incompleteRecords(): Equipment[] {
  return equipment.filter((e) => e.specs.some((s) => s.flag?.kind === 'missing'))
}
