// Runs on the server and in the browser (product page script).
import defaultJewelry from '../data/jewelry.default.json';
import { SHAPE_LABELS, type Shape } from './shapes';
import { assertTreatmentInfo, caratText, OUR_TREATED, type TreatmentInfo } from './stones';
import { COUNTRY_LINE, listedPrice } from './enquiry';
import { orList } from './format';
import { withBase } from './url';
import type { JewelryCardData } from './jewelry-card';

export const CATEGORIES = {
  'engagement-rings': 'Engagement rings',
  rings: 'Rings',
  'wedding-bands': 'Wedding bands',
  earrings: 'Earrings',
  pendants: 'Pendants',
  necklaces: 'Necklaces',
  bracelets: 'Bracelets',
  mangalsutras: 'Mangalsutras',
  'nose-pins': 'Nose pins',
  mens: "Men's jewelry",
  watches: 'Watches',
} as const;
export type Category = keyof typeof CATEGORIES;

export type GoldColor = 'yellow' | 'white' | 'rose';

/** Only designs in the "watches" category have watch details. */
export interface WatchSpec {
  caseShape: 'round' | 'square' | 'rectangular' | 'oval' | 'cushion';
  /** Width in mm, or [width, length] for a long case. */
  caseMm: number | [number, number];
  thicknessMm: number;
  movement: 'quartz' | 'automatic';
  dial: string;
  crystal: 'sapphire' | 'mineral';
  band: 'strap' | 'bracelet';
  bandText: string;
  /** Smallest and largest wrist, in cm. */
  wristCm: [number, number];
  setOn: string;
}

interface JewelryBase {
  code: string;
  name: string;
  slug: string;
  category: Category;
  /** Extra categories the design is also listed in. */
  alsoIn?: Category[];
  description?: string;
  metal: 'gold' | 'silver';
  karat: 14 | 18 | null;
  /** Empty for silver. */
  colors: GoldColor[];
  plating: string | null;
  netWeightG: number;
  grossWeightG: number;
  center: { shape: Shape; count: number; caratEach: number } | null;
  side: { shape: Shape; count: number; caratTotal: number } | null;
  totalCarat: number;
  stoneCount: number;
  quality: { color: string; clarity: string };
  /** IGI jewelry report number; null means no report, so never quote IGI's words. */
  reportNo: string | null;
  availability: 'ready' | 'made-to-order';
  sizes: { ring?: string[]; length?: string[]; bangle?: string[]; letter?: boolean } | null;
  /** Price in US$, before GST. */
  priceUsd: { metal: number; stones: number; movement?: number; making: number; total: number };
  order: number;
  isNew?: boolean;
  watch?: WatchSpec;
}

export type Jewelry = JewelryBase & TreatmentInfo;

// A glob because src/data/jewelry.json may not exist yet.
const imported = Object.values(import.meta.glob('../data/jewelry.json', { eager: true, import: 'default' }))[0] as
  | unknown[]
  | undefined;

/** The real list when present, otherwise the default file. */
export const getJewelry = (): Jewelry[] => {
  const items = (imported ?? defaultJewelry) as unknown[];
  items.forEach((item, index) => {
    const record = item as { code?: string; category?: string; watch?: unknown; reportNo?: unknown; treatment?: unknown; treatmentDetail?: unknown };
    const reference = `Jewelry ${record?.code ?? index}`;
    assertTreatmentInfo(item, reference);
    if (record.reportNo !== null && (typeof record.reportNo !== 'string' || !record.reportNo)) {
      throw new TypeError(`${reference}: reportNo must be the IGI jewelry report number, or null`);
    }
    if (record.reportNo === null && record.treatment === 'post-growth' && record.treatmentDetail !== OUR_TREATED) {
      throw new TypeError(`${reference}: a piece without a report states treatment as "${OUR_TREATED}"`);
    }
    const also = (item as { alsoIn?: unknown }).alsoIn;
    if (also !== undefined && (!Array.isArray(also) || also.some((c) => !(c in CATEGORIES) || c === record.category))) {
      throw new TypeError(`${reference}: alsoIn must list other categories, not the main one`);
    }
    if ((record.category === 'watches') !== (record.watch !== undefined)) {
      throw new TypeError(`${reference}: watches need watch details, and only watches can have them`);
    }
  });
  return items as Jewelry[];
};

