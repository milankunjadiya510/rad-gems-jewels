// Shortlist page: shows saved stones and sends them all in one message.
import { emailLink, listMessage, listSubject, MAX_STONES_PER_MESSAGE, whatsappLink } from '../lib/enquiry';
import { cardHtml } from '../lib/render';
import type { Stone } from '../lib/stones';
import { applyCurrency, getShortlist, setShortlist, syncShortlist } from './client';
import { withBase } from '../lib/url';

const root = document.querySelector<HTMLElement>('[data-shortlist]');
if (root) {
  const list = root.querySelector<HTMLElement>('#shortlist-items')!;
  const actions = root.querySelector<HTMLElement>('#shortlist-actions')!;
  const empty = root.querySelector<HTMLElement>('#shortlist-empty')!;
  const wa = root.querySelector<HTMLAnchorElement>('#shortlist-wa')!;
  const mail = root.querySelector<HTMLAnchorElement>('#shortlist-email')!;
  const trade = root.querySelector<HTMLInputElement>('#shortlist-trade')!;
  const note = root.querySelector<HTMLElement>('#shortlist-note')!;
  let stones: Stone[] = [];
  let pruned = false;

  const render = () => {
    const ids = getShortlist();
    const saved = ids.map((id) => stones.find((s) => s.id === id)).filter((s): s is Stone => Boolean(s));
    // A stone removed from the stock list can't be shown or sent, so drop it from the shortlist.
    // Otherwise the header would count it while this page leaves it out. setShortlist() fires
    // "shortlistchange", which runs render() again with the cleaned list. Try only once: where
    // storage can be read but not written, the list would never change and this would loop.
    if (saved.length !== ids.length && !pruned) {
      pruned = true;
      setShortlist(saved.map((s) => s.id));
      return;
    }
    const forSale = saved.filter((s) => s.status !== 'sold');
    empty.hidden = saved.length > 0;
    actions.hidden = saved.length === 0;
    list.innerHTML = saved.map((s) => cardHtml(s, location.origin)).join('');
    const tooMany = forSale.length > MAX_STONES_PER_MESSAGE;
    note.hidden = !tooMany;
    const disabled = tooMany || !forSale.length;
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
      wa.href = whatsappLink(listMessage(forSale, trade.checked));
      mail.href = emailLink(listSubject(forSale), listMessage(forSale, trade.checked));
    }
    applyCurrency(list);
    syncShortlist(list);
  };

  fetch(withBase('/laboratory-grown-diamonds/stones.json'))
    .then((r) => r.json() as Promise<Stone[]>)
    .then((all) => {
      stones = all;
      render();
    });
  document.addEventListener('shortlistchange', render);
  trade.addEventListener('change', render);
  root.querySelector('#shortlist-clear')?.addEventListener('click', () => setShortlist([]));
}
