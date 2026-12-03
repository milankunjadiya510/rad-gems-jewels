// Compare page: the chosen stones (up to four) as columns, with a row per detail.
import { emailLink, listMessage, listSubject, stoneMessage, whatsappLink } from '../lib/enquiry';
import { esc, priceHtml } from '../lib/render';
import { shapeSvg } from '../lib/shapes';
import {
  caratText,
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
} from '../lib/stones';
import { withBase } from '../lib/url';
import { applyCurrency, getCompare, MAX_COMPARE, setCompare, syncCompare } from './client';

const root = document.querySelector<HTMLElement>('[data-compare]');
if (root) {
  const empty = root.querySelector<HTMLElement>('#compare-empty')!;
  const wrap = root.querySelector<HTMLElement>('#compare-wrap')!;
  const table = root.querySelector<HTMLTableElement>('#compare-table')!;
  const count = root.querySelector<HTMLElement>('#compare-count')!;
  const more = root.querySelector<HTMLElement>('#compare-more')!;
  const diff = root.querySelector<HTMLInputElement>('#compare-diff')!;
  const wa = root.querySelector<HTMLAnchorElement>('#compare-wa')!;
  const mail = root.querySelector<HTMLAnchorElement>('#compare-email')!;
  const trade = root.querySelector<HTMLInputElement>('#compare-trade')!;
  let stones: Stone[] = [];
  let pruned = false;

  const status = (s: Stone) => (s.status === 'sold' ? 'Sold' : s.status === 'on-hold' ? 'On hold' : 'In stock');
  const pct = (n: number) => `${n}%`;
  /** [row label, cell HTML for a stone]. The text of each cell decides whether a row differs. */
  const rows: Array<[string, (s: Stone) => string]> = [
    ['Price', (s) => (s.status === 'sold' ? 'Sold' : priceHtml(s.priceUsd))],
    ['Price per carat', (s) => {
      const perCt = pricePerCarat(s);
      return s.status === 'sold' || perCt === null ? '–' : priceHtml(perCt);
    }],
    ['Shape', (s) => esc(shapeLabel(s.shape))],
    ['Carat', (s) => `${caratText(s.carat)} ct`],
    ['Color', (s) => esc(s.colour)],
    ['Clarity', (s) => esc(s.clarity)],
    ['Cut', (s) => (s.cut ? esc(s.cut) : '<span class="text-muted">Not graded for this shape</span>')],
    ['Polish', (s) => esc(s.polish)],
    ['Symmetry', (s) => esc(s.symmetry)],
    ['Fluorescence', (s) => esc(s.fluorescence)],
    ['Measurements', (s) => esc(measurementsText(s))],
    ['Length to width', (s) => s.ratio.toFixed(2)],
    ['Table', (s) => pct(s.tablePct)],
    ['Depth', (s) => pct(s.depthPct)],
    ['Growth method', () => 'CVD'],
    ['Treatment', (s) => esc(treatmentShort(s.treatment, s.treatmentDetail))],
    ['Graded by', (s) => esc(isCertified(s) ? 'IGI' : 'Our Surat workshop')],
    ['IGI report', (s) => {
      const url = verifyUrl(s);
      return url && s.reportNo
        ? `<a class="underline" href="${esc(url)}" target="_blank" rel="noopener">${esc(s.reportNo)}</a>`
        : 'On request, included in the price';
    }],
    ['Status', (s) => status(s)],
  ];
  const text = (html: string) => html.replace(/<[^>]+>/g, '').trim();

  const render = () => {
    const ids = getCompare();
    const chosen = ids.map((id) => stones.find((s) => s.id === id)).filter((s): s is Stone => Boolean(s));
    // Drop stock numbers that are no longer in the stock list (once, as on the Shortlist page).
    if (chosen.length !== ids.length && !pruned) {
      pruned = true;
      setCompare(chosen.map((s) => s.id));
      return;
    }
    empty.hidden = chosen.length > 0;
    wrap.hidden = chosen.length === 0;
    if (!chosen.length) return;

    count.textContent =
      chosen.length === 1
        ? '1 laboratory-grown diamond. Add at least one more to compare.'
        : `${chosen.length} laboratory-grown diamonds, side by side`;
    more.hidden = chosen.length >= MAX_COMPARE;

    const head = `<thead><tr><th scope="col"><span class="sr-only">Detail</span></th>${chosen
      .map(
        (s) => `<th scope="col">
        <a class="compare-art block" href="${stonePath(s)}" tabindex="-1" aria-hidden="true">${shapeSvg(s.shape)}</a>
        <a class="mt-2 block text-base font-light" href="${stonePath(s)}"><span class="sr-only">${esc(stoneName(s))}, </span><span aria-hidden="true">${esc(stoneShortName(s))}</span></a>
        <span class="block text-xs text-muted">${esc(s.id)}</span>
        <button type="button" class="link-btn mt-2 text-xs" data-remove="${esc(s.id)}" aria-label="Remove ${esc(s.id)} from the comparison">Remove</button>
      </th>`,
      )
      .join('')}</tr></thead>`;
    const body = rows
      .map(([label, cell]) => {
        const cells = chosen.map(cell);
        const same = chosen.length > 1 && cells.every((c) => text(c) === text(cells[0]));
        return `<tr class="${same ? 'is-same' : ''}"><th scope="row">${label}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
      })
      .join('');
    const actions = `<tr><th scope="row">Next step</th>${chosen
      .map((s) =>
        s.status === 'sold'
          ? `<td><a class="btn btn-sm" href="${stonePath(s)}">See similar stones</a></td>`
          : `<td><div class="flex flex-wrap gap-2"><a class="btn btn-sm btn-wa" href="${esc(whatsappLink(stoneMessage(s, location.origin + stonePath(s))))}" target="_blank" rel="noopener">Inquire</a><a class="btn btn-sm" href="${withBase(`/custom-design/?stone=${encodeURIComponent(s.id)}`)}">Set in jewelry</a></div></td>`,
      )
      .join('')}</tr>`;
    table.innerHTML = `<caption class="sr-only">The stones you chose, side by side</caption>${head}<tbody>${body}${actions}</tbody>`;
    root.classList.toggle('compare-only-diff', diff.checked);

    // One message about all the stones still for sale.
    const forSale = chosen.filter((s) => s.status !== 'sold');
    for (const a of [wa, mail]) {
      a.classList.toggle('is-disabled', !forSale.length);
      if (!forSale.length) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
      } else {
        a.removeAttribute('aria-disabled');
      }
    }
    if (forSale.length) {
      wa.href = whatsappLink(listMessage(forSale, trade.checked));
      mail.href = emailLink(listSubject(forSale), listMessage(forSale, trade.checked));
    }
    applyCurrency(table);
    syncCompare(document);
  };

  table.addEventListener('click', (event) => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-remove]');
    if (!btn) return;
    setCompare(getCompare().filter((id) => id !== btn.dataset.remove));
    // The button's column is gone; put keyboard focus on the count, which also reads out the change.
    const target = getCompare().length ? count : empty.querySelector<HTMLElement>('h2');
    if (target) {
      target.tabIndex = -1;
      target.focus();
    }
  });
  root.querySelector('#compare-clear')?.addEventListener('click', () => setCompare([]));
  diff.addEventListener('change', () => root.classList.toggle('compare-only-diff', diff.checked));
  trade.addEventListener('change', render);
  document.addEventListener('comparechange', render);
  document.addEventListener('currencychange', () => applyCurrency(table));

  fetch(withBase('/laboratory-grown-diamonds/stones.json'))
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Stone[]>;
    })
    .then((all) => {
      stones = all;
      render();
    })
    .catch(() => {
      count.textContent = 'The stone details could not load. Please reload the page.';
      wrap.hidden = false;
    });
}
