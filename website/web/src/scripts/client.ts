// Browser helpers shared by every page: currency display and the shortlist.
import { findCurrency, isApprox, money } from '../lib/format';

const CURRENCY_KEY = 'currency';
const SHORTLIST_KEY = 'shortlist';

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Storage can be blocked (private mode); the site still works without it.
  }
};
const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
};

export const getCurrency = (): string => findCurrency(read(CURRENCY_KEY)).code;

export function setCurrency(code: string): void {
  write(CURRENCY_KEY, findCurrency(code).code);
  applyCurrency(document);
  document.dispatchEvent(new CustomEvent('currencychange'));
}

/** Rewrites every price inside `root` in the visitor's chosen currency. */
export function applyCurrency(root: ParentNode): void {
  const code = getCurrency();
  root.querySelectorAll<HTMLElement>('[data-usd]').forEach((el) => {
    const usd = Number(el.dataset.usd);
    el.textContent = (isApprox(code) ? '≈ ' : '') + money(usd, code);
    el.title = isApprox(code) ? `${money(usd, 'USD')}. Approximate conversion; your quote is final.` : '';
  });
}

export function getShortlist(): string[] {
  try {
    const parsed: unknown = JSON.parse(read(SHORTLIST_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function setShortlist(ids: string[]): void {
  write(SHORTLIST_KEY, JSON.stringify([...new Set(ids)]));
  syncShortlist(document);
  document.dispatchEvent(new CustomEvent('shortlistchange'));
}

export function toggleShortlist(id: string): boolean {
  const ids = getShortlist();
  const saved = ids.includes(id);
  setShortlist(saved ? ids.filter((x) => x !== id) : [...ids, id]);
  return !saved;
}

// ----- Compare: up to four stones side by side (/compare/) ---------------------------------
const COMPARE_KEY = 'compare';
export const MAX_COMPARE = 4;

export function getCompare(): string[] {
  try {
    const parsed: unknown = JSON.parse(read(COMPARE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string').slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function setCompare(ids: string[]): void {
  write(COMPARE_KEY, JSON.stringify([...new Set(ids)].slice(0, MAX_COMPARE)));
  syncCompare(document);
  document.dispatchEvent(new CustomEvent('comparechange'));
}

/** Adds or removes a stone. Returns 'added', 'removed' or 'full' (four already chosen). */
export function toggleCompare(id: string): 'added' | 'removed' | 'full' {
  const ids = getCompare();
  if (ids.includes(id)) {
    setCompare(ids.filter((x) => x !== id));
    return 'removed';
  }
  if (ids.length >= MAX_COMPARE) return 'full';
  setCompare([...ids, id]);
  return 'added';
}

/** Updates compare buttons, their labels, the counters and the links to /compare/. */
export function syncCompare(root: ParentNode): void {
  const ids = new Set(getCompare());
  root.querySelectorAll<HTMLButtonElement>('.js-compare').forEach((btn) => {
    const on = ids.has(btn.dataset.id ?? '');
    btn.setAttribute('aria-pressed', String(on));
    const label = btn.parentElement?.querySelector('.js-compare-label');
    if (label) label.textContent = on ? 'In your comparison' : 'Add to compare';
  });
  document.querySelectorAll<HTMLElement>('.js-compare-count').forEach((el) => (el.textContent = String(ids.size)));
  // The header and menu links only show once there is something to compare.
  document.querySelectorAll<HTMLElement>('.js-compare-link').forEach((el) => (el.hidden = ids.size === 0));
}

/** Updates heart buttons and the header counter to match the stored shortlist. */
export function syncShortlist(root: ParentNode): void {
  const ids = new Set(getShortlist());
  root.querySelectorAll<HTMLButtonElement>('.js-save').forEach((btn) => {
    const saved = ids.has(btn.dataset.id ?? '');
    btn.setAttribute('aria-pressed', String(saved));
    const label = btn.parentElement?.querySelector('.js-save-label');
    if (label) label.textContent = saved ? 'Saved to shortlist' : 'Add to shortlist';
  });
  document.querySelectorAll<HTMLElement>('.js-shortlist-count').forEach((el) => {
    el.textContent = String(ids.size);
    el.hidden = ids.size === 0;
  });
}
