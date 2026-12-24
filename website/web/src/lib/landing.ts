// Landing pages per shape and jewelry category.
// Wording rule: every "diamond" needs "laboratory-grown", "laboratory-created" or "natural" before it.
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
  /** Title for search results, when it should say more than the heading. */
  seoTitle?: string;
  /** Buying advice: [short title, text]. */
  advice?: Array<[string, string]>;
  faqs?: Array<[string, string]>;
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
    seoTitle: 'Laboratory-grown diamond earrings: studs, hoops and drops',
    advice: [
      ['Stud earrings', 'The one pair that goes with everything. Weight is often given for the pair: “1 carat total” means two stones of about 0.50 ct. Each piece’s page shows the weight of each stone.'],
      ['Hoops and huggies', 'Huggies sit close to the ear and suit long days. Larger hoops show more stones and more movement.'],
      ['Drop earrings', 'Drops move with you and catch the light. Pear and oval stones suit them well.'],
    ],
    faqs: [
      ['What size stud earrings should I choose?', 'For every day, 0.25 to 0.50 ct in each ear is a popular choice: a round stone of 0.25 ct is about 4 mm across, and one of 0.50 ct about 5 mm. For a larger look, 1.00 ct in each ear is about 6.5 mm.'],
      ['Do the two stones match?', 'Yes. We match the pair by shape, size, color and clarity.'],
      ['Which metal is best for earrings?', '14K gold is hard and suits daily wear; 18K gold has a richer color. Sterling silver costs less and needs a little more care. If your skin reacts to some metals, tell us before you order.'],
      ['Can you make studs with stones I choose?', 'Yes. Choose from our loose laboratory-grown diamonds, or ask us to match a pair, and tell us the metal you want. We confirm the design and price in writing.'],
    ],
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
    seoTitle: 'Laboratory-grown diamond tennis bracelets and bangles',
    advice: [
      ['Tennis bracelets', 'One even line of stones around the wrist. Total carat weight decides the look: more weight at the same length means larger stones.'],
      ['Bangles', 'Rigid, and easy to wear alone or stacked. Indian bangle sizes give the inside diameter: 2.4 is 2 4/16 inches (about 57 mm), 2.6 about 60 mm and 2.8 about 64 mm.'],
      ['Chain and station bracelets', 'Lighter, with a few stones spaced along a fine chain. A good first piece for every day.'],
    ],
    faqs: [
      ['How do I measure my wrist for a tennis bracelet?', 'Wrap a strip of paper around your wrist, just below the wrist bone, and measure it. Add about 1.5 cm (half an inch) for a comfortable fit. Send us the wrist measurement and we confirm the length.'],
      ['How many carats should a tennis bracelet have?', 'About 1 to 3 carats in total gives a fine line for every day; 5 carats and over makes a statement. The total weight and number of stones are on each design’s page.'],
      ['Can I wear a tennis bracelet every day?', 'Yes, with care. Take it off for sport and heavy work, and have the clasp and settings checked once a year.'],
      ['Can you change the total carat weight?', 'Often, yes. Tell us the weight, length and metal you want, and we confirm what is possible and the price in writing.'],
    ],
  },
  mangalsutras: {
    heading: 'Mangalsutras with laboratory-grown diamonds',
    intro: 'Modern mangalsutras in 18K gold and sterling silver, with black beads and laboratory-grown diamonds.',
    seoTitle: 'Laboratory-grown diamond mangalsutra designs',
    advice: [
      ['For every day', 'A fine chain with black beads and a small, low pendant sits well with office and casual clothes and does not catch.'],
      ['Solitaire style', 'One laboratory-grown diamond on a black bead chain: simple, modern and easy to pair with other jewelry.'],
      ['Chain length', '16 to 18 inches sits near the collarbone; 20 to 24 inches falls lower, for festive wear.'],
    ],
    faqs: [
      ['Which mangalsutra design is best for daily wear?', 'A short, light one with a low pendant and a secure setting, such as a bezel. It should lie flat and not catch on clothes.'],
      ['Should I choose gold or silver?', '18K gold keeps its color and suits a piece worn for years. Sterling silver with gold plating costs much less, but the plating wears with time and can be renewed.'],
      ['Does the mangalsutra carry a hallmark?', 'Yes. Gold pieces carry the BIS hallmark with an HUID, which is on your invoice. Silver pieces carry the BIS hallmark for silver.'],
      ['Can you make a mangalsutra to my design?', 'Yes. Send us a photo or sketch with the length and metal you want. Our jewelry manufacturing partners make it, set with our laboratory-grown diamonds.'],
    ],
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
