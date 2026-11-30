import type { Equipment, EquipmentCategory, ImageRef } from '@/lib/types'

/**
 * THE EQUIPMENT CATALOGUE — 42 machines.
 *
 * Source: docs/audit/12-equipment-catalogue.md, itself extracted from the
 * global modal library that renders in the DOM of every page on the current
 * site. None of it is crawlable today and none of it has a URL. This is the
 * single largest untapped content asset ACDRI has.
 *
 * COUNT RECONCILIATION (CONTENT_QUESTIONS.md CQ-06)
 *   Prototype production      8
 *   Rapid prototyping         8   (4 added from Equipment INPUT DATA01.pdf)
 *   Environmental             6   (Xenon published here, cross-listed to RPL)
 *   Rubber & polymer         14   (3 added from Equipment INPUT DATA01.pdf; the second UTM, CQ-03, is now
 *                                  published as its own record — the data sheet lists it as a distinct
 *                                  machine, not a duplicate. The Instron Actuator, CQ-50, is removed —
 *                                  absent from that same data sheet's 12-machine RPL list.)
 *   Metrology                 1
 *   EV & battery testing      5   (added from Equipment INPUT DATA01.pdf)
 *                            ──
 *                            42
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
   * than reusing another category's icon under a false caption — 'battery'
   * has none of its own yet. */
  image?: ImageRef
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
    id: 'metrology',
    label: 'Metrology & CMM',
    facility: 'large-bed-cmm-services',
    image: {
      src: '/images/equipment/categories/metrology-cmm.png',
      alt: 'Isometric illustration of a coordinate measuring machine',
    },
  },
  {
    id: 'battery',
    label: 'EV & battery testing',
    facility: 'battery-cell-testing-lab',
    // No `image` — this category previously reused metrology's CMM icon
    // under an incorrect "battery pack cycler" caption. The facility's own
    // facilityPhotos entry (a real chamber photo) covers the card instead.
  },
]


/** Placeholder for the six chambers that have no specifications at all. */
const NO_SPECS = (what: string) => [
  {
    label: 'Make and model',
    flag: {
      kind: 'missing' as const,
      note: `Requested from ACDRI — no make, model or ${what} appears in any source material.`,
    },
  },
]

