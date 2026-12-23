// "Recently viewed", kept on this device only; same IDs as the shortlist.
import { JEWELRY_PREFIX, jewelryCardHtml, type JewelryCardData } from '../lib/jewelry-card';
import { cardHtml } from '../lib/render';
import type { Stone } from '../lib/stones';
import { withBase } from '../lib/url';
import { applyCurrency, syncCompare, syncShortlist } from './client';

const KEY = 'recent';
const KEEP = 12;
const SHOW = 4;

const read = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
};

const json = <T,>(path: string) =>
  fetch(withBase(path)).then((r) => {
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json() as Promise<T>;
  });

for (const block of document.querySelectorAll<HTMLElement>('[data-recent]')) {
  const current = block.dataset.current ?? '';
  const seen = read();
  if (current) {
    try {
      localStorage.setItem(KEY, JSON.stringify([current, ...seen.filter((id) => id !== current)].slice(0, KEEP)));
    } catch {
      /* storage blocked: nothing to remember */
    }
  }
  const ids = seen.filter((id) => id !== current);
  if (!ids.length) continue;

  const wantStones = ids.some((id) => !id.startsWith(JEWELRY_PREFIX));
  const wantDesigns = ids.some((id) => id.startsWith(JEWELRY_PREFIX));
  Promise.all([
    wantStones ? json<Stone[]>('/laboratory-grown-diamonds/stones.json') : Promise.resolve([] as Stone[]),
    wantDesigns ? json<JewelryCardData[]>('/jewelry/jewelry.json') : Promise.resolve([] as JewelryCardData[]),
  ])
    .then(([stones, designs]) => {
      // Sold stones and removed designs drop out; the rest keep the order they were seen in.
      const cards = ids
        .map((id) => {
          if (id.startsWith(JEWELRY_PREFIX)) {
            const d = designs.find((x) => x.code === id.slice(JEWELRY_PREFIX.length));
            return d ? jewelryCardHtml(d) : '';
          }
          const s = stones.find((x) => x.id === id && x.status !== 'sold');
          return s ? cardHtml(s, location.origin) : '';
        })
        .filter(Boolean)
        .slice(0, SHOW);
      if (!cards.length) return;
      const grid = block.querySelector<HTMLElement>('[data-recent-grid]')!;
      grid.innerHTML = cards.join('');
      applyCurrency(grid);
      syncShortlist(grid);
      syncCompare(grid);
      block.hidden = false;
    })
    .catch(() => {
      /* the block stays hidden */
    });
}