export const inCategory = (item: Pick<Jewelry, 'category' | 'alsoIn'>, category: Category): boolean =>
  item.category === category || (item.alsoIn?.includes(category) ?? false);

export const jewelryPath = (item: Jewelry): string => withBase(`/jewelry/${item.slug}/`);

const COLOR_LABELS: Record<GoldColor, string> = { yellow: 'yellow', white: 'white', rose: 'rose' };

/** "18K yellow gold", "18K gold" (several colors) or "925 sterling silver, rhodium plated". */
export function metalText(item: Jewelry, color?: GoldColor): string {
  if (item.metal === 'silver') return `925 sterling silver${item.plating ? `, ${item.plating} plated` : ''}`;
  const chosen = color ?? (item.colors.length === 1 ? item.colors[0] : undefined);
  return chosen ? `${item.karat}K ${COLOR_LABELS[chosen]} gold` : `${item.karat}K gold`;
}

export const metalShort = (item: Jewelry): string => (item.metal === 'silver' ? '925 silver' : `${item.karat}K gold`);

const stoneWord = (n: number): string => (n === 1 ? 'laboratory-grown diamond' : 'laboratory-grown diamonds');

export const kindText = (item: Jewelry): string =>
  `${metalShort(item)} with ${item.stoneCount === 1 ? 'a ' : ''}${stoneWord(item.stoneCount)} (CVD)`;

export const jewelryTitle = (item: Jewelry): string =>
  `${item.name}, ${metalShort(item)}, ${caratText(item.totalCarat)} ct ${stoneWord(item.stoneCount)} (CVD)`;

/** Search title of 65 characters or fewer, always with the full "laboratory-grown diamond". */
export function jewelrySeoTitle(item: Jewelry): string {
  const term = stoneWord(item.stoneCount);
  const options = [
    `${item.name}, ${metalShort(item)}, ${caratText(item.totalCarat)} ct ${term}`,
    `${item.name}, ${metalShort(item)}, ${term}`,
    `${item.name}, ${term}`,
  ];
  return options.find((t) => t.length <= 65) ?? options[options.length - 1];
}

export const shapeName = (shape: Shape): string => SHAPE_LABELS[shape].toLowerCase();

export function centerText(item: Jewelry): string | null {
  const c = item.center;
  if (!c) return null;
  return c.count === 1
    ? `${caratText(c.caratEach)} ct ${shapeName(c.shape)} laboratory-grown diamond`
    : `${c.count} ${shapeName(c.shape)} laboratory-grown diamonds, ${caratText(c.caratEach)} ct each`;
}

export function sideText(item: Jewelry): string | null {
  const s = item.side;
  if (!s) return null;
  return `${s.count} ${shapeName(s.shape)} ${stoneWord(s.count)}, ${caratText(s.caratTotal)} ct total`;
}

/** Summary from the design's data only: never claim anything the data doesn't say. */
/** "EF" → "E–F". */
export const colorRange = (color: string): string => (/^[D-Z]{2}$/.test(color) ? `${color[0]}–${color[1]}` : color);

export function designSummary(item: Jewelry): string[] {
  const metal =
    item.metal === 'silver'
      ? `925 sterling silver${item.plating ? `, ${item.plating} plated` : ''}`
      : item.colors.length > 1
        ? `${item.karat}K gold, in ${orList(item.colors.map((c) => COLOR_LABELS[c]))} gold`
        : `${item.karat}K ${COLOR_LABELS[item.colors[0]]} gold`;
  const center = centerText(item);
  const side = sideText(item);
  const centerPart = center && item.center?.count === 1 ? `a ${center} at its center` : center;
  const stones =
    centerPart && side ? `${centerPart}, with ${side} around it, ${caratText(item.totalCarat)} ct in all` : centerPart ?? side ?? '';
  const ranges: string[] = [];
  const span = (list: string[], unit: (v: string) => string) => (list.length > 1 ? `${unit(list[0])} to ${unit(list[list.length - 1])}` : unit(list[0]));
  if (item.sizes?.ring?.length) ranges.push(`ring sizes ${span(item.sizes.ring, (v) => `US ${v}`)}`);
  if (item.sizes?.length?.length) ranges.push(`lengths ${span(item.sizes.length, (v) => `${v} in`)}`);
  if (item.sizes?.bangle?.length) ranges.push(`bangle sizes ${span(item.sizes.bangle, (v) => v)}`);
  // Names ending in s (earrings) take plural verbs.
  const plural = /s$/i.test(item.name);
  return [
    `The ${item.name} ${plural ? 'are' : 'is'} made in ${metal}, with ${item.netWeightG.toFixed(2)} g of metal. ${plural ? 'They hold' : 'It holds'} ${stones}, grown by CVD and graded ${item.quality.color.length === 2 ? `${item.quality.color[0]} to ${item.quality.color[1]}` : item.quality.color} color and ${item.quality.clarity} clarity.`,
    ...(ranges.length ? [`Available in ${orList(ranges)}.`] : []),
    item.availability === 'ready'
      ? `${plural ? 'These are' : 'This piece is'} ready to ship.`
      : 'Each piece is made for you by our jewelry manufacturing partners, after you confirm the order.',
  ];
}

