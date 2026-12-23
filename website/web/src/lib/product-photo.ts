// Safe in the browser. "catalog" pictures always carry "Representative image"; "photo" is the item.
import photos from '../data/product-photos.json';
import { withBase } from './url';

export type PhotoKind = 'stones' | 'jewelry';
const list = photos as Record<string, string>;

/** Anything but "photo" counts as catalog, so a picture never loses its label by mistake. */
export const productPhoto = (kind: PhotoKind, id: string): 'catalog' | 'photo' | null => {
  const value = list[`${kind}/${id}`];
  return value ? (value === 'photo' ? 'photo' : 'catalog') : null;
};

const src = (kind: PhotoKind, id: string, width: 480 | 720 | 1024): string =>
  withBase(`/images/products/${kind}/${encodeURIComponent(id)}${width === 1024 ? '' : `-${width}`}.webp`);

/** Empty alt: the link is hidden from screen readers and the page caption describes it. */
export function productPhotoHtml(kind: PhotoKind, id: string, use: 'card' | 'page'): string {
  if (!productPhoto(kind, id)) return '';
  const small = src(kind, id, 480);
  const medium = src(kind, id, 720);
  const large = src(kind, id, 1024);
  // Phones: card width is the screen less 2.5rem margins.
  const sizes = use === 'card' ? '(min-width: 1024px) 300px, (min-width: 640px) 45vw, calc(100vw - 2.5rem)' : '(min-width: 1024px) 600px, calc(100vw - 2.5rem)';
  const load = use === 'page' ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img class="product-photo" src="${use === 'card' ? small : large}" srcset="${small} 480w, ${medium} 720w, ${large} 1024w" sizes="${sizes}" width="1024" height="1024" alt="" ${load} decoding="async">`;
}

export const PHOTO_TAG = '<span class="photo-tag">Representative image</span>';
