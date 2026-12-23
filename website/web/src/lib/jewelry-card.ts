// Shared by server pages and the browser Shortlist. Import only types from jewelry.ts here,
// so the browser never loads the catalog.
import type { Category } from './jewelry';
import { jewelryArt } from './jewelry-art';
import { productPhoto, productPhotoHtml, PHOTO_TAG } from './product-photo';
import { esc, heartButton, priceHtml } from './render';
import { SHAPE_LABELS } from './shapes';

/** Prefix for designs kept in the same shortlist as stones. */
export const JEWELRY_PREFIX = 'j:';

export interface JewelryCardData {
  code: string;
  name: string;
  /** Includes the base folder. */
  path: string;
  category: Category;
  categories: Category[];
  categoryLabel: string;
  kind: string;
  metal: 'gold' | 'silver';
  /** US$. */
  price: number;
  order: number;
  isNew: boolean;
  ready: boolean;
  carat: number;
  shape: string;
  colors?: string;
  swatches?: string[];
  metalShort?: string;
  /** Lower-case words matched by the list's search box. */
  search?: string;
}

export function jewelryCardHtml(d: JewelryCardData, headingLevel: 'h2' | 'h3' = 'h3'): string {
  const h = headingLevel;
  return `<article class="stone-card is-jewel" data-item data-category="${d.categories.join(' ')}" data-metal="${d.metal}" data-price="${d.price}" data-order="${d.order}" data-new="${d.isNew}" data-ready="${d.ready}" data-carat="${d.carat}" data-shape="${esc(d.shape)}" data-search="${esc(d.search ?? '')}">
  <a class="stone-media" href="${d.path}" tabindex="-1" aria-hidden="true">${productPhotoHtml('jewelry', d.code, 'card') || jewelryArt(d.category, 'stone-art')}${productPhoto('jewelry', d.code) === 'catalog' ? PHOTO_TAG : ''}<span class="badge${d.ready ? ' is-ready' : ''}">${d.ready ? 'Ready to ship' : 'Made to order'}</span>${d.isNew ? '<span class="badge badge-new">New</span>' : ''}</a>
  <div class="stone-body">
    <div class="stone-head">
      <${h} class="stone-title"><a href="${d.path}">${esc(d.name)}</a></${h}>
      ${heartButton(JEWELRY_PREFIX + d.code, `${d.code} ${d.name}`)}
    </div>
    <p class="stone-kind">${esc(d.kind)}</p>
    ${d.colors ? `<p class="stone-colors">${(d.swatches ?? []).map((c) => `<span class="gold-dot gold-dot-${esc(c)}" aria-hidden="true"></span>`).join('')}${esc(d.colors)}</p>` : ''}
    <p class="stone-price">${priceHtml(d.price)}</p>
    <dl class="stone-grades">${d.metalShort ? `<div><dt>Metal</dt><dd>${esc(d.metalShort)}</dd></div>` : ''}${d.shape ? `<div><dt>Center</dt><dd>${esc(SHAPE_LABELS[d.shape as keyof typeof SHAPE_LABELS] ?? d.shape)}</dd></div>` : ''}<div><dt>Stones</dt><dd>${d.carat.toFixed(2)} ct</dd></div></dl>
    <div class="jw-foot">
      <span class="stone-meta">${esc(d.categoryLabel)} · ${esc(d.code)}</span>
      <span class="card-cta" aria-hidden="true">View design <span class="arrow">→</span></span>
    </div>
  </div>
</article>`;
}
