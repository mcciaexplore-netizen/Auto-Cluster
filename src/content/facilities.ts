import type { Facility } from '@/lib/types'

/**
 * The nine facility pages.
 *
 * Copy is carried over from the live site with the corrections listed in
 * CONTENT_QUESTIONS.md §B applied. Where the source had near-duplicate test
 * descriptions (environmental items 1/2/3/10 were ~90% identical; RPL items
 * 9/15 and 12/13 substantially overlapped), the tests are differentiated
 * rather than dropped - no test method is lost.
 *
 * Test standards are attached to each method. The source cites none on either
 * testing page, even though the machine records carry them - for a NABL lab
 * that was the most conspicuous omission on the site.
 */

export const facilities: Facility[] = [
  {
    slug: 'prototype-production-facility',
    name: 'Prototype Production Facility',
    navLabel: 'Prototype Production Facility',
    h1: 'Prototype Production Facility In Pune',
    h2: 'Precision and high quality VMC machining centre',
    category: 'prototype',
    isAccredited: false,
    summary:
      'Vertical machining, fixturing and tooling for automotive, heavy engineering and e-vehicle work.',
    intro: [
      'Auto Cluster is a prototype production and vertical machining centre facility based in Pune. We are experts in prototyping, fixturing and tooling.',
      'The automotive industry innovates constantly, and every new product needs prototypes and testing. To serve that we operate a large VMC machining centre in Pune. We are associated with various institutes and support them in skill development.',
      'We work with MSMEs and provide cost-effective machining and prototyping solutions.',
    ],
    // Deduplicated: "Heavy engineering" appeared in both source columns.
    industries: [
      'Dies and mould makers',
      'Fixture manufacturers',
      'Tooling',
      'Heavy engineering',
      'Automotive',
      'Educational start-ups',
      'E-vehicles',
    ],
    projects: [
      'Intricate machining of automotive engine heads',
      'Machining of critical, high-finish metal dies',
      'Fixturing to MSME requirements',
    ],
  },

  {
    slug: 'rapid-prototyping',
    name: 'Rapid Prototype Centre',
    navLabel: 'Rapid Prototyping',
    h1: 'Rapid Prototype Centre In Pune',
    h2: '3D printing fulfilling all types of rapid prototyping requirements',
    category: 'rapid-prototyping',
    isAccredited: false,
    summary:
      'SLA, SLS, DLP and vacuum casting for automotive, medical, architectural and defence work.',
    intro: [
      'Auto Cluster operates an established rapid prototyping centre in Pune. ACDRI holds the latest 3D printing technology, with SLA, SLS, DLP and vacuum casting all available.',
      'We serve MSMEs looking for a cost-effective route to prototype parts rather than buying costly machines outright.',
    ],
    industries: [
      'Automotive component manufacturers',
      'Medical equipment manufacturers',
      'Architectural',
      'Educational start-ups',
      'Defence',
      'E-vehicles',
      'Automotive heavy engineering',
    ],
    // Reframed from "Recently our team completed…" - this is 2020 work.
    projects: [
      'COVID-19 response, 2020: prototype development for medical instruments including oximeters and temperature guns, face shields, masks and hands-free door openers, supporting R&D operations for medical equipment manufacturers',
    ],
  },

  {
    slug: 'environmental-testing',
    name: 'Environmental Testing',
    navLabel: 'Environmental Testing',
    h1: 'Environmental Testing In Pune',
    h2: 'Measure the performance of your equipment under various environmental conditions',
    category: 'environmental',
    isAccredited: true,
    summary:
      'Thermal shock, cyclic temperature and humidity, salt spray, water and dust ingress, and vibration with coupled chamber.',
    intro: [
      'Environmental testing measures the performance of equipment under specified environmental conditions: extreme high and low temperatures, blown and settling sand and dust, salt spray and salt fog, very high or low humidity, and more. Such tests are most commonly performed for aeronautical, space and automotive applications.',
      'In environmental testing, most parts, components and sub-assemblies are validated against national and international test standards. An environmental chamber, also called a climatic chamber, is used for these tests, exposing products to controlled conditions. At Auto Cluster we serve more than 200 MSME, OEM and MNC customers in environmental testing. We are also equipped to undertake special projects such as water drop testing.',
    ],
    // Source ran items 2 and 3 together as one bullet, "High Low Cyclic
    // Temperature Salt Spray" - split back into the two chambers it names.
    // docs/audit/09-environmental-testing.md § Capabilities.
    capabilities: [
      'Thermal Shock',
      'High Low Cyclic Temperature',
      'Salt Spray',
      'Water Spray',
      'Dust Spray',
    ],
    industries: [
      'Automotive component manufacturers',
      'Medical equipment manufacturers',
      'Architectural',
      'Educational start-ups',
      'Defence',
      'E-vehicles',
    ],
    tests: [
      {
        name: 'High Temperature Test',
        body: [
          'Sustained exposure at elevated temperature, with controlled relative humidity, to reveal defects in automotive, electrical and electronic components caused by heat and moisture ingress.',
          'Conducted in our high-low chamber or thermal shock chamber.',
        ],
      },
      {
        name: 'Low Temperature Test',
        body: [
          'Sustained exposure at low temperature to reveal embrittlement, contraction and seal failure in automotive and electrical components.',
          'Conducted in our high-low chamber.',
        ],
      },
      {
        name: 'Humidity Test',
        body: [
          'Controlled relative humidity at a held temperature, to reveal moisture ingress, corrosion and insulation breakdown.',
          'Conducted in our high-low chamber.',
        ],
      },
      {
        name: 'Climatic Test',
        body: [
          'Temperature cycling across a defined profile with controlled relative humidity, producing a breathing action of temperature and moisture through the specimen.',
          'Conducted in our high-low chamber or thermal shock chamber.',
        ],
      },
      {
        name: 'Thermal Shock Test',
        body: [
          'Rapid transition between two temperature extremes, reducing the risk of field failure by revealing defects caused by sudden temperature change.',
          'Conducted in our thermal shock chamber.',
        ],
      },
      {
        name: 'Water Spray Test',
        body: [
          'Determines the stability of automotive, electronic and electrical items under rain and shower spray. The item is examined for undue water penetration, then inspected visually and checked electrically and mechanically against the relevant specification.',
        ],
        standards: ['IEC 60529 (IP ratings)'],
      },
      {
        name: 'Rain Test',
        body: [
          'Directed spray reproducing driving rain, for items that must remain serviceable in exposed conditions. Conducted in our rain test chamber.',
        ],
        standards: ['IEC 60529 (IP ratings)'],
      },
      {
        name: 'Dust Spray Test',
        body: [
          'Determines stability under dust-laden conditions. The item is examined for undue dust penetration, then inspected visually and checked electrically and mechanically against the relevant specification.',
        ],
        standards: ['IEC 60529 (IP ratings)'],
      },
      {
        name: 'Salt Spray Test',
        body: [
          'Relative corrosion resistance of metals and coated metals in a salt fog atmosphere, identifying the onset of corrosion by visual inspection.',
          'Conducted in our mini and large salt spray chambers.',
        ],
        standards: ['ASTM B117'],
      },
      {
        name: 'Vibration Test',
        body: [
          'Simulated vibration and mechanical shock to a designated profile, identifying lifecycle limits, mechanical breakage and crack initiation.',
          'Conducted on our vibration shaker with coupled chamber, allowing vibration and temperature to be applied together.',
        ],
      },
      {
        name: 'Ageing Test',
        body: [
          'Sustained thermal exposure at designated conditions to assess thermal ageing of automotive, electrical and other components.',
        ],
      },
    ],
  },

  {
    slug: 'rubber-polymer-testing',
    name: 'Rubber and Polymer Testing Lab',
    navLabel: 'Rubber & Polymer Testing',
    h1: 'Rubber And Polymer Testing Lab In Pune',
    h2: 'Various types of rubber, polymer and mechanical tests',
    category: 'rubber-polymer',
    isAccredited: true,
    summary:
      'Polymer and material identification, thermal analysis and mechanical testing: FTIR, TGA, DSC, UTM, ozone and weathering.',
    intro: [
      "Auto Cluster's Rubber Polymer Laboratory (RPL) is one of the leading laboratories in this region holding NABL ISO/IEC 17025:2017 and ISO 9001:2015 accreditation. Our customer base has passed 900, with more than 100 new customers added every year.",
      'Our testing scope and capability for rubber and polymer materials ranges from polymer identification and material identification through to full mechanical testing.',
    ],
    industries: [
      'Automotive component manufacturers',
      'Medical equipment manufacturers',
      'Architectural',
      'Educational start-ups',
      'Defence',
    ],
    tests: [
      {
        name: 'FTIR Testing',
        body: [
          'Identifies organic and inorganic materials in a substance. We use it for polymer identification and for identifying unknown materials across rubber and polymer products.',
        ],
        standards: ['ASTM E1252'],
      },
      {
        name: 'TGA Testing',
        body: [
          'Thermogravimetric analysis measures mass change with temperature, identifying the composition of a material: polymer content, filler content and ash content.',
        ],
      },
      {
        name: 'DSC Testing',
        body: [
          'Differential scanning calorimetry identifies how the properties of a material change with temperature over time, determining melting point, crystallisation and degradation.',
        ],
        standards: ['ASTM E928', 'ASTM D1525', 'ASTM D648'],
      },
      {
        name: 'Material Testing',
        body: [
          'Identification of unknown material in a sample, and polymer identification for rubber and polymer manufacturers. Conducted on our FTIR spectrometer.',
        ],
        standards: ['ASTM E1252'],
      },
      {
        name: 'Tensile Testing',
        body: [
          'Stress against strain to failure, determining tensile strength, elongation and modulus. Conducted on our Tinius Olsen universal testing machine.',
        ],
        standards: ['ASTM D412', 'ASTM D638'],
      },
      {
        name: 'Flexural Testing',
        body: [
          'Measures flexural strength and flexural modulus: the force required to bend a beam of material, and its resistance to flexing. Conducted on our universal testing machine.',
        ],
        standards: ['ISO 178'],
      },
      {
        name: 'Mechanical Testing',
        body: [
          'The full mechanical property set for rubber and polymer materials, combining tensile, flexural and impact methods on one sample set.',
        ],
        standards: ['ASTM D412', 'ISO 178'],
      },
      {
        name: 'Fatigue Testing',
        body: [
          'Cyclic loading to assess the life of a component and the strength of the material under application conditions.',
        ],
      },
      {
        // Source item 11 described flexural testing verbatim - the body text
        // was pasted from item 10 and never rewritten. Rewritten here. CQ §E.
        name: 'Endurance Testing',
        body: [
          'Extended cyclic loading at service conditions to establish how long a component survives in use, and where it fails first. Distinct from fatigue testing in duration and in the acceptance criterion: endurance runs to a target life rather than to failure.',
        ],
      },
      {
        name: 'Impact Testing',
        body: [
          'Izod, Charpy and tensile impact, notched and un-notched, on our CEAST Resil Impactor.',
        ],
        standards: ['ISO 180', 'ISO 179'],
      },
      {
        name: 'Ozone Testing',
        body: [
          'Determines the effect of an ozone atmosphere on a strained rubber sample, establishing cracking criteria. Conducted in our ozone chamber.',
        ],
        standards: ['ASTM D1171', 'ASTM D1149'],
      },
      {
        name: 'Xenon Weathering Testing',
        body: [
          'Xenon-arc exposure reproducing full-spectrum sunlight with moisture, heat and water spray. Used across rubber, polymer, paint, cosmetics, adhesives, sealants, printing ink, packaging, textile and pharmaceutical products.',
        ],
      },
      {
        name: 'Weathering Testing',
        body: [
          'Accelerated UV weathering with condensation, heat and water spray, on our Q-Lab QUV Weather-Ometer. Used across the same industries as xenon weathering, where UV-B exposure is the governing condition.',
        ],
      },
      {
        name: 'Thermal Testing',
        body: [
          'Validation of physical property change under thermal load, using ovens and tensile and density measurement.',
        ],
      },
      {
        name: 'Heat Ageing Testing',
        body: [
          'Determines change in physical properties after prolonged exposure to heat, using ovens followed by tensile and density measurement.',
        ],
      },
      {
        name: 'Oil Ageing Testing',
        body: [
          'Determines change in physical properties after immersion in oil or fuel at temperature: swelling and loss of tensile strength.',
        ],
      },
    ],
  },

  {
    slug: 'battery-cell-testing-lab',
    name: 'Battery and Cell Testing Lab',
    navLabel: 'Battery & Cell Testing Lab',
    h1: 'Battery And Cell Testing Lab In Pune',
    h2: 'NABL-accredited testing and validation for EV cells, modules and battery packs',
    category: 'battery',
    isAccredited: true,
    summary:
      'NABL-accredited testing and validation for electric vehicle cells, modules and battery packs, from cell-level checks to pack-level abuse testing across −70 °C to +200 °C.',
    intro: [
      'As a NABL-accredited laboratory, Auto Cluster tests and validates electric vehicle cells, modules and battery packs, from individual cells to high-voltage automotive packs.',
      'Testing runs on battery cyclers and environmental chambers covering −70 °C to +200 °C, producing compliant reports to support certification.',
    ],
    industries: [
      'Electric vehicle manufacturers',
      'Battery pack and module manufacturers',
      'E-mobility component suppliers',
    ],
    tests: [
      {
        name: 'Capacity & Efficiency',
        body: [
          'Precise verification of charge/discharge rates, Coulombic efficiency and energy density at the cell level.',
        ],
      },
      {
        name: 'Cycle Life Analysis',
        body: [
          'Automated, long-term testing to simulate years of real-world battery degradation.',
        ],
      },
      {
        name: 'Internal Resistance (DCIR)',
        body: ['Evaluation of internal resistance to optimise thermal management and performance.'],
      },
      {
        name: 'Dynamic Performance',
        body: ['Simulation of real-world drive cycles to test battery responses under stress.'],
      },
      {
        name: 'Thermal & Environmental Stress',
        body: [
          'Pack performance evaluated inside specialised environmental chambers across extreme temperatures (−70 °C to +200 °C).',
        ],
      },
      {
        name: 'BMS Integration & Calibration',
        body: [
          'Validation of Battery Management System accuracy, overcharge protection and cell-balancing protocols.',
        ],
      },
      {
        name: 'Electrical Abuse',
        body: ['Testing for overcharge, over-discharge and over-temperature protection.'],
      },
      {
        name: 'Mechanical Integrity',
        body: ['Resistance to vibration, shock and structural impact.'],
      },
    ],
  },

  {
    slug: 'design-centre',
    name: 'Design Centre',
    navLabel: 'Design Centre',
    h1: 'Design Centre',
    h2: 'Product design and development support for MSMEs',
    isAccredited: false,
    summary:
      'CAD design on Siemens NX, 3D-scan reverse engineering, and CAE simulation on Ansys: FEA, CFD, electromagnetic, thermal and multiphysics, supporting product development from digital modelling through validation.',
    intro: [
      'The Design Centre brings together reverse engineering (3D scanning and modelling), design engineering on Siemens NX CAD, and CAE simulation on Ansys: the complete journey from digital modelling to simulation, validation and optimisation.',
      'Ansys simulation covers structural FEA, CFD, thermal (Icepak/Fluent), signal and power integrity (SIwave), and electromagnetic (EMI/EMC) analysis, backed by HPC servers and an experienced engineering team, available on demand.',
      'Product design service covers component and subsystem design, benchmarking, value engineering, reverse engineering, and CAD modelling and detailing.',
    ],
    industries: [
      'Automotive',
      'Electric Vehicles (EV)',
      'Industrial Machinery',
      'Manufacturing & Fabrication',
      'Consumer Products',
      'Startups',
      'Other Engineering Industries',
    ],
    capabilities: [
      'Reverse engineering (3D scanning and modelling)',
      'Design engineering using Siemens NX CAD software',
      'FEA simulation',
      'CFD simulation',
      'Electromagnetic simulation',
      'Multiphysics simulation',
      'Manufacturing simulation',
      'Virtual commissioning',
      'Design automation / customisation',
    ],
    isShowcase: true,
    sections: [
      {
        title: 'From Digital Model To Validated Product',
        layout: 'steps',
        items: [
          'Reverse Engineering | 3D scanning and modelling of existing parts.',
          'Design Engineering | CAD modelling and detailing on Siemens NX.',
          'CAE Simulation | FEA, CFD, electromagnetic and multiphysics analysis on Ansys.',
          'Optimisation | Design optimisation and prototyping support using validated CAE workflows.',
        ],
      },
      {
        title: 'Specialised Services', layout: 'checks', icons: ['target'], // client feedback item 27: title-case audit
        items: [
          'Thermal simulation (heat sinks, LEDs, PCBs, enclosures) using Ansys Icepak / Fluent',
          'Signal and power integrity analysis for high-speed boards (Ansys SIwave)',
          'Structural and drop-test simulations for enclosures, connectors and assemblies',
          'Electromagnetic analysis (EMI/EMC) for devices operating in noisy environments',
          'Design optimisation and prototyping support using validated CAE workflows',
          'HPC servers, Siemens NX licences, Ansys licences and expert engineers, available on demand',
        ],
      },
      {
        title: 'Product Design Service', layout: 'checks', icons: ['pen'],
        items: [
          'Component and subsystem design and development',
          'Product modification and improvements',
          'Benchmarking and concept development',
          'Value engineering (cost reduction / optimisation)',
          'Reverse engineering and re-engineering',
          'Simulation-driven design and development',
          'CAD modelling and detailing',
        ],
      },
      {
        title: 'FEA: Structural Analysis Capabilities', layout: 'checks', icons: ['cube'],
        items: [
          'Linear static',
          'Nonlinear static (geometric, material and contact non-linearities)',
          'Frequency response',
          'Transient response',
          'Spectrum analysis',
          'PSD analysis and earthquake simulation (random vibration)',
          'Drop and impact analysis',
          'Heat transfer and coupled thermal analysis',
        ],
      },
      {
        title: 'CFD Analysis Capabilities', layout: 'checks', icons: ['wind'],
        items: [
          'Incompressible and compressible flow simulation',
          'Steady-state analysis',
          'Transient analysis',
          'Wind-load extraction for structural FEA',
          'Conjugate heat transfer analysis',
          'Porous media analysis',
          'Multiple rotating flow modelling',
          'Moving mesh simulation (dynamic motion)',
          'Multiphase flow simulation',
          'Particle flow simulations (DEM)',
        ],
      },
      {
        title: 'Electromagnetics Analysis Capabilities', layout: 'checks', icons: ['bolt'],
        items: [
          'Antenna design',
          'Antenna placement studies',
          'RF co-site interference studies',
          'Radar cross-section studies',
          'Signal and power integrity studies for PCBs',
          'Motor design and optimisation',
          'Power electronics',
        ],
      },
      {
        title: 'Industries We Serve',
        layout: 'chips',
        items: [
          'Automotive',
          'Electric Vehicles (EV)',
          'Industrial Machinery',
          'Manufacturing & Fabrication',
          'Consumer Products',
          'Startups',
          'Other Engineering Industries',
        ],
      },
    ],
    highlights: [
      { label: 'Platforms', value: 'NX · Ansys' },
      { label: 'Industries', value: '7' },
    ],
  },

  {
    slug: 'skill-development',
    name: 'Skill Development',
    navLabel: 'Skill Development',
    h1: 'Skill Development',
    h2: 'Training programmes for industry employees and students',
    isAccredited: false,
    summary:
      'Practical, industry-oriented skilling and upskilling for MSMEs, industries, professionals and students, in programmes of 1 to 15 days.',
    intro: [
      'Auto Cluster is committed to supporting MSMEs, industries, professionals and students through practical, industry-oriented skilling and upskilling programmes. They bridge the gap between industry and academia, bringing practical knowledge and industrial exposure under one roof.',
      'We have signed 50+ MoUs with educational institutes for knowledge sharing and industry awareness.',
      'Our Basic and Advance Welding Training Centres cover ARC, MIG and TIG welding on industry-standard Fronius and Fanuc equipment, from manual technique through to simulator-based and robotic welding.',
    ],
    industries: [],
    capabilities: [
      'CAD design training',
      '3D printing training',
      'Advance welding training centre',
      'Technical training',
      'Soft skills',
      'Finance-related training',
      'Compliance / governance-related training',
      'Corporate skills training',
      'Industrial safety training',
    ],
    isShowcase: true,
    showcaseImage: {
      src: '/images/venues/training-hall-classroom.jpg',
      alt: 'The training hall, with rows of chairs facing a front desk',
      width: 1350,
      height: 900,
    },
    sections: [
      {
        title: 'Our Impact, FY 2024 – 2026',
        layout: 'stats',
        items: [
          '857+ | Students trained across all domains',
          '619+ | MSME beneficiaries trained across all domains',
          '405+ | Welding beneficiaries skilled and upskilled',
          '90+ | Training courses, technical and soft skills',
          '25+ | Expert trainers',
          '50+ | College MoUs',
        ],
      },
      {
        title: 'Our Objective',
        subtitle: 'To bridge the gap between industry requirements and available skills through accessible, practical and application-oriented training.',
        layout: 'cards',
        icons: ['factory', 'cap', 'briefcase', 'target', 'bulb'],
        items: [
          'MSMEs | Upgrade technical capabilities and adopt new technologies.',
          'Students | Develop industry-relevant skills and improve employability.',
          'Working Professionals | Enhance existing knowledge and stay updated with emerging technologies.',
          'Organisations | Address specific skill gaps through customised training.',
          'Industries | Access specialised training in niche and difficult-to-source technologies.',
        ],
      },
      {
        title: 'Soft Skills Training',
        layout: 'checks',
        icons: ['users'],
        items: [
          'Corporate Skills',
          'Business Skills',
          'POSH Training',
        ],
      },
      {
        title: 'Technical Training',
        layout: 'checks',
        icons: ['cube'],
        items: [
          'CAD/CAM/CAE',
          '3D Printing & Additive Manufacturing Technology',
          'Welding Technique (TIG, MIG, Arc and Robot Welding)',
          'Polymer Chemist Lab',
          'Electric Vehicle (EV) Technology',
          'Basic to Advanced Excel',
        ],
      },
      {
        title: 'Flexible, Customised Training',
        subtitle: 'From a one-day focused workshop to a 10–15 day intensive programme.',
        layout: 'steps',
        items: [
          'Identify The Skill Gap | Specific industry needs, technologies, applications and project requirements.',
          'Customise The Training | Structured for your MSME, industry, students or team.',
          'Deliver Practical Knowledge | Application-oriented sessions, from one day to fifteen.',
          'Create Industry-Ready Skills | Skills that can be put to work.',
        ],
      },
      {
        title: 'Training Durations',
        subtitle: 'Chosen to suit the topic, learning objectives and your requirements.',
        layout: 'chips',
        items: [
          '1 Day',
          '2 Days',
          '3 Days',
          '5 Days',
          '10 Days',
          '15 Days',
        ],
      },
      {
        title: 'Student Visits',
        subtitle: 'More than a thousand engineering college students have visited Auto Cluster to see the latest technologies and industrial processes.',
        layout: 'chips',
        items: [
          '3D Printing',
          'Laser Cutting',
          'Xenon Weathering',
          'Environmental Test Chambers',
          'Lean Manufacturing',
          '5S',
        ],
      },
      {
        title: 'Who Should Attend',
        layout: 'chips',
        items: [
          'Graduate, undergraduate and postgraduate students',
          'Supervisors, managers and managing directors',
          'Freshers and experienced persons from all domains',
        ],
      },
    ],
    highlights: [
      { label: 'Students trained', value: '857+' },
      { label: 'MSME beneficiaries', value: '619+' },
    ],
    // Client-supplied QR code (client feedback item 28), shown beside "Send an
    // enquiry". enquiryQrHref is the address encoded in the image itself.
    enquiryQr: {
      src: '/images/facilities/skill-development-qr.png',
      alt: 'QR code for more soft skills and technical training programmes',
      width: 533,
      height: 490,
    },
    enquiryQrHref: 'https://q.me-qr.com/lx2m2ijg',
    enquiryQrCaption: 'Scan for more soft skills and technical trainings',
  },

  {
    slug: 'incubation-centre',
    name: 'Incubation Centre',
    navLabel: 'Incubation Centre',
    h1: 'Incubation Centre',
    h2: 'Support for start-ups and new product development',
    isAccredited: false,
    summary:
      "ACDRI's PCMC-area incubation centre, inaugurated November 2019, supporting manufacturing, automobile and product start-ups through an 18-month programme.",
    intro: [
      'The first incubation centre in the PCMC area, supported by PCMC and the Mahratta Chamber of Commerce, Industries and Agriculture (MCCIA), was inaugurated by Shravan Hardikar, then Commissioner of PCMC, on 14 November 2019.',
      'The 18-month, sector-agnostic programme has graduated 95 start-ups to date, with 15 still active, 345 jobs created and ₹33.5 crore in combined start-up revenue, backed by 22 mentors.',
    ],
    industries: ['Manufacturing', 'Automobile', 'Product-based start-ups'],
    // ACDRI's own equipment & services data sheet gives "85 alumni startups and 15 live
    // startups" for this centre - the live count (15) matches, but its graduated count (85)
    // doesn't match the 95 below. Kept at 95 since that figure is corroborated twice in this
    // record (here and in the "Startup Incubation Dashboard" section) alongside jobs-created,
    // revenue and mentor counts the data sheet doesn't carry at all - flagging rather than
    // overwriting a single-line brochure figure against a more granular internal dashboard.
    highlights: [
      { label: 'Start-ups graduated', value: '95' },
      { label: 'Jobs created', value: '345' },
    ],
    // registerUrl removed on request - "Send an enquiry" above already opens
    // this exact form (src/components/EnquiryForm.tsx's 'incubation' kind,
    // resolved by /contact's own serviceId lookup), so a second "Register
    // here" button pointing at the same place was redundant.
    // QR code removed on request - "Send an enquiry" above is now the only
    // way in, now that the redundant "Register here" button is also gone.
    isShowcase: true,
    showcaseImage: {
      src: '/images/facilities/incubation-centre-floor.jpg',
      alt: 'The Incubation Centre floor, with a row of partitioned workstations beside a wood-panelled corridor',
      width: 1350,
      height: 900,
    },
    sections: [
      {
        title: 'Startup Incubation Dashboard', layout: 'spotlight',
        icons: ['briefcase', 'cap', 'bulb', 'users', 'target'], // one per figure, in order
        items: [
          '₹33.5 Cr | Combined start-up revenue',
          '95 | Graduated start-ups',
          '15 | Live start-ups',
          '345 | Jobs created',
          '22 | Mentors',
        ],
      },
      {
        title: 'Steps to Incubate', layout: 'steps',
        subtitle: 'Eligibility: Validated innovative idea to incubate with the Incubation Centre (18-month programme).',
        items: [
          'Submit your inquiry',
          'Internal Screening',
          'Jury Round Evaluation',
          'Selected get incubation',
        ],
      },
      {
        title: 'Four Pillar Support', layout: 'cards', icons: ['desk', 'users', 'link', 'cube'],
        items: [
          'Modern Co-Working Space',
          'Business Mentoring & Guidance',
          'Business Networking',
          'Easy Access to in-house Designing, Prototyping and Testing facilities',
        ],
      },
      {
        title: 'Startup Hub Support Services', layout: 'checks', icons: ['briefcase'],
        items: [
          'Legal Services & CS support',
          'Financial Advisory & Accounts',
          'Marketing and Branding Support',
          'Design Thinking Facilitation',
          'Business Planning & Funding Support',
          'Funding Assistance',
          'No equity dilution',
        ],
      },
      {
        title: 'Shared Office Resources', layout: 'checks', icons: ['desk'],
        items: [
          'Office Workstations',
          'Fully equipped Meeting Rooms',
          'High-speed Internet & Communications',
          'Presentation and Training Facilities',
        ],
      },
      {
        title: 'Proof of Concept to Product Market Fit', layout: 'chips',
        subtitle: 'Focuses on refining the product, validating the market, and preparing for commercialization.',
        items: [
          'Ecosystem Access',
          'Advanced Technical Mentoring',
          'Product Development Assistance',
          'Market Validation Studies',
          'Customer Discovery Programs',
          'Access to Prototyping & Testing Facilities',
          'Branding & Marketing Support',
          'Business Planning & Industry Connect',
        ],
      },
      {
        title: 'Alumni Startup Success Stories', layout: 'chips',
        items: [
          'Cerebrospark Innovations LLP',
          'Bamboo India',
          'Ashya',
          'Parking Pal',
          'Gullakari',
          'Pixaflip Technologies Pvt Ltd',
        ],
      },
      {
        title: 'Access to Programs for Startups', layout: 'checks', icons: ['users'],
        items: [
          'Access / Entry in ACDRI events (Technology Day, MSME Conclave)',
          'Mentoring sessions',
          'Shared desk sessions',
          'eChai Startup Growth Social Meetup (Every Third Saturday)',
        ],
      },
      {
        title: 'Our Partners & MOUs', layout: 'checks', icons: ['link'],
        items: [
          'Ensin Forum: Entrepreneurship Startup and Innovation Forum',
          "KIT's Innovation and Research Foundation (KIT's IRF)",
          'Foundation for MakeItHappen Center for Invention, Innovation and Incubation (FMCIII)',
        ],
      },
    ],
  },

  {
    slug: 'nabl-scope',
    name: 'NABL Scope of Accreditation',
    navLabel: 'NABL Scope',
    h1: 'NABL Scope Of Accreditation',
    h2: 'Our accredited testing scope under ISO/IEC 17025:2017',
    isAccredited: true,
    summary:
      'The full accredited test list under our NABL ISO/IEC 17025:2017 accreditation: 123 tests across corrosion, battery/cell, environmental, plastics and rubber testing.',
    intro: [
      'Auto Cluster Development and Research Institute holds NABL accreditation to ISO/IEC 17025:2017, certificate number NABLT0926MH19496.',
      'The scope below is the full, current annexure to that certificate: every test, the materials or products it applies to, and the standard it is performed against. Reports issued against this scope carry the NABL symbol; anything outside it is reported without NABL endorsement.',
    ],
    industries: [],
    tests: [
      {
        name: 'Chemical: Corrosion Tests',
        standards: ['ISO 9227', 'ASTM B117'],
        body: [
          'Plated, painted, powder-coated, automotive, rubber and plastic components, Salt spray test, ISO 9227 (5th Edition)',
          'Plated, painted, powder-coated, automotive, rubber and plastic components, Salt spray test / corrosion resistance, ASTM B117',
        ],
      },
      {
        name: 'Electrical: Cells & Batteries',
        standards: [
          'AIS 038', 'AIS 156 (Part 2)', 'IS 17882', 'IEC 62133-2', 'IS 16046 (Part 2)',
        ],
        body: [
          'Battery, Over-temperature protection, AIS 038, Clause 6.9',
          'Battery, Overcharge protection, AIS 156 (Part 2), Clause 6.7',
          'Battery, Overdischarge protection, AIS 156 (Part 2), Clause 6.8',
          'Battery, Over-temperature protection, AIS 156 (Part 2), Clause 6.9',
          'Cell, Energy capacity measurement, IS 17882, Clause 6',
          'Cell, Force discharge test, IEC 62133-2, Clause 7.3.7',
          'Cell / battery, Insulation resistance test, IEC 62133-2, Clause 5.2',
          'Cell / battery, Insulation resistance test, IS 16046 (Part 2), Clause 5.2',
        ],
      },
      {
        name: 'Electrical: Environmental Test Facility',
        standards: [
          'IEC 60068-3-1', 'IS 9000 (Part 2)', 'IEC 60068-2-1', 'IEC 60068-2-38', 'IS 9000 (Part 6)',
          'IS 9000 (Part 4)', 'IEC 60068-2-30', 'IS 9000 (Part 5)', 'IEC 60068-2-78', 'IS 9000 (Part 3)',
          'IEC 60068-2-2', 'IS 9000 (Part 12)', 'IS 9000 (Part 16)', 'IS 9000 (Part 14)', 'IEC 60068-2-14',
        ],
        body: [
          'Automotive components, Cold and dry heat test (chamber 1×1×1 m), IEC 60068-3-1, 3rd Edition',
          'Automotive components, Cold test (chamber 1×1×1 m), IS 9000 (Part 2), Sec 1 to 4',
          'Automotive components, Cold test (chamber 1×1×1 m), IEC 60068-2-1',
          'Automotive components, Composite temperature/humidity cyclic test (chamber 1×1×1 m), IEC 60068-2-38',
          'Automotive components, Composite temperature and humidity test (chamber 1×1×1 m), IS 9000 (Part 6)',
          'Automotive components, Damp heat, steady state (chamber 1×1×1 m), IS 9000 (Part 4)',
          'Automotive components, Damp heat, cyclic (chamber 1×1×1 m), IEC 60068-2-30',
          'Automotive components, Damp heat, cyclic (chamber 1×1×1 m), IS 9000 (Part 5), Sec 1 to 2',
          'Automotive components, Damp heat, steady state (chamber 1×1×1 m), IEC 60068-2-78',
          'Automotive components, Dry heat test (chamber 1×1×1 m), IS 9000 (Part 3)',
          'Automotive components, Dry heat test (chamber 1×1×1 m), IEC 60068-2-2',
          'Automotive components, Dust spray test (chamber 1×1×1 m), IS 9000 (Part 12)',
          'Automotive components, Rain/water spray test (chamber 1×1×1 m), IS 9000 (Part 16)',
          'Automotive components, Thermal shock test / change of temperature (chamber 0.75×0.75×0.75 m), IS 9000 (Part 14), Sec 1 to 3',
          'Automotive components, Thermal shock / change of temperature (chamber 0.75×0.75×0.75 m), IEC 60068-2-14, 7th Edition',
        ],
      },
      {
        name: 'Mechanical: Plastics and Plastic Products',
        standards: [
          'ASTM D5630', 'ISO 3451', 'ASTM D695', 'ISO 1183', 'ASTM E1131', 'SAE J2045', 'ASTM D790',
          'ASTM D3418', 'ASTM D2240', 'ISO 868', 'ASTM D256', 'ASTM D1238', 'ISO 1133', 'ASTM E794',
          'ASTM E1252', 'ASTM D792', 'ASTM D638', 'ISO 527-2', 'ASTM D570', 'ASTM D7869', 'ISO 4892-2',
          'ISO 179-1', 'ASTM D6110', 'ASTM D543', 'ISO 180', 'ISO 178', 'ASTM G154', 'ASTM D523',
          'SAE J2412', 'SAE J2527', 'ASTM D2244', 'ISO 1172', 'ISO 105-B02', 'ASTM G155', 'ASTM D1002',
        ],
        body: [
          'Plastic product, Ash/filler content, ASTM D5630',
          'Plastic product, Ash/filler content, ISO 3451',
          'Plastic product, Compressive strength, ASTM D695',
          'Plastic product, Density, ISO 1183',
          'Plastic product, Filler/ash content, ASTM E1131',
          'Plastic product, Fitting pull-out, SAE J2045',
          'Plastic product, Flexural modulus, ASTM D790',
          'Plastic product, Flexural strength, ASTM D790',
          'Plastic product, Glass transition temperature, ASTM D3418',
          'Plastic product, Hardness, Shore D, ASTM D2240',
          'Plastic product, Hardness, Shore A, ASTM D2240',
          'Plastic product, Hardness, Shore A, ISO 868',
          'Plastic product, Izod impact test, ASTM D256',
          'Plastic product, Melt flow index, ASTM D1238 (Procedure A)',
          'Plastic product, Melt flow index, ISO 1133',
          'Plastic product, Melting point by DSC, ASTM E794',
          'Plastic product, Polymer content, ASTM E1131',
          'Plastic product, Polymer identification by FTIR, ASTM E1252',
          'Plastic product, Specific gravity, ASTM D792',
          'Plastic product, Specific gravity, ISO 1183',
          'Plastic product, Tensile modulus, ASTM D638',
          'Plastic product, Tensile modulus, ISO 527-2',
          'Plastic product, Volatile content, ASTM E1131',
          'Plastic product, Water absorption, ASTM D570',
          'Plastic product, Xenon arc exposure test, ASTM D7869',
          'Plastic product, Xenon arc exposure test, ISO 4892-2',
          'Plastic products, Charpy impact test, ISO 179-1',
          'Plastic products, Charpy impact test, ASTM D6110',
          'Plastic products, Tensile strength, ISO 527-2',
          'Plastic products, % elongation, ISO 527-2',
          'Plastic products, Chemical resistance of plastics, ASTM D543',
          'Plastic products, Compressive modulus, ASTM D695',
          'Plastic products, Density, ASTM D792',
          'Plastic products, Determination of Izod impact strength, ISO 180',
          'Plastic products, Elongation at break (%), ASTM D638',
          'Plastic products, Flexural modulus of plastic, ISO 178',
          'Plastic products, Flexural strength, ISO 178',
          'Plastic products, Fluorescent UV lamp apparatus for exposure of material, ASTM G154',
          'Plastic products, Gloss, ASTM D523',
          'Plastic products, Hardness, Shore D, ISO 868',
          'Plastic products, Irradiance Xenon-arc exposure test, SAE J2412',
          'Plastic products, Irradiance Xenon-arc exposure test, SAE J2527',
          'Plastic products, L.a.b value, ASTM D2244',
          'Plastic products, Textile glass/mineral filler content, ISO 1172',
          'Plastic products, Xenon arc fading lamp test, ISO 105-B02',
          'Plastic products, Xenon arc lamp apparatus for exposure of materials, ASTM G155',
          'Plastic products, Tensile strength, ASTM D638',
          'Plastic products, Lap shear strength, ASTM D1002',
        ],
      },
      {
        name: 'Mechanical: Rubber and Rubber Products',
        standards: [
          'ASTM D573', 'ASTM D6370', 'ASTM D297', 'ASTM D471', 'ASTM D395', 'ASTM D412', 'ASTM D624',
          'IS 3400', 'ASTM D2137', 'ASTM G154', 'SAE J2412', 'SAE J2527', 'ASTM D7869', 'ISO 4892-2',
          'ISO 105-B02', 'ASTM G155', 'ASTM D2240', 'ISO 868', 'ASTM D3677', 'ASTM D1149',
        ],
        body: [
          'Natural and synthetic rubber, Change in volume after air ageing, ASTM D573',
          'Rubber products, Ash content by TGA, ASTM D6370',
          'Rubber products, Density, ASTM D297',
          'Rubber product, Change in elongation after oil ageing, ASTM D471',
          'Rubber product, Change in hardness after oil ageing, ASTM D471 (16a)',
          'Rubber product, Change in hardness, Shore A, ASTM D573',
          'Rubber product, Change in tensile strength, ASTM D573',
          'Rubber product, Change in tensile strength after oil ageing, ASTM D471',
          'Rubber product, Compression set, ASTM D395 (Method B)',
          'Rubber product, Elongation at break (%), ASTM D412',
          'Rubber product, Polymer content, ASTM D6370',
          'Rubber product, Tear strength, ASTM D624',
          'Rubber product, Volatile content, ASTM D6370',
          'Rubber product and vulcanizate, Density, IS 3400 (Part 9)',
          'Rubber product and vulcanizate, Low temperature resistance, IS 3400 (Part 18)',
          'Rubber product and vulcanizate, Ozone resistance, ASTM D1171',
          'Rubber product and vulcanizate, Ozone resistance test, IS 3400 (Part 20)',
          'Rubber product and vulcanizate, Polymer identification, ASTM D297',
          'Rubber product and vulcanizate, Polymer identification, IS 3400 (Part 22)',
          'Rubber product and vulcanizate, Specific gravity, ASTM D297',
          'Rubber product and vulcanizate, Specific gravity, IS 3400 (Part 9)',
          'Rubber product and vulcanizate, Tensile strength, IS 3400 (Part 1)',
          'Rubber products, Brittleness point, ASTM D2137:11',
          'Rubber products, Ash content, ASTM D297',
          'Rubber products, Ash content, IS 3400 (Part 22)',
          'Rubber products, Fluorescent UV lamp apparatus for exposure of materials, ASTM G154',
          'Rubber products, Irradiance Xenon arc exposure test, SAE J2412',
          'Rubber products, Irradiance Xenon arc exposure test, SAE J2527',
          'Rubber products, Tensile strength, ASTM D412',
          'Rubber products, Xenon arc exposure test, ASTM D7869',
          'Rubber products, Xenon arc exposure test, ISO 4892-2',
          'Rubber products, Xenon arc fading lamp test, ISO 105-B02',
          'Rubber products, Xenon arc lamp apparatus for exposure of materials, ASTM G155',
          'Rubber vulcanizate, Change in elongation after oil ageing, IS 3400 (Part 6)',
          'Rubber vulcanizate, % elongation, IS 3400 (Part 1)',
          'Rubber vulcanizate, Carbon black content by TGA, ASTM D6370',
          'Rubber vulcanizate, Change in elongation, ASTM D573',
          'Rubber vulcanizate, Change in elongation, IS 3400 (Part 4)',
          'Rubber vulcanizate, Change in hardness after oil ageing, IS 3400 (Part 6)',
          'Rubber vulcanizate, Change in hardness, Shore A, IS 3400 (Part 4)',
          'Rubber vulcanizate, Change in tensile strength, IS 3400 (Part 4)',
          'Rubber vulcanizate, Change in tensile strength after oil ageing, IS 3400 (Part 6)',
          'Rubber vulcanizate, Change in volume after oil ageing, ASTM D471',
          'Rubber vulcanizate, Change in volume after oil ageing, IS 3400 (Part 6)',
          'Rubber vulcanizate, Compression set, IS 3400 (Part 10)',
          'Rubber vulcanizate, Hardness, Shore A, ISO 868',
          'Rubber vulcanizate, Hardness, Shore A, ASTM D2240',
          'Rubber vulcanizate, Polymer identification by FTIR, ASTM D3677',
          'Rubber vulcanizate, Tear strength, IS 3400 (Part 17)',
          'Synthetic rubber, Ozone resistance test, ASTM D1149',
        ],
      },
    ],
  },
]

export function getFacility(slug: string): Facility | undefined {
  return facilities.find((f) => f.slug === slug)
}

/** Facilities shown in the main grid - excludes the NABL scope document page. */
export const primaryFacilities = facilities.filter((f) => f.slug !== 'nabl-scope')
