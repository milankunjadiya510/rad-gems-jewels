import sample from '../data/stones.sample.json';
import { SHAPE_LABELS, type Shape } from './shapes';
import { withBase } from './url';

export const COLOURS = ['D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;
export const CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2'] as const;
export const FINISH_GRADES = ['Ideal', 'Excellent', 'Very good', 'Good'] as const;
export const FLUORESCENCE = ['None', 'Faint', 'Medium', 'Strong'] as const;

export type Colour = (typeof COLOURS)[number];
export type Clarity = (typeof CLARITIES)[number];
export type FinishGrade = (typeof FINISH_GRADES)[number];
export type Fluorescence = (typeof FLUORESCENCE)[number];
export type Treatment = 'as-grown' | 'post-growth';
export type Status = 'available' | 'on-hold' | 'sold';

interface StoneBase {
  /** Stock number, for example "D-10234". */
  id: string;
  shape: Shape;
  carat: number;
  colour: Colour;
  clarity: Clarity;
  /** Cut grade. Labs grade cut for round stones only. */
  cut: FinishGrade | null;
  polish: FinishGrade;
  symmetry: FinishGrade;
  fluorescence: Fluorescence;
  lengthMm: number;
  widthMm: number;
  depthMm: number;
  /** Length divided by width. */
  ratio: number;
  tablePct: number;
  depthPct: number;
  /**
   * 'IGI' when the stone has an IGI (International Gemological Institute) report; null when it
   * has none yet. Stock is mixed (decided 3 December 2026): a stone without a report is graded in
   * our Surat workshop, and IGI certification is available on request, included in the price.
   */
  lab: 'IGI' | null;
  /** The IGI report number, or null with no report. */
  reportNo: string | null;
  growth: 'CVD';
  /** Weight of the CVD rough the stone was cut from, if recorded. */
  roughCarat?: number;
  /** Price in US$. null means "price on request". */
  priceUsd: number | null;
  status: Status;
  /** Date added to stock (YYYY-MM-DD). */
  addedAt: string;
  hasVideo: boolean;
}

/** The exact-treatment invariant: post-growth records cannot exist without a named treatment. */
export type TreatmentInfo =
  | { treatment: 'as-grown'; treatmentDetail: null }
  | { treatment: 'post-growth'; treatmentDetail: string };

export type Stone = StoneBase & TreatmentInfo;

/** Runtime guard for imported JSON and future CMS data. */
export function assertTreatmentInfo(value: unknown, reference: string): asserts value is TreatmentInfo {
  if (!value || typeof value !== 'object') throw new TypeError(`${reference}: treatment data is missing`);
  const item = value as Record<string, unknown>;
  if (item.treatment === 'as-grown' && item.treatmentDetail === null) return;
  if (item.treatment === 'post-growth' && typeof item.treatmentDetail === 'string' && item.treatmentDetail.trim()) return;
  throw new TypeError(`${reference}: post-growth treatment must be named; as-grown treatmentDetail must be null`);
}

// The real stock list, written by `npm run import-stock` from the Excel template. While it doesn't
// exist, the site shows the sample stones. (A glob, because the file may not be there.)
const imported = Object.values(import.meta.glob('../data/stones.json', { eager: true, import: 'default' }))[0] as
  | unknown[]
  | undefined;
/** True once the real stock list has been imported. */
export const usesRealStock = imported !== undefined;

/** Checks one record against the site's own lists, so a bad import fails the build, not the page. */
function assertStone(value: unknown, reference: string): asserts value is Stone {
  assertTreatmentInfo(value, reference);
  const s = value as Record<string, unknown>;
  const fail = (what: string) => {
    throw new TypeError(`${reference}: ${what}`);
  };
  const oneOf = (field: string, list: readonly unknown[]) => list.includes(s[field]) || fail(`${field} "${String(s[field])}" is not allowed`);
  const positive = (field: string) => (typeof s[field] === 'number' && (s[field] as number) > 0) || fail(`${field} must be a positive number`);
  if (typeof s.id !== 'string' || !s.id) fail('stock number missing');
  oneOf('shape', Object.keys(SHAPE_LABELS));
  oneOf('colour', COLOURS);
  oneOf('clarity', CLARITIES);
  if (s.cut !== null) oneOf('cut', FINISH_GRADES);
  oneOf('polish', FINISH_GRADES);
  oneOf('symmetry', FINISH_GRADES);
  oneOf('fluorescence', FLUORESCENCE);
  ['carat', 'lengthMm', 'widthMm', 'depthMm', 'ratio', 'tablePct', 'depthPct'].forEach(positive);
  if (s.growth !== 'CVD') fail('growth must be CVD');
  // Either an IGI report (lab IGI and its number) or none (both null), never half of one.
  if (s.lab === 'IGI') {
    if (typeof s.reportNo !== 'string' || !s.reportNo) fail('IGI report number missing');
  } else if (s.lab !== null || s.reportNo !== null) fail('lab and reportNo must both be null for a stone without a report');
  // Without a report, the treatment is our own statement, in one of our two fixed wordings.
  if (s.lab === null && s.treatment === 'post-growth' && s.treatmentDetail !== OUR_TREATED) fail(`a stone without a report states treatment as "${OUR_TREATED}"`);
  if (s.priceUsd !== null) positive('priceUsd');
  oneOf('status', ['available', 'on-hold', 'sold']);
  if (typeof s.addedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.addedAt)) fail('addedAt must be YYYY-MM-DD');
}

