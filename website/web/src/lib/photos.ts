// Pictures on the site, with the text that describes each one. They are stand-ins until real photos
// arrive (see brand/photo-brief.md). The descriptions say what the picture shows; they never claim
// it is our workshop, a stone from our stock, a report or a finished piece. Pages import the
// pictures from here, so a real photo can replace one in one place.
import type { ImageMetadata } from 'astro';
import type { Category } from './jewelry';
import type { Shape } from './shapes';
import workshop from '../assets/photos/polishing-room-with-scaife-wheels.webp';
import storyStone from '../assets/photos/polished-round-stone-in-tweezers-dark.webp';
import storyCraft from '../assets/photos/hand-with-ring-and-tray-of-loose-stones.webp';
import storyRing from '../assets/photos/solitaire-ring-in-navy-velvet-box.webp';
import roughInTweezers from '../assets/photos/cvd-rough-crystal-on-dark-surface.webp';
import roughMarking from '../assets/photos/rough-crystal-with-cutting-plan-lines.webp';
import stoneOnWheel from '../assets/photos/polishing-head-over-spinning-wheel.webp';
import polishingWheel from '../assets/photos/scaife-polishing-wheel.webp';
import benchTools from '../assets/photos/jewelers-loupes-and-tweezers-on-workbench.webp';
import twoRounds from '../assets/photos/two-polished-round-stones-on-pale-surface.webp';
import roundFaceUp from '../assets/photos/round-brilliant-cut-face-up.webp';
import roundSideView from '../assets/photos/round-brilliant-cut-side-profile.webp';
import designSketch from '../assets/photos/custom-ring-design-sketch.webp';
import sortingTray from '../assets/photos/loose-stones-in-sorting-tray.webp';
import looseStones from '../assets/photos/round-oval-emerald-cut-laboratory-grown-diamonds.webp';
import internationalOrders from '../assets/photos/insured-international-jewelry-shipping.webp';
import heroRound from '../assets/photos/round-laboratory-grown-diamond-in-light-on-dark.webp';
import solitaireOnLinen from '../assets/photos/gold-ring-with-stone-set-band-on-ivory-satin.webp';
import parcelPaper from '../assets/photos/loose-polished-stones-tray-and-tweezers.webp';
import ourBenches from '../assets/photos/laboratory-grown-diamond-polishing-benches-surat.webp';
import jewelryOnLinen from '../assets/photos/gold-and-silver-laboratory-grown-diamond-jewelry.webp';

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

export const PHOTOS = {
  workshop: { src: workshop, alt: 'A row of polishing wheels in a bright polishing room' },
  roughInTweezers: { src: roughInTweezers, alt: 'A clear rough crystal on a dark, reflective surface' },
  roughMarking: { src: roughMarking, alt: 'A rough crystal marked with violet lines that plan the cut' },
  stoneOnWheel: { src: stoneOnWheel, alt: 'A polishing head over a spinning wheel, with a fine spray of coolant' },
  polishingWheel: { src: polishingWheel, alt: 'A polishing arm resting on a spinning polishing wheel' },
  benchTools: { src: benchTools, alt: 'Loupes and tweezers on a well-used workbench' },
  roundFaceUp: { src: roundFaceUp, alt: 'A polished round stone, face up' },
  roundSideView: { src: roundSideView, alt: 'A polished round stone seen from the side' },
  designSketch: { src: designSketch, alt: 'A hand sketching a ring design beside a loupe and a loose stone' },
  sortingTray: { src: sortingTray, alt: 'Loose stones in a white sorting tray, one lifted with tweezers' },
  twoRounds: { src: twoRounds, alt: 'Two polished round stones, one larger than the other, on a pale surface' },
  looseStones: { src: looseStones, alt: 'A polished round stone held in tweezers, with an oval and an emerald-cut stone beside it' },
  // Section pictures (3 December 2026, stand-ins). They set the mood of a section; they are
  // never used on a product page or card, and their descriptions never call them our stock.
  internationalOrders: {
    src: internationalOrders,
    alt: 'A ribboned gift box, a ring box holding a round stone, a shipping carton and a globe on a dark table',
  },
  // Our own polishing unit in Surat (photo from the business, 4 December 2026), cropped to two benches
  // so no face shows. A real photo, so its description may say it is our workshop.
  ourBenches: { src: ourBenches, alt: 'Two scaife polishing benches in our Surat workshop, with polishing arms and tools' },
  // Our story: the owner's chosen pictures (stand-ins, not photos of our workshop, people or stock).
  storyStone: { src: storyStone, alt: 'A polished round stone held in tweezers, with loose stones on a dark surface' },
  storyCraft: { src: storyCraft, alt: 'A hand holding a ring with tweezers, above a black tray of loose stones' },
  storyRing: { src: storyRing, alt: 'A solitaire ring with a stone-set band in a navy velvet box, with small white flowers behind it' },
  heroRound: { src: heroRound, alt: 'A polished round stone in rays of light on a dark surface' },
  solitaireOnLinen: { src: solitaireOnLinen, alt: 'A gold ring with a round center stone and a stone-set band on ivory satin' },
  parcelPaper: { src: parcelPaper, alt: 'Polished round stones on a dark bench, with a tray of loose stones and tweezers' },
  jewelryOnLinen: { src: jewelryOnLinen, alt: 'A gold pendant, a silver band set with stones and gold stud earrings on ivory linen' },
} satisfies Record<string, Photo>;

