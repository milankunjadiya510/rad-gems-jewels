// Wording rule: every "diamond" needs "laboratory-grown" directly before it.

export interface CustomBrief {
  piece: string;
  metal: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  /** Stock number, e.g. "D-10234". */
  stone?: string;
  stoneSize?: string;
  size?: string;
  budget?: string;
  date?: string;
  idea?: string;
}

const clean = (v?: string) => v?.trim() || undefined;

/** So the message never claims a piece or metal the buyer didn't pick. */
export const BRIEF_FALLBACK = {
  piece: 'piece of jewelry',
  metal: "a metal I'd like your advice on",
} as const;

/** Anything other than a stock number in the stone field is a description. */
export const STOCK_NUMBER = /^[A-Z]{1,2}-?\d{3,6}$/i;

export function customMessage(input: CustomBrief): string {
  const name = clean(input.name);
  const country = clean(input.country);
  const stone = clean(input.stone);
  const intro = name
    ? `Hello, I'm ${name}${country ? ` from ${country}` : ''}.`
    : country
      ? `Hello, I'm writing from ${country}.`
      : 'Hello.';
  const lines = [`${intro} I'd like a custom ${input.piece.trim()} in ${input.metal.trim()}.`];
  // Keep both: a pre-filled stock stone and a description of another.
  const stoneSize = clean(input.stoneSize);
  if (stone) lines.push(`Center stone: laboratory-grown diamond ${stone} from your stock.`);
  if (stoneSize) lines.push(stone ? `Or a stone like: ${stoneSize}.` : `Center stone: ${stoneSize}.`);
  if (clean(input.size)) lines.push(`Size: ${clean(input.size)}`);
  if (clean(input.budget)) lines.push(`Budget: ${clean(input.budget)}`);
  if (clean(input.date)) lines.push(`Needed by: ${clean(input.date)}`);
  lines.push(clean(input.idea) ? `My idea: ${clean(input.idea)}` : 'I will send reference images in this chat.');
  if (clean(input.email)) lines.push(`My email: ${clean(input.email)}`);
  if (clean(input.phone)) lines.push(`My phone or WhatsApp: ${clean(input.phone)}`);
  return lines.join('\n');
}

export const customSubject = (input: CustomBrief): string =>
  `Custom design: ${input.piece.trim()}${clean(input.stone) ? `, stone ${clean(input.stone)}` : ''}`;
