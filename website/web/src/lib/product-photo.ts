// Product pictures (stones and jewelry designs). Safe in the browser: the list is a small JSON file
// written by scripts/product-photos.mjs. "catalog" pictures show the product's details but not the
// item itself, so the pages always label them "Representative image"; "photo" is a real photograph
// of the exact stone or piece.
import photos from '../data/product-photos.json';
import { withBase } from './url';

export type PhotoKind = 'stones' | 'jewelry';
const list = photos as Record<string, string>;

/**
 * 'catalog', 'photo', or null when the product has no picture yet (the line drawing is shown).
 * Any value other than "photo" counts as a catalog picture, so a picture never loses its label by mistake.
 */
export const productPhoto = (kind: PhotoKind, id: string): 'catalog' | 'photo' | null => {
  const value = list[`${kind}/${id}`];
  return value ? (value === 'photo' ? 'photo' : 'catalog') : null;
};

const src = (kind: PhotoKind, id: string, small: boolean): string =>
  withBase(`/images/products/${kind}/${encodeURIComponent(id)}${small ? '-480' : ''}.webp`);

/**
 * The picture as an <img>, or '' when there is none. Cards pass `card`; the product page passes
 * `page`, which loads at once. The picture sits inside a link hidden from screen readers, so it has
 * an empty alt; the page's own caption says what it shows.
 */
export function productPhotoHtml(kind: PhotoKind, id: string, use: 'card' | 'page'): string {
  if (!productPhoto(kind, id)) return '';
  const small = src(kind, id, true);
  const large = src(kind, id, false);
  const sizes = use === 'card' ? '(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw' : '(min-width: 1024px) 600px, 100vw';
  const load = use === 'page' ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img class="product-photo" src="${use === 'card' ? small : large}" srcset="${small} 480w, ${large} 1024w" sizes="${sizes}" width="1024" height="1024" alt="" ${load} decoding="async">`;
}

/** The small label on a catalog picture. */
export const PHOTO_TAG = '<span class="photo-tag">Representative image</span>';
