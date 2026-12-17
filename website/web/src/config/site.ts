// Business details shown across the site.
// Values in [brackets] are placeholders until the business confirms them.
export const site = {
  brand: 'RAD Gems & Jewels',
  /** Shown wherever the brand name appears (brand guide wording rule). Part of the logo lockup. */
  descriptor: 'Laboratory-grown diamonds',
  tagline: 'From seed to light.',
  /**
   * Heritage line for the home page and footer. The 40 years are the families' cutting and
   * polishing in Surat: never suggest 40 years of laboratory-grown diamonds.
   */
  heritage: '40 years of cutting and polishing in Surat.',
  legalName: '[Legal company name]',
  address: '[Office address], Surat, Gujarat, India',
  gstin: '[GSTIN]',
  iec: '[IEC number]',
  // WhatsApp number in full international format, digits only (no +, spaces or dashes).
  whatsapp: '918758150553',
  /** The same number, for calls. Shown as written here; links use the WhatsApp digits above. */
  phone: '+91 87581 50553',
  email: 'milankunjadiya4301@gmail.com',
  /** Confirmed 1 December 2026. */
  hours: 'Monday to Saturday, 9 a.m. to 7 p.m. India time (IST)',
  replyTime: 'within 4 business hours',
  /** Typical making time for made-to-order jewelry (confirmed 1 December 2026). */
  makingTime: 'typically 15 to 20 business days (some pieces in 5, some up to 25)',
  /** Ready-to-ship pieces and loose stones: dispatch after payment is confirmed (confirmed 1 December 2026). */
  dispatchTime: '2 to 3 business days',
  /** Refund or exchange of diamonds and jewelry, for a valid and acceptable reason (confirmed 3 December 2026). */
  returnWindow: '10 business days',
  /** How long we hold a stone for a buyer who asks (confirmed 8 December 2026). */
  holdTime: '48 hours',
  /** We show a stone or piece on a live WhatsApp video call, on request (confirmed 8 December 2026). */
  liveVideoCall: true,
  /**
   * Buyback, as a percentage of the laboratory-grown diamond value on the invoice, for example 70.
   * Not confirmed yet: while it is null the site hides the buyback figure (decided 8 December 2026).
   */
  buybackPercent: null as number | null,
  /**
   * GST that buyers in India pay on top of the price, as written, for example "3%". Not confirmed
   * yet: while it is null the site says only that GST is added (decided 8 December 2026).
   */
  gstRate: null as string | null,
  /**
   * Accepted after the order details are confirmed with the customer on WhatsApp and email.
   * International buyers: PayPal or Payoneer (confirmed 1 December 2026). Buyers in India:
   * Razorpay or bank transfer.
   */
  paymentMethods: {
    international: ['PayPal', 'Payoneer'],
    india: ['Razorpay', 'bank transfer'],
  },
  /** Grievance officer required by India's Consumer Protection (E-Commerce) Rules, 2020. */
  grievanceOfficer: '[Grievance officer name]',
  // Pages carry "noindex" until launch, because the stock is sample data (no visible banner).
  preview: import.meta.env.PUBLIC_PREVIEW !== 'false',
  /**
   * Which build this is: the commit it was built from (PUBLIC_SITE_VERSION, set by the deploy
   * workflow) and the build date, so a reviewer can tell at a glance whether a page is current.
   */
  version: `${(import.meta.env.PUBLIC_SITE_VERSION || 'local').slice(0, 7)} · built ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
  /**
   * Cloudflare Web Analytics site token (the build variable PUBLIC_CF_ANALYTICS_TOKEN). Empty means no
   * analytics: no beacon is loaded and the privacy policy says so. It counts visits without cookies.
   */
  analyticsToken: (import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN ?? '') as string,
} as const;

export type CurrencyCode = 'USD' | 'INR' | 'GBP' | 'EUR' | 'AUD' | 'JPY' | 'AED' | 'HKD';

export interface Currency {
  code: CurrencyCode;
  label: string;
  locale: string;
  /** Units of this currency per 1 US$. SAMPLE rates: replace with a daily rate feed before launch. */
  rate: number;
}

// Prices are set in US$. Other currencies are approximate conversions for display only.
// The site text is American English, but prices use the en-GB format on purpose: it writes
// "US$1,250" rather than "$1,250", so buyers in Australia and Hong Kong can't mistake the currency.
export const currencies: Currency[] = [
  { code: 'USD', label: 'US$ US dollar', locale: 'en-GB', rate: 1 },
  { code: 'INR', label: '₹ Indian rupee', locale: 'en-IN', rate: 89 },
  { code: 'GBP', label: '£ British pound', locale: 'en-GB', rate: 0.79 },
  { code: 'EUR', label: '€ Euro', locale: 'en-IE', rate: 0.92 },
  { code: 'AUD', label: 'A$ Australian dollar', locale: 'en-GB', rate: 1.52 },
  { code: 'JPY', label: '¥ Japanese yen', locale: 'en-GB', rate: 150 },
  { code: 'AED', label: 'AED UAE dirham', locale: 'en-GB', rate: 3.6725 },
  { code: 'HKD', label: 'HK$ Hong Kong dollar', locale: 'en-GB', rate: 7.8 },
];

export const nav = [
  { href: '/laboratory-grown-diamonds/', label: 'Laboratory-grown diamonds' },
  { href: '/jewelry/', label: 'Jewelry' },
  { href: '/custom-design/', label: 'Custom design' },
  { href: '/for-jewelers/', label: 'For jewelers' },
  { href: '/learn/', label: 'Learn' },
  { href: '/about/', label: 'About' },
] as const;
