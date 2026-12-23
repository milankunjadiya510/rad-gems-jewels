import { site } from '../config/site';
import { caratText, isCertified, shapeLabel, type Stone } from './stones';

/** Phones and mail apps handle about this many stones in one link. */
export const MAX_STONES_PER_MESSAGE = 20;

export const whatsappLink = (text: string): string =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const emailLink = (subject: string, body: string): string =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export function stoneLine(s: Stone): string {
  const cert = isCertified(s) ? `IGI ${s.reportNo}` : 'our grading, no IGI report yet';
  return `${s.id}: ${caratText(s.carat)} ct ${shapeLabel(s.shape).toLowerCase()} laboratory-grown diamond, ${s.colour}, ${s.clarity}, ${cert}`;
}

export const igiRequestMessage = (s: Stone, pageUrl: string): string =>
  `Hello, I'd like ${stoneLine(s)}, with an IGI report. Please tell me the dispatch date with certification.\n${pageUrl}`;

/** Videos are not shown on the site yet, so they are sent on request. */
export const videoMessage = (s: Stone, pageUrl: string): string =>
  `Hello, please send me the 360° video of ${stoneLine(s)}.\n${pageUrl}`;

export const photoMessage = (what: string, pageUrl: string): string =>
  `Hello, please send me photos or a video of ${what}.
${pageUrl}`;

export const settingMessage = (s: Stone, pageUrl: string): string =>
  `Hello, I'd like ${stoneLine(s)} set in jewelry. Please suggest designs and prices.\n${pageUrl}`;

export const listedPrice = (usd: number): string => `US$${usd.toLocaleString('en-US')}`;

/** Buyer fills in their country, so the first reply can quote delivery and duties. */
export const COUNTRY_LINE = 'My country: ';

export function stoneMessage(s: Stone, pageUrl: string, trade = false): string {
  if (trade) return `Hello, I'm a jeweler. Please send your trade price for ${stoneLine(s)}.\n${COUNTRY_LINE}\n${pageUrl}`;
  const price = s.priceUsd === null ? '' : `, listed at ${listedPrice(s.priceUsd)}`;
  const confirm = s.priceUsd === null ? 'the price, whether it is available and the delivery date' : 'that it is available and the delivery date';
  return `Hello, I'm interested in ${stoneLine(s)}${price}.\n${COUNTRY_LINE}\nPlease confirm ${confirm}.\n${pageUrl}`;
}

export function listMessage(stones: Stone[], trade = false): string {
  const lines = stones.map((s) => `• ${stoneLine(s)}${s.priceUsd === null ? '' : `, ${listedPrice(s.priceUsd)}`}`).join('\n');
  return trade
    ? `Hello, I'm a jeweler. Please quote your trade prices for these stones:\n${lines}\n${COUNTRY_LINE}`
    : `Hello, I'd like to know more about these stones:\n${lines}\n${COUNTRY_LINE}`;
}

export const liveVideoMessage = (what: string, pageUrl: string): string =>
  `Hello, could you show me ${what} on a live video call? Please suggest a time.\n${pageUrl}`;

export const holdMessage = (s: Stone, pageUrl: string): string =>
  `Hello, please hold ${stoneLine(s)} for me for ${site.holdTime} while I decide.\n${pageUrl}`;

export const listSubject = (stones: Stone[]): string =>
  stones.length === 1 ? `Inquiry: ${stones[0].id}` : `Inquiry about ${stones.length} laboratory-grown diamonds`;

export interface DesignLine {
  code: string;
  name: string;
  /** For example "18K gold with laboratory-grown diamonds (CVD)". */
  kind: string;
}

/** The shortlist doesn't record ring sizes or gold colors, so jewelry asks for them. */
export function shortlistMessage(stones: Stone[], designs: DesignLine[], trade = false): string {
  if (!designs.length) return listMessage(stones, trade);
  const lines = [
    ...stones.map((s) => `• ${stoneLine(s)}`),
    ...designs.map((d) => `• ${d.code} ${d.name}, ${d.kind}`),
  ].join('\n');
  const intro = trade ? "Hello, I'm a jeweler. Please quote your trade prices for:" : "Hello, I'd like to know more about:";
  return `${intro}\n${lines}\nFor the jewelry, please confirm the sizes and metal colors with me.\n${COUNTRY_LINE}`;
}

export function shortlistSubject(stones: Stone[], designs: DesignLine[]): string {
  if (!designs.length) return listSubject(stones);
  if (!stones.length && designs.length === 1) return `Inquiry: ${designs[0].code} ${designs[0].name}`;
  return `Inquiry about ${stones.length + designs.length} items`;
}

export const generalMessage = 'Hello, I have a question about your laboratory-grown diamonds.';
