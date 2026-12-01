// Jewelry listing: filter by category and metal, and sort. All cards are already in the page,
// so this only hides and reorders them. Without JavaScript, every design still shows.
type FilterName = 'category' | 'metal' | 'show';
const SORTS = ['featured', 'newest', 'price-asc', 'price-desc'];

const root = document.querySelector<HTMLElement>('[data-jewelry-list]');
if (root) {
  const grid = root.querySelector<HTMLElement>('#jewelry-grid')!;
  const count = root.querySelector<HTMLElement>('#jewelry-count')!;
  const empty = root.querySelector<HTMLElement>('#jewelry-empty')!;
  const sort = root.querySelector<HTMLSelectElement>('#jewelry-sort')!;
  const cards = [...grid.querySelectorAll<HTMLElement>('[data-item]')];
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];

  // Read the starting filters from the address, ignoring unknown values.
  const params = new URLSearchParams(location.search);
  const pick = (name: FilterName): string => {
    const value = params.get(name);
    return value && buttons.some((b) => b.dataset.filter === name && b.dataset.value === value) ? value : 'all';
  };
  const state = {
    category: pick('category'),
    metal: pick('metal'),
    show: pick('show'),
    sort: SORTS.includes(params.get('sort') ?? '') ? (params.get('sort') as string) : 'featured',
  };

  const render = () => {
    const number = (el: HTMLElement, key: 'price' | 'order') => Number(el.dataset[key]);
    const isNew = (el: HTMLElement) => (el.dataset.new === 'true' ? 0 : 1);
    const ordered = [...cards].sort((a, b) =>
      state.sort === 'newest'
        ? isNew(a) - isNew(b) || number(b, 'order') - number(a, 'order')
        : state.sort === 'price-asc'
        ? number(a, 'price') - number(b, 'price')
        : state.sort === 'price-desc'
          ? number(b, 'price') - number(a, 'price')
          : number(a, 'order') - number(b, 'order'),
    );
    let shown = 0;
    for (const card of ordered) {
      const match =
        (state.category === 'all' || card.dataset.category === state.category) &&
        (state.metal === 'all' || card.dataset.metal === state.metal) &&
        (state.show === 'all' || (state.show === 'new' ? card.dataset.new === 'true' : card.dataset.ready === 'true'));
      card.hidden = !match;
      if (match) shown++;
      grid.append(card);
    }
    count.textContent = `${shown} ${shown === 1 ? 'design' : 'designs'}`;
    empty.hidden = shown > 0;
    for (const b of buttons) b.setAttribute('aria-pressed', String(state[b.dataset.filter as FilterName] === b.dataset.value));
    sort.value = state.sort;

    const query = new URLSearchParams();
    if (state.category !== 'all') query.set('category', state.category);
    if (state.metal !== 'all') query.set('metal', state.metal);
    if (state.show !== 'all') query.set('show', state.show);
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
  render();
}
