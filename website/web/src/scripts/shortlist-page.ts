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

  const render = () => {
    const ids = getShortlist();
    const saved = ids.map((id) => stones.find((s) => s.id === id)).filter((s): s is Stone => Boolean(s));
    const forSale = saved.filter((s) => s.status !== 'sold');
    empty.hidden = saved.length > 0;
    actions.hidden = saved.length === 0;
    list.innerHTML = saved
      .map((s) =>
        s.status === 'sold'
          ? cardHtml(s, location.origin).replace('<article class="stone-card">', '<article class="stone-card is-sold"><p class="sold-note">Sold</p>')
          : cardHtml(s, location.origin),
      )
      .join('');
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