const CASE_SHAPES: Record<WatchSpec['caseShape'], string> = {
  round: 'Round',
  square: 'Square',
  rectangular: 'Rectangular',
  oval: 'Oval',
  cushion: 'Cushion',
};

export const caseSize = (w: WatchSpec): string =>
  `${Array.isArray(w.caseMm) ? `${w.caseMm[0]} × ${w.caseMm[1]}` : w.caseMm} mm`;

export const movementName = (w: WatchSpec): string => (w.movement === 'quartz' ? 'Quartz' : 'Automatic');

/** Values in [brackets] are not confirmed yet. */
export function watchDetails(w: WatchSpec): Array<[string, string]> {
  const [min, max] = w.wristCm;
  const inches = (cm: number) => (cm / 2.54).toFixed(1);
  return [
    ['Case', `${CASE_SHAPES[w.caseShape]}, ${caseSize(w)}, ${w.thicknessMm} mm thick`],
    ['Movement', w.movement === 'quartz' ? 'Quartz (runs on a battery)' : 'Automatic (self-winding, no battery)'],
    ['Dial', w.dial],
    ['Crystal', w.crystal === 'sapphire' ? 'Sapphire crystal' : 'Mineral crystal'],
    [w.band === 'strap' ? 'Strap' : 'Bracelet', w.bandText],
    ['Fits wrists', `${min} to ${max} cm (${inches(min)} to ${inches(max)} in)`],
    ['Stones set on', w.setOn],
    ['Water resistance', '[Rating: to confirm]. Take the watch off before swimming or showering.'],
  ];
}

export interface OptionField {
  name: 'color' | 'size' | 'length' | 'bangle' | 'letter' | 'wrist';
  label: string;
  values: Array<{ value: string; label: string }>;
  initial: string;
}

export function optionFields(item: Jewelry): OptionField[] {
  const fields: OptionField[] = [];
  if (item.colors.length > 1) {
    fields.push({
      name: 'color',
      label: 'Gold color',
      // Nothing preselected: the message lists what is still to choose.
      values: [{ value: '', label: 'Choose a gold color' }, ...item.colors.map((c) => ({ value: c, label: `${item.karat}K ${COLOR_LABELS[c]} gold` }))],
      initial: '',
    });
  }
  const sizes = item.sizes;
  if (sizes?.ring) {
    fields.push({
      name: 'size',
      label: 'Ring size (US)',
      values: [{ value: '', label: 'Not sure yet' }, ...sizes.ring.map((s) => ({ value: s, label: `US ${s}` }))],
      initial: '',
    });
  }
  if (sizes?.length) {
    fields.push({
      name: 'length',
      label: 'Length',
      values: [{ value: '', label: 'Not sure yet' }, ...sizes.length.map((l) => ({ value: l, label: `${l} in (${Math.round(Number(l) * 2.54)} cm)` }))],
      initial: '',
    });
  }
  if (sizes?.bangle) {
    fields.push({
      name: 'bangle',
      label: 'Inside diameter',
      values: [{ value: '', label: 'Not sure yet' }, ...sizes.bangle.map((d) => ({ value: d, label: `${d} in (${(Number(d) * 2.54).toFixed(1)} cm)` }))],
      initial: '',
    });
  }
  if (sizes?.letter) {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    fields.push({ name: 'letter', label: 'Letter', values: [{ value: '', label: 'Choose a letter' }, ...letters.map((l) => ({ value: l, label: l }))], initial: '' });
  }
  if (item.watch) {
    const [min, max] = item.watch.wristCm;
    const cms = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
    fields.push({
      name: 'wrist',
      label: 'Your wrist size',
      values: [
        { value: '', label: 'Not sure yet' },
        ...cms.map((cm) => ({ value: cm, label: `${cm} cm (${(Number(cm) / 2.54).toFixed(1)} in)` })),
      ],
      initial: '',
    });
  }
  return fields;
}

