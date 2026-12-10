import type { EquipmentCategory, ImageRef } from '@/lib/types'
import type { ExpoType } from '@/content/venues'
import { categories as equipmentCategories } from '@/content/equipment'

/**
 * The image manifest.
 *
 * Every asset lives in `public/images/` and is referenced from here rather
 * than from a component, so a swap to Payload media later changes one module.
 *
 * Three rules were applied when the library was installed, and they are worth
 * keeping when new assets arrive:
 *
 * 1. **Nothing generic ships.** The source library contained licensed stock -
 *    a western startup team standing at a whiteboard captioned as our
 *    Incubation Centre, a conference audience captioned as Life at Auto
 *    Cluster, a laptop-and-coffee flatlay for the Knowledge Centre. None of it
 *    depicts ACDRI and all of it was dropped. See DESIGN_DIRECTION.md §5.
 * 2. **Nothing depicts a machine we do not own.** The library carried vendor
 *    renders of a Mazak VARIAXIS i-700 and a UnionTech Lite 600. Our five-axis
 *    VMC is a Rambaudi and neither machine is in the catalogue, so both were
 *    dropped rather than shown as ours.
 * 3. **Low-resolution 2020-era assets carry `needsPhotography`.** They render
 *    with a visible flag instead of being upscaled - see `Figure`.
 *
 * Filenames in the source library are unreliable and were checked against the
 * pixels: two files named `*-Infographic.*` are machine photographs, and one
 * named `Committee-Photo.jpg` is a single unidentified portrait (withheld
 * under CQ-08, which records that the live site pairs at least one photograph
 * with the wrong name).
 */

/* ------------------------------------------------------------------------ */
/* Venues                                                                    */
/* ------------------------------------------------------------------------ */

/**
 * One establishing photograph per venue, keyed by venue slug.
 *
 * 590×440 originals - large enough for a card or a page figure, not for a
 * full-bleed hero, which is why no venue hero uses one.
 */
export const venuePhotos: Record<string, ImageRef> = {
  'exhibition-centre': {
    src: '/images/venues/exhibition-centre-hall.jpg',
    alt: 'Exhibition hall from the balcony during a trade show, with rows of stands and visitors in the central aisle',
    width: 1024,
    height: 768,
  },
  auditorium: {
    src: '/images/venues/auditorium.jpg',
    alt: 'The auditorium seen from the back of the hall, with rows of upholstered seats facing the stage and projector screen',
    width: 2400,
    height: 1600,
  },
  'training-seminar-hall': {
    src: '/images/venues/training-seminar-hall.jpg',
    alt: 'A classroom in the training centre, with rows of desks facing a wall-mounted screen',
    width: 2400,
    height: 1600,
  },
  // Neither meeting room has a photograph of its own yet - the Training and
  // Seminar Hall's classroom photo stands in for both, on request, rather
  // than leaving their listing cards with no image at all. Alt text
  // describes what the photo actually shows, not the meeting room itself,
  // since it isn't a photograph of either room.
  'meeting-room-1': {
    src: '/images/venues/training-seminar-hall.jpg',
    alt: 'A classroom in the training centre, with rows of desks facing a wall-mounted screen',
    width: 2400,
    height: 1600,
  },
  'meeting-room-2': {
    src: '/images/venues/training-seminar-hall.jpg',
    alt: 'A classroom in the training centre, with rows of desks facing a wall-mounted screen',
    width: 2400,
    height: 1600,
  },
}

/**
 * Category art for the twelve expo types on the Exhibition Centre page.
 *
 * These are stock illustrations of each *category*, not photographs of this
 * venue - a dental surgery stands for the Dental Expo. They are decorative:
 * the category name sits beside every one of them as text, so each carries an
 * empty alt and adds nothing for a screen reader to repeat.
 *
 * The pairing is the live site's own, read back out of the DOM of
 * autoclusterpune.org/exhibition-centre/ rather than inferred from the
 * filenames, which are sequence numbers in scrape order and do not follow the
 * order of `expoTypes`.
 */
