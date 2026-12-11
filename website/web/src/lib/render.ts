// HTML for stone cards and table rows. Used by the server-rendered pages AND by the
// in-browser search, so both always show the same markup.
import { stoneMessage, whatsappLink } from './enquiry';
import { money } from './format';
import { productPhoto, productPhotoHtml, SAMPLE_TAG } from './product-photo';
import { shapeSvg } from './shapes';
import { withBase } from './url';
import {
  caratText,
  certificateShort,
  finishShort,
  isCertified,
  measurementsText,
  pricePerCarat,
  shapeLabel,
  stoneName,
  stonePath,
  stoneShortName,
  treatmentShort,
  verifyUrl,
  type Stone,
} from './stones';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value: string | number): string => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** A price that the currency switcher can convert. Prices are set in US$. */
export function priceHtml(usd: number | null, className = ''): string {
  if (usd === null) return `<span class="${className}">Price on request</span>`;
  return `<span class="${className}" data-usd="${usd}">${esc(money(usd, 'USD'))}</span>`;
}

const heartIcon =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.5 0 5.7 3.5 4.4 6.9-1.8 4.5-9.3 9.1-9.3 9.1Z"/></svg>';

/**
 * Heart that saves an item to the shortlist. `id` is what is stored (a stock number, or "j:" and a
 * design code for jewelry); `name` is how the toast and label name it.
 */
export function heartButton(id: string, name: string, extraClass = ''): string {
  return `<button type="button" class="needs-js save-btn js-save ${extraClass}" data-id="${esc(id)}" data-name="${esc(name)}" aria-pressed="false" aria-label="Save ${esc(name)} to your shortlist">${heartIcon}</button>`;
}

export const saveButton = (s: Stone, extraClass = ''): string => heartButton(s.id, s.id, extraClass);

const compareIcon =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>';

/** Adds the stone to /compare/ (up to four). Needs JavaScript, like the heart. */
export function compareButton(s: Stone, extraClass = ''): string {
  return `<button type="button" class="needs-js save-btn compare-btn js-compare ${extraClass}" data-id="${esc(s.id)}" aria-pressed="false" aria-label="Compare ${esc(s.id)} with other stones">${compareIcon}</button>`;
}

/**
 * Card for the grid view. `origin` is the site address, used in the WhatsApp message.
 * Sold stones only reach a card on the Shortlist page. Like the sold stone's own page, their card
 * hides the price and the inquiry buttons, and links to the page, which lists similar stones.
 */
export function cardHtml(s: Stone, origin: string): string {
  const path = stonePath(s);
  const sold = s.status === 'sold';
  const perCt = pricePerCarat(s);
  const third = s.cut
    ? `<div><dt>Cut</dt><dd>${esc(s.cut)}</dd></div>`
    : `<div><dt>Polish</dt><dd>${esc(s.polish)}</dd></div>`;
  const badges = [
    sold ? '<span class="badge badge-sold">Sold</span>' : '',
    // The videos aren't on the site yet: never suggest a video the page doesn't show.
    s.hasVideo && !sold ? '<span class="badge">360° video on request</span>' : '',
    s.status === 'on-hold' ? '<span class="badge badge-hold">On hold</span>' : '',
  ].join('');
  const price = sold
    ? 'Sold'
    : `${priceHtml(s.priceUsd)}${perCt === null ? '' : ` <span class="per-ct">${priceHtml(perCt)}/ct</span>`}`;
  const actions = sold
    ? `<a class="btn btn-sm" href="${path}">See similar stones</a>`
    : `<a class="btn btn-sm btn-wa" href="${esc(whatsappLink(stoneMessage(s, origin + path)))}" target="_blank" rel="noopener">Inquire</a>
      <a class="btn btn-sm" href="${withBase(`/custom-design/?stone=${encodeURIComponent(s.id)}`)}">Set in jewelry</a>`;
  // The picture link is hidden from screen readers, so the certificate tag on it is repeated,
  // visually hidden, in the line under the grades.
  return `<article class="stone-card is-stone${sold ? ' is-sold' : ''}">
  <a class="stone-media" href="${path}" tabindex="-1" aria-hidden="true">${productPhotoHtml('stones', s.id, 'card') || shapeSvg(s.shape, 'stone-art')}${productPhoto('stones', s.id) === 'sample' ? SAMPLE_TAG : ''}${badges ? `<span class="stone-tags">${badges}</span>` : ''}<span class="cert-tag${isCertified(s) ? ' is-igi' : ''}">${esc(certificateShort(s))}</span></a>
  <div class="stone-body">
    <div class="stone-head">
      <h3 class="stone-title"><a href="${path}"><span class="sr-only">${esc(stoneName(s))}, </span><span aria-hidden="true">${esc(stoneShortName(s))}</span></a></h3>
      <span class="flex flex-none items-center">${compareButton(s)}${saveButton(s)}</span>
    </div>
    <p class="stone-kind">Laboratory-grown diamond (CVD)</p>
    <p class="stone-price">${price}</p>
    <dl class="stone-grades"><div><dt>Color</dt><dd>${esc(s.colour)}</dd></div><div><dt>Clarity</dt><dd>${esc(s.clarity)}</dd></div>${third}</dl>
    <p class="stone-spec">${esc(measurementsText(s))} · Depth ${s.depthPct}% · Table ${s.tablePct}%</p>
    <p class="stone-meta"><span class="sr-only">${esc(certificateShort(s))} · </span>${esc(treatmentShort(s.treatment, s.treatmentDetail))} · ${esc(s.id)}</p>
    <div class="stone-actions">
      ${actions}
    </div>
  </div>
</article>`;
}

