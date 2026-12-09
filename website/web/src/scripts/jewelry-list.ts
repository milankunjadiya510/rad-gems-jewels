// Jewelry listing: search by words, filter by category, metal, new or ready, price, total carat and
// center stone shape, and sort. All cards are already in the page, so this only hides and reorders them.
// Without JavaScript, every design still shows. Filters are kept in the address, so links share.
type FilterName = 'category' | 'metal' | 'show';
type RangeName = 'price' | 'carat';
interface Bounds {
  min?: number;
  max?: number;
}
const SORTS = ['featured', 'newest', 'price-asc', 'price-desc'];

const root = document.querySelector<HTMLElement>('[data-jewelry-list]');
if (root) {
  const grid = root.querySelector<HTMLElement>('#jewelry-grid')!;
  const count = root.querySelector<HTMLElement>('#jewelry-count')!;
  const empty = root.querySelector<HTMLElement>('#jewelry-empty')!;
  const sort = root.querySelector<HTMLSelectElement>('#jewelry-sort')!;
  const shapeSelect = root.querySelector<HTMLSelectElement>('#jewelry-shape');
  const search = root.querySelector<HTMLInputElement>('#jewelry-search');
  const countSpans = [...root.querySelectorAll<HTMLElement>('[data-count]')];
  const cards = [...grid.querySelectorAll<HTMLElement>('[data-item]')];
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const box = (name: RangeName, end: 'min' | 'max') =>
    root.querySelector<HTMLInputElement>(`input[type="number"][data-range="${name}"][data-end="${end}"]`);

  // Read the starting filters from the address, ignoring unknown values.
  const params = new URLSearchParams(location.search);
  const pick = (name: FilterName): string => {
    const value = params.get(name);
    return value && buttons.some((b) => b.dataset.filter === name && b.dataset.value === value) ? value : 'all';
  };
  const number = (v: string | undefined) => (v !== undefined && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : undefined);
  const readRange = (name: RangeName): Bounds => {
    const [min, max] = (params.get(name) ?? '').split('-');
    return { min: number(min), max: number(max) };
  };
  const shapeParam = params.get('shape') ?? 'all';
  const state = {
    category: pick('category'),
    metal: pick('metal'),
    show: pick('show'),
    sort: SORTS.includes(params.get('sort') ?? '') ? (params.get('sort') as string) : 'featured',
    price: readRange('price'),
    carat: readRange('carat'),
    shape: shapeSelect && [...shapeSelect.options].some((o) => o.value === shapeParam) ? shapeParam : 'all',
    q: (params.get('q') ?? '').slice(0, 80),
  };

  // Search words: lower case, no accents, a plural "s" dropped so "rings" also finds "ring".
  const words = (text: string) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .split(/[^a-z0-9-]+/)
      .filter(Boolean)
      .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));

  // ----- Two-handle sliders: the number boxes are the source of truth ------------------------
  const duals = [...root.querySelectorAll<HTMLElement>('[data-dual]')].map((el) => {
    const [lo, hi] = el.querySelectorAll<HTMLInputElement>('input[type="range"]');
    const name = el.dataset.dual as RangeName;
    return { el, lo, hi, name, min: Number(lo.min), max: Number(lo.max) };
  });
  const paint = (d: (typeof duals)[number]) => {
    const pct = (v: string) => `${((Number(v) - d.min) / (d.max - d.min || 1)) * 100}%`;
    d.el.style.setProperty('--a', pct(d.lo.value));
    d.el.style.setProperty('--b', pct(d.hi.value));
  };
  const syncSliders = () => {
    for (const d of duals) {
      const r = state[d.name];
      const clamp = (v: number) => Math.min(d.max, Math.max(d.min, v));
      d.lo.value = String(clamp(r.min ?? d.min));
      d.hi.value = String(clamp(r.max ?? d.max));
      paint(d);
    }
  };
  const writeBoxes = () => {
    for (const name of ['price', 'carat'] as RangeName[]) {
      const lo = box(name, 'min');
      const hi = box(name, 'max');
      if (lo) lo.value = state[name].min === undefined ? '' : String(state[name].min);
      if (hi) hi.value = state[name].max === undefined ? '' : String(state[name].max);
    }
    if (shapeSelect) shapeSelect.value = state.shape;
    if (search) search.value = state.q;
  };

  const inRange = (v: number, r: Bounds) => (r.min === undefined || v >= r.min) && (r.max === undefined || v <= r.max);

  // Designs shown at a time; "Show more" adds the next batch. Without JavaScript, all show.
  const PAGE = 24;
  let limit = PAGE;
  const more = root.querySelector<HTMLButtonElement>('#jewelry-more');

  const render = (keepLimit = false) => {
    if (!keepLimit) limit = PAGE;
    const num =(el: HTMLElement, key: 'price' | 'order' | 'carat') => Number(el.dataset[key]);
    const isNew = (el: HTMLElement) => (el.dataset.new === 'true' ? 0 : 1);
    const ordered = [...cards].sort((a, b) =>
      state.sort === 'newest'
        ? isNew(a) - isNew(b) || num(b, 'order') - num(a, 'order')
        : state.sort === 'price-asc'
          ? num(a, 'price') - num(b, 'price')
          : state.sort === 'price-desc'
            ? num(b, 'price') - num(a, 'price')
            : num(a, 'order') - num(b, 'order'),
    );
    const terms = words(state.q);
    // Each category button counts the designs that pass every filter except the category itself.
    const tally: Record<string, number> = { all: 0 };
    let shown = 0;
    for (const card of ordered) {
      const cats = (card.dataset.category ?? '').split(' ');
      const others =
        (state.metal === 'all' || card.dataset.metal === state.metal) &&
        (state.show === 'all' || (state.show === 'new' ? card.dataset.new === 'true' : card.dataset.ready === 'true')) &&
        inRange(num(card, 'price'), state.price) &&
        inRange(num(card, 'carat'), state.carat) &&
        (state.shape === 'all' || card.dataset.shape === state.shape) &&
        // Each word must start a word (or a part after a hyphen) in the card, so "ring" finds
        // rings but not earrings, and "stone" finds "three-stone".
        terms.every((t) => {
          const text = ` ${card.dataset.search ?? ''}`;
          return text.includes(` ${t}`) || text.includes(`-${t}`);
        });
      if (others) {
        tally.all++;
        for (const c of cats) tally[c] = (tally[c] ?? 0) + 1;
      }
      const match = others && (state.category === 'all' || cats.includes(state.category));
      if (match) shown++;
      card.hidden = !match || shown > limit;
    }
    for (const span of countSpans) {
      const n = tally[span.dataset.count ?? ''] ?? 0;
      span.textContent = String(n);
      span.closest('button')?.classList.toggle('is-empty', n === 0);
    }
    // Move cards only when the order changed: re-adding all of them makes every card fade in
    // again and costs seconds of layout work on phones.
    const current = [...grid.children];
    if (ordered.some((card, i) => current[i] !== card)) grid.append(...ordered);
    if (more) {
      more.hidden = shown <= limit;
      more.textContent = `Show more designs (${shown - limit} more)`;
    }
    count.textContent = `${shown} ${shown === 1 ? 'design' : 'designs'}`;
    empty.hidden = shown > 0;
    for (const b of buttons) b.setAttribute('aria-pressed', String(state[b.dataset.filter as FilterName] === b.dataset.value));
    sort.value = state.sort;
    syncSliders();
    showActive();

    const query = new URLSearchParams();
    if (state.category !== 'all') query.set('category', state.category);
    if (state.metal !== 'all') query.set('metal', state.metal);
    if (state.show !== 'all') query.set('show', state.show);
    for (const name of ['price', 'carat'] as RangeName[]) {
      const r = state[name];
      if (r.min !== undefined || r.max !== undefined) query.set(name, `${r.min ?? ''}-${r.max ?? ''}`);
    }
    if (state.shape !== 'all') query.set('shape', state.shape);
    if (state.q.trim()) query.set('q', state.q.trim());
    if (state.sort !== 'featured') query.set('sort', state.sort);
    const qs = query.toString();
    history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : ''));
  };

  // ----- Filters in use: one removable chip each, a count on the phone Filters button ---------
  const activeBox = root.querySelector<HTMLElement>('#jewelry-active');
  const resetButton = root.querySelector<HTMLButtonElement>('#jewelry-reset');
  const badge = root.querySelector<HTMLElement>('[data-active-count]');
  const labelOf = (name: FilterName) =>
    buttons.find((b) => b.dataset.filter === name && b.dataset.value === state[name])?.dataset.label ?? state[name];
  const rangeText = (r: Bounds, format: (n: number) => string) =>
    r.min !== undefined && r.max !== undefined
      ? `${format(r.min)} to ${format(r.max)}`
      : r.min !== undefined
        ? `From ${format(r.min)}`
        : `Up to ${format(r.max as number)}`;
  const activeFilters = (): Array<[string, string]> => {
    const list: Array<[string, string]> = [];
    if (state.q.trim()) list.push(['q', `“${state.q.trim()}”`]);
    if (state.category !== 'all') list.push(['category', labelOf('category')]);
    if (state.show !== 'all') list.push(['show', labelOf('show')]);
    if (state.metal !== 'all') list.push(['metal', labelOf('metal')]);
    if (state.price.min !== undefined || state.price.max !== undefined)
      list.push(['price', rangeText(state.price, (n) => `US$${n.toLocaleString('en-US')}`)]);
    if (state.carat.min !== undefined || state.carat.max !== undefined)
      list.push(['carat', `${rangeText(state.carat, (n) => String(n))} ct`]);
    if (state.shape !== 'all' && shapeSelect) list.push(['shape', `${shapeSelect.selectedOptions[0]?.text ?? state.shape} center stone`]);
    return list;
  };
  function showActive(): void {
    const list = activeFilters();
    if (activeBox) {
      // Built with textContent, so a typed search never becomes markup.
      activeBox.replaceChildren(
        ...list.map(([key, label]) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'filter-chip';
          chip.dataset.remove = key;
          chip.append(`${label} `);
          const x = document.createElement('span');
          x.setAttribute('aria-hidden', 'true');
          x.textContent = '×';
          const sr = document.createElement('span');
          sr.className = 'sr-only';
          sr.textContent = 'Remove filter';
          chip.append(x, sr);
          return chip;
        }),
      );
    }
    if (resetButton) resetButton.hidden = list.length === 0;
    // The phone Filters button counts what is inside it (not the search or category).
    const inside = list.filter(([key]) => key !== 'q' && key !== 'category').length;
    if (badge) {
      badge.hidden = inside === 0;
      badge.textContent = String(inside);
    }
  }
  const clearAll = () => {
    Object.assign(state, { category: 'all', metal: 'all', show: 'all', price: {}, carat: {}, shape: 'all', q: '' });
    writeBoxes();
    render();
  };

  const panel = root.querySelector<HTMLElement>('[data-filter-panel]');
  const toggle = root.querySelector<HTMLButtonElement>('.fp-toggle');

  root.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('.fp-toggle') && toggle) {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      panel?.classList.toggle('is-open', open);
      return;
    }
    if (target.closest('[data-clear-all]')) {
      clearAll();
      search?.focus();
      return;
    }
    const chip = target.closest<HTMLButtonElement>('[data-remove]');
    if (chip) {
      const key = chip.dataset.remove as string;
      const index = [...(activeBox?.children ?? [])].indexOf(chip);
      if (key === 'price' || key === 'carat') state[key] = {};
      else if (key === 'q') state.q = '';
      else state[key as FilterName | 'shape'] = 'all';
      writeBoxes();
      render();
      // Keep keyboard focus in the row: the next chip, or the search box when none is left.
      const next = activeBox?.children[Math.min(index, (activeBox?.children.length ?? 1) - 1)] as HTMLElement | undefined;
      (next ?? search)?.focus();
      return;
    }
    const button = target.closest<HTMLButtonElement>('[data-filter]');
    if (!button) return;
    state[button.dataset.filter as FilterName] = button.dataset.value ?? 'all';
    render();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    render();
  });
  shapeSelect?.addEventListener('change', () => {
    state.shape = shapeSelect.value;
    render();
  });

  // Typing in a number box or the search box: wait a moment, then filter.
  let timer: number | undefined;
  search?.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      state.q = search.value.slice(0, 80);
      render();
    }, 250);
  });
  root.querySelectorAll<HTMLInputElement>('input[type="number"][data-range]').forEach((input) => {
    input.addEventListener('input', () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const name = input.dataset.range as RangeName;
        state[name] = { min: number(box(name, 'min')?.value), max: number(box(name, 'max')?.value) };
        render();
      }, 350);
    });
  });
  // Dragging a handle: a handle at an end means no limit.
  for (const d of duals) {
    d.el.addEventListener('input', (event) => {
      const moved = event.target as HTMLInputElement;
      if (Number(d.lo.value) > Number(d.hi.value)) {
        if (moved === d.lo) d.lo.value = d.hi.value;
        else d.hi.value = d.lo.value;
      }
      state[d.name] = {
        min: Number(d.lo.value) <= d.min ? undefined : Number(d.lo.value),
        max: Number(d.hi.value) >= d.max ? undefined : Number(d.hi.value),
      };
      paint(d);
      writeBoxes();
      window.clearTimeout(timer);
      timer = window.setTimeout(render, 120);
    });
  }

  more?.addEventListener('click', () => {
    const firstNew = limit;
    limit += PAGE;
    render(true);
    // Keyboard and screen reader users land on the first design just added.
    const visible = [...grid.children].filter((c) => !(c as HTMLElement).hidden);
    visible[firstNew]?.querySelector<HTMLElement>('.stone-title a')?.focus();
  });

  resetButton?.addEventListener('click', () => {
    clearAll();
    search?.focus();
  });

  writeBoxes();
  render();
}