export const expoTiles: Record<ExpoType, ImageRef> = {
  'Engineering Expo': { src: '/images/venues/expo/engineering.png', alt: '', width: 410, height: 275 },
  'Auto Ancillary Expo': { src: '/images/venues/expo/auto-ancillary.png', alt: '', width: 410, height: 275 },
  'Automotive Engineering Expo': { src: '/images/venues/expo/automotive-engineering.png', alt: '', width: 410, height: 275 },
  'Water Expo': { src: '/images/venues/expo/water.png', alt: '', width: 410, height: 275 },
  'Plasto Expo': { src: '/images/venues/expo/plasto.png', alt: '', width: 410, height: 275 },
  'Renewable Energy Expo': { src: '/images/venues/expo/renewable-energy.png', alt: '', width: 410, height: 275 },
  'Rubber, Die and Mould Expo': { src: '/images/venues/expo/rubber-die-and-mould.png', alt: '', width: 410, height: 275 },
  'Consumer Expo': { src: '/images/venues/expo/consumer.png', alt: '', width: 410, height: 275 },
  'Dental Expo': { src: '/images/venues/expo/dental.png', alt: '', width: 410, height: 275 },
  'Education Expo': { src: '/images/venues/expo/education.png', alt: '', width: 410, height: 275 },
  'Property Expo': { src: '/images/venues/expo/property.png', alt: '', width: 410, height: 275 },
  'Jewellery Expo': { src: '/images/venues/expo/jewellery.png', alt: '', width: 410, height: 275 },
  'Defence Expo': { src: '/images/venues/expo/defence.png', alt: '', width: 410, height: 275 },
}

/**
 * `Venue.expoTypes` is a plain `string[]` - `Venue` lives in lib/types, which
 * cannot import `ExpoType` from this side without a cycle. So the lookup is a
 * function that widens the key and hands back `undefined` for a category with
 * no tile, rather than an index that would not compile at the call site.
 */
export function expoTile(name: string): ImageRef | undefined {
  return expoTiles[name as ExpoType]
}

/* ------------------------------------------------------------------------ */
/* Facilities                                                                */
/* ------------------------------------------------------------------------ */

/**
 * A facility page's hero photo - opt-in (PageHero's `image` prop).
 *
 * Real shop-floor and laboratory photographs, not the isometric machine
 * illustrations `equipment.ts`'s `categories` still carry for the mega-menu
 * card - a hero is the first full-bleed image on the page, at a size where
 * a stock-looking render reads as placeholder art rather than this specific
 * facility. PageHero's box is a landscape `aspect-[3/2]` with
 * `object-contain`, hence the landscape crop on all four. Facilities with
 * no equipment category (Design Centre, Skill Development, Incubation
 * Centre, NABL scope) have no photo here yet and fall back to PageHero's
 * single-column layout.
 */
export const facilityHeroImages: Partial<Record<string, ImageRef>> = {
  'prototype-production-facility': {
    src: '/images/facilities/prototype-production-hero.jpg',
    alt: 'A Mazak VMC spindle machining an aluminium component, coolant spray visible',
    width: 2400,
    height: 1600,
  },
  'rapid-prototyping': {
    src: '/images/home/service-rapid-prototyping.jpg',
    alt: 'The EOS EOSINT P385 selective laser sintering machine',
    width: 2400,
    height: 1600,
  },
  'environmental-testing': {
    src: '/images/home/service-environmental-testing.jpg',
    alt: 'A row of environmental test chambers along the length of the testing hall',
    width: 2400,
    height: 1600,
  },
  'rubber-polymer-testing': {
    src: '/images/home/service-rubber-polymer.jpg',
    alt: 'The rubber and polymer laboratory, with test frames and benches down both sides of the room',
    width: 2400,
    height: 1600,
  },
}

/**
 * Facility figures, keyed by facility slug.
 *
 * The Prototype Production, Rapid Prototyping and Environmental Testing
 * facilities have no photo of their own - their earlier entries here were
 * team/group photographs, removed on request.
 */
