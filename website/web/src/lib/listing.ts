import { site } from '../config/site';
import { emptyState, pageCount, pageSlice, sortStones } from './filters';
import { confirmedValue } from './format';
import { forSale, getStones } from './stones';
import { withBase } from './url';

/** Server-rendered listing page: newest stones first, 24 per page. */
export function listingPage(page: number) {
  const all = sortStones(forSale(getStones()), emptyState().sort);
  return { stones: pageSlice(all, page), page, pages: pageCount(all.length), total: all.length };
}

/** Main markets (ISO codes) for structured data; shipping is worldwide. */
export const MARKET_COUNTRIES = ['IN', 'US', 'GB', 'AU', 'IT', 'JP', 'AE', 'HK'];

/** Shared by the home page Organization and every Offer's seller. */
export const organizationId = (origin: string): string => `${new URL(withBase('/'), origin).href}#organization`;

/** The one business entity, emitted on every page by Base; other nodes point to its @id. */
export function organizationJsonLd(origin: string) {
  const home = new URL(withBase('/'), origin).href;
  const legalName = confirmedValue(site.legalName);
  const taxID = confirmedValue(site.gstin);
  return {
    '@context': 'https://schema.org',
    // OnlineStore is a kind of Organization; it carries the return policy for every product.
    '@type': 'OnlineStore',
    '@id': organizationId(origin),
    name: site.brand,
    ...(legalName ? { legalName } : {}),
    ...(taxID ? { taxID } : {}),
    description: `${site.descriptor} (CVD), cut and polished in Surat, India, and gold and silver jewelry set with them.`,
    slogan: site.tagline,
    url: home,
    logo: new URL(withBase('/logo-512.png'), origin).href,
    image: new URL(withBase('/og-image.png'), origin).href,
    email: site.email,
    telephone: `+${site.whatsapp}`,
    address: site.postalAddress,
    areaServed: 'Worldwide',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales and customer service',
      telephone: `+${site.whatsapp}`,
      email: site.email,
      areaServed: 'Worldwide',
      availableLanguage: ['English'],
    },
    hasMerchantReturnPolicy: returnPolicyJsonLd(origin),
  };
}

/** Reference to the organization node. */
export const organizationRef = (origin: string) => ({ '@id': organizationId(origin) });

/** The policy says 10 business days; schema can't, so 10 days never overstates it. */
export const returnPolicyJsonLd = (origin: string) => ({
  '@type': 'MerchantReturnPolicy',
  applicableCountry: MARKET_COUNTRIES,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 10,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
  merchantReturnLink: new URL(withBase('/policies/returns/'), origin).href,
});

/** Offer terms. No deliveryTime: delivery is confirmed per quote. */
export const offerTermsJsonLd = (origin: string, brand: string) => ({
  shippingDetails: {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
    shippingDestination: MARKET_COUNTRIES.map((addressCountry) => ({ '@type': 'DefinedRegion', addressCountry })),
  },
  hasMerchantReturnPolicy: returnPolicyJsonLd(origin),
  seller: { '@type': 'Organization', '@id': organizationId(origin), name: brand },
});

/** Plain-text questions and answers shown on the page. */
export const faqJsonLd = (faqs: Array<[string, string]>) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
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
