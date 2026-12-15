// Runs on every page: currency switcher, shortlist buttons, drop-down panels, and the
// motion layer (scroll reveal, header state, progress bar, counters, back-to-top, toasts).
import {
  applyCurrency,
  getCompare,
  getCurrency,
  getShortlist,
  MAX_COMPARE,
  setCurrency,
  syncCompare,
  syncShortlist,
  toggleCompare,
  toggleShortlist,
} from './client';
import { withBase } from '../lib/url';

declare global {
  interface Window {
    __seedlightReady?: boolean;
  }
}
window.__seedlightReady = true;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Currency ---------------------------------------------------------------------------
const currencySelects = [...document.querySelectorAll<HTMLSelectElement>('.js-currency')];
const syncCurrencySelects = () => {
  const code = getCurrency();
  currencySelects.forEach((select) => (select.value = code));
};
syncCurrencySelects();
currencySelects.forEach((select) => {
  select.addEventListener('change', () => {
    setCurrency(select.value);
    syncCurrencySelects();
  });
});
applyCurrency(document);
syncShortlist(document);
syncCompare(document);

// ----- Toasts -----------------------------------------------------------------------------
const toastRegion = document.querySelector<HTMLElement>('.js-toast-region');
let toastTimer: number | undefined;
export function toast(html: string): void {
  if (!toastRegion) return;
  window.clearTimeout(toastTimer);
  toastRegion.innerHTML = `<div class="toast">${html}</div>`;
  toastTimer = window.setTimeout(() => (toastRegion.innerHTML = ''), 3200);
}

// Heart buttons, including ones added later by the search page.
document.addEventListener('click', (event) => {
  const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('.js-save');
  if (!btn?.dataset.id) return;
  const saved = toggleShortlist(btn.dataset.id);
  const count = getShortlist().length;
  // Jewelry is stored as "j:" and its code, so the toast uses the readable name. Escaped, because
  // names will come from the CMS in Milestone 2 and the toast is HTML.
  const name = (btn.dataset.name ?? btn.dataset.id).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  toast(
    saved
      ? `Saved ${name} to your shortlist · <a href="${withBase('/shortlist/')}">View (${count})</a>`
      : `Removed ${name} from your shortlist`,
  );
  document.querySelectorAll<HTMLElement>('.js-shortlist-count').forEach((el) => {
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
  });
});

// Compare buttons, including ones added later by the search page.
document.addEventListener('click', (event) => {
  const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('.js-compare');
  if (!btn?.dataset.id) return;
  const id = btn.dataset.id;
  const result = toggleCompare(id);
  const link = (text: string) => `<a href="${withBase('/compare/')}">${text}</a>`;
  if (result === 'added') toast(`Added ${id} to compare · ${link(`Compare (${getCompare().length})`)}`);
  else if (result === 'removed') toast(`Removed ${id} from compare`);
  else toast(`You can compare up to ${MAX_COMPARE} stones. ${link('Open your comparison')} to remove one.`);
});

// ----- Drop-down panels -------------------------------------------------------------------
// Only one open at a time; Escape or a click outside closes it.
const dropdowns = () => document.querySelectorAll<HTMLDetailsElement>('details[data-dropdown]');
document.addEventListener(
  'toggle',
  (event) => {
    const opened = event.target as HTMLDetailsElement;
    if (!opened.matches?.('details[data-dropdown]') || !opened.open) return;
    dropdowns().forEach((d) => {
      if (d !== opened) d.open = false;
    });
  },
  true,
);
// Accordions (components/Faq.astro): one answer open at a time, for browsers without the
// exclusive `name` attribute on <details>.
document.addEventListener(
  'toggle',
  (event) => {
    const opened = event.target as HTMLDetailsElement;
    if (!opened.open || !opened.parentElement?.matches('[data-accordion]')) return;
    opened.parentElement.querySelectorAll<HTMLDetailsElement>(':scope > details[open]').forEach((d) => {
      if (d !== opened) d.open = false;
    });
  },
  true,
);
document.addEventListener('click', (event) => {
  const target = event.target as Element | null;
  dropdowns().forEach((d) => {
    if (d.open && target && !d.contains(target)) d.open = false;
  });
});

