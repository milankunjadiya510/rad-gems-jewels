// Jewelry card markup, shared by the server (listing, category and design pages) and the browser
// (the Shortlist page, which reads /jewelry/jewelry.json). One function, so they always match.
// Only a type is imported from jewelry.ts, so the browser never loads the catalog itself.
import type { Category } from './jewelry';
import { jewelryArt } from './jewelry-art';
import { esc, heartButton, priceHtml } from './render';

/** Designs are kept in the same shortlist as stones, with this in front of the design code. */
export const JEWELRY_PREFIX = 'j:';

/** What a card (and a shortlist message) needs to know about a design. */
export interface JewelryCardData {
  code: string;
  name: string;
  /** Page address, with the base folder. */
  path: string;
  category: Category;
  /** The main category and any it is also listed in, for the jewelry list's category filter. */
  categories: Category[];
  categoryLabel: string;
  /** For example "18K gold with laboratory-grown diamonds (CVD)". */
  kind: string;
  metal: 'gold' | 'silver';
  /** US$. */
  price: number;
  order: number;
  isNew: boolean;
  ready: boolean;
  /** Total weight of the stones. */
  carat: number;
  /** Center stone shape, or '' when the design has none. */
  shape: string;
  /** "In yellow, white or rose gold" when a gold design comes in more than one color, else ''. */
  colors?: string;
  /** Lower-case words the jewelry list's search box matches: name, code, category, metal, shape. */
  search?: string;
}

export function jewelryCardHtml(d: JewelryCardData, headingLevel: 'h2' | 'h3' = 'h3'): string {
  const h = headingLevel;
  return `<article class="stone-card" data-item data-category="${d.categories.join(' ')}" data-metal="${d.metal}" data-price="${d.price}" data-order="${d.order}" data-new="${d.isNew}" data-ready="${d.ready}" data-carat="${d.carat}" data-shape="${esc(d.shape)}" data-search="${esc(d.search ?? '')}">
  <a class="stone-media" href="${d.path}" tabindex="-1" aria-hidden="true">${jewelryArt(d.category, 'stone-art')}<span class="badge">${d.ready ? 'Ready to ship' : 'Made to order'}</span>${d.isNew ? '<span class="badge badge-new">New</span>' : ''}</a>
  <div class="stone-body">
    <div class="stone-head">
      <${h} class="stone-title"><a href="${d.path}">${esc(d.name)}</a></${h}>
      ${heartButton(JEWELRY_PREFIX + d.code, `${d.code} ${d.name}`)}
    </div>
    <p class="stone-kind">${esc(d.kind)}</p>
    ${d.colors ? `<p class="stone-colors">${esc(d.colors)}</p>` : ''}
    <p class="stone-price">${priceHtml(d.price)}</p>
    <p class="stone-meta">${esc(d.categoryLabel)} · ${d.carat.toFixed(2)} ct total · ${esc(d.code)}</p>
    <span class="card-cta" aria-hidden="true">View design <span class="arrow">→</span></span>
  </div>
</article>`;
}
