// Alt text never claims a picture is our workshop, stock, a report or a finished piece unless it is.
import type { ImageMetadata } from 'astro';
import type { Category } from './jewelry';
import type { Shape } from './shapes';
import workshop from '../assets/photos/polishing-room-with-scaife-wheels.webp';
import storyStone from '../assets/photos/polished-round-stone-in-tweezers-dark.webp';
import storyCraft from '../assets/photos/hand-with-ring-and-tray-of-loose-stones.webp';
import storyRing from '../assets/photos/solitaire-ring-in-navy-velvet-box.webp';
import roughInTweezers from '../assets/photos/cvd-rough-crystal-in-tweezers.webp';
import roughMarking from '../assets/photos/rough-crystal-marked-for-cutting.webp';
import stoneOnWheel from '../assets/photos/facet-polishing-on-scaife-wheel.webp';
import polishingWheel from '../assets/photos/scaife-polishing-wheel.webp';
import benchTools from '../assets/photos/jewelers-loupes-and-tweezers-on-workbench.webp';
import roundFaceUp from '../assets/photos/round-brilliant-cut-face-up.webp';
import roundSideView from '../assets/photos/round-brilliant-cut-side-profile.webp';
import designSketch from '../assets/photos/custom-ring-design-sketch.webp';
import sortingTray from '../assets/photos/loose-stones-in-sorting-tray.webp';
import looseStones from '../assets/photos/round-oval-emerald-cut-laboratory-grown-diamonds.webp';
import internationalOrders from '../assets/photos/insured-international-jewelry-shipping.webp';
import heroRound from '../assets/photos/round-brilliant-laboratory-grown-diamond-on-dark-stone.webp';
import solitaireOnLinen from '../assets/photos/gold-solitaire-engagement-ring.webp';
import parcelPaper from '../assets/photos/wholesale-laboratory-grown-diamonds-on-parcel-paper.webp';
import ourBenches from '../assets/photos/laboratory-grown-diamond-polishing-benches-surat.webp';
import ourUnit from '../assets/photos/our-polishing-unit-surat.webp';
import jewelryOnLinen from '../assets/photos/gold-and-silver-laboratory-grown-diamond-jewelry.webp';

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

export const PHOTOS = {
  workshop: { src: workshop, alt: 'A row of polishing wheels in a bright polishing room' },
  roughInTweezers: { src: roughInTweezers, alt: 'A rough crystal held in tweezers' },
  roughMarking: { src: roughMarking, alt: 'A rough crystal marked with ink lines that plan the cut' },
  stoneOnWheel: { src: stoneOnWheel, alt: 'A stone held in a polishing arm, with a facet against the spinning wheel' },
  polishingWheel: { src: polishingWheel, alt: 'A polishing arm resting on a spinning polishing wheel' },
  benchTools: { src: benchTools, alt: 'Loupes and tweezers on a well-used workbench' },
  roundFaceUp: { src: roundFaceUp, alt: 'A polished round stone, face up' },
  roundSideView: { src: roundSideView, alt: 'A polished round stone seen from the side' },
  designSketch: { src: designSketch, alt: 'A hand sketching a ring design beside a loupe and a loose stone' },
  sortingTray: { src: sortingTray, alt: 'Loose stones in a white sorting tray, one lifted with tweezers' },
  looseStones: { src: looseStones, alt: 'A polished round stone held in tweezers, with an oval and an emerald-cut stone beside it' },
  // Mood pictures: never on product pages, and alt text never calls them our stock.
  internationalOrders: {
    src: internationalOrders,
    alt: 'A ribboned gift box, a ring box holding a round stone, a shipping carton and a globe on a dark table',
  },
  // Real photos of our Surat unit, so the alt text may say it is our workshop.
  ourBenches: { src: ourBenches, alt: 'Two scaife polishing benches in our Surat workshop, with polishing arms and tools' },
  // The craftspeople agreed to appear, so faces are not cropped.
  ourUnit: { src: ourUnit, alt: 'Craftspeople polishing stones at rows of numbered scaife benches in our Surat polishing unit' },
  // Illustrations, not our workshop, people or stock.
  storyStone: { src: storyStone, alt: 'A polished round stone held in tweezers, with loose stones on a dark surface' },
  storyCraft: { src: storyCraft, alt: 'A hand holding a ring with tweezers, above a black tray of loose stones' },
  storyRing: { src: storyRing, alt: 'A solitaire ring with a stone-set band in a navy velvet box, with small white flowers behind it' },
  heroRound: { src: heroRound, alt: 'A polished round stone catching warm light on a dark surface' },
  solitaireOnLinen: { src: solitaireOnLinen, alt: 'A gold solitaire ring on ivory linen' },
  parcelPaper: { src: parcelPaper, alt: 'Small round stones on an open parcel paper, with larger stones, a loupe and tweezers beside it' },
  jewelryOnLinen: { src: jewelryOnLinen, alt: 'A gold pendant, a silver band set with stones and gold stud earrings on ivory linen' },
} satisfies Record<string, Photo>;

