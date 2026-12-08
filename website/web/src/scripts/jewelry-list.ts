// Jewelry listing: filter by category, metal, new or ready, price, total carat and center stone
// shape, and sort. All cards are already in the page, so this only hides and reorders them.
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
  };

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
    let shown = 0;
    for (const card of ordered) {
      const match =
        (state.category === 'all' || (card.dataset.category ?? '').split(' ').includes(state.category)) &&
        (state.metal === 'all' || card.dataset.metal === state.metal) &&
        (state.show === 'all' || (state.show === 'new' ? card.dataset.new === 'true' : card.dataset.ready === 'true')) &&
        inRange(num(card, 'price'), state.price) &&
        inRange(num(card, 'carat'), state.carat) &&
        (state.shape === 'all' || card.dataset.shape === state.shape);
      if (match) shown++;
      card.hidden = !match || shown > limit;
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

    const query = new URLSearchParams();
    if (state.category !== 'all') query.set('category', state.category);
    if (state.metal !== 'all') query.set('metal', state.metal);
    if (state.show !== 'all') query.set('show', state.show);
    for (const name of ['price', 'carat'] as RangeName[]) {
      const r = state[name];
      if (r.min !== undefined || r.max !== undefined) query.set(name, `${r.min ?? ''}-${r.max ?? ''}`);
    }
    if (state.shape !== 'all') query.set('shape', state.shape);
    if (state.sort !== 'featured') query.set('sort', state.sort);
    const qs = query.toString();
    history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : ''));
  };

  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-filter]');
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

  // Typing in a number box: wait a moment, then filter.
  let timer: number | undefined;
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

  root.querySelector('#jewelry-reset')?.addEventListener('click', () => {
    Object.assign(state, { category: 'all', metal: 'all', show: 'all', price: {}, carat: {}, shape: 'all' });
    writeBoxes();
    render();
  });

  writeBoxes();
  render();
}
