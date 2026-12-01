// Trade inquiry for jewelers and traders: builds the plain-text message shared by WhatsApp,
// email and the on-page preview. Wording rule: every "diamond" needs "laboratory-grown" before it.

export interface TradeInquiry {
  /** What the buyer wants: loose stones, jewelry made to their design, or both. */
  interest: string;
  businessType: string;
  business?: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  shapes?: string;
  sizes?: string;
  volume?: string;
  message?: string;
}

const clean = (v?: string) => v?.trim() || undefined;

export function tradeMessage(input: TradeInquiry): string {
  const name = clean(input.name);
  const business = clean(input.business);
  const country = clean(input.country);
  // "Anna from Gemco", "Anna", "Gemco", or nobody named.
  const who = name ? (business ? `${name} from ${business}` : name) : business;
  const role = `a ${input.businessType.trim()}${country ? ` in ${country}` : ''}`;
  const lines = [
    `Hello, I'm ${who ? `${who}, ${role}` : role}. I'm interested in ${input.interest.trim()}.`,
  ];
  if (clean(input.shapes)) lines.push(`Shapes: ${clean(input.shapes)}`);
  if (clean(input.sizes)) lines.push(`Sizes and grades: ${clean(input.sizes)}`);
  if (clean(input.volume)) lines.push(`Expected volume: ${clean(input.volume)}`);
  if (clean(input.message)) lines.push(`Details: ${clean(input.message)}`);
  lines.push('Please send your trade prices and current stock list.');
  if (clean(input.email)) lines.push(`My email: ${clean(input.email)}`);
  if (clean(input.phone)) lines.push(`My phone or WhatsApp: ${clean(input.phone)}`);
  return lines.join('\n');
}

export const tradeSubject = (input: TradeInquiry): string =>
  `Trade inquiry${clean(input.business) ? `: ${clean(input.business)}` : ''} (${input.interest.trim()})`;
