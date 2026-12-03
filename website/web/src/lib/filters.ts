import { SHAPE_IDS, type Shape } from './shapes';
import {
  CLARITIES,
  COLOURS,
  FINISH_GRADES,
  FLUORESCENCE,
  isCertified,
  type Clarity,
  type Colour,
  type FinishGrade,
  type Fluorescence,
  type Stone,
  type Treatment,
} from './stones';

export const PAGE_SIZE = 24;

export const SORTS = {
  newest: 'Newest first',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
  'carat-desc': 'Carat, high to low',
  'carat-asc': 'Carat, low to high',
} as const;
export type SortKey = keyof typeof SORTS;

export interface Range {
  min?: number;
  max?: number;
}

export interface FilterState {
  shapes: Shape[];
  carat: Range;
  price: Range;
  colours: Colour[];
  clarities: Clarity[];
  cuts: FinishGrade[];
  polish: FinishGrade[];
  symmetry: FinishGrade[];
  fluorescence: Fluorescence[];
  /** Certificate: 'igi' (has an IGI report) or 'none' (graded in-house; IGI on request). */
  certs: Array<'igi' | 'none'>;
  treatments: Treatment[];
  ratio: Range;
  table: Range;
  depth: Range;
  /** Stock number or IGI report number, or part of one. */
  q: string;
  sort: SortKey;
  view: 'grid' | 'table';
  page: number;
}

export const emptyState = (): FilterState => ({
  shapes: [],
  carat: {},
  price: {},
  colours: [],
  clarities: [],
  cuts: [],
  polish: [],
  symmetry: [],
  fluorescence: [],
  certs: [],
  treatments: [],
  ratio: {},
  table: {},
  depth: {},
  q: '',
  sort: 'newest',
  view: 'grid',
  page: 1,
});

/** Quick choices for private buyers, modelled on a reference site's "What's most important to you?". */
export const PRESETS: Record<string, { label: string; apply: Partial<FilterState> }> = {
  brilliant: {
    label: 'Most brilliant',
    apply: { cuts: ['Ideal', 'Excellent'], polish: ['Excellent'], symmetry: ['Excellent'], fluorescence: ['None'] },
  },
  color: { label: 'Best color', apply: { colours: ['D', 'E'], clarities: ['IF', 'VVS1', 'VVS2'] } },
  value: { label: 'Best value', apply: { colours: ['F', 'G', 'H'], clarities: ['VS1', 'VS2', 'SI1'] } },
};

const LIST_KEYS = {
  shapes: ['shape', SHAPE_IDS],
  colours: ['color', COLOURS],
  clarities: ['clarity', CLARITIES],
  cuts: ['cut', FINISH_GRADES],
  polish: ['polish', FINISH_GRADES],
  symmetry: ['sym', FINISH_GRADES],
  fluorescence: ['fluor', FLUORESCENCE],
  certs: ['cert', ['igi', 'none']],
  treatments: ['treat', ['as-grown', 'post-growth']],
} as const;

const RANGE_KEYS = { carat: 'carat', price: 'price', ratio: 'ratio', table: 'table', depth: 'depth' } as const;

