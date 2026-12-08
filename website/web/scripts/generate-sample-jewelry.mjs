// Writes SAMPLE jewelry for development and review: 65 designs of our own (50 pieces of jewelry
// and 15 watches), in gold and silver, set with laboratory-grown diamonds. Weights, stones, watch
// parts and prices are examples, not real stock. Replace with the real jewelry list (Payload CMS)
// before launch. Every design is original: never copy another brand's products, names, photos or
// prices. Watches are set with laboratory-grown diamonds only (never moissanite), and must not
// imitate another brand's watch.
// Usage: npm run sample-jewelry
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'src', 'data', 'jewelry.sample.json');

// SAMPLE rates in US$. The business sets real prices.
const METAL_PER_GRAM = { 18: 96, 14: 75, silver: 1.6 };
const perCarat = (eachCt) => (eachCt < 0.03 ? 120 : eachCt < 0.1 ? 160 : eachCt < 0.3 ? 220 : eachCt < 0.5 ? 300 : eachCt < 1 ? 380 : 480);
const GOLD_COLORS = ['yellow', 'white', 'rose'];
const RING_SIZES = ['4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9'];
const MENS_RING_SIZES = ['8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'];

// [code, name, category, metal (18 | 14 | 'silver'), colors or plating, net metal g,
//  center [shape, count, ct each] | null, side [shape, count, ct total] | null,
//  quality [color, clarity], treatment, availability, sizes]
const DESIGNS = [
  ['R-0101', 'Aria solitaire ring', 'engagement-rings', 18, GOLD_COLORS, 3.0, ['round', 1, 0.5], null, ['EF', 'VVS'], 'as-grown', 'ready', { ring: RING_SIZES }],
  ['R-0102', 'Celeste halo ring', 'engagement-rings', 18, ['white'], 3.6, ['oval', 1, 0.7], ['round', 18, 0.18], ['EF', 'VS'], 'as-grown', 'made-to-order', { ring: RING_SIZES }],
  ['R-0103', 'Trinity three-stone ring', 'engagement-rings', 18, GOLD_COLORS, 3.4, ['emerald', 1, 0.6], ['pear', 2, 0.4], ['EF', 'VVS'], 'as-grown', 'made-to-order', { ring: RING_SIZES }],
  ['R-0104', 'Nova pavé solitaire ring', 'engagement-rings', 14, GOLD_COLORS, 3.2, ['round', 1, 1.0], ['round', 22, 0.22], ['GH', 'VS'], 'post-growth', 'made-to-order', { ring: RING_SIZES }],
  ['R-0111', 'Lumen stacking ring', 'rings', 'silver', 'rhodium', 2.1, null, ['round', 7, 0.14], ['GH', 'VS–SI'], 'post-growth', 'ready', { ring: RING_SIZES }],
  ['R-0112', 'Petal cluster ring', 'rings', 18, ['rose'], 2.8, null, ['round', 7, 0.35], ['EF', 'VS'], 'as-grown', 'ready', { ring: RING_SIZES }],
  ['R-0113', 'Halo cocktail ring', 'rings', 'silver', 'rhodium', 3.4, ['cushion', 1, 0.3], ['round', 16, 0.16], ['GH', 'VS'], 'post-growth', 'ready', { ring: RING_SIZES }],
  ['R-0114', 'Duet pear ring', 'rings', 14, GOLD_COLORS, 2.9, ['pear', 2, 0.4], null, ['EF', 'VS'], 'as-grown', 'made-to-order', { ring: RING_SIZES }],
  ['R-0121', 'Infinity eternity band', 'wedding-bands', 18, ['white'], 3.8, null, ['round', 20, 1.0], ['EF', 'VS'], 'post-growth', 'made-to-order', { ring: RING_SIZES }],
  ['R-0122', 'Aurora half-eternity band', 'wedding-bands', 18, GOLD_COLORS, 2.6, null, ['round', 11, 0.33], ['EF', 'VS'], 'as-grown', 'ready', { ring: RING_SIZES }],
  ['R-0123', 'Linea channel band', 'wedding-bands', 'silver', 'rhodium', 3.0, null, ['princess', 9, 0.18], ['GH', 'VS'], 'post-growth', 'ready', { ring: RING_SIZES }],
  ['E-0201', 'Classic stud earrings', 'earrings', 18, GOLD_COLORS, 1.4, ['round', 2, 0.5], null, ['EF', 'VVS'], 'as-grown', 'ready', null],
  ['E-0202', 'Halo stud earrings', 'earrings', 'silver', 'rhodium', 2.2, ['round', 2, 0.25], ['round', 24, 0.24], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['E-0203', 'Mini huggie hoops', 'earrings', 14, GOLD_COLORS, 2.4, null, ['round', 18, 0.18], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['E-0204', 'Dew drop earrings', 'earrings', 18, ['white'], 2.0, ['pear', 2, 0.3], ['round', 2, 0.1], ['EF', 'VS'], 'as-grown', 'made-to-order', null],
  ['E-0205', 'Vine ear climbers', 'earrings', 'silver', '18K yellow gold', 2.6, null, ['round', 16, 0.16], ['GH', 'VS–SI'], 'post-growth', 'ready', null],
  ['P-0301', 'Solitaire pendant', 'pendants', 18, GOLD_COLORS, 0.9, ['round', 1, 0.5], null, ['EF', 'VVS'], 'as-grown', 'ready', null],
  ['P-0302', 'Heart halo pendant', 'pendants', 'silver', 'rhodium', 1.8, ['heart', 1, 0.25], ['round', 14, 0.08], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['P-0303', 'Initial pendant', 'pendants', 14, GOLD_COLORS, 1.1, null, ['round', 8, 0.06], ['GH', 'VS'], 'post-growth', 'made-to-order', { letter: true }],
  ['P-0304', 'Bezel drop pendant', 'pendants', 'silver', '18K yellow gold', 1.2, ['oval', 1, 0.15], null, ['GH', 'VS'], 'post-growth', 'ready', null],
  ['N-0401', 'Riviera tennis necklace', 'necklaces', 18, ['white'], 16.5, null, ['round', 60, 3.0], ['EF', 'VS'], 'post-growth', 'made-to-order', { length: ['16', '18'] }],
  ['N-0402', 'Constellation station necklace', 'necklaces', 'silver', 'rhodium', 4.8, null, ['round', 5, 0.5], ['GH', 'VS'], 'post-growth', 'ready', { length: ['16', '18'] }],
  ['B-0501', 'Classic tennis bracelet', 'bracelets', 14, ['white'], 9.5, null, ['round', 40, 2.0], ['GH', 'VS'], 'post-growth', 'made-to-order', { length: ['6.5', '7'] }],
  ['B-0502', 'Pavé bangle', 'bracelets', 18, ['yellow'], 9.0, null, ['round', 30, 0.3], ['EF', 'VS'], 'as-grown', 'made-to-order', { bangle: ['2.4', '2.6', '2.8'] }],
  ['B-0503', 'Bezel chain bracelet', 'bracelets', 'silver', 'rhodium', 3.9, null, ['round', 5, 0.25], ['GH', 'VS'], 'post-growth', 'ready', { length: ['6.5', '7'] }],
  ['M-0601', 'Modern mangalsutra', 'mangalsutras', 18, ['yellow'], 4.6, null, ['round', 11, 0.2], ['EF', 'VS'], 'as-grown', 'ready', { length: ['18', '20'] }],
  ['M-0602', 'Silver mangalsutra', 'mangalsutras', 'silver', '18K yellow gold', 5.2, null, ['round', 9, 0.12], ['GH', 'VS–SI'], 'post-growth', 'ready', { length: ['18', '20'] }],
  ['NP-0701', 'Solitaire nose pin', 'nose-pins', 18, ['yellow', 'white'], 0.35, ['round', 1, 0.05], null, ['EF', 'VS'], 'as-grown', 'ready', null],
  ['NP-0702', 'Flower nose pin', 'nose-pins', 'silver', 'rhodium', 0.5, null, ['round', 7, 0.07], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['R-0131', "Atlas men's band", 'mens', 18, ['yellow', 'white'], 7.2, null, ['round', 5, 0.25], ['EF', 'VS'], 'as-grown', 'made-to-order', { ring: MENS_RING_SIZES }],
  // New arrivals (shown with a "New" badge)
  ['R-0105', 'Solene oval solitaire ring', 'engagement-rings', 18, GOLD_COLORS, 3.1, ['oval', 1, 1.0], null, ['EF', 'VVS'], 'as-grown', 'made-to-order', { ring: RING_SIZES }],
  ['R-0106', 'Elara pear halo ring', 'engagement-rings', 18, ['white'], 3.5, ['pear', 1, 0.8], ['round', 20, 0.2], ['EF', 'VS'], 'post-growth', 'made-to-order', { ring: RING_SIZES }],
  ['R-0107', 'Vera hidden-halo ring', 'engagement-rings', 14, GOLD_COLORS, 3.3, ['round', 1, 0.7], ['round', 16, 0.12], ['GH', 'VS'], 'as-grown', 'ready', { ring: RING_SIZES }],
  ['R-0115', 'Arc bypass ring', 'rings', 14, GOLD_COLORS, 2.7, null, ['marquise', 2, 0.3], ['GH', 'VS'], 'as-grown', 'ready', { ring: RING_SIZES }],
  ['R-0124', 'Marquise leaf band', 'wedding-bands', 18, GOLD_COLORS, 2.4, null, ['marquise', 7, 0.35], ['EF', 'VS'], 'as-grown', 'made-to-order', { ring: RING_SIZES }],
  ['R-0125', 'Contour V band', 'wedding-bands', 14, GOLD_COLORS, 2.2, null, ['round', 9, 0.18], ['GH', 'VS'], 'post-growth', 'ready', { ring: RING_SIZES }],
  ['E-0206', 'Emerald-cut stud earrings', 'earrings', 18, GOLD_COLORS, 1.6, ['emerald', 2, 0.4], null, ['EF', 'VVS'], 'as-grown', 'ready', null],
  ['E-0207', 'Cascade drop earrings', 'earrings', 'silver', 'rhodium', 3.1, null, ['round', 30, 0.45], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['E-0208', 'Bezel charm huggies', 'earrings', 14, ['yellow'], 2.8, ['oval', 2, 0.1], ['round', 12, 0.12], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['P-0305', 'Pear bezel pendant', 'pendants', 18, GOLD_COLORS, 1.0, ['pear', 1, 0.4], null, ['EF', 'VS'], 'as-grown', 'ready', null],
  ['P-0306', 'Starburst pendant', 'pendants', 'silver', 'rhodium', 2.0, ['round', 1, 0.1], ['round', 12, 0.12], ['GH', 'VS'], 'post-growth', 'ready', null],
  ['N-0403', 'Graduated line necklace', 'necklaces', 14, ['yellow', 'white'], 6.5, null, ['round', 25, 1.25], ['GH', 'VS'], 'post-growth', 'made-to-order', { length: ['16', '18'] }],
  ['N-0404', 'Solitaire chain necklace', 'necklaces', 18, GOLD_COLORS, 2.4, ['round', 1, 0.3], null, ['EF', 'VS'], 'as-grown', 'ready', { length: ['16', '18'] }],
  ['B-0504', 'Station bracelet', 'bracelets', 14, GOLD_COLORS, 2.6, null, ['round', 7, 0.35], ['GH', 'VS'], 'post-growth', 'ready', { length: ['6.5', '7'] }],
  ['B-0505', 'Silver tennis bracelet', 'bracelets', 'silver', 'rhodium', 8.5, null, ['round', 45, 1.35], ['GH', 'VS–SI'], 'post-growth', 'ready', { length: ['6.5', '7'] }],
  ['M-0603', 'Solitaire mangalsutra', 'mangalsutras', 18, ['yellow'], 3.8, ['round', 1, 0.25], null, ['EF', 'VS'], 'as-grown', 'ready', { length: ['18', '20'] }],
  ['NP-0703', 'Marquise nose pin', 'nose-pins', 18, ['yellow', 'rose'], 0.4, ['marquise', 1, 0.06], null, ['EF', 'VS'], 'as-grown', 'ready', null],
  ['R-0132', "Orion men's signet ring", 'mens', 18, ['yellow', 'white'], 8.5, ['princess', 1, 0.3], null, ['EF', 'VS'], 'as-grown', 'made-to-order', { ring: MENS_RING_SIZES }],
  ['E-0209', "Men's square stud earrings", 'mens', 14, ['white', 'yellow'], 1.2, ['princess', 2, 0.2], null, ['GH', 'VS'], 'post-growth', 'ready', null],
  ['B-0506', "Men's curb link bracelet", 'mens', 'silver', 'rhodium', 22.0, null, ['round', 24, 0.48], ['GH', 'VS'], 'post-growth', 'made-to-order', { length: ['8', '8.5'] }],
];

// SAMPLE watch costs in US$: the movement, and casing and fitting it on top of the making charges.
const MOVEMENT_USD = { quartz: 25, automatic: 120 };
const WATCH_ASSEMBLY_USD = { gold: 40, silver: 20 };
// Watch details: case shape, case mm (or [width, length]), thickness mm, movement, dial, crystal,
// band ('strap' or 'bracelet') and its description, wrist range in cm, and where the stones are set.
const watch = (caseShape, caseMm, thicknessMm, movement, dial, crystal, band, bandText, wristCm, setOn) => ({
  caseShape, caseMm, thicknessMm, movement, dial, crystal, band, bandText, wristCm, setOn,
});

// [code, name, metal (18 | 14 | 'silver'), colors or plating, net metal g (the case, plus the bracelet
//  when it is metal), stones [shape, count, ct total], quality [color, clarity], treatment,
//  availability, watch details]
const WATCHES = [
  ['W-0801', 'Dawn bezel watch', 18, GOLD_COLORS, 12.5, ['round', 44, 0.44], ['EF', 'VS'], 'as-grown', 'ready',
    watch('round', 30, 7.5, 'quartz', 'White dial with applied baton markers', 'sapphire', 'strap', 'Black leather strap, 14 mm wide, with a pin buckle', [14, 18], 'Bezel')],
  ['W-0802', 'Ribbon bangle watch', 18, ['white', 'yellow'], 24.0, ['round', 60, 0.72], ['EF', 'VS'], 'post-growth', 'made-to-order',
    watch('oval', [22, 26], 7, 'quartz', 'Pale gray dial without numerals', 'sapphire', 'bracelet', 'Hinged bangle in 18K gold, with a push clasp', [15, 17], 'Bezel and the front of the bangle')],
  ['W-0803', 'Sora rectangular watch', 14, ['yellow', 'rose'], 10.5, ['round', 28, 0.28], ['GH', 'VS'], 'post-growth', 'ready',
    watch('rectangular', [20, 28], 7, 'quartz', 'Champagne dial with baton markers', 'sapphire', 'strap', 'Brown leather strap, 14 mm wide, with a pin buckle', [14, 18], 'Two rows along the sides of the case')],
  ['W-0804', 'Nimbus cocktail watch', 18, ['rose'], 9.0, ['round', 68, 0.68], ['EF', 'VVS'], 'as-grown', 'made-to-order',
    watch('round', 26, 7, 'quartz', 'Blush pink dial with dot markers', 'sapphire', 'strap', 'Pink satin strap, 12 mm wide, with a pin buckle', [14, 17], 'Two rows on the bezel')],
  ['W-0805', 'Selene bracelet watch', 'silver', 'rhodium', 38.0, ['round', 52, 0.52], ['GH', 'VS'], 'post-growth', 'ready',
    watch('round', 30, 8, 'quartz', 'Light gray sunray dial with baton markers', 'sapphire', 'bracelet', '925 silver link bracelet with a fold-over clasp', [15, 18], 'Bezel')],
  ['W-0806', 'Mira mesh watch', 'silver', '18K yellow gold', 26.0, ['round', 12, 0.12], ['GH', 'VS'], 'post-growth', 'ready',
    watch('round', 28, 7, 'quartz', 'Ivory dial with 12 stone-set hour markers', 'mineral', 'bracelet', '925 silver mesh bracelet, gold plated, with a sliding clasp', [14, 19], 'Hour markers on the dial')],
  ['W-0807', 'Iris pavé dial watch', 18, ['white'], 13.0, ['round', 348, 1.98], ['EF', 'VS'], 'post-growth', 'made-to-order',
    watch('round', 32, 8, 'quartz', 'Dial fully pavé-set with laboratory-grown diamonds, with polished hands', 'sapphire', 'strap', 'Navy leather strap, 16 mm wide, with a pin buckle', [14, 18], 'Dial and bezel')],
  ['W-0808', 'Lyra tennis watch', 18, ['white'], 16.0, ['round', 80, 2.16], ['EF', 'VS'], 'post-growth', 'made-to-order',
    watch('round', 22, 6.5, 'quartz', 'White dial with Roman numerals', 'sapphire', 'bracelet', 'Tennis-style bracelet in 18K white gold, set with a line of stones, with a box clasp', [15, 17], 'Bezel and the full bracelet')],
  ['W-0809', 'Meridian automatic watch', 18, ['yellow', 'white'], 30.0, ['round', 54, 1.35], ['EF', 'VS'], 'as-grown', 'made-to-order',
    watch('round', 40, 11, 'automatic', 'Black dial with applied baton markers and a date window at 3 o’clock', 'sapphire', 'strap', 'Black leather strap, 20 mm wide, with a pin buckle', [16, 21], 'Bezel')],
  ['W-0810', 'Quasar skeleton watch', 18, ['white'], 32.0, ['round', 60, 1.8], ['EF', 'VS'], 'post-growth', 'made-to-order',
    watch('round', 42, 12, 'automatic', 'Open skeleton dial that shows the movement', 'sapphire', 'strap', 'Black rubber strap, 22 mm wide, with a pin buckle', [16, 21], 'Bezel and lugs')],
  ['W-0811', 'Horizon bracelet watch', 14, ['yellow', 'white'], 82.0, ['round', 56, 1.4], ['GH', 'VS'], 'post-growth', 'made-to-order',
    watch('round', 40, 11, 'automatic', 'Deep blue sunray dial with baton markers', 'sapphire', 'bracelet', '14K gold brick-link bracelet with a fold-over clasp', [16, 21], 'Bezel')],
  ['W-0812', 'Equinox square watch', 18, ['rose', 'white'], 28.0, ['princess', 72, 2.16], ['EF', 'VS'], 'as-grown', 'made-to-order',
    watch('square', 38, 10, 'quartz', 'Black dial with Arabic numerals', 'sapphire', 'strap', 'Gray rubber strap, 22 mm wide, with a pin buckle', [16, 21], 'Bezel, in a channel setting')],
  ['W-0813', 'Eclipse black dial watch', 'silver', 'black rhodium', 48.0, ['round', 60, 1.5], ['GH', 'VS–SI'], 'post-growth', 'ready',
    watch('round', 42, 12, 'quartz', 'Matte black dial with baton markers', 'mineral', 'strap', 'Black rubber strap, 22 mm wide, with a pin buckle', [16, 21], 'Bezel')],
  ['W-0814', 'Comet fully set watch', 'silver', 'rhodium', 118.0, ['round', 1180, 11.8], ['GH', 'VS–SI'], 'post-growth', 'made-to-order',
    watch('round', 40, 12, 'automatic', 'Dial fully set with laboratory-grown diamonds, with polished baton hands', 'sapphire', 'bracelet', '925 silver link bracelet, fully set, with a fold-over clasp', [17, 21], 'Case, bezel, dial and bracelet')],
  ['W-0815', 'Vega cushion watch', 14, ['white', 'rose'], 24.0, ['round', 48, 0.96], ['GH', 'VS'], 'post-growth', 'ready',
    watch('cushion', 36, 9.5, 'automatic', 'Midnight blue dial with dot markers', 'sapphire', 'strap', 'Brown leather strap, 18 mm wide, with a pin buckle', [15, 20], 'Bezel')],
];

// Other categories a design is also listed in, besides its main one (which sets the breadcrumb):
// a men's band is also a wedding band, men's studs are also earrings, and so on.
const ALSO_IN = {
  'R-0131': ['wedding-bands'],
  'R-0132': ['rings'],
  'E-0209': ['earrings'],
  'B-0506': ['bracelets'],
};

const round2 = (n) => Math.round(n * 100) / 100;
const slugify = (text) => text.toLowerCase().replace(/[éè]/g, 'e').replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const designs = [
  ...DESIGNS.map(([code, name, category, metal, colorsOrPlating, net, center, side, quality, treatment, availability, sizes]) =>
    ({ code, name, category, metal, colorsOrPlating, net, center, side, quality, treatment, availability, sizes })),
  ...WATCHES.map(([code, name, metal, colorsOrPlating, net, stones, quality, treatment, availability, details]) =>
    ({ code, name, category: 'watches', metal, colorsOrPlating, net, center: null, side: stones, quality, treatment, availability, sizes: null, watch: details })),
];

const items = designs.map(({ code, name, category, metal, colorsOrPlating, net, center, side, quality, treatment, availability, sizes, watch: details }, i) => {
  const silver = metal === 'silver';
  const centerCt = center ? center[1] * center[2] : 0;
  const sideCt = side ? side[2] : 0;
  const totalCarat = round2(centerCt + sideCt);
  const stoneCount = (center ? center[1] : 0) + (side ? side[1] : 0);
  const metalPrice = Math.round(net * METAL_PER_GRAM[metal]);
  const stonePrice = Math.round(
    (center ? centerCt * perCarat(center[2]) : 0) + (side ? sideCt * perCarat(side[2] / side[1]) : 0),
  );
  const movement = details ? MOVEMENT_USD[details.movement] : 0;
  const making =
    (silver ? 12 + 0.9 * stoneCount + 2 * net : 16 * net + 1.5 * stoneCount) +
    (details ? WATCH_ASSEMBLY_USD[silver ? 'silver' : 'gold'] : 0);
  const total = Math.ceil((metalPrice + stonePrice + movement + making) / 5) * 5;
  return {
    code,
    name,
    slug: `${slugify(name)}-${code.toLowerCase()}`,
    category,
    ...(ALSO_IN[code] ? { alsoIn: ALSO_IN[code] } : {}),
    metal: silver ? 'silver' : 'gold',
    karat: silver ? null : metal,
    colors: silver ? [] : colorsOrPlating,
    plating: silver ? colorsOrPlating : null,
    netWeightG: net,
    // One carat weighs 0.2 g. For a watch this leaves out the movement, crystal and strap, so
    // watch pages show only the net metal weight.
    grossWeightG: round2(net + totalCarat * 0.2),
    center: center ? { shape: center[0], count: center[1], caratEach: center[2] } : null,
    side: side ? { shape: side[0], count: side[1], caratTotal: side[2] } : null,
    totalCarat,
    stoneCount,
    quality: { color: quality[0], clarity: quality[1] },
    treatment,
    // Sample pieces have no IGI jewelry report yet (one is on request), so a treated piece uses our
    // own disclosure. A real piece with a report copies the report's statement exactly instead.
    treatmentDetail: treatment === 'post-growth' ? 'Post-growth treated' : null,
    reportNo: null,
    availability,
    sizes,
    priceUsd: details
      ? { metal: metalPrice, stones: stonePrice, movement, making: total - metalPrice - stonePrice - movement, total }
      : { metal: metalPrice, stones: stonePrice, making: total - metalPrice - stonePrice, total },
    order: i + 1,
    // The first 30 designs are the original collection; the rest (including every watch) are new arrivals.
    isNew: i >= 30,
    ...(details ? { watch: details } : {}),
  };
});

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(items, null, 1) + '\n');
console.log(`Wrote ${items.length} sample jewelry designs to ${out}`);
for (const [label, group] of [
  ['jewelry', items.filter((x) => !x.watch)],
  ['watches', items.filter((x) => x.watch)],
]) {
  const gold = group.filter((x) => x.metal === 'gold').length;
  const prices = group.map((x) => x.priceUsd.total);
  console.log(`${label}: ${group.length} (gold ${gold}, silver ${group.length - gold}); prices US$${Math.min(...prices)} to US$${Math.max(...prices)}`);
}
