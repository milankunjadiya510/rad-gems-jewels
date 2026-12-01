// Landing pages for each shape and each jewelry category. Each page has its own heading,
// introduction and tips, so search engines can match it to searches such as
// "oval laboratory-grown diamond" or "laboratory-grown diamond earrings".
// Wording rule: every "diamond" needs "laboratory-grown", "laboratory-created" or "natural" directly before it.
import type { Category } from './jewelry';
import type { Shape } from './shapes';
import { withBase } from './url';

export const shapePagePath = (shape: Shape): string => withBase(`/laboratory-grown-diamonds/shape/${shape}/`);
export const categoryPagePath = (category: Category): string => withBase(`/jewelry/category/${category}/`);

interface ShapeCopy {
  /** One-sentence description, used for the meta description and the introduction. */
  intro: string;
  /** What to look for when comparing this shape. */
  tips: string[];
}

export const SHAPE_COPY: Record<Shape, ShapeCopy> = {
  round: {
    intro:
      'The round brilliant is the classic choice for engagement rings and studs. Its 57 or 58 facets are planned to return as much light as possible.',
    tips: [
      'Round stones are the only shape that IGI usually gives a cut grade. Look for Excellent or Ideal.',
      'Compare the measurements as well as the carat weight: a well-cut stone can face up larger.',
      'Table between 54% and 60% and depth between 59% and 63% are common for a bright round stone.',
    ],
  },
  oval: {
    intro:
      'Ovals give the sparkle of a brilliant cut in a longer outline that flatters the finger and faces up larger than a round stone of the same weight.',
    tips: [
      'A length-to-width ratio between 1.30 and 1.50 is the most popular. Lower looks rounder, higher looks slimmer.',
      'Ask for the video: some ovals show a darker "bow tie" across the center.',
      'There is no cut grade for fancy shapes, so compare polish, symmetry and proportions.',
    ],
  },
  emerald: {
    intro:
      'The emerald cut has long, open step facets that create a calm, mirror-like flash. It suits clean, architectural designs.',
    tips: [
      'Open facets show more of the inside of the stone, so many buyers choose VS2 clarity or higher.',
      'A ratio between 1.30 and 1.50 gives the classic rectangular outline.',
      'Cut corners protect the stone and are part of the shape.',
    ],
  },
  pear: {
    intro:
      'The pear combines a rounded end and a point, like a drop of light. It works as a solitaire, a pendant or a statement earring.',
    tips: [
      'A ratio between 1.45 and 1.75 is common. Choose what looks balanced to you.',
      'Check that both shoulders are even and the point lines up with the rounded end.',
      'Set the point in a prong to protect it.',
    ],
  },
  cushion: {
    intro:
      'The cushion has softly rounded corners and broad facets. It has a romantic, vintage character with strong flashes of light.',
    tips: [
      'Square cushions have a ratio near 1.00; rectangular cushions are around 1.15 to 1.30.',
      'Cushions vary a lot in faceting, so the video matters more than the grade.',
      'Rounded corners make the shape practical for everyday rings.',
    ],
  },
  princess: {
    intro:
      'The princess cut is a square brilliant with sharp corners. It gives a modern outline with plenty of sparkle.',
    tips: [
      'A ratio between 1.00 and 1.05 looks square to the eye.',
      'Protect the four corners with V-prongs or a bezel.',
      'Princess cuts keep a lot of the rough, which can make them good value per carat.',
    ],
  },
  radiant: {
    intro:
      'The radiant has the trimmed corners of an emerald cut with brilliant faceting. It is lively, bright and durable.',
    tips: [
      'Square radiants are close to 1.00; rectangular radiants are around 1.20 to 1.40.',
      'Brilliant faceting hides small inclusions well, so SI1 and VS2 can look clean.',
      'Trimmed corners make the shape resistant to chipping.',
    ],
  },
  marquise: {
    intro:
      'The marquise is a long boat shape with two points. It has the largest face-up area of any shape for its weight.',
    tips: [
      'A ratio between 1.85 and 2.10 is classic.',
      'Check the two points line up and the curves on each side match.',
      'Set both points in prongs to protect them.',
    ],
  },
  asscher: {
    intro:
      'The Asscher is a square step cut with cut corners. Looking into it shows a pattern of concentric squares, a signature of Art Deco design.',
    tips: [
      'A ratio between 1.00 and 1.05 keeps the square outline.',
      'Like the emerald cut, the open facets reward higher clarity.',
      'Step cuts show color a little more, so many buyers choose G or higher.',
    ],
  },
  heart: {
    intro:
      'The heart shape is a brilliant cut with a cleft at the top. It makes a memorable solitaire or pendant.',
    tips: [
      'Choose 0.50 ct or more so the outline is easy to read once set.',
      'A ratio between 0.90 and 1.10 looks balanced.',
      'Check that both lobes are even and the cleft is sharp.',
    ],
  },
};

interface CategoryCopy {
  /** Page heading, with the full term. */
  heading: string;
  intro: string;
}

export const CATEGORY_COPY: Record<Category, CategoryCopy> = {
  'engagement-rings': {
    heading: 'Engagement rings with laboratory-grown diamonds',
    intro:
      'Solitaires, halos and three-stone designs in 18K and 14K gold. Choose a design, then the center laboratory-grown diamond from our stock.',
  },
  rings: {
    heading: 'Rings with laboratory-grown diamonds',
    intro: 'Cocktail rings, clusters and everyday rings in gold and sterling silver, set with laboratory-grown diamonds (CVD).',
  },
  'wedding-bands': {
    heading: 'Wedding bands with laboratory-grown diamonds',
    intro: 'Eternity and half-eternity bands, made to match your engagement ring, in 18K and 14K gold.',
  },
  earrings: {
    heading: 'Laboratory-grown diamond earrings',
    intro: 'Studs, drops and hoops in gold and sterling silver, set with matched laboratory-grown diamonds.',
  },
  pendants: {
    heading: 'Laboratory-grown diamond pendants',
    intro: 'Solitaire, halo and initial pendants, with chains in the length you choose.',
  },
  necklaces: {
    heading: 'Laboratory-grown diamond necklaces',
    intro: 'Tennis necklaces and statement pieces, set with laboratory-grown diamonds (CVD).',
  },
  bracelets: {
    heading: 'Laboratory-grown diamond bracelets',
    intro: 'Tennis bracelets and bangles in gold and silver, made to your wrist size.',
  },
  mangalsutras: {
    heading: 'Mangalsutras with laboratory-grown diamonds',
    intro: 'Modern mangalsutras in 18K gold, with black beads and a laboratory-grown diamond pendant.',
  },
  'nose-pins': {
    heading: 'Laboratory-grown diamond nose pins',
    intro: 'Delicate nose pins in gold, set with a single laboratory-grown diamond or a small cluster.',
  },
  mens: {
    heading: "Men's jewelry with laboratory-grown diamonds",
    intro: "Signet rings, bands and studs for men, in gold and sterling silver, set with laboratory-grown diamonds.",
  },
  watches: {
    heading: 'Laboratory-grown diamond watches',
    intro:
      'Watches in 18K and 14K gold and 925 sterling silver, with laboratory-grown diamonds (CVD) set on the bezel, dial or bracelet.',
  },
};
