// Business details shown across the site. Values in [brackets] are placeholders.
export const site = {
  brand: 'RAD Gems & Jewels',
  /** Shown wherever the brand name appears (brand guide rule). */
  descriptor: 'Laboratory-grown diamonds',
  tagline: 'From seed to light.',
  /** 40 years of cutting and polishing in Surat: never 40 years of laboratory-grown diamonds. */
  heritage: '40 years of cutting and polishing in Surat.',
  /** Trade name on the GST registration; the owner's personal name is not shown. */
  legalName: 'RAD Exports',
  /** Visits by appointment; there is no showroom. */
  address: 'B-59, Ashwin Society 3, Khodiyar Nagar Road, Varachha, Surat 395006, Gujarat, India',
  postalAddress: {
    '@type': 'PostalAddress',
    streetAddress: 'B-59, Ashwin Society 3, Khodiyar Nagar Road, Varachha',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395006',
    addressCountry: 'IN',
  },
  gstin: '24GXIPD0275H1ZM',
  /** Not issued yet: while in [brackets] it is left off every page. */
  iec: '[IEC number]',
  // Digits only, international format (no +, spaces or dashes).
  whatsapp: '918758150553',
  /** Shown as written; links use the WhatsApp digits. */
  phone: '+91 87581 50553',
  email: 'hello@radgemsjewels.com',
  hours: 'Every day, 9 a.m. to 7 p.m. India time (IST)',
  replyTime: 'within 4 hours, 9 a.m.–7 p.m. IST',
  replyNight: 'Messages sent overnight are answered by 1 p.m. IST.',
  makingTime: 'typically 15 to 20 business days (some pieces in 5, some up to 25)',
  dispatchTime: '2 to 3 business days',
  returnWindow: '10 business days',
  holdTime: '48 hours',
  liveVideoCall: true,
  /** GST for buyers in India: loose stones (HSN 7104) and finished jewelry (HSN 7113). Exports carry no GST. */
  gstRates: { stones: '1.5%', jewelry: '3%' },
  paymentMethods: {
    international: ['PayPal', 'Payoneer'],
    india: ['Razorpay', 'bank transfer'],
  },
  /** Required by India's Consumer Protection (E-Commerce) Rules, 2020. */
  grievanceOfficer: 'Milan Kunjadiya',
  // Pages carry "noindex" until launch (no visible banner).
  preview: import.meta.env.PUBLIC_PREVIEW !== 'false',
  /** Commit and build date, so a reviewer can tell whether a page is current. */
  version: `${(import.meta.env.PUBLIC_SITE_VERSION || 'local').slice(0, 7)} · built ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
  /** Cloudflare Web Analytics token. Empty means no beacon; the privacy policy says so. */
  analyticsToken: (import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN ?? '') as string,
  /** Cloudflare adds its beacon on the live domain; the privacy policy describes it. */
  analyticsOn: true,
  /** Loads only on the live domain after the visitor accepts cookies. Empty turns it off. */
  googleTagId: 'GTM-MFZJ3JMP',
} as const;

export type CurrencyCode = 'USD' | 'INR' | 'GBP' | 'EUR' | 'AUD' | 'JPY' | 'AED' | 'HKD';

export interface Currency {
  code: CurrencyCode;
  label: string;
  locale: string;
  /** Units per 1 US$. Fallback only: the live site loads the daily rates (/api/rates); AED is pegged. */
  rate: number;
}

// Prices are in US$; en-GB format on purpose so "US$1,250" is never mistaken for A$ or HK$.
export const currencies: Currency[] = [
  { code: 'USD', label: 'US$ US dollar', locale: 'en-GB', rate: 1 },
  { code: 'INR', label: '₹ Indian rupee', locale: 'en-IN', rate: 92.8 },
  { code: 'GBP', label: '£ British pound', locale: 'en-GB', rate: 0.782 },
  { code: 'EUR', label: '€ Euro', locale: 'en-IE', rate: 0.935 },
  { code: 'AUD', label: 'A$ Australian dollar', locale: 'en-GB', rate: 1.54 },
  { code: 'JPY', label: '¥ Japanese yen', locale: 'en-GB', rate: 161.7 },
  { code: 'AED', label: 'AED UAE dirham', locale: 'en-GB', rate: 3.6725 },
  { code: 'HKD', label: 'HK$ Hong Kong dollar', locale: 'en-GB', rate: 7.834 },
];

export const nav = [
  { href: '/laboratory-grown-diamonds/', label: 'Laboratory-grown diamonds' },
  { href: '/jewelry/', label: 'Jewelry' },
  { href: '/custom-design/', label: 'Custom design' },
  { href: '/for-jewelers/', label: 'For jewelers' },
  { href: '/learn/', label: 'Learn' },
  { href: '/about/', label: 'About' },
] as const;
