// Jewelry data and text. Used by the pages (server) and by the product page script (browser).
import sample from '../data/jewelry.sample.json';
import { SHAPE_LABELS, type Shape } from './shapes';
import { assertTreatmentInfo, caratText, type TreatmentInfo } from './stones';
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

/** Watch details. Every design in the "watches" category has them, and no other design does. */
export interface WatchSpec {
  caseShape: 'round' | 'square' | 'rectangular' | 'oval' | 'cushion';
  /** Case width in mm, or width and length for cases that are longer than they are wide. */
  caseMm: number | [number, number];
  thicknessMm: number;
  movement: 'quartz' | 'automatic';
  dial: string;
  crystal: 'sapphire' | 'mineral';
  /** A strap (leather, rubber or satin) or a metal bracelet. */
  band: 'strap' | 'bracelet';
  bandText: string;
  /** Smallest and largest wrist the strap or bracelet fits, in cm. */
  wristCm: [number, number];
  /** Where the laboratory-grown diamonds are set, for example "Bezel and lugs". */
  setOn: string;
}

interface JewelryBase {
  /** Design code, for example "R-0101". */
  code: string;
  name: string;
  slug: string;
  category: Category;
  metal: 'gold' | 'silver';
  karat: 14 | 18 | null;
  /** Gold colors the design is made in. Empty for silver. */
  colors: GoldColor[];
  /** Plating on silver, for example "rhodium". */
  plating: string | null;
  netWeightG: number;
  grossWeightG: number;
  center: { shape: Shape; count: number; caratEach: number } | null;
  side: { shape: Shape; count: number; caratTotal: number } | null;
  totalCarat: number;
  stoneCount: number;
  quality: { color: string; clarity: string };
  certificate: 'IGI';
  availability: 'ready' | 'made-to-order';
  sizes: { ring?: string[]; length?: string[]; bangle?: string[]; letter?: boolean } | null;
  /** Price in US$, before GST, split into its parts. Watches also list the movement. */
  priceUsd: { metal: number; stones: number; movement?: number; making: number; total: number };
  /** Position in the "Featured" order. */
  order: number;
  /** Recently added design, shown with a "New" badge. */
  isNew?: boolean;
  watch?: WatchSpec;
}

export type Jewelry = JewelryBase & TreatmentInfo;

/** All jewelry. Milestone 2 replaces the sample file with Payload CMS. */
export const getJewelry = (): Jewelry[] => {
  const items = sample as unknown[];
  items.forEach((item, index) => {
    const record = item as { code?: string; category?: string; watch?: unknown };
    const reference = `Jewelry ${record?.code ?? index}`;
    assertTreatmentInfo(item, reference);
    if ((record.category === 'watches') !== (record.watch !== undefined)) {
      throw new TypeError(`${reference}: watches need watch details, and only watches can have them`);
    }
  });
  return items as Jewelry[];
};

export const jewelryPath = (item: Jewelry): string => withBase(`/jewelry/${item.slug}/`);

const COLOR_LABELS: Record<GoldColor, string> = { yellow: 'yellow', white: 'white', rose: 'rose' };

/** "18K yellow gold", "18K gold" (several colors) or "925 sterling silver, rhodium plated". */
export function metalText(item: Jewelry, color?: GoldColor): string {
  if (item.metal === 'silver') return `925 sterling silver${item.plating ? `, ${item.plating} plated` : ''}`;
  const chosen = color ?? (item.colors.length === 1 ? item.colors[0] : undefined);
  return chosen ? `${item.karat}K ${COLOR_LABELS[chosen]} gold` : `${item.karat}K gold`;
}

/** "18K gold" or "925 silver", for cards. */
export const metalShort = (item: Jewelry): string => (item.metal === 'silver' ? '925 silver' : `${item.karat}K gold`);

const stoneWord = (n: number): string => (n === 1 ? 'laboratory-grown diamond' : 'laboratory-grown diamonds');

/** Label shown on every piece: "18K gold with laboratory-grown diamonds (CVD)". */
export const kindText = (item: Jewelry): string =>
  `${metalShort(item)} with ${item.stoneCount === 1 ? 'a ' : ''}${stoneWord(item.stoneCount)} (CVD)`;

/** Page title, for example "Aria solitaire ring, 18K gold, 0.50 ct laboratory-grown diamond (CVD)". */
export const jewelryTitle = (item: Jewelry): string =>
  `${item.name}, ${metalShort(item)}, ${caratText(item.totalCarat)} ct ${stoneWord(item.stoneCount)} (CVD)`;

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

const CASE_SHAPES: Record<WatchSpec['caseShape'], string> = {
  round: 'Round',
  square: 'Square',
  rectangular: 'Rectangular',
  oval: 'Oval',
  cushion: 'Cushion',
};

/** "36 mm", or "20 × 28 mm" for a long case. */
export const caseSize = (w: WatchSpec): string =>
  `${Array.isArray(w.caseMm) ? `${w.caseMm[0]} × ${w.caseMm[1]}` : w.caseMm} mm`;

export const movementName = (w: WatchSpec): string => (w.movement === 'quartz' ? 'Quartz' : 'Automatic');

/** Rows for the Details table on a watch page. Values in [brackets] are not confirmed yet. */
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

/** Options a buyer can choose on the product page, with the value shown first. */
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
      // Nothing is chosen for the buyer: the message says what is still to choose.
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
    // Every whole centimeter the strap or bracelet fits, so the team can size it before shipping.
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

/** "18K white gold, US size 6, 18 in", for the WhatsApp and email message. */
export function choicesText(item: Jewelry, choices: Choices): string {
  // Only values the design offers count; anything else is ignored.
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
  // Say what the buyer hasn't chosen yet, so the message never claims a choice they didn't make.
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
    ? `Hello, I'm a jeweler. Please send your trade price for ${piece}.\n${pageUrl}`
    : `Hello, I'd like to know more about ${piece}.\n${pageUrl}`;
}

export const jewelrySubject = (item: Jewelry): string => `Inquiry: ${item.code} ${item.name}`;

/** The facts a jewelry card and a shortlist message need (src/lib/jewelry-card.ts). */
export const jewelryCardData = (item: Jewelry): JewelryCardData => ({
  code: item.code,
  name: item.name,
  path: jewelryPath(item),
  category: item.category,
  categoryLabel: CATEGORIES[item.category],
  kind: kindText(item),
  metal: item.metal,
  price: item.priceUsd.total,
  order: item.order,
  isNew: Boolean(item.isNew),
  ready: item.availability === 'ready',
  carat: item.totalCarat,
  shape: item.center?.shape ?? '',
});