/** Width of a top-section illustration (at most 32rem, beside the text from 1024 px), for srcset. */
export const HERO_SIZES = '(min-width: 1280px) 512px, (min-width: 1024px) calc(44vw - 56px), (min-width: 552px) 512px, calc(100vw - 40px)';

// Page-top pictures for the shape, jewelry category and guide pages (3 December 2026, stand-ins in one
// series on ivory). Like the section pictures above, they set the page's mood: never a stone or design
// for sale. The category pictures also fill the jewelry category tiles on Home (14 December 2026).
// File names describe the picture; the maps below link each page to its file.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.webp', { eager: true });
const pick = (name: string, alt: string): Photo => {
  const file = files[`../assets/photos/${name}.webp`];
  if (!file) throw new Error(`Missing picture src/assets/photos/${name}.webp`);
  return { src: file.default, alt };
};

const SHAPE_ALT: Record<Shape, string> = {
  round: 'A polished round stone on a pale stone surface',
  oval: 'A polished oval stone on a pale stone surface',
  emerald: 'A polished emerald-cut stone on a pale stone surface',
  pear: 'A polished pear-shaped stone on a pale stone surface',
  cushion: 'A polished cushion-cut stone on a pale stone surface',
  radiant: 'A polished radiant-cut stone on a pale stone surface',
  marquise: 'A polished marquise stone on a pale stone surface',
  asscher: 'A polished asscher-cut stone on a pale stone surface',
  heart: 'A polished heart-shaped stone on a pale stone surface',
  princess: 'A polished princess-cut stone on a pale stone surface',
};
const SHAPE_FILE: Record<Shape, string> = {
  round: 'round-brilliant-cut-laboratory-grown-diamond',
  oval: 'oval-cut-laboratory-grown-diamond',
  emerald: 'emerald-cut-laboratory-grown-diamond',
  pear: 'pear-shaped-laboratory-grown-diamond',
  cushion: 'cushion-cut-laboratory-grown-diamond',
  radiant: 'radiant-cut-laboratory-grown-diamond',
  marquise: 'marquise-cut-laboratory-grown-diamond',
  asscher: 'asscher-cut-laboratory-grown-diamond',
  heart: 'heart-shaped-laboratory-grown-diamond',
  princess: 'princess-cut-laboratory-grown-diamond',
};
export const shapePhoto = (shape: Shape): Photo => pick(SHAPE_FILE[shape], SHAPE_ALT[shape]);

const CATEGORY_ALT: Record<Category, string> = {
  'engagement-rings': 'A gold solitaire ring and a white gold oval halo ring on ivory linen',
  rings: 'Three slim rings in rose, yellow and white metal on ivory linen',
  'wedding-bands': 'A plain gold band and a gold band set with a row of stones on ivory linen',
  earrings: 'Gold drop earrings and small gold hoops on ivory linen',
  pendants: 'A gold oval pendant and a white gold cluster pendant on fine chains',
  necklaces: 'A gold necklace set with a line of small stones on ivory linen',
  bracelets: 'A gold line bracelet and a silver chain bracelet on ivory linen',
  mangalsutras: 'A gold mangalsutra with black beads and a small pendant set with stones',
  'nose-pins': 'Three small gold nose pins set with stones on ivory linen',
  mens: 'A gold signet-style ring, a gold curb bracelet and gold cufflinks on dark linen',
  watches: 'A gold watch with a stone-set bezel and a plain dial on ivory linen',
};
const CATEGORY_FILE: Record<Category, string> = {
  'engagement-rings': 'laboratory-grown-diamond-engagement-rings-solitaire-and-halo',
  rings: 'stackable-laboratory-grown-diamond-rings',
  'wedding-bands': 'gold-wedding-bands-plain-and-stone-set',
  earrings: 'laboratory-grown-diamond-drop-earrings-and-hoops',
  pendants: 'laboratory-grown-diamond-pendants-gold-and-white-gold',
  necklaces: 'gold-laboratory-grown-diamond-tennis-necklace',
  bracelets: 'laboratory-grown-diamond-bracelets-gold-and-silver',
  mangalsutras: 'gold-mangalsutra-with-laboratory-grown-diamond-pendant',
  'nose-pins': 'gold-laboratory-grown-diamond-nose-pins',
  mens: 'mens-gold-ring-bracelet-and-cufflinks',
  watches: 'gold-watch-with-stone-set-bezel',
};
export const categoryPhoto = (category: Category): Photo => pick(CATEGORY_FILE[category], CATEGORY_ALT[category]);

