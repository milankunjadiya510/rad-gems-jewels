// Writes SAMPLE jewelry for development and review: 30 designs of our own, in gold and silver,
// set with laboratory-grown diamonds. Weights, stones and prices are examples, not real stock.
// Replace with the real jewelry list (Payload CMS) before launch.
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
];

const round2 = (n) => Math.round(n * 100) / 100;
const slugify = (text) => text.toLowerCase().replace(/[éè]/g, 'e').replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const items = DESIGNS.map(([code, name, category, metal, colorsOrPlating, net, center, side, quality, treatment, availability, sizes], i) => {
  const silver = metal === 'silver';
  const centerCt = center ? center[1] * center[2] : 0;
  const sideCt = side ? side[2] : 0;
  const totalCarat = round2(centerCt + sideCt);
  const stoneCount = (center ? center[1] : 0) + (side ? side[1] : 0);
  const metalPrice = Math.round(net * METAL_PER_GRAM[metal]);
  const stonePrice = Math.round(
    (center ? centerCt * perCarat(center[2]) : 0) + (side ? sideCt * perCarat(side[2] / side[1]) : 0),
  );
  const making = silver ? 12 + 0.9 * stoneCount + 2 * net : 16 * net + 1.5 * stoneCount;
  const total = Math.ceil((metalPrice + stonePrice + making) / 5) * 5;
  return {
    code,
    name,
    slug: `${slugify(name)}-${code.toLowerCase()}`,
    category,
    metal: silver ? 'silver' : 'gold',
    karat: silver ? null : metal,
    colors: silver ? [] : colorsOrPlating,
    plating: silver ? colorsOrPlating : null,
    netWeightG: net,
    // One carat weighs 0.2 g.
    grossWeightG: round2(net + totalCarat * 0.2),
    center: center ? { shape: center[0], count: center[1], caratEach: center[2] } : null,
    side: side ? { shape: side[0], count: side[1], caratTotal: side[2] } : null,
    totalCarat,
    stoneCount,
    quality: { color: quality[0], clarity: quality[1] },
    treatment,
    treatmentDetail: treatment === 'post-growth' ? 'HPHT annealing' : null,
    certificate: 'IGI',
    availability,
    sizes,
    priceUsd: { metal: metalPrice, stones: stonePrice, making: total - metalPrice - stonePrice, total },
    order: i + 1,
  };
});

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(items, null, 1) + '\n');
console.log(`Wrote ${items.length} sample jewelry designs to ${out}`);
const gold = items.filter((x) => x.metal === 'gold').length;
console.log(`gold ${gold}, silver ${items.length - gold}; prices US$${Math.min(...items.map((x) => x.priceUsd.total))} to US$${Math.max(...items.map((x) => x.priceUsd.total))}`);