const toNumber = (v: string | undefined): number | undefined => {
  if (v === undefined || v.trim() === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/** Reads the filters from a page address such as "?shape=oval&carat=1-2". */
export function parseQuery(params: URLSearchParams): FilterState {
  const state = emptyState();
  for (const [field, [key, allowed]] of Object.entries(LIST_KEYS)) {
    const raw = params.get(key);
    if (!raw) continue;
    const values = raw.split(',').filter((v) => (allowed as readonly string[]).includes(v));
    (state as unknown as Record<string, string[]>)[field] = values;
  }
  for (const [field, key] of Object.entries(RANGE_KEYS)) {
    const raw = params.get(key);
    if (!raw) continue;
    const [min, max] = raw.split('-');
    (state as unknown as Record<string, Range>)[field] = { min: toNumber(min), max: toNumber(max) };
  }
  state.q = (params.get('q') ?? '').trim().slice(0, 40);
  const sort = params.get('sort');
  if (sort && sort in SORTS) state.sort = sort as SortKey;
  if (params.get('view') === 'table') state.view = 'table';
  const page = Number(params.get('page'));
  if (Number.isInteger(page) && page > 1) state.page = page;
  return state;
}

/** Writes the filters back into a page address, leaving out defaults so links stay short. */
export function toQuery(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  for (const [field, [key]] of Object.entries(LIST_KEYS)) {
    const values = (state as unknown as Record<string, string[]>)[field];
    if (values.length) params.set(key, values.join(','));
  }
  for (const [field, key] of Object.entries(RANGE_KEYS)) {
    const r = (state as unknown as Record<string, Range>)[field];
    if (r.min !== undefined || r.max !== undefined) params.set(key, `${r.min ?? ''}-${r.max ?? ''}`);
  }
  if (state.q) params.set('q', state.q);
  if (state.sort !== 'newest') params.set('sort', state.sort);
  if (state.view === 'table') params.set('view', 'table');
  if (state.page > 1) params.set('page', String(state.page));
  return params;
}

const inRange = (value: number, r: Range): boolean =>
  (r.min === undefined || value >= r.min) && (r.max === undefined || value <= r.max);

const hasRange = (r: Range): boolean => r.min !== undefined || r.max !== undefined;

/** Number of filters the visitor has set (sorting and view don't count). */
export function activeCount(state: FilterState): number {
  let n = 0;
  for (const field of Object.keys(LIST_KEYS)) {
    if ((state as unknown as Record<string, string[]>)[field].length) n++;
  }
  for (const field of Object.keys(RANGE_KEYS)) {
    if (hasRange((state as unknown as Record<string, Range>)[field])) n++;
  }
  if (state.q) n++;
  return n;
}

/** "D-10 234" and "d10234" both become "d10234", so a typed number matches however it's written. */
const compact = (v: string): string => v.toLowerCase().replace(/[\s-]/g, '');

/** Stones for sale that match every filter. Sold stones never appear in search. */
export function applyFilters(stones: Stone[], s: FilterState): Stone[] {
  const q = compact(s.q);
  return stones.filter(
    (x) =>
      x.status !== 'sold' &&
      (!q || compact(x.id).includes(q) || compact(x.reportNo ?? '').includes(q)) &&
      (!s.shapes.length || s.shapes.includes(x.shape)) &&
      inRange(x.carat, s.carat) &&
      // Stones with "price on request" are left out once a price range is set.
      (!hasRange(s.price) || (x.priceUsd !== null && inRange(x.priceUsd, s.price))) &&
      (!s.colours.length || s.colours.includes(x.colour)) &&
      (!s.clarities.length || s.clarities.includes(x.clarity)) &&
      // Labs grade cut on round stones only, so the cut filter only narrows round stones.
      (!s.cuts.length || x.cut === null || s.cuts.includes(x.cut)) &&
      (!s.polish.length || s.polish.includes(x.polish)) &&
      (!s.symmetry.length || s.symmetry.includes(x.symmetry)) &&
      (!s.fluorescence.length || s.fluorescence.includes(x.fluorescence)) &&
      (!s.certs.length || s.certs.includes(isCertified(x) ? 'igi' : 'none')) &&
      (!s.treatments.length || s.treatments.includes(x.treatment)) &&
      inRange(x.ratio, s.ratio) &&
      inRange(x.tablePct, s.table) &&
      inRange(x.depthPct, s.depth),
  );
}

export function sortStones(stones: Stone[], sort: SortKey): Stone[] {
  const priced = (x: Stone, dir: 1 | -1) => (x.priceUsd === null ? Number.POSITIVE_INFINITY : x.priceUsd * dir);
  const copy = [...stones];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => priced(a, 1) - priced(b, 1));
    case 'price-desc':
      return copy.sort((a, b) => priced(a, -1) - priced(b, -1));
    case 'carat-desc':
      return copy.sort((a, b) => b.carat - a.carat);
    case 'carat-asc':
      return copy.sort((a, b) => a.carat - b.carat);
    default:
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || a.id.localeCompare(b.id));
  }
}

export const pageCount = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE));

export const pageSlice = <T>(items: T[], page: number): T[] =>
  items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
