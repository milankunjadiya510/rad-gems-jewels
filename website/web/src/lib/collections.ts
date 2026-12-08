// Landing pages for what buyers search for beyond a shape or a jewelry category: a carat size, an
// IGI report, an as-grown stone, gold, silver, ready to ship. Each has its own introduction and
// buying advice, written for that page (never the same text with a word swapped), and shows the
// stock that matches. A page is built only when at least MIN_ITEMS match, so no thin page is ever
// published; it appears by itself once the stock grows. The filters stay on the search pages.
// Wording rules as everywhere: "laboratory-grown diamond" in full, no other lab, American English.
import { site } from '../config/site';
import { getJewelry, type Jewelry } from './jewelry';
import { forSale, getStones, isCertified, type Stone } from './stones';
import { withBase } from './url';

/** Fewer matching items than this, and the page is not built. */
export const MIN_ITEMS = 6;

/** How many items a landing page shows; the search link shows the rest. */
export const SHOWN = 24;

interface CollectionBase {
  slug: string;
  /** Breadcrumb and link label. */
  label: string;
  /** What the page lists, for its search description: "1-carat laboratory-grown diamonds (CVD)". */
  phrase: string;
  /** Page title and H1. */
  title: string;
  eyebrow: string;
  intro: string;
  tips: string[];
  /** The search page with the same filter, for sorting and narrowing down. */
  searchPath: string;
  /** A guide that goes deeper: [path, link text]. */
  guide: [string, string];
}

export interface StoneCollection extends CollectionBase {
  test: (s: Stone) => boolean;
}

export interface JewelryCollection extends CollectionBase {
  test: (j: Jewelry) => boolean;
}

const caratBand = (min: number, max: number) => (s: Stone) => s.carat >= min && s.carat <= max;

