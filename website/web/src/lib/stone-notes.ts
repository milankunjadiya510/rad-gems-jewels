// "About this stone": a few facts about one stone, worked out from its own data, so each stone page
// says something no other page says. Every sentence is a fact or a comparison with the ranges the
// shape pages already give (SHAPE_COPY in landing.ts) or with other stones in our stock. Nothing
// here judges beauty: the buyer decides that from the video.
import { caratText, forSale, getStones, pricePerCarat, shapeLabel, type Stone } from './stones';
import type { Shape } from './shapes';

/** Length-to-width ranges, the same numbers as the tips in SHAPE_COPY (landing.ts). */
const RATIO_RANGES: Partial<Record<Shape, [number, number, string]>> = {
  oval: [1.3, 1.5, 'the most popular range for an oval'],
  emerald: [1.3, 1.5, 'the classic rectangular outline'],
  pear: [1.45, 1.75, 'the common range for a pear'],
  princess: [1.0, 1.05, 'what looks square to the eye'],
  marquise: [1.85, 2.1, 'the classic range for a marquise'],
  asscher: [1.0, 1.05, 'what keeps the square outline'],
  heart: [0.9, 1.1, 'what looks balanced in a heart'],
};

const usd = (n: number) => `US$${n.toLocaleString('en-US')}`;
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

function ratioNote(s: Stone): string | null {
  const r = s.ratio.toFixed(2);
  if (s.shape === 'round') return null;
  if (s.shape === 'cushion' || s.shape === 'radiant') {
    return `Its length-to-width ratio is ${r}, so it reads as a ${s.ratio < 1.08 ? 'square' : 'rectangular'} ${shapeLabel(s.shape).toLowerCase()}.`;
  }
  const range = RATIO_RANGES[s.shape];
  if (!range) return null;
  const [lo, hi, what] = range;
  const where =
    s.ratio < lo ? `below ${what} (${lo.toFixed(2)} to ${hi.toFixed(2)}), so it looks ${s.shape === 'heart' ? 'wider' : 'shorter and rounder'}`
    : s.ratio > hi ? `above ${what} (${lo.toFixed(2)} to ${hi.toFixed(2)}), so it looks ${s.shape === 'heart' ? 'longer' : 'longer and slimmer'}`
    : `within ${what} (${lo.toFixed(2)} to ${hi.toFixed(2)})`;
  return `Its length-to-width ratio is ${r}, ${where}.`;
}

function proportionNote(s: Stone): string | null {
  if (s.shape !== 'round') return null;
  const tableOk = s.tablePct >= 54 && s.tablePct <= 60;
  const depthOk = s.depthPct >= 59 && s.depthPct <= 63;
  const both = `Its table is ${s.tablePct}% and its depth ${s.depthPct}%`;
  if (tableOk && depthOk) return `${both}, both within the ranges common for a bright round stone (table 54% to 60%, depth 59% to 63%).`;
  return `${both}. The ranges common for a bright round stone are table 54% to 60% and depth 59% to 63%, so compare the video before you decide.`;
}

/** The middle price per carat of other stones for sale with the same shape and a similar weight. */
function priceNote(s: Stone): string | null {
  const own = pricePerCarat(s);
  if (own === null || s.status === 'sold') return null;
  const peers = forSale(getStones()).filter(
    (o) => o.id !== s.id && o.shape === s.shape && o.priceUsd !== null && o.carat >= s.carat * 0.8 && o.carat <= s.carat * 1.2,
  );
  if (peers.length < 3) return null;
  const mid = median(peers.map((o) => pricePerCarat(o) as number));
  const diff = (own - mid) / mid;
  const place = Math.abs(diff) < 0.03 ? 'close to' : diff < 0 ? 'below' : 'above';
  return `At ${usd(own)} per carat, it is priced ${place} the middle of the ${peers.length} other ${shapeLabel(s.shape).toLowerCase()} stones of similar weight in our stock (${usd(mid)} per carat). Color, clarity and cut explain most of the difference.`;
}

/** Sentences for the "About this stone" section, in reading order. */
export function stoneNotes(s: Stone): string[] {
  const notes = [
    `Face up, it measures ${s.lengthMm.toFixed(2)} × ${s.widthMm.toFixed(2)} mm, and it is ${s.depthMm.toFixed(2)} mm deep.`,
    ratioNote(s),
    proportionNote(s),
    s.roughCarat
      ? `We cut it from a ${caratText(s.roughCarat)} ct crystal of CVD rough; the polished stone keeps ${Math.round((s.carat / s.roughCarat) * 100)}% of that weight.`
      : null,
    priceNote(s),
  ];
  return notes.filter((n): n is string => n !== null);
}
