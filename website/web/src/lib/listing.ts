import { emptyState, pageCount, pageSlice, sortStones } from './filters';
import { forSale, getStones } from './stones';
import { withBase } from './url';

/** Server-rendered listing page: newest stones first, 24 per page. */
export function listingPage(page: number) {
  const all = sortStones(forSale(getStones()), emptyState().sort);
  return { stones: pageSlice(all, page), page, pages: pageCount(all.length), total: all.length };
}

/** The main markets (ISO codes), for shipping and return structured data. Shipping is worldwide. */
export const MARKET_COUNTRIES = ['IN', 'US', 'GB', 'AU', 'IT', 'JP', 'AE', 'HK'];

/** The organization's id, shared by the home page Organization and every Offer's seller. */
export const organizationId = (origin: string): string => `${new URL(withBase('/'), origin).href}#organization`;

/**
 * Return policy (confirmed 3 December 2026): refund or exchange within 10 business days of
 * delivery, return shipping paid by us. Structured data can't say "business days" or "for a valid
 * reason", so it states 10 days, which never overstates the window.
 */
export const returnPolicyJsonLd = (origin: string) => ({
  '@type': 'MerchantReturnPolicy',
  applicableCountry: MARKET_COUNTRIES,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 10,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
  merchantReturnLink: new URL(withBase('/policies/returns/'), origin).href,
});

/**
 * What every Offer carries: free insured shipping (confirmed 1 December 2026), the return policy,
 * and the seller. Delivery times are confirmed per quote, so no deliveryTime is given.
 */
export const offerTermsJsonLd = (origin: string, brand: string) => ({
  shippingDetails: {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
    shippingDestination: MARKET_COUNTRIES.map((addressCountry) => ({ '@type': 'DefinedRegion', addressCountry })),
  },
  hasMerchantReturnPolicy: returnPolicyJsonLd(origin),
  seller: { '@type': 'Organization', '@id': organizationId(origin), name: brand },
});

export const breadcrumbJsonLd =(items: Array<[string, string]>, origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: new URL(withBase(path), origin).href,
  })),
});
