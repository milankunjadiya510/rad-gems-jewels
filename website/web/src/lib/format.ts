import { currencies, site, type Currency, type CurrencyCode } from '../config/site';

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: Currency): Intl.NumberFormat {
  let f = formatters.get(currency.code);
  if (!f) {
    f = new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      maximumFractionDigits: 0,
    });
    formatters.set(currency.code, f);
  }
  return f;
}

export const findCurrency = (code: string | null | undefined): Currency =>
  currencies.find((c) => c.code === code) ?? currencies[0];

/** Formats a US$ amount in the chosen currency. Non-US$ amounts are approximate. */
export function money(usd: number, code: CurrencyCode | string = 'USD'): string {
  const currency = findCurrency(code);
  return formatter(currency).format(usd * currency.rate);
}

export const isApprox = (code: string): boolean => code !== 'USD';

/** ["a", "b", "c"] becomes "a, b or c". */
export const orList = (items: readonly string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;

/** A business detail from site.ts, or null while it is still a [placeholder]. */
export const confirmedValue = (value: string): string | null => (value.includes('[') ? null : value);

/** "Buyers in India pay GST on top of the price, at 3%." The rate is left out until it is confirmed. */
export const gstSentence = (on = 'on top of the price'): string =>
  `Buyers in India pay GST ${on}${site.gstRate ? `, at ${site.gstRate}` : ''}.`;

/** "PayPal or Payoneer (Razorpay or bank transfer for buyers in India)". */
export const paymentText = (): string =>
  `${orList(site.paymentMethods.international)} (${orList(site.paymentMethods.india)} for buyers in India)`;