export const equipment: Equipment[] = [
  // =========================================================================
  // A. PROTOTYPE PRODUCTION FACILITY — 8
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
          note: 'ACDRI\'s own 2026 equipment data sheet names this machine (Rambaudi MG260) as 3+2 axis, non-continuous — not simultaneous 5-axis. A separate, genuinely 5-axis simultaneous machine (Mazak, ⌀700mm × 500mm platform) is also listed there; it does not currently have its own catalogue record.',
        },
      },
      {
        label: 'Max. job size',
        value: '3000 × 2000 × 800 mm',
        flag: {
          kind: 'corrected',
          published: '3 M * 2 M * 0.8 M',
          note: 'Unit convention normalised to millimetres across the catalogue.',
        },
      },
      { label: 'Max. workpiece weight', value: '10,000 kg' },
    ],
    applications: [
      '2D and 3D profile machining',
      'Boring',
      'Drilling',
      'Reaming',
      'Side-face operations',
    ],
    standards: [],
    image: { src: '/images/equipment/five-axis-vmc-rambaudi.png', alt: 'Rambaudi five-axis vertical machining centre', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
    rate: { department: 'prototype', process: '5 Axis Machining', uom: 'Per hour', min: 1800, max: 2000 },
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
      {
        label: 'Max. job size',
        value: '3000 × 1500 × 650 mm',
        flag: {
          kind: 'corrected',
          published: '3 M * 1.4 M * 0.75 M (old site); 3000mm × 1500mm × 650mm (ACDRI\'s 2026 equipment data sheet)',
          note: 'Updated to match ACDRI\'s own 2026 equipment data sheet.',
        },
      },
      {
        label: 'Tool changer',
        value: '16-tool ATC',
        flag: { kind: 'corrected', published: '16 Number tool ATC' },
      },
    ],
    applications: ['2D and 3D profile machining', 'Boring', 'Drilling', 'Reaming'],
    standards: [],
    image: { src: '/images/equipment/three-axis-vmc-hartford.png', alt: 'Hartford three-axis vertical machining centre', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'five-plus-one-axis-laser-trumpf',
    name: '5+1 Axis Laser (Rotary Attachment)',
    category: 'prototype',
    make: 'TRUMPF',
    machineType: 'Laser cutting and welding centre',
    summary:
      'Five-axis laser cutting with a rotary attachment and welding head. Oxygen cutting to 12 mm, nitrogen cutting to 8 mm.',
    specs: [
      { label: 'Make', value: 'TRUMPF' },
      {
        label: 'Max. job size',
        value: '3000 × 1500 × 750 mm',
        flag: { kind: 'corrected', published: '3 M * 1.5 M * 0.75 M (4.5 KW)' },
      },
      { label: 'Laser power', value: '4.5 kW', flag: { kind: 'corrected', published: '4.5 KW' } },
      { label: 'Oxygen cutting', value: 'up to 12 mm' },
      { label: 'Nitrogen cutting', value: 'up to 8 mm' },
    ],
    applications: ['2D and 3D profile cutting', 'Sheet metal form part cutting', 'Laser welding'],
    standards: [],
    image: { src: '/images/equipment/five-plus-one-axis-laser-trumpf.png', alt: 'TRUMPF five-axis laser cutting centre with rotary attachment', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'three-plus-one-axis-vmc-tai',
    name: '3+1 Axis VMC (Rotary Attachment)',
    category: 'prototype',
    make: 'TAI',
    machineType: 'Vertical machining centre',
    summary:
      'Three-plus-one axis vertical machining with a rotary attachment and a 20-tool automatic tool changer.',
    specs: [
      {
        label: 'Make',
        value: 'TAI',
      },
      {
        label: 'Max. job size',
        value: '1000 × 500 × 650 mm',
        flag: { kind: 'corrected', published: '1 M * 0.5 M * 0.65 M' },
      },
      {
        label: 'Tool changer',
        value: '20-tool ATC',
        flag: {
          kind: 'corrected',
          published: 'Max. Job Size : Machine Application : … 20 Number Tool ATC Capacity',
          note: 'The source record repeats the "Max. Job Size" label on a row containing the machine application — a data-entry fault.',
        },
      },
    ],
    applications: ['2D and 3D profile machining', 'Boring', 'Drilling', 'Reaming'],
    standards: [],
    image: { src: '/images/equipment/three-plus-one-axis-vmc-tai.jpg', alt: 'TAI three-plus-one axis vertical machining centre', width: 560, height: 373, needsPhotography: true },
    isAccredited: false,
    rate: { department: 'prototype', process: '3 + 1 Axis', uom: 'Per hour', min: 300, max: 400 },
  },
  {
    slug: 'turn-mill-centre-ace',
    name: 'Turn Mill Centre',
    category: 'prototype',
    make: 'ACE',
    machineType: 'Turn-mill centre',
    summary: 'Turning and milling in one setup, with a 12-station tool turret.',
    specs: [
      { label: 'Make', value: 'ACE' },
      {
        label: 'Max. job size',
        value: '⌀250 × 600 mm',
        flag: {
          kind: 'corrected',
          published: '@ 250 * 600 mm',
          note: 'The diameter symbol was lost to character encoding and rendered as "@".',
        },
      },
      { label: 'Turret', value: '12-station tool turret' },
    ],
    applications: [
      'Turning',
      'Milling',
      'Boring',
      'Drilling',
      'Reaming',
    ],
    standards: [],
    image: { src: '/images/equipment/turn-mill-centre-ace.png', alt: 'ACE turn mill centre', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'deep-hole-drilling-ixion',
    name: 'Deep Hole Drilling',
    category: 'prototype',
    make: 'Ixion',
    machineType: 'Deep hole drilling machine',
    summary: 'Single-stroke deep hole drilling to 650 mm depth at 20 mm diameter.',
    specs: [
      { label: 'Make', value: 'Ixion' },
      {
        label: 'Max. job size',
        value: '1700 × 400 mm',
        flag: { kind: 'corrected', published: '1.7 M * 0.4 M' },
      },
      {
        label: 'Drilling capacity',
        value: '650 mm depth in one stroke, ⌀20',
        flag: {
          kind: 'corrected',
          published: 'One Stroke 650 mm Deep Hole * ¢20',
          note: 'A cent sign was published in place of the diameter symbol.',
        },
      },
    ],
    applications: ['Deep hole drilling'],
    standards: [],
    image: { src: '/images/equipment/deep-hole-drilling-ixion.png', alt: 'Ixion deep hole drilling machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'die-sinking-edm',
    name: 'Die Sinking EDM',
    category: 'prototype',
    machineType: 'Z NC',
    summary: 'Electrical discharge machining for die sinking work.',
    specs: [
      {
        label: 'Machine name',
        value: 'Die Sinking EDM',
        flag: {
          kind: 'verify',
          published: 'Deep Hole Drilling',
          note: 'Published under the same title as the Ixion drill above, but its stated application is die sinking. Almost certainly a die-sinking EDM. Correct name, make and model requested from ACDRI (CQ-05).',
        },
      },
      { label: 'Machine type', value: 'Z NC' },
      {
        label: 'Max. job size',
        value: '2500 × 1200 mm',
        flag: {
          kind: 'corrected',
          published: '2.5 M * 1.2 M/li>',
          note: 'Leaked HTML — "/li>" was printing as visible text on the live site.',
        },
      },
      { label: 'Make', flag: { kind: 'missing', note: 'Not published anywhere.' } },
    ],
    applications: ['Die sinking'],
    standards: [],
    image: { src: '/images/equipment/die-sinking-edm.png', alt: 'Die sinking electrical discharge machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'wire-edm',
    name: 'W-EDM',
    category: 'prototype',
    machineType: 'CNC',
    summary: 'Submerged-type CNC wire electrical discharge machining.',
    specs: [
      { label: 'Machine type', value: 'CNC' },
      { label: 'Max. job size', value: '620 × 420 × 300 mm' },
      { label: 'Cutting', value: 'Wire cutting, submerged type' },
      { label: 'Make', flag: { kind: 'missing', note: 'Not published anywhere.' } },
    ],
    applications: ['Wire cutting'],
    standards: [],
    image: { src: '/images/equipment/wire-edm.png', alt: 'CNC wire electrical discharge machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },

  // =========================================================================
  // B. RAPID PROTOTYPING — 8
  // =========================================================================
  {
    slug: 'sla-3d-systems-7000-hd',
    name: 'SLA — 3D Systems 7000 HD',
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
      { label: 'Materials', value: 'Accura Phoenix (SLA), Visijet SL Flex' },
    ],
    applications: [
      'Automotive',
      'Aerospace',
      'Research',
      'Medical',
      'Investment casting patterns',
    ],
    standards: [],
    image: { src: '/images/equipment/sla-3d-systems-7000-hd.jpg', alt: '3D Systems 7000 HD stereolithography machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
    rate: { department: 'rapid-prototyping', process: 'SLA (imported resin)', uom: 'Per cc', min: 40, max: 80 },
  },
  {
    slug: 'sls-eos-p385',
    name: 'SLS — EOS P385',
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
        value: '320 × 320 × 520 mm',
        flag: { kind: 'corrected', published: 'Platform : 320 mm * 320 mm * 520 mm' },
      },
      { label: 'Material', value: 'PA (polyamide)' },
    ],
    applications: [
      'Engineering functional parts',
      'Automotive parts',
      'Medical — skull and knee-cap models',
      'Architectural models',
      'Styling models',
    ],
    standards: [],
    image: { src: '/images/equipment/sls-eos-p385.jpg', alt: 'EOS P385 selective laser sintering machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
    rate: { department: 'rapid-prototyping', process: 'SLS', uom: 'Per cc', min: 30, max: 40 },
  },
  {
    slug: 'fdm-stratasys-450mc',
    name: 'FDM — Stratasys 450 MC',
    category: 'rapid-prototyping',
    make: 'Stratasys',
    model: 'Fortus 450mc',
    machineType: 'Fused deposition modelling',
    summary: 'Fused deposition modelling in production-grade ABS and ASA thermoplastics.',
    specs: [
      { label: 'Make', value: 'Stratasys' },
      { label: 'Model', value: '450 MC' },
      {
        label: 'Platform size',
        value: '406 × 355 × 406 mm',
        flag: { kind: 'corrected', published: '(406 x 355 x 406 mm)' },
      },
      { label: 'Materials', value: 'ABS-ESD, ABS-M30, ABS-M30i, ASA' },
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical'],
    standards: [],
    image: { src: '/images/equipment/fdm-stratasys-450mc.jpg', alt: 'Stratasys 450 MC fused deposition modelling machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'vacuum-casting-klm',
    name: 'Vacuum Casting — KLM',
    category: 'rapid-prototyping',
    make: 'KLM',
    machineType: 'Vacuum casting',
    summary: 'Silicone-tool vacuum casting for short-run flexible and rigid parts.',
    specs: [
      { label: 'Make', value: 'KLM', unit: 'GmbH', flag: { kind: 'verify', note: 'ACDRI\'s 2026 equipment data sheet gives "KLM, GmbH" — confirms the make but adds no new detail.' } },
      {
        label: 'Chamber dimensions',
        value: '360 × 400 × 460 mm',
        flag: {
          kind: 'verify',
          published: '2 M × 1 M × 1 M, per ACDRI\'s 2026 equipment data sheet',
          note: 'That sheet\'s platform size for this machine is far larger than this record\'s, and its material list (ABS-M30, ABS-M30i, ASA) matches FDM/SLA thermoplastics rather than a vacuum-casting resin — it looks like the sheet\'s vacuum-casting row was mixed up with another machine\'s data. Not applied here pending confirmation.',
        },
      },
      {
        label: 'Materials',
        flag: {
          kind: 'verify',
          published: 'Renishaw (Flexible Rubber)50 ~ 90 Shore hardness',
          note: 'Renishaw is a metrology company, not a casting-resin supplier. Probably Renshape or a similar urethane. Not published until ACDRI confirms — a wrong supplier name is a credibility problem (CQ-44).',
        },
      },
      {
        label: 'Shore hardness range',
        value: '50 – 90 Shore',
      },
    ],
    applications: ['Aerospace', 'Research', 'Medical'],
    standards: [],
    image: { src: '/images/equipment/vacuum-casting-klm.jpg', alt: 'KLM vacuum casting machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },
  {
    slug: 'sls-eos-p396',
    name: 'SLS — EOS P396',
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
    ],
    applications: [
      'Engineering functional parts',
      'Automotive parts',
      'Medical — skull and knee-cap models',
      'Architectural models',
      'Styling models',
    ],
    standards: [],
    isAccredited: false,
  },
  {
    slug: 'dlp-3d-systems-fig4',
    name: 'DLP — 3D Systems Figure 4 Standalone',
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
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    isAccredited: false,
    rate: { department: 'rapid-prototyping', process: 'Figure 4 - Standalone Pro black', uom: 'Per cc', min: 100, max: 120 },
  },
  {
    slug: 'dlp-stratasys-origin-one',
    name: 'DLP — Stratasys Origin One',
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
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    isAccredited: false,
    rate: { department: 'rapid-prototyping', process: 'Origin 1 SLA', uom: 'Per cc', min: 55, max: 75 },
  },
  {
    slug: 'sla-uniontech-lite-600',
    name: 'SLA — UnionTech Lite 600',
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
    ],
    applications: ['Automotive', 'Aerospace', 'Research', 'Medical', 'Investment casting patterns'],
    standards: [],
    isAccredited: false,
  },

  // =========================================================================
  // C. ENVIRONMENTAL TESTING — 6
  // Every one of these has a title and a photograph and nothing else. This is
  // the most damaging gap in the catalogue: ACDRI markets this service to
  // aeronautical, space and automotive customers, and these are precisely the
  // numbers an engineer needs to know whether their part fits. CQ-50.
  // =========================================================================
  {
    slug: 'xenon-test-chamber',
    name: 'Xenon Test Chamber',
    category: 'environmental',
    alsoIn: ['rubber-polymer'],
    summary:
      'Xenon-arc weathering, reproducing the effect of sunlight, moisture, heat and water spray on a sample.',
    specs: NO_SPECS('chamber size, irradiance range or temperature range'),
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
    standards: [],
    image: { src: '/images/equipment/xenon-test-chamber.jpg', alt: 'Xenon arc weathering test chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'Xenon Test Chamber', uom: 'Per hour / per 3 samples', min: 80, max: 120 },
  },
  {
    // Page copy used to refer to both a "Mini Salt Spray" and a "Big Salt
    // Spray"; the rate card only ever priced a Mini Salt Spray Chamber, and
    // ACDRI's own equipment data sheet lists only this one unit, with full
    // specs — resolves CQ-51.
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
      { label: 'Rate of fog collection', value: '0.5 – 2 ml/hour' },
    ],
    applications: ['Automotive components', 'Coated metals', 'Fasteners'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'ASTM B117', 'ISO 9227'],
    image: { src: '/images/equipment/salt-spray-test-chamber.jpg', alt: 'Mini salt spray corrosion test chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'environmental', process: 'Mini Salt Spray Chamber', uom: 'Per hour', min: 40, max: 50 },
  },
  {
    // Specs and standards from Equipment INPUT DATA01.pdf — resolves CQ-53
    // for this machine.
    slug: 'dust-spray-test-chamber',
    name: 'Dust Spray Test Chamber',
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
    ],
    applications: ['Automotive components', 'Electronic assemblies', 'Electrical items'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'JIS D0207'],
    image: {
      src: '/images/equipment/dust-spray-test-chamber.jpg',
      alt: 'Dust ingress test chamber', width: 500, height: 333,
      needsPhotography: true,
    },
    isAccredited: true,
    rate: { department: 'environmental', process: 'Dust Spray Chamber', uom: 'Per hour', min: 450, max: 550 },
  },
  {
    // The old site's "Water Spray" and "Rain" tests were near-duplicates
    // (see CQ §E) describing the same chamber. Equipment INPUT DATA01.pdf
    // calls it the Rain Test Chamber — specs and standards from there.
    slug: 'water-spray-test-chamber',
    name: 'Rain Test Chamber',
    category: 'environmental',
    model: 'Kasco 77/12/2k5',
    summary:
      'Water ingress and rain testing, determining stability under rain and shower spray conditions.',
    specs: [
      { label: 'Model', value: 'Kasco 77/12/2k5' },
      { label: 'Work space', value: '1000 × 1000 × 1000 mm' },
      { label: 'Water flow rate', value: '24.5 litres/min at 1 kg/cm²' },
      { label: 'Water storage tank', value: '500 × 500 × 450 mm' },
    ],
    applications: ['Automotive components', 'Electronic assemblies', 'Electrical items'],
    standards: ['JSS 55555', 'MIL 202', 'IS 9000', 'JIS D0203'],
    image: { src: '/images/equipment/water-spray-test-chamber.jpg', alt: 'Rain and water spray ingress test chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'environmental', process: 'Water Spray Chamber', uom: 'Per hour', min: 400, max: 500 },
  },
  {
    slug: 'thermal-shock-test-chamber',
    name: 'Thermal Shock Test Chamber',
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
    ],
    applications: ['Automotive components', 'Electrical components', 'Electronic assemblies'],
    standards: ['JSS 55555', 'IS 9000', 'IEC 60068-2-14'],
    image: { src: '/images/equipment/thermal-shock-test-chamber.jpg', alt: 'Thermal shock test chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'environmental', process: 'Thermal shock chamber', uom: 'Per hour', min: 190, max: 220 },
  },
  {
    // Equipment INPUT DATA01.pdf actually lists two near-identical chambers
    // here (Zetatek ZHF-10C to +200 °C, and a second "Ultra High Low"
    // UTS08/UTS44 unit to +180 °C) — see CQ-53. Using the Zetatek as the
    // one published record rather than splitting into two without being
    // asked to, the same caution CQ-03's duplicate UTM got before its
    // second record was confirmed.
    slug: 'high-low-temperature-chamber',
    name: 'High-Low Temperature & Humidity Chamber',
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
      { label: 'Heat-up / pull-down rate', value: '5 °C/minute average' },
      { label: 'Control system', value: 'Touch screen LCD' },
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
    image: { src: '/images/equipment/high-low-temperature-chamber.jpg', alt: 'High-low cyclic temperature and humidity chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'environmental', process: 'High-Low Chamber', uom: 'Per hour', min: 275, max: 320 },
  },

  // =========================================================================
  // D. RUBBER & POLYMER TESTING — 14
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
          published: 'Missing — "absent from all source material"',
          note: 'Filled in from ACDRI\'s 2026 equipment data sheet, which also matches this record\'s crosshead travel (1100 mm) and horizontal clearance (405 mm) exactly — high confidence this is the same machine.',
        },
      },
      {
        label: 'Load cell capacity',
        value: '25 kN, 0.5 kN, 0.01 kN',
        flag: {
          kind: 'corrected',
          published: '0.1 – 225 kN (converted from "100 N to 23 Tons", CQ-43)',
          note: 'ACDRI\'s 2026 equipment data sheet gives three interchangeable load cells for this exact machine (model H25KS) — 25 kN, 0.5 kN and 0.01 kN — rather than one 225 kN cell.',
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
    ],
    applications: ['Tensile testing', 'Flexural testing', 'Mechanical testing', 'Tear strength', 'Lap shear strength', 'Compressive testing'],
    standards: ['ASTM D638', 'ASTM D412', 'ASTM D624', 'ASTM D790', 'ASTM D1002', 'ASTM D695', 'ISO 178', 'ISO 527-2', 'IS 3400'],
    image: { src: '/images/equipment/universal-testing-machine-tinius-olsen.jpg', alt: 'Tinius Olsen universal testing machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'UTM', uom: 'Per sample', min: 1800, max: 2100 },
  },
  {
    // Previously excluded as a suspected duplicate of the Tinius Olsen UTM
    // above (CQ-03). ACDRI's own equipment data sheet lists it immediately
    // after that machine, under a different make and a different load-cell
    // capacity — a second, real machine, not a duplicate entry.
    slug: 'universal-testing-machine-unitech',
    name: 'Universal Testing Machine (UTM) — UNITECH',
    category: 'rubber-polymer',
    make: 'UNITECH',
    machineType: 'Universal testing machine',
    summary: 'Tensile, flexural and mechanical property testing of rubber, polymer and metal specimens.',
    specs: [
      { label: 'Make', value: 'UNITECH' },
      { label: 'Load cell capacity', value: '50 kN, 0.5 kN, 0.01 kN' },
      { label: 'Calibration range', value: '2 – 250 mm' },
    ],
    applications: ['Tensile testing', 'Flexural testing', 'Mechanical testing', 'Tear strength', 'Lap shear strength', 'Compressive testing'],
    standards: ['ASTM D638', 'ASTM D412', 'ASTM D624', 'ASTM D790', 'ASTM D1002', 'ASTM D695', 'ISO 178', 'ISO 527-2', 'IS 3400'],
    image: { src: '/images/equipment/universal-testing-machine-unitech.jpg', alt: 'UNITECH universal testing machine', width: 500, height: 333, needsPhotography: true },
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
      'Composition analysis by mass change with temperature — polymer content, filler content and ash content.',
    specs: [
      {
        label: 'Make',
        value: 'Perkin Elmer',
        unit: 'USA',
        flag: {
          kind: 'corrected',
          published: 'Shimadzu / Shimatzu',
          note: 'ACDRI\'s own equipment data sheet names this machine\'s maker as Perkin Elmer, model STA 6000 — resolves CQ-47; the Shimadzu attribution was the old site\'s error. (Shimadzu does make the separate DSC 60 — see that record.)',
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
    ],
    applications: ['Polymer content', 'Filler content', 'Ash content', 'Material identification'],
    standards: [],
    image: { src: '/images/equipment/thermogravimetric-analyser-shimadzu.jpg', alt: 'Perkin Elmer STA 6000 thermogravimetric analyser', width: 500, height: 333, needsPhotography: true },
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
        unit: 'Delhi — Ozone Analyzer, USA design',
        flag: {
          kind: 'corrected',
          published: 'In USA Inc, India',
          note: 'ACDRI\'s own equipment data sheet names the maker "Future Foundation, Delhi Ozone Analyzer, USA" — resolves CQ-48.',
        },
      },
      {
        label: 'Model',
        value: 'in-2000-L2-LC',
        flag: { kind: 'corrected', published: 'In 2000 – L2 (low concentration)', note: 'ACDRI\'s 2026 equipment data sheet gives the model as "in-2000-L2-LC" — matches closely enough to confirm it\'s the same machine, correcting the punctuation/casing.' },
      },
      {
        label: 'Temperature range',
        value: 'Ambient to 1000 °C',
        flag: {
          kind: 'corrected',
          published: 'Room Temp to 1000C (old site); "Room temperature to 100 °C" shown here previously, on the assumption the degree symbol had been stripped',
          note: 'Reverted: ACDRI\'s 2026 equipment data sheet independently states "Ambient to 1000°C" for this exact machine (same model, same chamber size, same measuring range and gas phase) — the prior assumption that "1000C" meant a stripped-degree-symbol "100°C" was wrong.',
        },
      },
      { label: 'Chamber size', value: '500 × 500 × 600 mm' },
      {
        label: 'Measuring range',
        value: '0 – 200 pphm, multiple ranges',
        flag: {
          kind: 'corrected',
          published: 'Listed twice with near-identical values; a separate "Gas phase: 0 to 9999" field dropped',
          note: 'Duplicate field in the source record, consolidated. The "Gas phase" figure carried no unit in either the old site or ACDRI\'s own equipment data sheet (CQ-49) — dropped rather than published unexplained.',
        },
      },
    ],
    applications: ['Ozone cracking resistance', 'Rubber ageing'],
    standards: ['ASTM D1171', 'ASTM D1149'],
    image: { src: '/images/equipment/ozone-test-chamber.jpg', alt: 'Ozone resistance test chamber', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'Ozone Chamber', uom: 'Per hour', min: 200, max: 250 },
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
          note: 'That figure reads like an internal asset/serial tag rather than a product model name, so "Resil Impactor" (the actual CEAST product line) is kept — flagging the discrepancy rather than overwriting.',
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
    ],
    applications: ['Impact strength', 'Resilience'],
    standards: ['ISO 180', 'ISO 179', 'ASTM D256', 'ASTM D6110'],
    image: {
      src: '/images/equipment/impact-tester-ceast.jpg',
      alt: 'CEAST Resil Impactor pendulum impact tester', width: 500, height: 333,
      needsPhotography: true,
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
          note: 'That figure is the specimen size, not the chamber size — confirmed by ACDRI\'s own equipment data sheet (CQ-46), which gives the chamber/platform as 700 × 400 mm.',
        },
      },
      { label: 'Specimen size', value: '75 × 150 × 6 mm' },
      { label: 'Irradiance range', value: '0 – 1.60 W/m² at 340 nm' },
      { label: 'Lamp', value: 'UVB 313 EL' },
      { label: 'Irradiance control', value: 'Solar Eye' },
      { label: 'Max. sample capacity', value: '24 specimens' },
      { label: 'Fault recognition', value: 'Alarms' },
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
    image: { src: '/images/equipment/accelerated-weathering-tester-quv.jpg', alt: 'Q-Lab QUV accelerated weathering tester', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'QUV Weather-Ometer', uom: 'Per hour / per 3 samples', min: 80, max: 100 },
  },
  {
    slug: 'melt-flow-indexer-tinius-olsen',
    name: 'Melt Flow Indexer',
    category: 'rubber-polymer',
    make: 'Tinius Olsen',
    model: 'MP 600',
    machineType: 'Melt flow indexer',
    summary: 'Melt flow rate of thermoplastics, for grade identification and process control.',
    specs: [
      { label: 'Make', value: 'Tinius Olsen', unit: 'United Kingdom' },
      { label: 'Model', value: 'MP 600' },
      {
        label: 'Temperature range',
        value: 'Room temperature to 450 °C',
        flag: { kind: 'corrected', published: 'Room Temp to 4500C' },
      },
    ],
    applications: ['Melt flow rate', 'Thermoplastic grade identification'],
    standards: ['ASTM D1238', 'ISO 1133'],
    image: { src: '/images/equipment/melt-flow-indexer-tinius-olsen.jpg', alt: 'Tinius Olsen MP 600 melt flow indexer', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'Melt Flow Index', uom: 'Per sample', min: 1500, max: 1800 },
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
          note: 'ACDRI\'s 2026 equipment data sheet gives a wider range for this exact machine (same make and model, DSC 60) — the room-temperature lower bound was incomplete, not wrong.',
        },
      },
      { label: 'Measuring range', value: '± 40 mW' },
      { label: 'Resolution', value: '1 mW' },
      {
        label: 'Atmosphere',
        value: 'Air, inert gas (N₂)',
        flag: { kind: 'corrected', published: 'Air, Insert Gas (N2)' },
      },
    ],
    applications: ['Melting point', 'Crystallisation', 'Degradation'],
    standards: ['ASTM E928', 'ASTM D1525', 'ASTM D648'],
    image: { src: '/images/equipment/differential-scanning-calorimeter-shimadzu.jpg', alt: 'Shimadzu DSC 60 differential scanning calorimeter', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'DSC', uom: 'Per sample', min: 2700, max: 3200 },
  },
  {
    slug: 'hdt-vicat-tester-ceast',
    name: 'HDT & VICAT Softening Temperature Tester',
    category: 'rubber-polymer',
    make: 'CEAST S.p.A.',
    model: 'HDT 3 Vicat',
    machineType: 'Thermomechanical tester',
    summary:
      'Heat deflection temperature and Vicat softening point, with three independent stations for simultaneous tests.',
    specs: [
      {
        label: 'Make',
        value: 'CEAST S.p.A.',
        unit: 'Italy',
        flag: { kind: 'corrected', published: 'Ceast, Spa, Itly' },
      },
      { label: 'Model', value: 'HDT 3 Vicat' },
      {
        label: 'Temperature range',
        value: 'Room temperature to 300 °C',
        flag: {
          kind: 'corrected',
          published: 'Room Temp. to 3000C, Weight Range 1 to 5140 gm',
          note: 'Two separate specifications were merged onto one line; split here.',
        },
      },
      { label: 'Weight range', value: '1 – 5140 g' },
      { label: 'Stations', value: '3 independent work stations' },
      { label: 'Control', value: 'Microprocessor controlled' },
    ],
    applications: ['Heat deflection temperature', 'Vicat softening point'],
    standards: ['ASTM D648', 'ASTM D1525'],
    image: { src: '/images/equipment/hdt-vicat-tester-ceast.jpg', alt: 'CEAST HDT and Vicat softening temperature tester', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
  },
  {
    slug: 'multi-head-micro-hardness-tester-gibitre',
    name: 'Multi Head Micro Hardness Tester',
    category: 'rubber-polymer',
    make: 'Gibitre',
    model: 'Multi Unit Hardness Tester',
    machineType: 'Hardness tester',
    summary: 'IRHD normal and micro, plus Shore A and Shore D hardness on one instrument.',
    specs: [
      {
        label: 'Make',
        value: 'Gibitre',
        unit: 'Italy',
        flag: { kind: 'corrected', published: 'Gibitre. Itly' },
      },
      { label: 'Model', value: 'Multi Unit Hardness Tester' },
      { label: 'Scales', value: 'IRHD normal and micro; Shore A and Shore D' },
      {
        label: 'Compliance',
        value: 'ISO 48, ISO 868, BS 903, ASTM D1415, ASTM D2240',
        flag: {
          kind: 'verify',
          published: 'ISO 43-1987, ISO 868, BS 903, ASTM D 1415, ASTM D 2240',
          note: 'ISO 43-1987 is withdrawn; the current rubber hardness standard is ISO 48. Confirm before publication (CQ-42).',
        },
      },
    ],
    applications: ['Rubber hardness', 'Polymer hardness'],
    standards: ['ISO 48', 'ISO 868', 'BS 903', 'ASTM D1415', 'ASTM D2240'],
    image: { src: '/images/equipment/multi-head-micro-hardness-tester-gibitre.jpg', alt: 'Gibitre multi-head micro hardness tester', width: 500, height: 333, needsPhotography: true },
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
          note: 'ACDRI\'s own equipment data sheet names this machine\'s maker as Perkin Elmer, with a calibration range of 4000–400 cm⁻¹ — it does not give a model number, so the old site\'s "Nicolet 380" (a Thermo product line, inconsistent with Perkin Elmer) is dropped rather than corrected to a guess.',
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
    ],
    applications: ['Polymer identification', 'Unknown material identification'],
    standards: ['ASTM E1252'],
    image: { src: '/images/equipment/ftir-spectrometer-nicolet-380.jpg', alt: 'Perkin Elmer FTIR spectrometer', width: 500, height: 333, needsPhotography: true },
    isAccredited: true,
    rate: { department: 'rubber-polymer', process: 'FTIR', uom: 'Per sample', min: 2500, max: 3000 },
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
    ],
    applications: ['Filler content (%)', 'Ash content (%)', 'Material identification'],
    standards: ['ASTM D297', 'IS 3400', 'ASTM D5630', 'ISO 3451', 'ISO 1172'],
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
    ],
    applications: ['Delta E value', 'Lab colour value'],
    standards: [],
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
    ],
    applications: ['Gloss measurement'],
    standards: [],
    isAccredited: false,
  },

  // =========================================================================
  // E. METROLOGY / CMM — 1
  // The homepage claims "02 big Co-ordinate Measuring Machines". Only one is
  // catalogued. CQ-04.
  // =========================================================================
  {
    slug: 'coordinate-measuring-machine-accurate',
    name: 'Co-ordinate Measuring Machine (CMM)',
    category: 'metrology',
    make: 'Accurate',
    model: 'Cordimesur',
    machineType: 'Large bed CMM',
    summary:
      'Large-bed co-ordinate measurement of dies, automobile parts, mechanical parts and prototypes.',
    specs: [
      { label: 'Make', value: 'Accurate' },
      { label: 'Model', value: 'Cordimesur' },
      { label: 'Accuracy', value: '±2.9 + (L/300) µm' },
      {
        label: 'Max. job size',
        value: 'X 1000 × Y 1800 × Z 800 mm',
        flag: { kind: 'corrected', published: 'X 1000mm * Y 1800mm * Z 800mm' },
      },
      {
        label: 'Second CMM',
        flag: {
          kind: 'missing',
          note: 'The homepage states ACDRI has two CMMs. Only this one is documented — the second machine\'s record is requested (CQ-04).',
        },
      },
    ],
    applications: ['Die measurement', 'Automobile parts', 'Mechanical parts', 'Prototypes'],
    standards: [],
    image: { src: '/images/equipment/coordinate-measuring-machine-accurate.jpg', alt: 'Accurate Cordimesur co-ordinate measuring machine', width: 500, height: 333, needsPhotography: true },
    isAccredited: false,
  },

  // =========================================================================
  // F. EV & BATTERY TESTING — 5
  // =========================================================================
  // Source: "Equipment INPUT DATA01.pdf" (ACDRI, 2026) — the EV Testing Lab
  // had facility-page narrative content with zero catalogued machines until
  // this PDF supplied full specs for all five instruments.
  {
    slug: 'data-acquisition-system-2d',
    name: 'Data Acquisition System',
    category: 'battery',
    make: '2D Debus & Diebold',
    machineType: 'Data acquisition system',
    summary:
      'A 12-channel, 8-sensor data logger for EV two-wheeler road testing — speed, braking, suspension and GPS, stored on the device.',
    specs: [
      { label: 'Make', value: '2D Debus & Diebold' },
      { label: 'Channels', value: '12' },
      { label: 'Sensors', value: '8' },
      {
        label: 'Sensor types',
        value:
          'Pressure, angle potentiometer, level force, linear potentiometer, IMU, static accelerometer, GPS, isolated voltage/current',
      },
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
    ],
    applications: ['IPX7 ingress test', 'Drop test'],
    standards: ['IEC 62133', 'IS 16046', 'UN 38.3', 'AIS 156', 'AIS 038', 'IEC 60068-2'],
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
      'A dedicated high-low and thermal shock chamber for the EV lab — thermal cycling, damp heat and cold testing of automotive and battery components.',
    specs: [
      { label: 'Make', value: 'Indeecon Equipments & Instruments' },
      { label: 'Model', value: 'INDEE-CETC' },
      { label: 'Platform size', value: '1 × 1 × 1 m' },
      { label: 'Temperature range', value: '−70 to +200 °C' },
      { label: 'Humidity range', value: '10% to 95% RH' },
      { label: 'Accuracy', value: '±0.5 °C / ±3% RH' },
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

/** Records still awaiting data from ACDRI — drives the CONTENT_QUESTIONS list. */
export function incompleteRecords(): Equipment[] {
  return equipment.filter((e) => e.specs.some((s) => s.flag?.kind === 'missing'))
}