export const facilityPhotos: Record<string, ImageRef[]> = {
  'prototype-production-facility': [],
  'rapid-prototyping': [],
  'environmental-testing': [],
  'rubber-polymer-testing': [
    {
      // Filed in the source library as an infographic; it is a photograph of
      // an FIE UNITER 9450 test frame on the laboratory floor. The frame is
      // not in the equipment catalogue, so it is shown here as a facility
      // photograph rather than given a machine record.
      src: '/images/facilities/rubber-polymer-utm.jpg',
      alt: 'An FIE UNITER 9450 universal testing frame and its control cabinet in the rubber and polymer laboratory',
      width: 1600,
      height: 2400,
    },
  ],
  'design-centre': [
    {
      src: '/images/facilities/design-centre.jpg',
      alt: 'The design centre, with CAD workstations in facing pairs along the window wall',
      width: 1900,
      height: 700,
    },
  ],
  'incubation-centre': [
    {
      src: '/images/facilities/incubation-centre.jpg',
      alt: 'The Incubation Centre workspace with collaborative benches, CAD workstations, and machined automotive prototype parts',
      width: 1264,
      height: 848,
    },
  ],
  // Supplied directly, low-resolution (a phone photo and a cropped slide
  // screenshot respectively) - resolves CQ-69's "no photography at all" gap
  // for Battery/EV, and gives Skill Development its first photo.
  'battery-cell-testing-lab': [
    {
      src: '/images/facilities/battery-cell-testing-bay.jpg',
      alt: 'A Diggaj Motors electric three-wheeler and an electric scooter parked in the EV/battery test bay',
      width: 2400,
      height: 1600,
    },
  ],
  'skill-development': [
    {
      src: '/images/facilities/skill-development-classroom-new.jpg',
      alt: 'A classroom in the Skill Development Centre, with desks facing a wall-mounted screen',
      width: 2400,
      height: 1600,
    },
  ],
}

/**
 * Service tiles for the facility cards, keyed by equipment category.
 *
 * Shop-floor and laboratory photographs rather than icons, cropped 13:8 by the
 * source. All 520×320 and all 2020-era, so all flagged.
 */
export const serviceTiles: Partial<Record<EquipmentCategory, ImageRef>> = {
  prototype: {
    src: '/images/home/service-prototype.jpg',
    alt: 'The Prototype Production Facility shop floor, with CNC machines and office cabins along the wall',
    width: 1600,
    height: 2400,
  },
  'rapid-prototyping': {
    src: '/images/home/service-rapid-prototyping.jpg',
    alt: 'The EOS EOSINT P385 selective laser sintering machine',
    width: 2400,
    height: 1600,
  },
  environmental: {
    src: '/images/home/service-environmental-testing.jpg',
    alt: 'A row of environmental test chambers along the length of the testing hall',
    width: 2400,
    height: 1600,
  },
  'rubber-polymer': {
    src: '/images/home/service-rubber-polymer.jpg',
    alt: 'The rubber and polymer laboratory, with test frames and benches down both sides of the room',
    width: 2400,
    height: 1600,
  },
  battery: {
    src: '/images/facilities/battery-cell-testing-bay.jpg',
    alt: 'A Diggaj Motors electric three-wheeler and an electric scooter parked in the EV/battery test bay',
    width: 2400,
    height: 1600,
  },
}

/**
 * The services mega-menu's own imagery - these same real shop-floor and
 * laboratory photographs, keyed by facility slug instead of equipment
 * category id, plus Design Centre, Incubation Centre and Skill
 * Development's own facility photos so all three render in the panel
 * too. Skill Development was previously removed from the Services
 * dropdown on request, then re-added on request; NABL Scope still has no
 * photo of its own, so it alone doesn't render in the panel (see
 * `servicesMegaItems`'s own filter in Header.tsx).
 */
export const facilityMegaPhotos: Partial<Record<string, ImageRef>> = {
  ...Object.fromEntries(
    equipmentCategories
      .filter((c) => serviceTiles[c.id])
      .map((c) => [c.facility, serviceTiles[c.id]!]),
  ),
  'design-centre': facilityPhotos['design-centre']?.[0],
  'incubation-centre': facilityPhotos['incubation-centre']?.[0],
  'skill-development': facilityPhotos['skill-development']?.[0],
}

/* ------------------------------------------------------------------------ */
/* Home                                                                      */
/* ------------------------------------------------------------------------ */

/**
 * The hero's collage: a CNC machining close-up, a robotic welding arm, a
 * shop floor of machining centres, the institute's building exterior, and
 * precision gears and machine parts - faceted into a gear-shaped mark that
 * ties the image itself to the manufacturing it depicts.
 *
 * Pre-faceted with a flat white background (no alpha channel), which sits
 * cleanly on the hero band's own `bg-white` without a visible seam.
 */
