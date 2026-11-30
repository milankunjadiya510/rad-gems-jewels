// Jewelry data and text. Used by the pages (server) and by the product page script (browser).
import sample from '../data/jewelry.sample.json';
import { SHAPE_LABELS, type Shape } from './shapes';
import { assertTreatmentInfo, caratText, type TreatmentInfo } from './stones';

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
} as const;
export type Category = keyof typeof CATEGORIES;

export type GoldColor = 'yellow' | 'white' | 'rose';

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
  /** Price in US$, before GST, split into its parts. */
  priceUsd: { metal: number; stones: number; making: number; total: number };
  /** Position in the "Featured" order. */
  order: number;
}

export type Jewelry = JewelryBase & TreatmentInfo;

/** All jewelry. Milestone 2 replaces the sample file with Payload CMS. */
export const getJewelry = (): Jewelry[] => {
  const items = sample as unknown[];
  items.forEach((item, index) => assertTreatmentInfo(item, `Jewelry ${(item as { code?: string })?.code ?? index}`));
  return items as Jewelry[];
};

export const jewelryPath = (item: Jewelry): string => `/jewelry/${item.slug}/`;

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

/** Options a buyer can choose on the product page, with the value shown first. */
export interface OptionField {
  name: 'color' | 'size' | 'length' | 'bangle' | 'letter';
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
      values: item.colors.map((c) => ({ value: c, label: `${item.karat}K ${COLOR_LABELS[c]} gold` })),
      initial: item.colors[0],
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
      values: sizes.length.map((l) => ({ value: l, label: `${l} in (${Math.round(Number(l) * 2.54)} cm)` })),
      initial: sizes.length[sizes.length.length - 1],
    });
  }
  if (sizes?.bangle) {
    fields.push({
      name: 'bangle',
      label: 'Inside diameter',
      values: sizes.bangle.map((d) => ({ value: d, label: `${d} in (${(Number(d) * 2.54).toFixed(1)} cm)` })),
      initial: sizes.bangle[0],
    });
  }
  if (sizes?.letter) {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    fields.push({ name: 'letter', label: 'Letter', values: letters.map((l) => ({ value: l, label: l })), initial: 'A' });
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
  const parts = [metalText(item, color)];
  if (item.sizes?.ring) parts.push(size ? `US size ${size}` : 'ring size not chosen yet');
  if (length) parts.push(`${length} in long`);
  if (bangle) parts.push(`${bangle} in inside diameter`);
  if (letter) parts.push(`letter ${letter}`);
  return parts.join(', ');
}

export function jewelryMessage(item: Jewelry, choices: Choices, pageUrl: string, trade = false): string {
  const piece = `${item.code} ${item.name} (${choicesText(item, choices)}), with ${stoneWord(item.stoneCount)}`;
  return trade
    ? `Hello, I'm a jeweler. Please send your trade price for ${piece}.\n${pageUrl}`
    : `Hello, I'd like to know more about ${piece}.\n${pageUrl}`;
}

export const jewelrySubject = (item: Jewelry): string => `Inquiry: ${item.code} ${item.name}`;