// ----- Mobile menu ------------------------------------------------------------------------
const menu = document.querySelector<HTMLDetailsElement>('.mobile-menu');
const header = document.querySelector<HTMLElement>('.site-header');
const setHeaderBottom = () => {
  if (header) document.documentElement.style.setProperty('--header-bottom', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
};
// The open menu covers the page, so keep keyboard focus out of the page behind it.
const setPageInert = () => {
  document.querySelectorAll('main, footer').forEach((el) => el.toggleAttribute('inert', Boolean(menu?.open)));
};
menu?.addEventListener('toggle', () => {
  setHeaderBottom();
  setPageInert();
});
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => (menu.open = false)));
// The menu is hidden from 1,280 px (xl). Close it when a tablet rotates or a window widens past
// that, so the page isn't left inert and unscrollable behind a menu nobody can see.
window.matchMedia('(min-width: 1280px)').addEventListener('change', (event) => {
  if (event.matches && menu?.open) menu.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  dropdowns().forEach((d) => {
    if (d.open) {
      d.open = false;
      d.querySelector('summary')?.focus();
    }
  });
  if (menu?.open) {
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }
});

// ----- "Copy link" buttons ----------------------------------------------------------------
document.querySelectorAll<HTMLButtonElement>('.js-copy-link').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.url ?? location.href);
      btn.textContent = 'Link copied';
      toast('Link copied');
    } catch {
      btn.textContent = 'Copy failed';
    }
  });
});

// Copy buttons for buyers without WhatsApp or a mail app: data-copy holds the text, or
// data-copy-from names an element whose current text is copied (a message the page rewrites).
document.querySelectorAll<HTMLButtonElement>('.js-copy').forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    const from = btn.dataset.copyFrom ? document.querySelector(btn.dataset.copyFrom) : null;
    const text = from?.textContent ?? btn.dataset.copy ?? '';
    try {
      await navigator.clipboard.writeText(text);
      toast(btn.dataset.copied ?? 'Copied');
      btn.textContent = btn.dataset.copied ?? 'Copied';
      setTimeout(() => (btn.textContent = label), 2500);
    } catch {
      btn.textContent = 'Copy failed';
    }
  });
});

// ----- Scroll: header state, progress bar, back-to-top ------------------------------------
const progress = document.querySelector<HTMLElement>('.scroll-progress');
const tocBar = document.querySelector<HTMLElement>('.toc-bar');
const toTop = document.querySelector<HTMLButtonElement>('.js-to-top');
let ticking = false;
const onScroll = () => {
  ticking = false;
  const y = window.scrollY;
  header?.classList.toggle('is-scrolled', y > 12);
  // Bars that stick under the header (the guide's contents) follow its height as it shrinks.
  if (header) document.documentElement.style.setProperty('--sticky-top', `${header.offsetHeight - 1}px`);
  if (tocBar && header) tocBar.classList.toggle('is-stuck', tocBar.getBoundingClientRect().top <= header.offsetHeight + 1);
  toTop?.classList.toggle('is-visible', y > 900);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress?.style.setProperty('--progress', String(max > 0 ? Math.min(1, y / max) : 0));
};
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
onScroll();
toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