export const STONE_COLLECTIONS: StoneCollection[] = [
  {
    slug: 'half-carat',
    phrase: 'half-carat laboratory-grown diamonds (CVD)',
    label: 'Half carat',
    title: 'Half-carat laboratory-grown diamonds (CVD)',
    eyebrow: 'By size · 0.50 to 0.69 ct',
    intro:
      'Stones from 0.50 to 0.69 ct. A size that sits well in everyday rings, stud earrings and pendants, and a good place to start if you want a larger look without a larger budget.',
    tips: [
      'Color shows less in smaller stones, so G or H often looks white once the stone is set.',
      'Compare the measurements in millimeters as well as the weight: a well-proportioned stone can face up larger than a heavier one.',
      'For a pair of studs, ask us to match two stones by size and grade from our stock.',
    ],
    searchPath: '/laboratory-grown-diamonds/?carat=0.5-0.69',
    guide: ['/learn/the-4cs/', 'Read the 4Cs guide'],
    test: caratBand(0.5, 0.69),
  },
  {
    slug: '1-carat',
    phrase: '1-carat laboratory-grown diamonds (CVD)',
    label: '1 carat',
    title: '1-carat laboratory-grown diamonds (CVD)',
    eyebrow: 'By size · 0.90 to 1.19 ct',
    intro:
      'Stones from 0.90 to 1.19 ct, a popular size for engagement rings. A stone just under 1.00 ct faces up almost the same, and stones just under a round weight usually cost less per carat.',
    tips: [
      'Decide on the shape first: at the same weight, an oval or a pear looks larger face up than a round.',
      'Cut quality matters most for sparkle. For round stones, look for an Excellent or Ideal cut grade.',
      'Our price guide shows what 1-carat stones in our stock cost, by color, clarity and shape.',
    ],
    searchPath: '/laboratory-grown-diamonds/?carat=0.9-1.19',
    guide: ['/learn/one-carat-laboratory-grown-diamond-price/', 'See the 1-carat price guide'],
    test: caratBand(0.9, 1.19),
  },
  {
    slug: '1-5-carat',
    phrase: '1.5-carat laboratory-grown diamonds (CVD)',
    label: '1.5 carat',
    title: '1.5-carat laboratory-grown diamonds (CVD)',
    eyebrow: 'By size · 1.50 to 1.69 ct',
    intro:
      'Stones from 1.50 to 1.69 ct. Noticeably larger than a 1-carat stone on the hand, for solitaires, three-stone rings and pendants that are meant to be seen.',
    tips: [
      'In larger stones, clarity is easier to see. VS2 or better usually looks clean to the eye; ask for the video to check an SI stone.',
      'Fancy shapes at this size show their outline clearly, so compare the length-to-width ratio on each stone page.',
      'Check the setting too: a larger stone may need a stronger head or more prongs. We can suggest designs for the stone you choose.',
    ],
    searchPath: '/laboratory-grown-diamonds/?carat=1.5-1.69',
    guide: ['/learn/choosing-a-shape/', 'Read our guide to choosing a shape'],
    test: caratBand(1.5, 1.69),
  },
  {
    slug: '2-carat',
    phrase: '2-carat laboratory-grown diamonds (CVD)',
    label: '2 carat',
    title: '2-carat laboratory-grown diamonds (CVD)',
    eyebrow: 'By size · 2.00 to 2.49 ct',
    intro:
      'Stones from 2.00 to 2.49 ct. At this size, color and cut are easy to see, so each grade matters more than in a smaller stone.',
    tips: [
      'Color shows more in a larger stone. If you want it to look white in a white metal setting, consider F or better.',
      'Ask for the video before you decide: it shows how the stone handles light better than the grades alone.',
      'An IGI report is included in the price for any stone that has none yet, so you can have every 2-carat stone checked by IGI.',
    ],
    searchPath: '/laboratory-grown-diamonds/?carat=2-2.49',
    guide: ['/learn/how-to-read-an-igi-report/', 'How to read an IGI report'],
    test: caratBand(2, 2.49),
  },
  {
    slug: '3-carat',
    phrase: 'laboratory-grown diamonds (CVD) of 3 carats and over',
    label: '3 carat and over',
    title: '3-carat laboratory-grown diamonds (CVD) and larger',
    eyebrow: 'By size · 3.00 ct and over',
    intro:
      'Our largest stones, from 3.00 ct up. Each one is one of a kind, so look at its measurements, its ratio and its video together.',
    tips: [
      'At this size, clarity characteristics can be visible without magnification. Look for VS or better, and ask for the video.',
      'Large stones are often set as solitaires or with small side stones. Ask us to suggest a setting from our designs or yours.',
      'Every inquiry is answered in writing, and we confirm the price, the report and the delivery date before you pay.',
    ],
    searchPath: '/laboratory-grown-diamonds/?carat=3-',
    guide: ['/learn/the-4cs/', 'Read the 4Cs guide'],
    test: (s) => s.carat >= 3,
  },
  {
    slug: 'igi-certified',
    phrase: 'laboratory-grown diamonds (CVD) with an IGI report',
    label: 'With an IGI report',
    title: 'IGI-certified laboratory-grown diamonds (CVD)',
    eyebrow: 'IGI reports',
    intro:
      'Every stone on this page has its own IGI Laboratory-Grown Diamond Report. The grades are IGI’s, the report number is laser-inscribed on the girdle, and you can check the report on IGI’s website before you buy.',
    tips: [
      'Open the report from the stone page and compare it with the listing: shape, weight, measurements, color, clarity, growth method and treatment.',
      'The treatment line on the report reads either “As Grown – No indication of post-growth treatment” or “Indications of post-growth treatment”. The stone page quotes it word for word.',
      'When the stone arrives, a jeweler can read the inscribed number with a loupe and match it to the report.',
    ],
    searchPath: '/laboratory-grown-diamonds/?cert=igi',
    guide: ['/learn/how-to-read-an-igi-report/', 'How to read an IGI report'],
    test: (s) => isCertified(s),
  },
  {
    slug: 'as-grown',
    phrase: 'as-grown laboratory-grown diamonds (CVD), with no post-growth treatment',
    label: 'As grown',
    title: 'As-grown laboratory-grown diamonds (CVD)',
    eyebrow: 'Treatment',
    intro:
      'Stones that were not treated after growth. For a stone with an IGI report, the report says so; for a stone we graded, it is our own disclosure, and an IGI report is on request, included in the price.',
    tips: [
      'Post-growth treatment, usually to improve color, is common for CVD stones and is always disclosed on our stone pages.',
      'Treated and as-grown stones are both laboratory-grown diamonds. The difference is in the history of the stone, which some buyers care about.',
      'Compare prices with treated stones of the same grades on the search page, and choose what matters to you.',
    ],
    searchPath: '/laboratory-grown-diamonds/?treat=as-grown',
    guide: ['/learn/post-growth-treatment-explained/', 'Post-growth treatment, explained'],
    test: (s) => s.treatment === 'as-grown',
  },
];

