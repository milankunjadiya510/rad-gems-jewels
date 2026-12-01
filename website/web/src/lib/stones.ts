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
  /** Every stone is graded by IGI (International Gemological Institute). */
  lab: 'IGI';
  reportNo: string;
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

/**
 * All stones. Milestone 1 reads the sample file; Milestone 2 replaces this with the
 * Payload CMS API so the site rebuilds from your real stock.
 */
export function getStones(): Stone[] {
  const items = sample as unknown[];
  items.forEach((item, index) => assertTreatmentInfo(item, `Stone ${(item as { id?: string })?.id ?? index}`));
  return items as Stone[];
}

export const shapeLabel = (shape: Shape): string => SHAPE_LABELS[shape];

export const caratText = (carat: number): string => carat.toFixed(2);

/** Page address of a stone, for example "d-10234-oval-1-02-ct-e-vs1". */
export function stoneSlug(stone: Stone): string {
  return [stone.id, stone.shape, caratText(stone.carat).replace('.', '-'), 'ct', stone.colour, stone.clarity]
    .join('-')
    .toLowerCase();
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

export const treatmentText = (t: Treatment, detail: string | null): string =>
  t === 'as-grown'
    ? `As grown: the IGI report states “${IGI_AS_GROWN}”`
    : detail && IGI_TREATED.test(detail.trim())
      ? `Post-growth treated: the IGI report states “${detail.trim()}”`
      : `Post-growth treated: ${detail ?? '[exact treatment to confirm]'}`;

/** Short label for cards, tables and descriptions, without repeating IGI's phrase. */
export const treatmentShort = (t: Treatment, detail: string | null): string =>
  t === 'as-grown'
    ? 'As grown'
    : detail && IGI_TREATED.test(detail.trim())
      ? 'Post-growth treated'
      : `Post-growth: ${detail ?? '[confirm]'}`;

export function finishShort(grade: FinishGrade | null): string {
  if (!grade) return '–';
  return grade === 'Excellent' ? 'EX' : grade === 'Very good' ? 'VG' : grade === 'Ideal' ? 'ID' : 'G';
}

export const measurementsText = (s: Stone): string =>
  `${s.lengthMm.toFixed(2)} × ${s.widthMm.toFixed(2)} × ${s.depthMm.toFixed(2)} mm`;

export const pricePerCarat = (s: Stone): number | null =>
  s.priceUsd === null ? null : Math.round(s.priceUsd / s.carat);

/** Link to IGI's own report check for this stone. */
export const verifyUrl = (stone: Stone): string =>
  `https://www.igi.org/Verify-Your-Report/?R=${encodeURIComponent(stone.reportNo)}`;

/** Stones that are still for sale (available or on hold). */
export const forSale = (stones: Stone[]): Stone[] => stones.filter((s) => s.status !== 'sold');
