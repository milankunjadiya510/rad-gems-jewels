// Runs on every page: currency switcher, shortlist buttons, and drop-down panels.
import { applyCurrency, getCurrency, setCurrency, syncShortlist, toggleShortlist } from './client';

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

// Heart buttons, including ones added later by the search page.
document.addEventListener('click', (event) => {
  const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('.js-save');
  if (btn?.dataset.id) toggleShortlist(btn.dataset.id);
});

// Only one drop-down panel open at a time; Escape or a click outside closes it.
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
document.addEventListener('click', (event) => {
  const target = event.target as Element | null;
  dropdowns().forEach((d) => {
    if (d.open && target && !d.contains(target)) d.open = false;
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') dropdowns().forEach((d) => (d.open = false));
});

// "Copy link" buttons.
document.querySelectorAll<HTMLButtonElement>('.js-copy-link').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.url ?? location.href);
      btn.textContent = 'Link copied';
    } catch {
      btn.textContent = 'Copy failed';
    }
  });
});