export const JEWELRY_COLLECTIONS: JewelryCollection[] = [
  {
    slug: 'gold',
    phrase: 'gold jewelry designs with laboratory-grown diamonds (CVD)',
    label: 'Gold jewelry',
    title: 'Gold jewelry with laboratory-grown diamonds',
    eyebrow: '18K and 14K gold',
    intro:
      'Rings, earrings, pendants, bracelets and more in 18K and 14K gold, set with laboratory-grown diamonds (CVD). Every gold piece carries the BIS hallmark with its HUID number.',
    tips: [
      '18K gold has more gold and a richer color; 14K is harder and suits pieces worn every day.',
      'White gold is plated with rhodium for its bright white. The plating can be renewed by any jeweler.',
      'You can check a HUID number in the BIS CARE app.',
    ],
    searchPath: '/jewelry/?metal=gold',
    guide: ['/learn/gold-karats-hallmark-huid/', 'Gold karats, hallmarks and HUID'],
    test: (j) => j.metal === 'gold',
  },
  {
    slug: 'silver',
    phrase: 'sterling silver designs with laboratory-grown diamonds (CVD)',
    label: 'Silver jewelry',
    title: '925 silver jewelry with laboratory-grown diamonds',
    eyebrow: '925 sterling silver',
    intro:
      'Pieces in 925 sterling silver, set with laboratory-grown diamonds (CVD): a lighter price for the same stones. Silver pieces carry the BIS hallmark for silver.',
    tips: [
      'Rhodium plating keeps silver bright and slows tarnish. A jeweler can replate it when it wears.',
      'Store silver in a closed pouch, away from air and moisture, and clean it with a soft cloth.',
      'Silver is softer than gold, so it suits earrings and pendants as well as rings that are not worn every day.',
    ],
    searchPath: '/jewelry/?metal=silver',
    guide: ['/learn/silver-jewelry-with-laboratory-grown-diamonds/', 'Silver jewelry, explained'],
    test: (j) => j.metal === 'silver',
  },
  {
    slug: 'ready-to-ship',
    phrase: 'ready-to-ship designs with laboratory-grown diamonds (CVD)',
    label: 'Ready to ship',
    title: 'Ready-to-ship jewelry with laboratory-grown diamonds',
    eyebrow: `Dispatched in ${site.dispatchTime}`,
    intro: `Pieces we have ready, dispatched within ${site.dispatchTime} after your payment is confirmed. Shipping is free worldwide and fully insured.`,
    tips: [
      'Check the size on the piece’s page before you inquire. For another size, ask us what we can do and how long it takes.',
      `Need it by a date? Tell us when you inquire, and we confirm the delivery date in writing before you pay.`,
      'Every other design is made to order for you by our jewelry manufacturing partners.',
    ],
    searchPath: '/jewelry/?show=ready',
    guide: ['/international-orders/', 'International orders and delivery'],
    test: (j) => j.availability === 'ready',
  },
];

export const stoneCollectionPath = (c: StoneCollection): string => withBase(`/laboratory-grown-diamonds/${c.slug}/`);
export const jewelryCollectionPath = (c: JewelryCollection): string => withBase(`/jewelry/${c.slug}/`);

/** Stones for sale in the collection. */
export const collectionStones = (c: StoneCollection): Stone[] => forSale(getStones()).filter(c.test);
export const collectionJewelry = (c: JewelryCollection): Jewelry[] => getJewelry().filter(c.test);

/** The collections with enough stock to publish. */
export const liveStoneCollections = (): StoneCollection[] => STONE_COLLECTIONS.filter((c) => collectionStones(c).length >= MIN_ITEMS);
export const liveJewelryCollections = (): JewelryCollection[] =>
  JEWELRY_COLLECTIONS.filter((c) => collectionJewelry(c).length >= MIN_ITEMS);

/**
 * Where to send a link for a collection, without the base folder (guides add it): the landing
 * page when it is built, otherwise the same filter on the search page, so no link ever breaks
 * when stock changes.
 */
export function stockPath(slug: string): string {
  const stone = STONE_COLLECTIONS.find((c) => c.slug === slug);
  if (stone) return collectionStones(stone).length >= MIN_ITEMS ? `/laboratory-grown-diamonds/${slug}/` : stone.searchPath;
  const jewelry = JEWELRY_COLLECTIONS.find((c) => c.slug === slug);
  if (jewelry) return collectionJewelry(jewelry).length >= MIN_ITEMS ? `/jewelry/${slug}/` : jewelry.searchPath;
  throw new Error(`Unknown collection "${slug}"`);
}
