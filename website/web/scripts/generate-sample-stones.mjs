// Generates SAMPLE laboratory-grown diamond stock for development and review.
// Replace with the real stock list (Payload CMS import) before launch.
// Usage: node scripts/generate-sample-stones.mjs [count]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'src', 'data', 'stones.sample.json');
const count = Number(process.argv[2] ?? 120);

// Small seeded random generator, so the sample data is the same on every run.
let seed = 20261130;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (items) => {
  // items: [value, weight][]
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let r = rand() * total;
  for (const [value, w] of items) {
    if ((r -= w) <= 0) return value;
  }
  return items[items.length - 1][0];
};
const between = (min, max) => min + rand() * (max - min);
const round = (value, digits) => Number(value.toFixed(digits));

// Approximate dimensions (mm) of a 1.00 ct stone, and the usual length-to-width range.
const SHAPES = {
  round: { weight: 30, l: 6.45, w: 6.45, d: 3.97, ratio: [1.0, 1.01] },
  oval: { weight: 16, l: 7.85, w: 5.6, d: 3.45, ratio: [1.33, 1.5] },
  emerald: { weight: 10, l: 7.0, w: 5.0, d: 3.4, ratio: [1.35, 1.5] },
  pear: { weight: 8, l: 8.4, w: 5.5, d: 3.4, ratio: [1.45, 1.65] },
  cushion: { weight: 8, l: 6.0, w: 5.6, d: 3.9, ratio: [1.0, 1.15] },
  princess: { weight: 6, l: 5.5, w: 5.5, d: 4.0, ratio: [1.0, 1.03] },
  radiant: { weight: 8, l: 6.6, w: 5.2, d: 3.7, ratio: [1.2, 1.4] },
  marquise: { weight: 5, l: 10.0, w: 5.0, d: 3.1, ratio: [1.85, 2.1] },
  asscher: { weight: 4, l: 5.6, w: 5.6, d: 3.8, ratio: [1.0, 1.04] },
  heart: { weight: 5, l: 6.4, w: 6.8, d: 3.9, ratio: [0.92, 0.98] },
};

const colourFactor = { D: 1.12, E: 1.08, F: 1.04, G: 1.0, H: 0.95, I: 0.9 };
const clarityFactor = { IF: 1.15, VVS1: 1.1, VVS2: 1.06, VS1: 1.0, VS2: 0.95, SI1: 0.88 };
const perCaratBySize = (ct) => (ct < 0.7 ? 360 : ct < 1 ? 430 : ct < 1.5 ? 520 : ct < 2 ? 560 : ct < 3 ? 610 : 680);

const stones = [];
const start = new Date('2026-11-29T00:00:00Z').getTime();
for (let i = 0; i < count; i++) {
  const shape = pick(Object.entries(SHAPES).map(([k, v]) => [k, v.weight]));
  const s = SHAPES[shape];
  const carat = round(
    pick([
      [between(0.5, 0.79), 18],
      [between(0.8, 1.29), 34],
      [between(1.3, 1.99), 24],
      [between(2.0, 2.99), 16],
      [between(3.0, 5.2), 8],
    ]),
    2,
  );
  const colour = pick([['D', 16], ['E', 26], ['F', 26], ['G', 18], ['H', 10], ['I', 4]]);
  const clarity = pick([['IF', 3], ['VVS1', 18], ['VVS2', 24], ['VS1', 30], ['VS2', 17], ['SI1', 8]]);
  const treatment = pick([['as-grown', 6], ['post-growth', 4]]);
  const polish = pick([['Excellent', 85], ['Very good', 15]]);
  const symmetry = pick([['Excellent', 78], ['Very good', 22]]);
  const cut = shape === 'round' ? pick([['Ideal', 55], ['Excellent', 40], ['Very good', 5]]) : null;
  const fluorescence = pick([['None', 88], ['Faint', 10], ['Medium', 2]]);

  // Scale the 1 ct dimensions by the cube root of the weight, then apply the chosen ratio.
  const scale = Math.cbrt(carat);
  const ratio = round(between(s.ratio[0], s.ratio[1]), 2);
  const area = s.l * s.w * scale * scale;
  const widthMm = round(Math.sqrt(area / ratio), 2);
  const lengthMm = round(widthMm * ratio, 2);
  const depthMm = round(s.d * scale * between(0.98, 1.02), 2);
  const depthPct = round((depthMm / widthMm) * 100, 1);
  const tablePct = shape === 'round' ? Math.round(between(55, 59)) : Math.round(between(57, 66));

  const perCarat =
    perCaratBySize(carat) *
    colourFactor[colour] *
    clarityFactor[clarity] *
    (treatment === 'as-grown' ? 1.08 : 1) *
    (shape === 'round' ? 1.1 : 1);
  const priceUsd = carat >= 4.5 ? null : Math.round((perCarat * carat) / 5) * 5;

  const n = 10234 + i * 3;
  stones.push({
    id: `D-${n}`,
    shape,
    carat,
    colour,
    clarity,
    cut,
    polish,
    symmetry,
    fluorescence,
    lengthMm,
    widthMm,
    depthMm,
    ratio,
    tablePct,
    depthPct,
    // Mixed stock (3 December 2026): every fourth sample stone has no IGI report yet; it is
    // graded in our workshop and states its treatment in our own words. Chosen by position, not
    // by a random draw, so every other sample value stays the same.
    lab: i % 4 === 1 ? null : 'IGI',
    reportNo: i % 4 === 1 ? null : `LG000${String(n).padStart(6, '0')}`,
    growth: 'CVD',
    treatment,
    treatmentDetail: treatment === 'post-growth' ? (i % 4 === 1 ? 'Post-growth treated' : 'Indications of post-growth treatment') : null,
    roughCarat: round(carat / between(0.3, 0.42), 2),
    priceUsd,
    status: i % 41 === 7 ? 'on-hold' : i % 53 === 11 ? 'sold' : 'available',
    addedAt: new Date(start - i * 86400000 * 0.6).toISOString().slice(0, 10),
    hasVideo: rand() > 0.15,
  });
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(stones, null, 1) + '\n');
console.log(`Wrote ${stones.length} sample stones to ${out}`);