export type Choices = Partial<Record<OptionField['name'], string>>;

export const initialChoices = (item: Jewelry): Choices =>
  Object.fromEntries(optionFields(item).map((f) => [f.name, f.initial]));

export function choicesText(item: Jewelry, choices: Choices): string {
  // Ignore values the design doesn't offer.
  const allowed = (name: OptionField['name']) => {
    const value = choices[name];
    return value && optionFields(item).some((f) => f.name === name && f.values.some((v) => v.value === value)) ? value : undefined;
  };
  const color = allowed('color') as GoldColor | undefined;
  const size = allowed('size');
  const length = allowed('length');
  const bangle = allowed('bangle');
  const letter = allowed('letter');
  const wrist = allowed('wrist');
  const parts = [metalText(item, color)];
  // Never claim a choice the buyer didn't make.
  if (item.metal === 'gold' && item.colors.length > 1 && !color) parts.push('gold color not chosen yet');
  if (item.sizes?.ring) parts.push(size ? `US size ${size}` : 'ring size not chosen yet');
  if (item.sizes?.length) parts.push(length ? `${length} in long` : 'length not chosen yet');
  if (item.sizes?.bangle) parts.push(bangle ? `${bangle} in inside diameter` : 'bangle size not chosen yet');
  if (item.sizes?.letter) parts.push(letter ? `letter ${letter}` : 'letter not chosen yet');
  if (item.watch) parts.push(wrist ? `wrist size ${wrist} cm` : 'wrist size not given yet');
  return parts.join(', ');
}

export function jewelryMessage(item: Jewelry, choices: Choices, pageUrl: string, trade = false): string {
  const piece = `${item.code} ${item.name} (${choicesText(item, choices)}), with ${stoneWord(item.stoneCount)}`;
  return trade
    ? `Hello, I'm a jeweler. Please send your trade price for ${piece}.\n${COUNTRY_LINE}\n${pageUrl}`
    : `Hello, I'm interested in ${piece}, listed at ${listedPrice(item.priceUsd.total)}.\n${COUNTRY_LINE}\nPlease confirm the price and the delivery date.\n${pageUrl}`;
}

export const jewelrySubject = (item: Jewelry): string => `Inquiry: ${item.code} ${item.name}`;

export const colorChoiceText = (item: Jewelry): string =>
  item.metal === 'gold' && item.colors.length > 1 ? `In ${orList(item.colors.map((c) => COLOR_LABELS[c]))} gold` : '';

/** Search text: lower case, accents removed ("pavé" matches "pave"). */
const searchText = (item: Jewelry): string =>
  [
    item.name,
    item.code,
    ...[item.category, ...(item.alsoIn ?? [])].map((c) => CATEGORIES[c]),
    metalText(item),
    ...item.colors.map((c) => `${COLOR_LABELS[c]} gold`),
    item.center ? SHAPE_LABELS[item.center.shape] : '',
  ]
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

export const jewelryCardData = (item: Jewelry): JewelryCardData => ({
  code: item.code,
  name: item.name,
  path: jewelryPath(item),
  category: item.category,
  categories: [item.category, ...(item.alsoIn ?? [])],
  categoryLabel: CATEGORIES[item.category],
  kind: kindText(item),
  metal: item.metal,
  price: item.priceUsd.total,
  order: item.order,
  isNew: Boolean(item.isNew),
  ready: item.availability === 'ready',
  carat: item.totalCarat,
  shape: item.center?.shape ?? '',
  colors: colorChoiceText(item),
  swatches: item.metal === 'gold' && item.colors.length > 1 ? [...item.colors] : [],
  metalShort: metalShort(item),
  search: searchText(item),
});