export const heroCollage: ImageRef = {
  src: '/images/home/hero-collage.png',
  alt: 'A gear-shaped collage: a CNC machine cutting metal, a robotic arm welding a vehicle frame, a shop floor of machining centres, the institute’s building exterior, and precision gears and machine parts',
  width: 1350,
  height: 1165,
}

/**
 * The closing CTA's badge collage - NABL accreditation, ISO 9001:2015 and
 * ISO/IEC 17025 shown together rather than as the small individual marks
 * used on /about, since this is the section asking a visitor to act on
 * that trust rather than explaining it.
 */
export const ctaBadges: ImageRef = {
  src: '/images/home/certification-badges.png',
  alt: 'NABL accredited testing laboratory, ISO 9001:2015 quality management and ISO/IEC 17025 testing and calibration marks',
  width: 1536,
  height: 1024,
}

/* ------------------------------------------------------------------------ */
/* About                                                                     */
/* ------------------------------------------------------------------------ */

export const aboutPhotos = {
  team: {
    src: '/images/about/team.jpeg',
    alt: 'The Auto Cluster staff, around fifty people in teal uniform shirts, outside the main entrance',
    width: 1000,
    height: 500,
  },
  isoCertificate: {
    src: '/images/about/iso-9001-certificate.png',
    alt: 'The TÜV SÜD South Asia ISO 9001 certificate issued to Auto Cluster Development and Research Institute',
    width: 300,
    height: 199,
    needsPhotography: true,
  },
} satisfies Record<string, ImageRef>

/**
 * Accreditation marks. Both 148×148 and both used at well under half that.
 *
 * Decorative: the accreditation is stated as text everywhere these appear, so
 * the mark repeats nothing.
 */
export const badges = {
  nabl: { src: '/images/badges/nabl.png', alt: '', width: 148, height: 148 },
  iso9001: { src: '/images/badges/iso-9001.png', alt: '', width: 148, height: 148 },
} satisfies Record<string, ImageRef>

/**
 * Exhibitions hosted at the centre. A genuine photograph of an ACMA show in
 * our own hall, and the only wide asset in the library that is neither stock
 * nor a machine.
 */
export const exhibitionBanner: ImageRef = {
  src: '/images/banners/facilities.jpg',
  alt: 'An ACMA exhibition in progress at the Auto Cluster Exhibition Centre, seen from above, with stands running the length of both halls',
  width: 1900,
  height: 600,
}

/** The event's own logo mark, supplied with the Pune Expo 2026 flyer - see events/page.tsx's upcomingExhibitions. */
export const puneExpo2026Logo: ImageRef = {
  src: '/images/events/pune-expo-2026-logo.png',
  alt: 'Pune Expo 2026 logo',
  width: 294,
  height: 172,
}

export const exhibitionGallery: ImageRef[] = [
  {
    src: '/images/venues/exhibition-gallery-1.jpg',
    alt: 'Auto Cluster Exhibition Centre main hall interior',
    width: 1600,
    height: 1067,
  },
  {
    src: '/images/venues/exhibition-gallery-2.jpg',
    alt: 'Exhibition hall floor space and lighting setup',
    width: 1600,
    height: 1067,
  },
  {
    src: '/images/venues/exhibition-gallery-3.jpg',
    alt: 'Exhibition hall stalls and visitor aisle',
    width: 1600,
    height: 1067,
  },
  {
    src: '/images/venues/exhibition-gallery-4.jpg',
    alt: 'Exhibition Centre exterior and entrance',
    width: 1600,
    height: 1067,
  },
]

/**
 * Board portraits, keyed by the board member's name as it appears in
 * `about/page.tsx`.
 *
 * **Deliberately not wired into the page.** CQ-08 records that the live site
 * pairs at least one photograph with the wrong name, and these filenames come
 * from that same source - so the mapping below is exactly the thing under
 * doubt. The files are installed and ready; publish them once ACDRI has
 * confirmed each pairing, and delete this note when they do.
 */
