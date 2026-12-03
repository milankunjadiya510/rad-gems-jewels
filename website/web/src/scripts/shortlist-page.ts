// Shortlist page: shows saved stones and jewelry designs and sends them all in one message.
// Designs are stored as "j:" and their code (JEWELRY_PREFIX), stones as their stock number.
import { emailLink, MAX_STONES_PER_MESSAGE, shortlistMessage, shortlistSubject, whatsappLink } from '../lib/enquiry';
import { JEWELRY_PREFIX, jewelryCardHtml, type JewelryCardData } from '../lib/jewelry-card';
import { cardHtml } from '../lib/render';
import type { Stone } from '../lib/stones';
import { applyCurrency, getShortlist, MAX_COMPARE, setCompare, setShortlist, syncCompare, syncShortlist } from './client';
import { withBase } from '../lib/url';

const root = document.querySelector<HTMLElement>('[data-shortlist]');
if (root) {
  const list = root.querySelector<HTMLElement>('#shortlist-items')!;
  const jewelryList = root.querySelector<HTMLElement>('#shortlist-jewelry')!;
  const stonesHeading = root.querySelector<HTMLElement>('#shortlist-stones-heading')!;
  const jewelryHeading = root.querySelector<HTMLElement>('#shortlist-jewelry-heading')!;
  const actions = root.querySelector<HTMLElement>('#shortlist-actions')!;
  const empty = root.querySelector<HTMLElement>('#shortlist-empty')!;
  const wa = root.querySelector<HTMLAnchorElement>('#shortlist-wa')!;
  const mail = root.querySelector<HTMLAnchorElement>('#shortlist-email')!;
  const trade = root.querySelector<HTMLInputElement>('#shortlist-trade')!;
  const note = root.querySelector<HTMLElement>('#shortlist-note')!;
  const compareBtn = root.querySelector<HTMLButtonElement>('#shortlist-compare')!;
  let stones: Stone[] = [];
  let designs: JewelryCardData[] = [];
  let compareIds: string[] = [];
  let pruned = false;

  const render = () => {
    const ids = getShortlist();
    const findItem = (id: string) =>
      id.startsWith(JEWELRY_PREFIX)
        ? designs.find((d) => d.code === id.slice(JEWELRY_PREFIX.length))
        : stones.find((s) => s.id === id);
    const known = ids.filter((id) => findItem(id));
    // An item removed from the stock list or the catalog can't be shown or sent, so drop it.
    // Otherwise the header would count it while this page leaves it out. setShortlist() fires
    // "shortlistchange", which runs render() again with the cleaned list. Try only once: where
    // storage can be read but not written, the list would never change and this would loop.
    if (known.length !== ids.length && !pruned) {
      pruned = true;
      setShortlist(known);
      return;
    }
    const savedStones = known.filter((id) => !id.startsWith(JEWELRY_PREFIX)).map((id) => findItem(id) as Stone);
    const savedDesigns = known.filter((id) => id.startsWith(JEWELRY_PREFIX)).map((id) => findItem(id) as JewelryCardData);
    const total = savedStones.length + savedDesigns.length;

    empty.hidden = total > 0;
    actions.hidden = total === 0;
    list.innerHTML = savedStones.map((s) => cardHtml(s, location.origin)).join('');
    jewelryList.innerHTML = savedDesigns.map((d) => jewelryCardHtml(d)).join('');
    // Group headings only matter when both kinds are saved.
    const both = savedStones.length > 0 && savedDesigns.length > 0;
    stonesHeading.hidden = !both;
    jewelryHeading.hidden = !both;
    jewelryList.hidden = savedDesigns.length === 0;

    const forSale = savedStones.filter((s) => s.status !== 'sold');
    const sendable = forSale.length + savedDesigns.length;
    const tooMany = sendable > MAX_STONES_PER_MESSAGE;
    note.hidden = !tooMany;
    const disabled = tooMany || !sendable;
    for (const a of [wa, mail]) {
      a.classList.toggle('is-disabled', disabled);
      // Without an href the link can't be opened by keyboard either, so it never sends an old list.
      if (disabled) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
      } else {
        a.removeAttribute('aria-disabled');
      }
    }
    if (!disabled) {
      const message = shortlistMessage(forSale, savedDesigns, trade.checked);
      wa.href = whatsappLink(message);
      mail.href = emailLink(shortlistSubject(forSale, savedDesigns), message);
    }
    applyCurrency(root);
    syncShortlist(root);
    syncCompare(root);
    // Compare is for stones: it needs at least two for sale and takes the first four.
    compareBtn.hidden = forSale.length < 2;
    compareBtn.textContent = forSale.length > MAX_COMPARE ? `Compare the first ${MAX_COMPARE} stones` : 'Compare these stones';
    compareIds = forSale.slice(0, MAX_COMPARE).map((s) => s.id);
  };

  compareBtn.addEventListener('click', () => {
    setCompare(compareIds);
    location.href = withBase('/compare/');
  });

  const json = <T,>(path: string) =>
    fetch(withBase(path)).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.json() as Promise<T>;
    });
  Promise.all([json<Stone[]>('/laboratory-grown-diamonds/stones.json'), json<JewelryCardData[]>('/jewelry/jewelry.json')])
    .then(([allStones, allDesigns]) => {
      stones = allStones;
      designs = allDesigns;
      render();
    })
    .catch(() => {
      // Don't show "Nothing saved yet" when items are saved but their details didn't arrive.
      if (!getShortlist().length) return;
      empty.hidden = true;
      root.querySelector<HTMLElement>('#shortlist-error')!.hidden = false;
    });
  document.addEventListener('shortlistchange', render);
  trade.addEventListener('change', render);
  root.querySelector('#shortlist-clear')?.addEventListener('click', () => setShortlist([]));
}
