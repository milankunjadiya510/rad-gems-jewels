// Jewelry product page: when the buyer picks a gold color, size or length, rewrite the
// WhatsApp and email links so the message names the exact piece they want.
import { emailLink, whatsappLink } from '../lib/enquiry';
import { jewelryMessage, jewelrySubject, type Choices, type Jewelry } from '../lib/jewelry';

const root = document.querySelector<HTMLElement>('[data-jewelry-product]');
const data = document.getElementById('jewelry-data');
if (root && data?.textContent) {
  const item = JSON.parse(data.textContent) as Jewelry;
  const url = root.dataset.url ?? location.href;
  const selects = [...root.querySelectorAll<HTMLSelectElement>('select[data-choice]')];

  const update = () => {
    const choices = Object.fromEntries(selects.map((s) => [s.name, s.value])) as Choices;
    const message = jewelryMessage(item, choices, url);
    const trade = jewelryMessage(item, choices, url, true);
    document.querySelectorAll<HTMLAnchorElement>('.js-wa').forEach((a) => (a.href = whatsappLink(message)));
    document.querySelectorAll<HTMLAnchorElement>('.js-email').forEach((a) => (a.href = emailLink(jewelrySubject(item), message)));
    document.querySelectorAll<HTMLAnchorElement>('.js-trade').forEach((a) => (a.href = whatsappLink(trade)));
    document.querySelectorAll<HTMLElement>('.js-message').forEach((p) => (p.textContent = message));
  };
  for (const s of selects) s.addEventListener('change', update);
  // Browsers keep the chosen options after a reload or on Back, so match the links to them now
  // instead of leaving the server's default message in place.
  update();
  window.addEventListener('pageshow', update);
}