export const boardPortraits: Record<string, ImageRef> = {
  'Mr. Prashant Girbane': { src: '/images/about/board/prashant-girbane.jpg', alt: 'Mr. Prashant Girbane', width: 448, height: 297 },
  'Mr. Sanjay Kirloskar': { src: '/images/about/board/sanjay-kirloskar.jpg', alt: 'Mr. Sanjay Kirloskar', width: 312, height: 312 },
  'Mr. Shrikrishna Gadgil': { src: '/images/about/board/shrikrishna-gadgil.jpg', alt: 'Mr. Shrikrishna Gadgil', width: 207, height: 264 },
  'Mr. A. K. Jindal': { src: '/images/about/board/ak-jindal.jpg', alt: 'Mr. A. K. Jindal', width: 335, height: 380 },
  'Mr. S. G. Rajput': { src: '/images/about/board/sg-rajput.jpeg', alt: 'Mr. S. G. Rajput', width: 200, height: 200 },
  'Dr. Regi Mathai': { src: '/images/about/board/regi-mathai.jpg', alt: 'Dr. Regi Mathai', width: 1024, height: 682 },
  'Prof. Sunil Bhirud': { src: '/images/about/board/sunil-bhirud.jpg', alt: 'Prof. Sunil Bhirud', width: 209, height: 300 },
}

/**
 * Board portraits, keyed by the BOD.pdf-confirmed slug `about/page.tsx` now
 * uses (not by name, since `boardPortraits` above shows what went wrong
 * keying by name the first time).
 *
 * Eight of the ten current directors are wired in here because the live
 * site's photo can be matched to the same real person with confidence -
 * either the filename names them directly (Girbane, Gadgil, Jindal, Bhirud)
 * or the photo sits alone against that one heading with no other candidate
 * (Suryawanshi, Lonkar, Karandikar), and Mathai's is a spelling fix
 * ("Regi" → "Reji"), not a different person.
 *
 * `sandeep-rokade`'s photo was supplied directly, the same way as
 * `arvind-goel`'s below - not sourced from the live site's "S. G. Rajput"
 * entry, which is a real photo of the *previous* holder of that rotating
 * government/chamber seat, not of Rokade.
 *
 * `arvind-goel`'s photo was supplied directly (not sourced from the live
 * site's "Sanjay Kirloskar" entry, which has the same previous-office-holder
 * problem as Rajput above).
 */
export const boardPhotos: Partial<Record<string, ImageRef>> = {
  'vijay-suryawanshi': {
    src: '/images/about/board/vijay-suryawanshi.jpg',
    alt: 'Dr. Vijay Suryawanshi (IAS)',
    width: 640,
    height: 800,
  },
  'prashant-girbane': {
    src: '/images/about/board/prashant-girbane.jpg',
    alt: 'Mr. Prashant Girbane',
    width: 448,
    height: 297,
  },
  'deepak-karandikar': {
    src: '/images/about/board/deepak-karandikar.jpg',
    alt: 'Mr. Deepak Karandikar',
    width: 640,
    height: 800,
  },
  'reji-mathai': {
    src: '/images/about/board/regi-mathai.jpg',
    alt: 'Dr. Reji Mathai',
    width: 640,
    height: 800,
  },
  'shrikrishna-gadgil': {
    src: '/images/about/board/shrikrishna-gadgil.jpg',
    alt: 'Mr. Shrikrishna Gadgil',
    width: 640,
    height: 800,
  },
  'manoj-lonkar': {
    src: '/images/about/board/manoj-lonkar.jpeg',
    alt: 'Mr. Manoj Lonkar',
    width: 640,
    height: 800,
  },
  'sunil-bhirud': {
    src: '/images/about/board/sunil-bhirud.jpg',
    alt: 'Prof. Sunil Bhirud',
    width: 640,
    height: 800,
  },
  'ak-jindal': {
    src: '/images/about/board/ak-jindal.jpg',
    alt: 'Dr. A. K. Jindal',
    width: 640,
    height: 800,
  },
  'arvind-goel': {
    src: '/images/about/board/arvind-goel.jpg',
    alt: 'Mr. Arvind Goel',
    width: 640,
    height: 800,
  },
  'sandeep-rokade': {
    src: '/images/about/board/sandeep-rokade.jpg',
    alt: 'Mr. Sandeep Rokade',
    // Cropped from the original 800x800 to 640x800 (4:5) - trimmed the
    // white padding strip along its bottom edge and the thin dark line
    // along its top edge, both artifacts of the source image rather than
    // part of the photo.
    width: 640,
    height: 800,
  },
}