/**
 * All stones: the imported stock list (src/data/stones.json) when there is one, otherwise the
 * sample stones. Milestone 2 replaces this with the Payload CMS API.
 */
export function getStones(): Stone[] {
  const items = (imported ?? sample) as unknown[];
  items.forEach((item, index) => assertStone(item, `Stone ${(item as { id?: string })?.id ?? index}`));
  return items as Stone[];
}

export const shapeLabel = (shape: Shape): string => SHAPE_LABELS[shape];

export const caratText = (carat: number): string => carat.toFixed(2);

/**
 * Page address of a stone, for example "d-10234-oval": the stock number and shape only, which never
 * change. Grades and weight stay out of it (decided 8 December 2026): a stone graded in our workshop
 * can be regraded by IGI, and its address, saved and shared in inquiries, must not change with it.
 */
export function stoneSlug(stone: Stone): string {
  return `${stone.id}-${stone.shape}`.toLowerCase();
}

export const stonePath = (stone: Stone): string => withBase(`/laboratory-grown-diamonds/${stoneSlug(stone)}/`);

/** Full name, always with the term "laboratory-grown diamond" (BIS IS 19469:2025). */
export function stoneName(stone: Stone): string {
  return `${caratText(stone.carat)} ct ${shapeLabel(stone.shape).toLowerCase()} laboratory-grown diamond (CVD)`;
}

/** Short card title, for example "Oval 1.02 ct". */
export const stoneShortName = (stone: Stone): string => `${shapeLabel(stone.shape)} ${caratText(stone.carat)} ct`;

/** IGI's own statement for treated stones. It already says "post-growth treatment". */
const IGI_TREATED = /^indications of post-growth treatment$/i;

/** IGI's exact statement for an untreated stone. Show it word for word, never paraphrased. */
export const IGI_AS_GROWN = 'As Grown – No indication of post-growth treatment';

/**
 * Our own treatment statement for a treated stone without an IGI report (the business knows
 * each stone's treatment, confirmed 3 December 2026). It is never presented as IGI's words.
 */
export const OUR_TREATED = 'Post-growth treated';

/** IGI certification for a stone without a report (confirmed 3 December 2026). */
export const IGI_ON_REQUEST = 'IGI report on request, included in the price';

/** True when the stone has an IGI report. */
export const isCertified = (s: Pick<StoneBase, 'lab' | 'reportNo'>): s is { lab: 'IGI'; reportNo: string } =>
  s.lab === 'IGI' && typeof s.reportNo === 'string' && s.reportNo !== '';

/**
 * The treatment, in full. With an IGI report it quotes IGI word for word; without one it is our
 * own disclosure, and says so.
 */
export const treatmentText = (t: Treatment, detail: string | null, certified = true): string =>
  !certified
    ? `${t === 'as-grown' ? 'As grown' : 'Post-growth treated'}, as we disclose it (no IGI report yet)`
    : t === 'as-grown'
      ? `As grown: the IGI report states “${IGI_AS_GROWN}”`
      : detail && IGI_TREATED.test(detail.trim())
        ? `Post-growth treated: the IGI report states “${detail.trim()}”`
        : `Post-growth treated: ${detail ?? '[exact treatment to confirm]'}`;

/** Short label for cards, tables and descriptions, without repeating IGI's phrase. */
export const treatmentShort = (t: Treatment, detail: string | null): string =>
  t === 'as-grown'
    ? 'As grown'
    : detail && (IGI_TREATED.test(detail.trim()) || detail.trim() === OUR_TREATED)
      ? 'Post-growth treated'
      : `Post-growth: ${detail ?? '[confirm]'}`;

/** The stone's full treatment statement, choosing IGI's words or ours. */
export const stoneTreatmentText = (s: Stone): string => treatmentText(s.treatment, s.treatmentDetail, isCertified(s));

/** Who graded the stone: IGI, or our workshop when it has no report yet. */
export const gradedBy = (s: Stone): string => (isCertified(s) ? 'IGI' : 'Our Surat workshop (no IGI report yet)');

/** Short certificate label for cards and tables. */
export const certificateShort = (s: Stone): string => (isCertified(s) ? 'IGI certified' : 'Our grading · IGI on request');

/** The certificate in words: the IGI report number, or how to get one. */
export const certificateText = (s: Stone): string => (isCertified(s) ? `IGI ${s.reportNo}` : 'No IGI report yet: one on request, included in the price');

export function finishShort(grade: FinishGrade | null): string {
  if (!grade) return '–';
  return grade === 'Excellent' ? 'EX' : grade === 'Very good' ? 'VG' : grade === 'Ideal' ? 'ID' : 'G';
}

export const measurementsText = (s: Stone): string =>
  `${s.lengthMm.toFixed(2)} × ${s.widthMm.toFixed(2)} × ${s.depthMm.toFixed(2)} mm`;

export const pricePerCarat = (s: Stone): number | null =>
  s.priceUsd === null ? null : Math.round(s.priceUsd / s.carat);

/** Link to IGI's own report check for this stone, or null when it has no report. */
export const verifyUrl = (stone: Stone): string | null =>
  isCertified(stone) ? `https://www.igi.org/Verify-Your-Report/?R=${encodeURIComponent(stone.reportNo)}` : null;

/** Stones that are still for sale (available or on hold). */
export const forSale = (stones: Stone[]): Stone[] => stones.filter((s) => s.status !== 'sold');
