// For jewelers: trade inquiry builder. Nothing is stored on the site; the form only prepares a
// WhatsApp or email message.
import { emailLink, whatsappLink } from '../lib/enquiry';
import { tradeMessage, tradeSubject, type TradeInquiry } from '../lib/trade-message';

const form = document.querySelector<HTMLFormElement>('#trade-inquiry');
if (form) {
  const wa = form.querySelector<HTMLAnchorElement>('#trade-wa')!;
  const mail = form.querySelector<HTMLAnchorElement>('#trade-email')!;
  const preview = form.querySelector<HTMLElement>('#trade-message')!;
  const read = (name: string) =>
    (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value ?? '';

  const update = () => {
    const input: TradeInquiry = {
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
    };
    const message = tradeMessage(input);
    wa.href = whatsappLink(message);
    mail.href = emailLink(tradeSubject(input), message);
    preview.textContent = message;
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}