// ----- Scroll reveal and counters ---------------------------------------------------------
function countUp(el: HTMLElement): void {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const suffix = el.dataset.suffix ?? '';
  if (reducedMotion) {
    el.textContent = `${target.toLocaleString('en-US')}${suffix}`;
    return;
  }
  const start = performance.now();
  const duration = 1600;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(target * eased).toLocaleString('en-US')}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.classList.add('is-in');
        el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
        if (el.dataset.count) countUp(el);
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  const observe = (root: ParentNode) =>
    root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), [data-count]:not([data-reveal] [data-count])').forEach((el) => io.observe(el));
  // Product cards cascade in, four at a time. Cards already on screen when the page opens stay
  // as they are, so nothing flickers; cards drawn later (search filters) always cascade.
  const cascade = (firstRun: boolean) => {
    document.querySelectorAll('.stone-grid').forEach((grid) => {
      [...grid.children].forEach((card, i) => {
        if (card.hasAttribute('data-reveal')) return;
        if (firstRun && card.getBoundingClientRect().top < window.innerHeight) return;
        card.setAttribute('data-reveal', '');
        (card as HTMLElement).style.setProperty('--d', String(i % 4));
      });
    });
  };
  if (!reducedMotion) cascade(true);
  observe(document);
  // Cards added later by the search page reveal too.
  new MutationObserver(() => {
    if (!reducedMotion) cascade(false);
    observe(document);
  }).observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true });
} else {
  document.documentElement.classList.remove('js');
}

// ----- Pointer effects: card tilt and the light on dark sections ---------------------------
// Only for a mouse or trackpad, and never when the visitor asks for reduced motion.
if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let card: HTMLElement | null = null;
  let frame = 0;
  document.addEventListener(
    'pointermove',
    (event) => {
      const next = (event.target as Element).closest?.<HTMLElement>('.stone-card') ?? null;
      if (card && card !== next) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
      card = next;
      if (!card || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
      });
    },
    { passive: true },
  );

  document.querySelectorAll<HTMLElement>('.section-dark').forEach((section) => {
    const light = document.createElement('span');
    light.className = 'spotlight';
    light.setAttribute('aria-hidden', 'true');
    section.prepend(light);
    section.classList.add('has-spotlight');
    section.addEventListener(
      'pointermove',
      (event) => {
        const r = section.getBoundingClientRect();
        section.style.setProperty('--mx', `${event.clientX - r.left}px`);
        section.style.setProperty('--my', `${event.clientY - r.top}px`);
      },
      { passive: true },
    );
  });
}

// ----- Product pages: the inquiry bar appears once the main buttons scroll away ------------
const mainCta = document.querySelector('[data-main-cta]');
if (mainCta && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('cta-out', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    // Phones show the bar all the time, except while these buttons are on screen.
    document.body.classList.toggle('cta-in', entry.isIntersecting);
  }).observe(mainCta);
}

// ----- Table of contents: highlight the section on screen ---------------------------------
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a[href^="#"]')];
if (tocLinks.length) {
  const byId = new Map(tocLinks.map((a) => [a.getAttribute('href')!.slice(1), a]));
  const sections = [...byId.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));
  const activate = (link: HTMLAnchorElement | undefined) => {
    if (!link || link.classList.contains('is-active')) return;
    tocLinks.forEach((a) => {
      a.classList.remove('is-active');
      a.removeAttribute('aria-current');
    });
    link.classList.add('is-active');
    link.setAttribute('aria-current', 'true');
    // Keep the active pill visible when the row scrolls sideways (phones).
    const row = link.closest<HTMLElement>('.toc-pills');
    if (row && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };
  // The current section is the last one whose top has passed 35% of the screen. At the very
  // bottom of the page, the last section wins, even if it is too short to reach that line.
  const spy = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const line = window.innerHeight * 0.35;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section;
    }
    if (atBottom) current = sections[sections.length - 1];
    activate(byId.get(current?.id ?? ''));
  };
  tocLinks.forEach((a) => a.addEventListener('click', () => activate(a)));
  // Measuring nine sections is cheap, so check on every scroll, and again once the browser has
  // jumped to a #section in the address.
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('hashchange', () => activate(byId.get(location.hash.slice(1))));
  activate(byId.get(location.hash.slice(1)) ?? tocLinks[0]);
  window.addEventListener('load', () => {
    spy();
    window.setTimeout(spy, 400);
  });
}
