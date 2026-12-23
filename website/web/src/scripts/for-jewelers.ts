// Trade inquiry builder for the For jewelers page.
import { emailLink, whatsappLink } from '../lib/enquiry';
import { tradeMessage, tradeSubject, type TradeInquiry } from '../lib/trade-message';
import { basicCheck, directSend } from './direct-send';

const form = document.querySelector<HTMLFormElement>('#trade-inquiry');
if (form) {
  const wa = form.querySelector<HTMLAnchorElement>('#trade-wa')!;
  const mail = form.querySelector<HTMLAnchorElement>('#trade-email')!;
  const preview = form.querySelector<HTMLElement>('#trade-message')!;
  const read = (name: string) =>
    (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value ?? '';

  const readInput = (): TradeInquiry => ({
      interest: read('interest'),
      businessType: read('businessType'),
      business: read('business'),
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      country: read('country'),
      shapes: read('shapes'),
      sizes: read('sizes'),
      volume: read('volume'),
      message: read('message'),
  });
  const update = () => {
    const input = readInput();
    const message = tradeMessage(input);
    wa.href = whatsappLink(message);
    mail.href = emailLink(tradeSubject(input), message);
    preview.textContent = message;
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();

  const status = form.querySelector<HTMLElement>('[data-send-status]');
  directSend(form, {
    kind: 'trade',
    check: () => basicCheck(form, status!),
    payload: () => {
      const input = readInput();
      return { name: input.name, email: input.email, phone: input.phone, subject: tradeSubject(input), message: tradeMessage(input) };
    },
  });
}
