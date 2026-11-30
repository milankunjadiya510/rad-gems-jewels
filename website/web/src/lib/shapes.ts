export const SHAPE_IDS = [
  'round',
  'oval',
  'emerald',
  'pear',
  'cushion',
  'princess',
  'radiant',
  'marquise',
  'asscher',
  'heart',
] as const;

export type Shape = (typeof SHAPE_IDS)[number];

export const SHAPE_LABELS: Record<Shape, string> = {
  round: 'Round',
  oval: 'Oval',
  emerald: 'Emerald',
  pear: 'Pear',
  cushion: 'Cushion',
  princess: 'Princess',
  radiant: 'Radiant',
  marquise: 'Marquise',
  asscher: 'Asscher',
  heart: 'Heart',
};

// Outline drawings on a 40 × 40 grid, used for filter buttons and image placeholders.
const SHAPE_SVG: Record<Shape, string> = {
  round: '<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="7"/>',
  oval: '<ellipse cx="20" cy="20" rx="11" ry="16"/><ellipse cx="20" cy="20" rx="5" ry="8"/>',
  emerald:
    '<polygon points="14,4 26,4 31,9 31,31 26,36 14,36 9,31 9,9"/><polygon points="16,10 24,10 26,12 26,28 24,30 16,30 14,28 14,12"/>',
  pear: '<path d="M20 4 C27 14 32 20 32 26 A12 12 0 0 1 8 26 C8 20 13 14 20 4 Z"/><path d="M20 15 C23 19 25 22 25 26 A5 5 0 0 1 15 26 C15 22 17 19 20 15 Z"/>',
  cushion: '<rect x="7" y="7" width="26" height="26" rx="8"/><rect x="13" y="13" width="14" height="14" rx="4"/>',
  princess: '<rect x="7" y="7" width="26" height="26"/><path d="M7 7 L33 33 M33 7 L7 33"/>',
  radiant:
    '<polygon points="12,4 28,4 31,7 31,33 28,36 12,36 9,33 9,7"/><path d="M12 4 L20 20 L28 4 M12 36 L20 20 L28 36"/>',
  marquise: '<path d="M20 3 C30 12 30 28 20 37 C10 28 10 12 20 3 Z"/><path d="M20 12 C24 16 24 24 20 28 C16 24 16 16 20 12 Z"/>',
  asscher:
    '<polygon points="13,6 27,6 34,13 34,27 27,34 13,34 6,27 6,13"/><polygon points="16,12 24,12 28,16 28,24 24,28 16,28 12,24 12,16"/>',
  heart:
    '<path d="M20 34 C8 25 4 18 4 13 A7.5 7.5 0 0 1 20 10 A7.5 7.5 0 0 1 36 13 C36 18 32 25 20 34 Z"/><path d="M20 26 C15 22 13 19 13 16 A3.5 3.5 0 0 1 20 15 A3.5 3.5 0 0 1 27 16 C27 19 25 22 20 26 Z"/>',
};

/** Returns an inline SVG outline of the shape. Safe to inject: built only from constants. */
export function shapeSvg(shape: Shape, className = '', strokeWidth = 1.4): string {
  return `<svg class="${className}" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linejoin="round" aria-hidden="true">${SHAPE_SVG[shape]}</svg>`;
}
