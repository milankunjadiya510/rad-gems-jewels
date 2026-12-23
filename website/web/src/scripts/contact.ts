// Contact page inquiry builder.
import { site } from '../config/site';
import { contactLinks, contactSubject, type ContactInquiry } from '../lib/contact-message';
import { basicCheck, directSend } from './direct-send';

const form = document.querySelector<HTMLFormElement>('#contact-inquiry');
if (form) {
  const wa = form.querySelector<HTMLAnchorElement>('#contact-wa')!;
  const email = form.querySelector<HTMLAnchorElement>('#contact-email')!;
  const preview = form.querySelector<HTMLElement>('#contact-message')!;
  const read = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;

  const readInput = (): ContactInquiry => ({
      buyer: read('buyer'),
      topic: read('topic'),
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      country: read('country'),
      reference: read('reference'),
      question: read('question'),
  });
  const update = () => {
    const input = readInput();
    const links = contactLinks(input, site.whatsapp, site.email);
    wa.href = links.whatsapp;
    email.href = links.email;
    preview.textContent = links.message;
  };

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();

  const status = form.querySelector<HTMLElement>('[data-send-status]');
  directSend(form, {
    kind: 'contact',
    check: () => basicCheck(form, status!, 'question'),
    payload: () => {
      const input = readInput();
      const links = contactLinks(input, site.whatsapp, site.email);
      return { name: input.name, email: input.email, phone: input.phone, subject: contactSubject(input), message: links.message };
    },
  });
}
