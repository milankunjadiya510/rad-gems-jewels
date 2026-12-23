// Always the full term "laboratory-grown diamond"; no other lab named; American English.

export interface Term {
  term: string;
  /** Plain text, one or two sentences. */
  definition: string;
  more?: [label: string, path: string];
}

const GUIDE_4CS: [string, string] = ['The 4Cs', '/learn/the-4cs/'];
const GUIDE_IGI: [string, string] = ['How to read an IGI report', '/learn/how-to-read-an-igi-report/'];
const GUIDE_SHAPES: [string, string] = ['Choosing a shape', '/learn/choosing-a-shape/'];
const GUIDE_GOLD: [string, string] = ['Gold karats and the hallmark', '/learn/gold-karats-hallmark-huid/'];
const GUIDE_RINGS: [string, string] = ['Engagement ring guide', '/learn/engagement-ring-guide/'];
const GUIDE_TREATMENT: [string, string] = ['Post-growth treatment', '/learn/post-growth-treatment-explained/'];

export const GLOSSARY: Term[] = [
  { term: 'As grown', definition: 'A stone that received no treatment after growth. On an IGI report: “As Grown – No indication of post-growth treatment”.', more: GUIDE_TREATMENT },
  { term: 'Asscher cut', definition: 'A square step cut with cut corners and deep, stepped facets that look like a hall of mirrors.', more: GUIDE_SHAPES },
  { term: 'Bezel setting', definition: 'A rim of metal that wraps around the edge of a stone, holding it securely with no prongs.', more: GUIDE_RINGS },
  { term: 'BIS hallmark', definition: 'The mark of the Bureau of Indian Standards on gold and silver jewelry: the BIS logo, the purity grade and, on gold, the HUID.', more: GUIDE_GOLD },
  { term: 'Brilliant cut', definition: 'A cutting style with many triangular and kite-shaped facets that break light into sparkle. Round, oval, pear, marquise, heart, cushion, princess and radiant are brilliant cuts.', more: GUIDE_SHAPES },
  { term: 'Carat (ct)', definition: 'The unit of weight for stones: one carat is 0.2 grams. It measures weight, not face-up size.', more: GUIDE_4CS },
  { term: 'Clarity', definition: 'How free a stone is of inner and surface features seen under 10× magnification, graded from FL (flawless) down through IF, VVS, VS and SI to I.', more: GUIDE_4CS },
  { term: 'Color grade', definition: 'For colorless stones, a letter from D (no color) down the alphabet as a faint tint increases. G to H looks white once set.', more: GUIDE_4CS },
  { term: 'Crown', definition: 'The upper part of a cut stone, above the girdle, with the table and the crown facets.' },
  { term: 'Culet', definition: 'The point or tiny facet at the very bottom of the pavilion.' },
  { term: 'Cut grade', definition: 'How well a round brilliant’s proportions, polish and symmetry return light, from Ideal or Excellent down. Fancy shapes usually have no cut grade.', more: GUIDE_4CS },
  { term: 'CVD', definition: 'Chemical vapor deposition: growing a laboratory-grown diamond from a carbon-rich gas on a seed plate, in layers. Every stone we sell is grown this way.', more: ['What is a CVD laboratory-grown diamond?', '/learn/what-is-a-cvd-laboratory-grown-diamond/'] },
  { term: 'Emerald cut', definition: 'A rectangular step cut with long, parallel facets and cut corners. It shows clarity more than brilliant cuts do.', more: GUIDE_SHAPES },
  { term: 'Eternity band', definition: 'A ring set with a continuous line of stones, all or halfway around. Hard to resize afterwards.', more: ['Ring size guide', '/learn/ring-size-guide/'] },
  { term: 'Eye-clean', definition: 'A stone with no features you can see without magnification at a normal viewing distance. VS2 and above usually look clean to the eye; SI1 often does, stone by stone.', more: GUIDE_4CS },
  { term: 'Facet', definition: 'One of the flat, polished surfaces cut on a stone. A round brilliant has 57 or 58.' },
  { term: 'Fancy shape', definition: 'Any shape other than round: oval, pear, marquise, heart, cushion, princess, radiant, emerald and asscher.', more: GUIDE_SHAPES },
  { term: 'Fluorescence', definition: 'A glow, usually blue, that some stones show under ultraviolet light. Graded from None to Very Strong on the report.', more: GUIDE_4CS },
  { term: 'Girdle', definition: 'The narrow band around the widest part of a stone, between crown and pavilion. The IGI report number is laser-inscribed here.', more: GUIDE_IGI },
  { term: 'Halo setting', definition: 'A ring of small stones around a center stone, making it look larger.', more: GUIDE_RINGS },
  { term: 'HPHT', definition: 'High pressure, high temperature: a way of growing a laboratory-grown diamond in a press, and also a treatment used after CVD growth to improve color.', more: ['CVD vs HPHT', '/learn/cvd-vs-hpht/'] },
  { term: 'HUID', definition: 'Hallmark Unique Identification: a 6-character code on each hallmarked gold piece in India, which you can check yourself.', more: GUIDE_GOLD },
  { term: 'IGI', definition: 'The International Gemological Institute, an independent lab that grades our stones, confirms they are laboratory-grown and states the growth method and treatment.', more: GUIDE_IGI },
  { term: 'Inscription', definition: 'The report number, laser-inscribed on the girdle, so the stone and its report can be matched under a loupe.', more: GUIDE_IGI },
  { term: 'Karat (K)', definition: 'How much of an alloy is gold, out of 24 parts: 18K is 75% gold, 14K is 58.5%.', more: GUIDE_GOLD },
  { term: 'L/W ratio', definition: 'Length divided by width. It describes a fancy shape’s outline: a higher ratio means a longer, slimmer stone.', more: GUIDE_SHAPES },
  { term: 'Loupe', definition: 'A small magnifying glass, usually 10×, used to grade stones and read inscriptions.' },
  { term: 'Mangalsutra', definition: 'A necklace many married women in India wear every day, from long traditional strands to light modern designs.', more: ['Mangalsutra guide', '/learn/mangalsutra-guide/'] },
  { term: 'Moissanite', definition: 'A different material that looks similar. It passes a thermal tester but is flagged by an electrical multi-tester.', more: ['Will it pass a tester?', '/learn/will-a-laboratory-grown-diamond-pass-a-tester/'] },
  { term: 'Pavé', definition: 'Many small stones set close together, so the surface looks paved with sparkle.', more: GUIDE_RINGS },
  { term: 'Pavilion', definition: 'The lower part of a cut stone, below the girdle, which reflects light back up through the top.' },
  { term: 'Polish', definition: 'The smoothness of the facets’ surfaces, graded on every shape.', more: GUIDE_4CS },
  { term: 'Post-growth treatment', definition: 'A process after growth, usually HPHT, that improves a stone’s color. Permanent, and always disclosed.', more: GUIDE_TREATMENT },
  { term: 'Prong', definition: 'A small metal claw that holds a stone in place. Most solitaires have four or six.', more: GUIDE_RINGS },
  { term: 'Report number', definition: 'The unique number of a grading report, which you enter on the lab’s website to check it.', more: GUIDE_IGI },
  { term: 'Rhodium plating', definition: 'A thin, bright white layer on white gold and some silver. It can wear over the years and can be renewed.', more: ['Jewelry and watch care', '/learn/jewelry-and-watch-care/'] },
  { term: 'Sieve size', definition: 'How small stones are sorted for the trade: through plates with holes of set sizes, so a parcel falls within one size range.', more: ['Buying wholesale', '/learn/buying-laboratory-grown-diamonds-wholesale/'] },
  { term: 'Simulant', definition: 'A material that only looks similar, such as cubic zirconia or moissanite. It is not a laboratory-grown diamond.', more: ['What is a CVD laboratory-grown diamond?', '/learn/what-is-a-cvd-laboratory-grown-diamond/'] },
  { term: 'Solitaire', definition: 'A ring with a single center stone.', more: GUIDE_RINGS },
  { term: 'Step cut', definition: 'A cutting style with long, parallel facets like steps, which flash rather than sparkle. Emerald and asscher are step cuts.', more: GUIDE_SHAPES },
  { term: 'Sterling silver (925)', definition: 'An alloy of 92.5% silver, hardened with other metals.', more: ['Silver jewelry guide', '/learn/silver-jewelry-with-laboratory-grown-diamonds/'] },
  { term: 'Symmetry', definition: 'How exactly the facets line up and meet, graded on every shape.', more: GUIDE_4CS },
  { term: 'Table', definition: 'The large, flat facet on top of a stone.' },
];

/** A stable anchor for a term, for links such as /learn/glossary/#girdle. */
export const termId = (term: string): string =>
  term
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
