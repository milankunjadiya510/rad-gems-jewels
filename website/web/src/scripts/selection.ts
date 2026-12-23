// Private selection card: shown only after real interest, once a visit, never while typing.
import { site } from '../config/site';
import { directSend } from './direct-send';

const card = document.querySelector<HTMLElement>('[data-selection]');
const KEY = 'rad-selection';
const SESSION = 'rad-selection-session';
const QUIET_DAYS = 21;

type Saved = { dismissed?: number; sent?: boolean };
const read = (): Saved => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Saved;
  } catch {
    return {};
  }
};
const save = (value: Saved) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), ...value }));
  } catch {
    /* private browsing */
  }
};
const session = (): { pages: number; shown: boolean } => {
  try {
    return { pages: 0, shown: false, ...(JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as object) };
  } catch {
    return { pages: 0, shown: false };
  }
};
const saveSession = (value: Partial<{ pages: number; shown: boolean }>) => {
  try {
    sessionStorage.setItem(SESSION, JSON.stringify({ ...session(), ...value }));
  } catch {
    /* ignore */
  }
};

if (card) {
  const form = card.querySelector<HTMLFormElement>('[data-selection-form]')!;
  const more = card.querySelector<HTMLElement>('[data-selection-more]')!;
  const formView = card.querySelector<HTMLElement>('[data-selection-form-view]')!;
  const doneView = card.querySelector<HTMLElement>('[data-selection-done]')!;
  const status = card.querySelector<HTMLElement>('[data-send-status]')!;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let open = false;
  let returnFocus: HTMLElement | null = null;

  const show = (byVisitor: boolean) => {
    if (open) return;
    open = true;
    card.hidden = false;
    // Two frames, so the slide-in transition runs.
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-open')));
    saveSession({ shown: true });
    // Takes focus only when the visitor opened it.
    if (byVisitor) {
      returnFocus = document.activeElement as HTMLElement | null;
      card.querySelector<HTMLInputElement>('input[name="interest"]')?.focus({ preventScroll: true });
    }
  };

  const hide = (remember: boolean) => {
    if (!open) return;
    open = false;
    card.classList.remove('is-open');
    window.setTimeout(() => (card.hidden = true), reduced ? 0 : 450);
    if (remember) save({ dismissed: Date.now() });
    if (card.contains(document.activeElement)) (returnFocus ?? document.body).focus?.({ preventScroll: true });
    returnFocus = null;
  };

  card.querySelectorAll('[data-selection-close]').forEach((b) => b.addEventListener('click', () => hide(!read().sent)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) hide(!read().sent);
  });
  document.querySelectorAll('.js-selection-open').forEach((b) =>
    b.addEventListener('click', () => {
      formView.hidden = false;
      doneView.hidden = true;
      show(true);
    }),
  );

  form.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.name !== 'interest') return;
    const first = !card.classList.contains('has-interest');
    card.classList.add('has-interest');
    more.inert = false;
    if (first) window.setTimeout(() => field('name').focus({ preventScroll: true }), reduced ? 0 : 380);
  });

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  directSend(form, {
    kind: 'selection',
    check: () => {
      const interest = form.querySelector<HTMLInputElement>('input[name="interest"]:checked');
      const email = field('email');
      const okEmail = EMAIL.test(email.value.trim());
      email.setAttribute('aria-invalid', String(!okEmail));
      if (interest && okEmail) return true;
      status.textContent = interest ? 'Please add your email address, so we can send the selection.' : 'Please choose what you are looking for.';
      status.dataset.tone = 'error';
      status.hidden = false;
      (interest ? email : card.querySelector<HTMLInputElement>('input[name="interest"]'))?.focus();
      return false;
    },
    payload: () => {
      const interest = form.querySelector<HTMLInputElement>('input[name="interest"]:checked')?.value ?? '';
      return {
        name: field('name').value.trim(),
        email: field('email').value.trim(),
        interest,
        subject: `Private selection: ${interest}`,
        message: `Area of interest: ${interest}\n\nThis visitor asked for a few hand-picked options by email.`,
      };
    },
    onSent: (data) => {
      save({ sent: true });
      const first = (data.name ?? '').split(/\s+/)[0];
      const interest = (form.querySelector<HTMLInputElement>('input[name="interest"]:checked')?.value ?? '').toLowerCase();
      card.querySelector('[data-selection-thanks]')!.textContent = first ? `Thank you, ${first}.` : 'Thank you.';
      card.querySelector('[data-selection-thanks-text]')!.textContent =
        `We will email a few hand-picked options${interest ? ` in ${interest}` : ''} from ${site.email}, ${site.replyTime}.`;
      formView.hidden = true;
      doneView.hidden = false;
      card.querySelector<HTMLElement>('[data-selection-thanks]')!.focus({ preventScroll: true });
    },
  });

  // Showing on its own
  const saved = read();
  const quiet = saved.sent || (saved.dismissed && Date.now() - saved.dismissed < QUIET_DAYS * 864e5);
  const visit = session();
  saveSession({ pages: visit.pages + 1 });

  if (!quiet && !visit.shown) {
    const started = performance.now();
    let deepest = 0;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0) deepest = Math.max(deepest, window.scrollY / max);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Not before the cookie answer, nor while typing or a menu is open.
    const ready = () => {
      const consent = document.querySelector<HTMLElement>('[data-consent]');
      if (consent && !consent.hidden) return false;
      const active = document.activeElement;
      if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return false;
      if (document.querySelector('details.mobile-menu[open], dialog[open], [aria-expanded="true"]')) return false;
      return document.visibilityState === 'visible';
    };
    const seconds = () => (performance.now() - started) / 1000;
    const timer = window.setInterval(() => {
      const engaged = visit.pages >= 1 ? seconds() >= 12 : seconds() >= 35 && deepest >= 0.33;
      if (engaged && ready()) {
        window.clearInterval(timer);
        show(false);
      }
    }, 1000);

    // Pointer leaving towards the tabs (mouse only).
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('mouseout', (e) => {
        if (open || e.relatedTarget || e.clientY > 0 || seconds() < 12 || !ready() || session().shown) return;
        window.clearInterval(timer);
        show(false);
      });
    }
  }
}
