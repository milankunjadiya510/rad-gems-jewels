// Custom design brief. A stone chosen on a stone page arrives as ?stone=D-10234.
import { BRIEF_FALLBACK, customMessage, customSubject, STOCK_NUMBER, type CustomBrief } from '../lib/custom-message';
import { emailLink, whatsappLink } from '../lib/enquiry';
import { money } from '../lib/format';
import { stoneName, stonePath, type Stone } from '../lib/stones';
import { applyCurrency } from './client';
import { withBase } from '../lib/url';
import { directSend } from './direct-send';

const form = document.querySelector<HTMLFormElement>('#custom-brief');
if (form) {
  const wa = form.querySelector<HTMLAnchorElement>('#custom-wa')!;
  const mail = form.querySelector<HTMLAnchorElement>('#custom-email')!;
  const preview = form.querySelector<HTMLElement>('#custom-message')!;
  const stoneInput = form.querySelector<HTMLInputElement>('input[name="stone"]')!;
  const stoneCard = document.querySelector<HTMLElement>('#chosen-stone');
  const field = (name: string) =>
    form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | RadioNodeList | null;
  const read = (name: string) => field(name)?.value ?? '';

  const readBrief = (): CustomBrief => {
    // A stock number points to our stock; any other text describes the wanted stone.
    const stoneText = read('stone').trim();
    const isStock = STOCK_NUMBER.test(stoneText);
    const carat = read('carat').trim();
    const caratText = carat ? `about ${carat}${/ct|carat/i.test(carat) ? '' : ' ct'}` : '';
    const wanted = [read('shape'), caratText, isStock ? '' : stoneText].filter(Boolean).join(', ');
    return {
      piece: read('piece') || BRIEF_FALLBACK.piece,
      metal: read('metal') || BRIEF_FALLBACK.metal,
      name: read('name'),
      email: read('email'),
      phone: read('phone'),
      country: read('country'),
      stone: isStock ? stoneText.toUpperCase() : '',
      stoneSize: wanted,
      size: read('size'),
      budget: read('budget'),
      date: read('date'),
      idea: read('idea'),
    };
  };
  const update = () => {
    const brief = readBrief();
    const message = customMessage(brief);
    wa.href = whatsappLink(message);
    mail.href = emailLink(customSubject(brief), message);
    preview.textContent = message;
  };

  const fromUrl = new URLSearchParams(location.search).get('stone');
  if (fromUrl && /^[A-Za-z0-9-]{1,20}$/.test(fromUrl)) {
    stoneInput.value = fromUrl;
    fetch(withBase('/laboratory-grown-diamonds/stones.json'))
      .then((r) => r.json() as Promise<Stone[]>)
      .then((stones) => {
        const stone = stones.find((s) => s.id === fromUrl);
        if (!stone || !stoneCard) return;
        // Sold stones hide their price here too.
        const price =
          stone.status === 'sold'
            ? 'Sold: we can suggest a similar stone'
            : stone.priceUsd === null
              ? 'Price on request'
              : `<span data-usd="${stone.priceUsd}">${money(stone.priceUsd, 'USD')}</span>`;
        stoneCard.querySelector('[data-stone-name]')!.textContent = `${stone.id} · ${stoneName(stone)}`;
        stoneCard.querySelector('[data-stone-meta]')!.innerHTML = `${stone.colour} color · ${stone.clarity} clarity · ${stone.reportNo ? `IGI ${stone.reportNo}` : 'our grading, IGI report on request'} · ${price}`;
        stoneCard.querySelector<HTMLAnchorElement>('[data-stone-link]')!.href = stonePath(stone);
        stoneCard.hidden = false;
        applyCurrency(stoneCard);
      })
      .catch(() => {
        /* The stock number is still in the message. */
      });
  }

  // The send buttons are links, so validate before they open WhatsApp or the email app.
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneOk = (v: string) => {
    const digits = v.replace(/\D/g, '');
    return /^[+\d\s().-]+$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
  };
  const status = form.querySelector<HTMLElement>('#brief-status')!;
  const firstPiece = form.querySelector<HTMLInputElement>('input[name="piece"]')!;
  const emailInput = form.querySelector<HTMLInputElement>('input[name="email"]')!;
  const phoneInput = form.querySelector<HTMLInputElement>('input[name="phone"]')!;
  let attempted = false;

  /** Returns the first field with an error. */
  const validate = (): HTMLInputElement | null => {
    const checks: Array<[boolean, string, HTMLInputElement]> = [
      [read('piece') !== '', 'piece-error', firstPiece],
      [EMAIL.test(emailInput.value.trim()), 'email-error', emailInput],
      [phoneOk(phoneInput.value), 'phone-error', phoneInput],
    ];
    let first: HTMLInputElement | null = null;
    for (const [ok, id, input] of checks) {
      form.querySelector<HTMLElement>(`#${id}`)!.hidden = ok;
      if (input !== firstPiece) input.setAttribute('aria-invalid', String(!ok));
      if (!ok) first ??= input;
    }
    status.hidden = first === null;
    return first;
  };

  const ready = (): boolean => {
    attempted = true;
    const problem = validate();
    if (!problem) return true;
    problem.focus({ preventScroll: true });
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    problem.closest('.brief-step')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    return false;
  };
  for (const link of [wa, mail]) {
    link.addEventListener('click', (event) => {
      if (!ready()) event.preventDefault();
    });
  }
  directSend(form, {
    kind: 'custom',
    check: ready,
    payload: () => {
      const brief = readBrief();
      return { name: brief.name, email: brief.email, phone: brief.phone, subject: customSubject(brief), message: customMessage(brief) };
    },
  });
  form.addEventListener('input', () => attempted && validate());
  form.addEventListener('change', () => attempted && validate());

  // Tapping the chosen budget again (or Space) clears it; radios can't otherwise be unchecked.
  form.querySelectorAll<HTMLInputElement>('input[name="budget"]').forEach((radio) => {
    let wasChecked = false;
    radio.addEventListener('keydown', (event) => {
      if (event.key !== ' ' || !radio.checked) return;
      event.preventDefault();
      radio.checked = false;
      update();
    });
    radio.addEventListener('pointerdown', () => (wasChecked = radio.checked));
    radio.addEventListener('click', () => {
      if (wasChecked) {
        radio.checked = false;
        update();
      }
      wasChecked = false;
    });
  });

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}