export const TABLE_HEAD = `<tr>
  <th scope="col"><span class="sr-only">Select</span><input type="checkbox" class="js-select-all" aria-label="Select all stones on this page"></th>
  <th scope="col">Stock no.</th><th scope="col">Shape</th><th scope="col">Carat</th><th scope="col">Color</th>
  <th scope="col">Clarity</th><th scope="col">Cut</th><th scope="col">Pol.</th><th scope="col">Sym.</th>
  <th scope="col">Fluor.</th><th scope="col">Measurements (mm)</th><th scope="col">L/W</th><th scope="col">Cert.</th>
  <th scope="col">Report no.</th><th scope="col">Treatment</th><th scope="col" class="num">Per ct</th><th scope="col" class="num">Total</th>
</tr>`;

/** Row for the jewelers' table view. */
export function rowHtml(s: Stone, selected: boolean): string {
  const perCt = pricePerCarat(s);
  return `<tr class="${selected ? 'is-selected' : ''}">
  <td><input type="checkbox" class="js-select" value="${esc(s.id)}" ${selected ? 'checked' : ''} aria-label="Select ${esc(s.id)}"></td>
  <td><a href="${stonePath(s)}">${esc(s.id)}</a>${s.status === 'on-hold' ? ' <span class="badge badge-hold">Hold</span>' : ''}</td>
  <td>${esc(shapeLabel(s.shape))}</td><td>${caratText(s.carat)}</td><td>${esc(s.colour)}</td><td>${esc(s.clarity)}</td>
  <td>${esc(finishShort(s.cut))}</td><td>${esc(finishShort(s.polish))}</td><td>${esc(finishShort(s.symmetry))}</td>
  <td>${esc(s.fluorescence)}</td><td>${esc(measurementsText(s).replace(' mm', ''))}</td><td>${s.ratio.toFixed(2)}</td>
  ${(() => {
    const url = verifyUrl(s);
    // No report yet: say so, and that one comes on request, included in the price.
    return url && s.reportNo
      ? `<td>IGI</td><td><a href="${esc(url)}" target="_blank" rel="noopener">${esc(s.reportNo)}</a></td>`
      : '<td>–</td><td>On request</td>';
  })()}
  <td>${esc(treatmentShort(s.treatment, s.treatmentDetail))}</td>
  <td class="num">${perCt === null ? 'On request' : priceHtml(perCt)}</td><td class="num">${s.priceUsd === null ? 'On request' : priceHtml(s.priceUsd)}</td>
</tr>`;
}

/** Spreadsheet (CSV) of stones, for jewelers who download the list. */
export function stonesCsv(stones: Stone[], origin: string): string {
  const head = [
    'Stock no.', 'Shape', 'Carat', 'Color', 'Clarity', 'Cut', 'Polish', 'Symmetry', 'Fluorescence',
    'Length mm', 'Width mm', 'Depth mm', 'L/W', 'Table %', 'Depth %', 'Graded by', 'IGI report no.', 'Growth',
    'Treatment', 'Price US$', 'Price per carat US$', 'Status', 'Page',
  ];
  const cell = (v: string | number | null) => {
    const text = v === null ? '' : String(v);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const rows = stones.map((s) =>
    [
      s.id, shapeLabel(s.shape), caratText(s.carat), s.colour, s.clarity, s.cut ?? '', s.polish, s.symmetry,
      s.fluorescence, s.lengthMm, s.widthMm, s.depthMm, s.ratio, s.tablePct, s.depthPct,
      isCertified(s) ? 'IGI' : 'Our workshop', s.reportNo ?? 'On request, included in the price',
      s.growth, treatmentShort(s.treatment, s.treatmentDetail), s.priceUsd ?? 'On request', pricePerCarat(s) ?? '', s.status,
      origin + stonePath(s),
    ].map(cell).join(','),
  );
  return [head.join(','), ...rows].join('\n');
}
