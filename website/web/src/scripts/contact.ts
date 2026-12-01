// Contact page inquiry builder. This website stores nothing; the links open WhatsApp or email.
import { site } from '../config/site';
import { contactLinks, type ContactInquiry } from '../lib/contact-message';

const form = document.querySelector<HTMLFormElement>('#contact-inquiry');
if (form) {
  const wa = form.querySelector<HTMLAnchorElement>('#contact-wa')!;
  const email = form.querySelector<HTMLAnchorElement>('#contact-email')!;
  const preview = form.querySelector<HTMLElement>('#contact-message')!;
  const read = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;

  const update = () => {
    const input: ContactInquiry = {
      buyer: read('buyer'),
      topic: read('topic'),
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      country: read('country'),
      reference: read('reference'),
      question: read('question'),
    };
    const links = contactLinks(input, site.whatsapp, site.email);
    wa.href = links.whatsapp;
    email.href = links.email;
    preview.textContent = links.message;
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}
