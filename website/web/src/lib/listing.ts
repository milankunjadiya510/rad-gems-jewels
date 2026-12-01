import { emptyState, pageCount, pageSlice, sortStones } from './filters';
import { forSale, getStones } from './stones';
import { withBase } from './url';

/** Server-rendered listing page: newest stones first, 24 per page. */
export function listingPage(page: number) {
  const all = sortStones(forSale(getStones()), emptyState().sort);
  return { stones: pageSlice(all, page), page, pages: pageCount(all.length), total: all.length };
}

export const breadcrumbJsonLd = (items: Array<[string, string]>, origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: new URL(withBase(path), origin).href,
  })),
});
