// Illustrations on the site, with the text that describes each one. They are AI-made and explain a
// process (see brand/photo-brief.md). The descriptions say what the picture shows; they never claim
// it is our workshop, a stone from our stock, a report or a finished piece. Pages import the
// pictures from here, so a real photo can replace one in one place.
import type { ImageMetadata } from 'astro';
import workshop from '../assets/photos/workshop-polishing-room.webp';
import polishingArm from '../assets/photos/polishing-arm.jpg';
import roughInTweezers from '../assets/photos/rough-in-tweezers.webp';
import roughMarking from '../assets/photos/rough-marking.webp';
import stoneOnWheel from '../assets/photos/stone-on-wheel.webp';
import polishingWheel from '../assets/photos/polishing-wheel.webp';
import benchTools from '../assets/photos/bench-tools.webp';
import roundFaceUp from '../assets/photos/round-face-up.webp';
import roundSideView from '../assets/photos/round-side-view.webp';
import designSketch from '../assets/photos/design-sketch.webp';
import sortingTray from '../assets/photos/sorting-tray.webp';
import looseStones from '../assets/photos/loose-stones-tweezers.jpg';
import internationalTemporary from '../assets/photos/international-orders-temporary.webp';

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

export const PHOTOS = {
  workshop: { src: workshop, alt: 'A row of polishing wheels in a bright polishing room' },
  polishingArm: { src: polishingArm, alt: 'A hand holding a polishing arm, with its tip on a spinning polishing wheel' },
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
  // TEMPORARY (1 December 2026, the owner's decision): shown on the review site only. It contains an
  // imitation IGI report and a DHL logo, so a launch build (PUBLIC_PREVIEW=false) fails while it is
  // used (scripts/check-wording.mjs). Replace it with a clean picture or a real photo of our packaging.
  internationalTemporary: {
    src: internationalTemporary,
    alt: 'A gift box, a ring box holding a round stone, loose stones, a shipping box and a globe on a dark table',
  },
} satisfies Record<string, Photo>;

/** Width of a top-section illustration (at most 32rem, beside the text from 1024 px), for srcset. */
export const HERO_SIZES = '(min-width: 1280px) 512px, (min-width: 1024px) calc(44vw - 56px), (min-width: 552px) 512px, calc(100vw - 40px)';
