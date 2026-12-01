import type { Category } from './jewelry';

// Sixteen stones around a watch bezel, 8.3 units from the center of the dial.
const BEZEL_STONES = Array.from({ length: 16 }, (_, k) => {
  const angle = (k * Math.PI) / 8;
  return `<circle cx="${(20 + 8.3 * Math.sin(angle)).toFixed(2)}" cy="${(20 - 8.3 * Math.cos(angle)).toFixed(2)}" r="0.75"/>`;
}).join('');

// Simple line drawings on a 40 × 40 grid, one per category. They stand in for product photos.
const ART: Record<Category, string> = {
  'engagement-rings':
    '<ellipse cx="20" cy="26" rx="10.5" ry="9.5"/><ellipse cx="20" cy="26" rx="8" ry="7"/><path d="M14.5 13 L17 9 H23 L25.5 13 L20 19 Z M14.5 13 H25.5"/>',
  rings:
    '<ellipse cx="20" cy="26" rx="10.5" ry="9.5"/><ellipse cx="20" cy="26" rx="8" ry="7"/><circle cx="20" cy="13.5" r="2.8"/><circle cx="15.6" cy="15" r="2"/><circle cx="24.4" cy="15" r="2"/><circle cx="17.2" cy="10.2" r="2"/><circle cx="22.8" cy="10.2" r="2"/>',
  'wedding-bands':
    '<ellipse cx="20" cy="19" rx="13" ry="7"/><path d="M7 19 V23.5 A13 7 0 0 0 33 23.5 V19"/><circle cx="12" cy="27.3" r="1.1"/><circle cx="16" cy="28.6" r="1.1"/><circle cx="20" cy="29" r="1.1"/><circle cx="24" cy="28.6" r="1.1"/><circle cx="28" cy="27.3" r="1.1"/>',
  earrings:
    '<circle cx="12" cy="11" r="3.5"/><path d="M12 14.5 V19 M12 19 C8.5 24 9 29.5 12 30.5 C15 29.5 15.5 24 12 19 Z"/><circle cx="28" cy="11" r="3.5"/><path d="M28 14.5 V19 M28 19 C24.5 24 25 29.5 28 30.5 C31 29.5 31.5 24 28 19 Z"/>',
  pendants:
    '<path d="M6 4 C8 14 14 20 20 21 C26 20 32 14 34 4"/><circle cx="20" cy="22.6" r="1.6"/><path d="M15.5 28 L18 24.6 H22 L24.5 28 L20 34.5 Z M15.5 28 H24.5"/>',
  necklaces:
    '<path d="M5 4 C7 18 13 27 20 28 C27 27 33 18 35 4"/><circle cx="7.4" cy="13" r="1.3"/><circle cx="10" cy="19.4" r="1.3"/><circle cx="13.6" cy="24" r="1.3"/><circle cx="17.6" cy="27" r="1.3"/><circle cx="22.4" cy="27" r="1.3"/><circle cx="26.4" cy="24" r="1.3"/><circle cx="30" cy="19.4" r="1.3"/><circle cx="32.6" cy="13" r="1.3"/>',
  bracelets:
    '<ellipse cx="20" cy="20" rx="14" ry="8"/><ellipse cx="20" cy="20" rx="11.5" ry="5.8"/><circle cx="8" cy="24" r="1.2"/><circle cx="11" cy="26.1" r="1.2"/><circle cx="15.2" cy="27.5" r="1.2"/><circle cx="20" cy="28" r="1.2"/><circle cx="24.8" cy="27.5" r="1.2"/><circle cx="29" cy="26.1" r="1.2"/><circle cx="32" cy="24" r="1.2"/>',
  mangalsutras:
    '<path d="M7 4 C9 14 14 20 20 21 C26 20 31 14 33 4"/><g fill="currentColor" stroke="none"><circle cx="8.3" cy="10" r="1.1"/><circle cx="10.2" cy="14.4" r="1.1"/><circle cx="13" cy="17.8" r="1.1"/><circle cx="16.3" cy="20" r="1.1"/><circle cx="23.7" cy="20" r="1.1"/><circle cx="27" cy="17.8" r="1.1"/><circle cx="29.8" cy="14.4" r="1.1"/><circle cx="31.7" cy="10" r="1.1"/></g><circle cx="20" cy="22.6" r="1.5"/><path d="M20 24.2 L15.8 29.2 L20 34.2 L24.2 29.2 Z"/>',
  'nose-pins':
    '<circle cx="16" cy="14" r="1.8"/><circle cx="20.2" cy="14" r="2.3"/><circle cx="18.1" cy="17.7" r="2.3"/><circle cx="13.9" cy="17.7" r="2.3"/><circle cx="11.8" cy="14" r="2.3"/><circle cx="13.9" cy="10.3" r="2.3"/><circle cx="18.1" cy="10.3" r="2.3"/><path d="M16 20.3 V30 C16 33.5 19.5 34.5 22 32"/>',
  mens: '<ellipse cx="20" cy="26" rx="11" ry="10"/><ellipse cx="20" cy="26" rx="8" ry="7.4"/><rect x="13.5" y="10" width="13" height="7.5" rx="1.5"/><circle cx="16.8" cy="13.75" r="0.9"/><circle cx="20" cy="13.75" r="0.9"/><circle cx="23.2" cy="13.75" r="0.9"/>',
  // Strap, case, dial, crown and hands at ten past ten, with a stone-set bezel.
  watches:
    '<path d="M16 10.84 L16.8 3.2 H23.2 L24 10.84 M16 29.16 L16.8 36.8 H23.2 L24 29.16"/><circle cx="20" cy="20" r="10"/><circle cx="20" cy="20" r="6.6"/><rect x="30" y="18.7" width="1.8" height="2.6" rx="0.6"/><path d="M20 20 L16.9 18.2 M20 20 L24.3 17.5"/>' +
    `<g fill="currentColor" stroke="none"><circle cx="20" cy="20" r="0.7"/>${BEZEL_STONES}</g>`,
};

/** Inline SVG drawing for a category. Safe to inject: built only from constants. */
export function jewelryArt(category: Category, className = '', strokeWidth = 1.2): string {
  return `<svg class="${className}" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ART[category]}</svg>`;
}