// Home only (19 December 2026, AI-made stand-ins from the owner's concept pack): a face-up close-up of
// each shape for the shape index, and jewelry pictures for the collection mosaic. Like every stand-in,
// they never stand for a stone or design for sale. A category without one keeps its page picture.
const HOME_SHAPE_FILE: Record<Shape, string> = {
  round: 'round-stone-face-up-on-ivory',
  oval: 'oval-stone-face-up-on-ivory',
  emerald: 'emerald-cut-stone-face-up-on-ivory',
  pear: 'pear-stone-face-up-on-ivory',
  cushion: 'cushion-cut-stone-face-up-on-ivory',
  radiant: 'radiant-cut-stone-face-up-on-ivory',
  marquise: 'marquise-stone-face-up-on-ivory',
  asscher: 'asscher-cut-stone-face-up-on-ivory',
  heart: 'heart-stone-face-up-on-ivory',
  princess: 'princess-cut-stone-face-up-on-ivory',
};
export const homeShapePhoto = (shape: Shape): Photo =>
  pick(HOME_SHAPE_FILE[shape], SHAPE_ALT[shape].replace('on a pale stone surface', 'face up on an ivory background'));

const HOME_CATEGORY: Partial<Record<Category, [file: string, alt: string]>> = {
  'engagement-rings': ['gold-solitaire-ring-on-ivory-satin', 'A gold solitaire ring with a round stone on ivory satin'],
  rings: ['stone-set-bands-in-white-and-yellow-gold', 'Two bands set with rows of small stones, one white gold and one yellow gold, on satin'],
  'wedding-bands': ['stone-set-gold-band-and-plain-band', 'A yellow gold band set with small stones resting on a plain white gold band'],
};
export const homeCategoryPhoto = (category: Category): Photo => {
  const entry = HOME_CATEGORY[category];
  return entry ? pick(...entry) : categoryPhoto(category);
};

const GUIDE_PHOTOS: Record<string, [file: string, alt: string]> = {
  'what-is-a-cvd-laboratory-grown-diamond': ['cvd-laboratory-grown-diamond-rough-crystals', 'Three flat, square rough crystals with dark edges beside a small polished round stone'],
  'cvd-vs-hpht': ['cvd-and-hpht-rough-crystals-compared', 'A flat, square rough crystal beside a yellowish many-sided rough crystal'],
  'laboratory-grown-vs-natural-diamonds': ['matching-round-brilliant-stones-with-loupe', 'Two matching polished round stones side by side, with a loupe'],
  'how-to-read-an-igi-report': ['loupe-and-round-stone-in-tweezers', 'A loupe beside a polished stone held on its edge in tweezers'],
  'the-4cs': ['laboratory-grown-diamond-carat-sizes-small-to-large', 'Five polished round stones in a row, from small to large'],
  'one-carat-laboratory-grown-diamond-price': ['one-carat-round-laboratory-grown-diamond-in-tweezers', 'A polished round stone held in tweezers'],
  'choosing-a-shape': ['ten-laboratory-grown-diamond-shapes', 'Ten polished stones in ten shapes, laid out in two rows'],
  'gold-karats-hallmark-huid': ['yellow-rose-and-white-gold-bands', 'Three plain bands in yellow, rose and white gold, each set with one small stone'],
  'silver-jewelry-with-laboratory-grown-diamonds': ['sterling-silver-jewelry-with-laboratory-grown-diamonds', 'A silver ring, silver stud earrings and a silver pendant set with stones on ivory linen'],
  'engagement-ring-guide': ['engagement-ring-styles-solitaire-halo-three-stone', 'Three engagement ring styles in a row: a solitaire, a halo and a three-stone ring'],
  'mangalsutra-guide': ['gold-mangalsutra-with-laboratory-grown-diamond-pendant', CATEGORY_ALT.mangalsutras],
  'ring-size-guide': ['yellow-rose-and-white-gold-bands', 'Three plain bands in yellow, rose and white gold, each set with one small stone'],
  'post-growth-treatment-explained': ['round-stone-on-grading-tray-under-daylight-lamp', 'A polished round stone on a white grading tray under a daylight lamp, with a loupe'],
};
/** The guide's top picture, or undefined for a new guide without one yet. */
export const guidePhoto = (slug: string): Photo | undefined => {
  const entry = GUIDE_PHOTOS[slug];
  return entry && pick(entry[0], entry[1]);
};

/** Width of a page-top picture in the narrow right column (at most 20rem, from 768 px). */
export const SIDE_SIZES = '(min-width: 768px) 320px, 100vw';