/** sizes for a top-section picture (at most 32rem). */
export const HERO_SIZES = '(min-width: 1280px) 512px, (min-width: 1024px) calc(44vw - 56px), (min-width: 552px) 512px, calc(100vw - 40px)';

// Page-top mood pictures: never a stone or design for sale.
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

const GUIDE_PHOTOS: Record<string, [file: string, alt: string]> = {
  'what-is-a-cvd-laboratory-grown-diamond': ['cvd-laboratory-grown-diamond-rough-crystals', 'Three flat, square rough crystals with dark edges beside a small polished round stone'],
  'cvd-vs-hpht': ['cvd-and-hpht-rough-crystals-compared', 'A flat, square rough crystal beside a yellowish many-sided rough crystal'],
  'laboratory-grown-vs-natural-diamonds': ['matching-round-brilliant-stones-with-loupe', 'Two matching polished round stones side by side, with a loupe'],
  'how-to-read-an-igi-report': ['loupe-and-round-stone-in-tweezers', 'A loupe beside a polished stone held on its edge in tweezers'],
  'the-4cs': ['laboratory-grown-diamond-carat-sizes-small-to-large', 'Five polished round stones in a row, from small to large'],
  'one-carat-laboratory-grown-diamond-price': ['one-carat-round-laboratory-grown-diamond-in-tweezers', 'A polished round stone held in tweezers'],
  'two-and-three-carat-laboratory-grown-diamond-prices': ['round-oval-emerald-cut-laboratory-grown-diamonds', PHOTOS.looseStones.alt],
  'laboratory-grown-diamond-resale-value': ['gold-and-silver-laboratory-grown-diamond-jewelry', PHOTOS.jewelryOnLinen.alt],
  'moissanite-vs-laboratory-grown-diamond': ['round-brilliant-laboratory-grown-diamond-on-dark-stone', PHOTOS.heroRound.alt],
  'choosing-a-shape': ['ten-laboratory-grown-diamond-shapes', 'Ten polished stones in ten shapes, laid out in two rows'],
  'gold-karats-hallmark-huid': ['yellow-rose-and-white-gold-bands', 'Three plain bands in yellow, rose and white gold, each set with one small stone'],
  'silver-jewelry-with-laboratory-grown-diamonds': ['sterling-silver-jewelry-with-laboratory-grown-diamonds', 'A silver ring, silver stud earrings and a silver pendant set with stones on ivory linen'],
  'engagement-ring-guide': ['engagement-ring-styles-solitaire-halo-three-stone', 'Three engagement ring styles in a row: a solitaire, a halo and a three-stone ring'],
  'mangalsutra-guide': ['gold-mangalsutra-with-laboratory-grown-diamond-pendant', CATEGORY_ALT.mangalsutras],
  'ring-size-guide': ['yellow-rose-and-white-gold-bands', 'Three plain bands in yellow, rose and white gold, each set with one small stone'],
  'post-growth-treatment-explained': ['round-stone-on-grading-tray-under-daylight-lamp', 'A polished round stone on a white grading tray under a daylight lamp, with a loupe'],
  'buying-laboratory-grown-diamonds-wholesale': ['wholesale-laboratory-grown-diamonds-on-parcel-paper', 'Small round stones on an open parcel paper, with larger stones, a loupe and tweezers beside it'],
  'how-we-grade': ['loose-stones-in-sorting-tray', 'Loose stones in a white sorting tray, one lifted with tweezers'],
  'how-ordering-works': ['insured-international-jewelry-shipping', 'A ribboned gift box, a ring box holding a round stone, a shipping carton and a globe on a dark table'],
  'jewelry-and-watch-care': ['solitaire-ring-in-navy-velvet-box', 'A solitaire ring with a stone-set band in a navy velvet box, with small white flowers behind it'],
  'will-a-laboratory-grown-diamond-pass-a-tester': ['jewelers-loupes-and-tweezers-on-workbench', 'Loupes and tweezers on a well-used workbench'],
};
export const guidePhoto = (slug: string): Photo | undefined => {
  const entry = GUIDE_PHOTOS[slug];
  return entry && pick(entry[0], entry[1]);
};

/** sizes for a page-top picture in the narrow column (at most 20rem). */
export const SIDE_SIZES = '(min-width: 768px) 320px, 100vw';
