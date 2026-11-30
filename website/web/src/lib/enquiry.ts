import { site } from '../config/site';
import { caratText, shapeLabel, type Stone } from './stones';

/** Most phones and mail apps handle messages up to about this many stones in one link. */
export const MAX_STONES_PER_MESSAGE = 20;

export const whatsappLink = (text: string): string =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const emailLink = (subject: string, body: string): string =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** One line that identifies a stone exactly: stock number, grades and certificate. */
export function stoneLine(s: Stone): string {
  return `${s.id}: ${caratText(s.carat)} ct ${shapeLabel(s.shape).toLowerCase()} laboratory-grown diamond, ${s.colour}, ${s.clarity}, ${s.lab} ${s.reportNo}`;
}

export function stoneMessage(s: Stone, pageUrl: string, trade = false): string {
  return trade
    ? `Hello, I'm a jeweler. Please send your trade price for ${stoneLine(s)}.\n${pageUrl}`
    : `Hello, I'd like to know more about ${stoneLine(s)}.\n${pageUrl}`;
}

export function listMessage(stones: Stone[], trade = false): string {
  const lines = stones.map((s) => `• ${stoneLine(s)}`).join('\n');
  return trade
    ? `Hello, I'm a jeweler. Please quote your trade prices for these stones:\n${lines}`
    : `Hello, I'd like to know more about these stones:\n${lines}`;
}

export const listSubject = (stones: Stone[]): string =>
  stones.length === 1 ? `Inquiry: ${stones[0].id}` : `Inquiry about ${stones.length} laboratory-grown diamonds`;

export const generalMessage = 'Hello, I have a question about your laboratory-grown diamonds.';
