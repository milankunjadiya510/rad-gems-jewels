// Diamond search: filters, sorting, grid/table views, bulk enquiry and Excel download.
// The page is fully readable without JavaScript; this script adds instant filtering.
import { emailLink, listMessage, listSubject, MAX_STONES_PER_MESSAGE, whatsappLink } from '../lib/enquiry';
import {
  activeCount,
  applyFilters,
  emptyState,
  pageCount,
  pageSlice,
  parseQuery,
  PRESETS,
  sortStones,
  toQuery,
  type FilterState,
  type Range,
  type SortKey,
} from '../lib/filters';
import { money } from '../lib/format';
import { cardHtml, esc, rowHtml, stonesCsv } from '../lib/render';
import { SHAPE_LABELS } from '../lib/shapes';
import type { Stone } from '../lib/stones';
import { applyCurrency, getCurrency, getShortlist, MAX_COMPARE, setCompare, setShortlist, syncCompare, syncShortlist } from './client';
import { withBase } from '../lib/url';

const root = document.querySelector<HTMLElement>('[data-search]');
if (root) init(root);

function init(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>('#filters')!;
  const grid = root.querySelector<HTMLElement>('#results-grid')!;
  const tableWrap = root.querySelector<HTMLElement>('#results-table')!;
  const rows = root.querySelector<HTMLElement>('#results-rows')!;
  const count = root.querySelector<HTMLElement>('#result-count')!;
  const chips = root.querySelector<HTMLElement>('#active-chips')!;
  const pager = root.querySelector<HTMLElement>('#pager')!;
  const bulk = root.querySelector<HTMLElement>('#bulk')!;
  const empty = root.querySelector<HTMLElement>('#results-empty')!;
  const clearAll = root.querySelector<HTMLElement>('#clear-all')!;
  const search = form.querySelector<HTMLInputElement>('input[name="q"]')!;
  const basePath = root.dataset.base ?? withBase('/laboratory-grown-diamonds/');
  const origin = location.origin;

  let stones: Stone[] = [];
  let state: FilterState = parseQuery(new URLSearchParams(location.search));
  const ssrPage = Number(root.dataset.ssrPage ?? '1');
  // On /page/3/, keep page 3 unless the address sets filters. Tracking tags such as
  // ?utm_source or ?fbclid (added to shared links) don't count.
  if (ssrPage > 1 && !toQuery(state).toString()) state.page = ssrPage;
  const selected = new Set<string>();

  const data: Promise<Stone[]> = fetch(`${basePath}stones.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Stone[]>;
    })
    .then((all) => (stones = all));
  // Without the stock list the filters can't work: say so instead of showing a wrong count.
  data.catch(() => {
    count.textContent = 'The stock list could not load. Please check your connection and reload the page.';
  });

  // The form is filled from the address further down, once the sliders are set up.
  // Render straight away if the address already asks for filters, sorting or the table view.
  if (location.search) data.then(() => render());

  // ----- Form <-> state -------------------------------------------------------------------
  function checked(name: string): string[] {
    return [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((i) => i.value);
  }
  function range(name: string): Range {
    const value = (suffix: string) => {
      const input = form.querySelector<HTMLInputElement>(`input[name="${name}-${suffix}"]`);
      return input && input.value !== '' && Number.isFinite(Number(input.value)) ? Number(input.value) : undefined;
    };
    return { min: value('min'), max: value('max') };
  }
  function readForm(): FilterState {
    const s = emptyState();
    s.shapes = checked('shape') as FilterState['shapes'];
    s.colours = checked('color') as FilterState['colours'];
    s.clarities = checked('clarity') as FilterState['clarities'];
    s.cuts = checked('cut') as FilterState['cuts'];
    s.polish = checked('polish') as FilterState['polish'];
    s.symmetry = checked('sym') as FilterState['symmetry'];
    s.fluorescence = checked('fluor') as FilterState['fluorescence'];
    s.certs = checked('cert') as FilterState['certs'];
    s.treatments = checked('treat') as FilterState['treatments'];
    s.carat = range('carat');
    s.price = range('price');
    s.ratio = range('ratio');
    s.table = range('table');
    s.depth = range('depth');
    s.q = search.value.trim().slice(0, 40);
    s.sort = ((form.querySelector<HTMLSelectElement>('select[name="sort"]')?.value ?? 'newest') as SortKey);
    s.view = checked('view')[0] === 'table' ? 'table' : 'grid';
    return s;
  }
  function writeForm(s: FilterState): void {
    const lists: Record<string, string[]> = {
      shape: s.shapes, color: s.colours, clarity: s.clarities, cut: s.cuts, polish: s.polish,
      sym: s.symmetry, fluor: s.fluorescence, cert: s.certs, treat: s.treatments, view: [s.view],
    };
    form.querySelectorAll<HTMLInputElement>('input[type="checkbox"], input[type="radio"]').forEach((input) => {
      if (input.name in lists) input.checked = lists[input.name].includes(input.value);
    });
    const ranges: Record<string, Range> = { carat: s.carat, price: s.price, ratio: s.ratio, table: s.table, depth: s.depth };
    for (const [name, r] of Object.entries(ranges)) {
      const min = form.querySelector<HTMLInputElement>(`input[name="${name}-min"]`);
      const max = form.querySelector<HTMLInputElement>(`input[name="${name}-max"]`);
      if (min) min.value = r.min === undefined ? '' : String(r.min);
      if (max) max.value = r.max === undefined ? '' : String(r.max);
    }
    const sort = form.querySelector<HTMLSelectElement>('select[name="sort"]');
    if (sort) sort.value = s.sort;
    if (search.value.trim() !== s.q) search.value = s.q;
    syncSliders();
  }

  // ----- Two-handle sliders (carat, price) ------------------------------------------------
  // The number boxes are the source of truth; the sliders mirror them. A handle at either end
  // means "no limit", so the number box beside it is emptied.
  const duals = [...form.querySelectorAll<HTMLElement>('[data-dual]')].map((el) => {
    const [lo, hi] = el.querySelectorAll<HTMLInputElement>('input[type="range"]');
    const name = el.dataset.dual!;
    const box = (end: 'min' | 'max') => form.querySelector<HTMLInputElement>(`input[name="${name}-${end}"]`)!;
    return { el, lo, hi, name, min: Number(lo.min), max: Number(lo.max), boxMin: box('min'), boxMax: box('max') };
  });
  type Dual = (typeof duals)[number];
  function paint(d: Dual): void {
    const pct = (v: string) => `${((Number(v) - d.min) / (d.max - d.min || 1)) * 100}%`;
    d.el.style.setProperty('--a', pct(d.lo.value));
    d.el.style.setProperty('--b', pct(d.hi.value));
  }
  function syncSliders(): void {
    for (const d of duals) {
      const r = range(d.name);
      const clamp = (v: number) => Math.min(d.max, Math.max(d.min, v));
      d.lo.value = String(clamp(r.min ?? d.min));
      d.hi.value = String(clamp(r.max ?? d.max));
      paint(d);
    }
  }
  for (const d of duals) {
    d.el.addEventListener('input', (event) => {
      const moved = event.target as HTMLInputElement;
      // Handles can meet but not cross.
      if (Number(d.lo.value) > Number(d.hi.value)) {
        if (moved === d.lo) d.lo.value = d.hi.value;
        else d.hi.value = d.lo.value;
      }
      d.boxMin.value = Number(d.lo.value) <= d.min ? '' : d.lo.value;
      d.boxMax.value = Number(d.hi.value) >= d.max ? '' : d.hi.value;
      paint(d);
      // The event goes on to the form, which reads the boxes and filters.
    });
  }

  // ----- Phones: the Filters button opens grades, sliders and the rest ----------------------
  const panel = form.querySelector<HTMLElement>('[data-filter-panel]');
  const toggle = form.querySelector<HTMLButtonElement>('.fp-toggle');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    panel?.classList.toggle('is-open', open);
  });

  // Fill the form from the address (filters in a shared link) now that the sliders exist.
  writeForm(state);
  updateSummaries(state);

  // ----- Rendering ----------------------------------------------------------------------
  function render(scrollToTop = false): void {
    const matches = sortStones(applyFilters(stones, state), state.sort);
    const pages = pageCount(matches.length);
    state.page = Math.min(state.page, pages);
    const slice = pageSlice(matches, state.page);

    root.dataset.view = state.view;
    if (state.view === 'grid') grid.innerHTML = slice.map((s) => cardHtml(s, origin)).join('');
    else rows.innerHTML = slice.map((s) => rowHtml(s, selected.has(s.id))).join('');
    const none = matches.length === 0;
    empty.hidden = !none;
    grid.hidden = none || state.view !== 'grid';
    tableWrap.hidden = none || state.view !== 'table';
    renderShapeCounts();

    count.textContent = `${matches.length} laboratory-grown ${matches.length === 1 ? 'diamond' : 'diamonds'}`;
    renderChips();
    updateSummaries(state);
    syncSliders();
    renderPager(pages);
    applyCurrency(root);
    syncShortlist(root);
    syncCompare(root);
    updateBulk();

    const qs = toQuery(state).toString();
    history.replaceState(null, '', basePath + (qs ? `?${qs}` : ''));
    if (scrollToTop) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.querySelector('#results-top')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    }
  }

  /** Each shape button shows how many stones it would add, given every other filter. */
  function renderShapeCounts(): void {
    const tally = new Map<string, number>();
    for (const s of applyFilters(stones, { ...state, shapes: [] })) tally.set(s.shape, (tally.get(s.shape) ?? 0) + 1);
    root.querySelectorAll<HTMLElement>('[data-shape-count]').forEach((el) => {
      const n = tally.get(el.dataset.shapeCount ?? '') ?? 0;
      el.textContent = String(n);
      el.closest('.shape-btn')?.classList.toggle('is-empty', n === 0);
    });
  }

  function renderPager(pages: number): void {
    if (pages <= 1) {
      pager.innerHTML = '';
      return;
    }
    const items: string[] = [];
    const button = (page: number, label = String(page), aria = `Page ${page}`) =>
      `<button type="button" class="pager-btn" data-goto-page="${page}" aria-label="${aria}" ${page === state.page ? 'aria-current="page"' : ''}>${label}</button>`;
    if (state.page > 1) items.push(button(state.page - 1, '‹', 'Previous page'));
    for (let p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - state.page) <= 1) items.push(button(p));
      else if (!items[items.length - 1]?.includes('pager-gap')) items.push('<span class="pager-gap">…</span>');
    }
    if (state.page < pages) items.push(button(state.page + 1, '›', 'Next page'));
    pager.innerHTML = items.join('');
  }

  function rangeText(r: Range, format: (n: number) => string): string | null {
    if (r.min === undefined && r.max === undefined) return null;
    if (r.min !== undefined && r.max !== undefined) return `${format(r.min)} to ${format(r.max)}`;
    return r.min !== undefined ? `from ${format(r.min)}` : `up to ${format(r.max!)}`;
  }

  function renderChips(): void {
    const items: Array<[string, string]> = [];
    // Typed by the visitor (or in a shared link), so escape it before it goes into the page.
    if (state.q) items.push(['q', `“${esc(state.q)}”`]);
    state.shapes.forEach((v) => items.push([`shape:${v}`, SHAPE_LABELS[v]]));
    const listLabel = (key: string, label: string, values: string[]) => {
      if (values.length) items.push([key, `${label}: ${values.join(', ')}`]);
    };
    listLabel('color', 'Color', state.colours);
    listLabel('clarity', 'Clarity', state.clarities);
    listLabel('cut', 'Cut', state.cuts);
    listLabel('polish', 'Polish', state.polish);
    listLabel('sym', 'Symmetry', state.symmetry);
    listLabel('fluor', 'Fluorescence', state.fluorescence);
    listLabel('cert', 'Certificate', state.certs.map((c) => (c === 'igi' ? 'IGI certified' : 'No IGI report yet')));
    listLabel('treat', 'Treatment', state.treatments.map((t) => (t === 'as-grown' ? 'As grown' : 'Treated')));
    const ranged: Array<[string, string, Range, (n: number) => string]> = [
      ['carat', 'Carat', state.carat, (n) => n.toFixed(2)],
      ['price', 'Price', state.price, (n) => money(n, 'USD')],
      ['ratio', 'L/W', state.ratio, (n) => n.toFixed(2)],
      ['table', 'Table', state.table, (n) => `${n}%`],
      ['depth', 'Depth', state.depth, (n) => `${n}%`],
    ];
    ranged.forEach(([key, label, r, f]) => {
      const text = rangeText(r, f);
      if (text) items.push([key, `${label} ${text}`]);
    });
    chips.innerHTML = items
      .map(([key, label]) => `<button type="button" class="filter-chip" data-remove="${key}">${label} <span aria-hidden="true">×</span><span class="sr-only">Remove filter</span></button>`)
      .join('');
    clearAll.hidden = !items.length;
  }

  function updateSummaries(s: FilterState): void {
    const set = (key: string, text: string | null, n = 0) => {
      const el = root.querySelector<HTMLElement>(`[data-summary="${key}"]`);
      if (el) el.textContent = text ?? (n ? `${n} selected` : 'All');
    };
    set('carat', rangeText(s.carat, (n) => n.toFixed(2)));
    set('price', rangeText(s.price, (n) => money(n, 'USD')));
    set('color', s.colours.length ? s.colours.join(', ') : null);
    set('clarity', s.clarities.length ? s.clarities.join(', ') : null);
    set('cut', s.cuts.length ? s.cuts.join(', ') : null);
    const more = activeCount({ ...s, shapes: [], carat: {}, price: {}, colours: [], clarities: [], cuts: [], q: '' });
    const moreEl = root.querySelector<HTMLElement>('[data-summary="more"]');
    if (moreEl) moreEl.textContent = more ? `(${more})` : '';
    // The phones' Filters button counts everything set behind it (shapes and the search box are in view).
    const behind = activeCount({ ...s, shapes: [], q: '' });
    const allEl = root.querySelector<HTMLElement>('[data-summary="all"]');
    if (allEl) {
      allEl.textContent = String(behind);
      allEl.hidden = !behind;
    }
  }

  // ----- Bulk selection (table view) ----------------------------------------------------
  function selectedStones(): Stone[] {
    return stones.filter((s) => selected.has(s.id));
  }

  const csvButton = root.querySelector<HTMLButtonElement>('#download-csv');
  const csvUsesSelection = () => state.view === 'table' && selected.size > 0;

  function updateBulk(): void {
    const list = selectedStones();
    if (csvButton) csvButton.textContent = csvUsesSelection() ? `Download ${list.length} selected (Excel)` : 'Download list (Excel)';
    bulk.hidden = state.view !== 'table' || list.length === 0;
    const summary = bulk.querySelector<HTMLElement>('#bulk-summary')!;
    const carats = list.reduce((sum, s) => sum + s.carat, 0);
    const priced = list.filter((s) => s.priceUsd !== null);
    const total = priced.reduce((sum, s) => sum + (s.priceUsd ?? 0), 0);
    summary.innerHTML = `<strong>${list.length} selected</strong> · ${carats.toFixed(2)} ct${
      priced.length ? ` · <span data-usd="${total}">${money(total, getCurrency())}</span>` : ''
    }${priced.length < list.length ? ' + price on request' : ''}`;
    applyCurrency(summary);
    const trade = bulk.querySelector<HTMLInputElement>('#bulk-trade')?.checked ?? false;
    const tooMany = list.length > MAX_STONES_PER_MESSAGE;
    const wa = bulk.querySelector<HTMLAnchorElement>('#bulk-wa')!;
    const mail = bulk.querySelector<HTMLAnchorElement>('#bulk-email')!;
    const note = bulk.querySelector<HTMLElement>('#bulk-note')!;
    note.hidden = !tooMany;
    // Same pattern as the Shortlist page: without an href the link can't send an old list, and
    // aria-disabled tells screen reader users why the button does nothing.
    const disabled = tooMany || !list.length;
    for (const a of [wa, mail]) {
      a.classList.toggle('is-disabled', disabled);
      if (disabled) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
      } else {
        a.removeAttribute('aria-disabled');
      }
    }
    if (!disabled) {
      wa.href = whatsappLink(listMessage(list, trade));
      mail.href = emailLink(listSubject(list), listMessage(list, trade));
    }
    const all = root.querySelector<HTMLInputElement>('.js-select-all');
    const boxes = [...rows.querySelectorAll<HTMLInputElement>('.js-select')];
    if (all) all.checked = boxes.length > 0 && boxes.every((b) => b.checked);
    // Compare takes two to four stones; the button says why when it can't.
    const compareBtn = bulk.querySelector<HTMLButtonElement>('#bulk-compare');
    if (compareBtn) {
      const ok = list.length >= 2 && list.length <= MAX_COMPARE;
      compareBtn.disabled = !ok;
      compareBtn.textContent = ok ? `Compare ${list.length} stones` : list.length > MAX_COMPARE ? `Compare: choose up to ${MAX_COMPARE}` : 'Compare: choose 2 or more';
    }
  }

  // ----- Events ---------------------------------------------------------------------------
  let timer: number | undefined;
  const onFormChange = (event: Event) => {
    // Wait while someone types or drags; checkboxes and menus apply at once.
    const type = (event.target as HTMLInputElement).type;
    const delay = type === 'number' || type === 'search' ? 350 : type === 'range' ? 120 : 0;
    window.clearTimeout(timer);
    timer = window.setTimeout(async () => {
      await data;
      state = { ...readForm(), page: 1 };
      render();
    }, delay);
  };
  form.addEventListener('input', onFormChange);
  form.addEventListener('change', onFormChange);
  form.addEventListener('submit', (e) => e.preventDefault());

  root.addEventListener('click', async (event) => {
    const target = event.target as Element;
    const preset = target.closest<HTMLElement>('[data-preset]');
    const remove = target.closest<HTMLElement>('[data-remove]');
    const pageBtn = target.closest<HTMLElement>('[data-goto-page]');
    const clear = target.closest<HTMLElement>('[data-clear]');
    if (!preset && !remove && !pageBtn && !clear) return;
    // The pager and chips are redrawn, so the clicked button disappears. Remember where focus was,
    // to put keyboard users back in the same place instead of at the top of the page.
    const hadFocus = (pageBtn ?? remove ?? clear)?.contains(document.activeElement) ?? false;
    const chipIndex = remove ? [...chips.querySelectorAll('button')].indexOf(remove as HTMLButtonElement) : -1;
    await data;
    if (preset) {
      state = { ...state, ...PRESETS[preset.dataset.preset ?? '']?.apply, page: 1 };
    } else if (remove) {
      const [key, value] = (remove.dataset.remove ?? '').split(':');
      if (key === 'shape') state.shapes = state.shapes.filter((s) => s !== value);
      if (key === 'q') state.q = '';
      const lists: Record<string, keyof FilterState> = {
        color: 'colours', clarity: 'clarities', cut: 'cuts', polish: 'polish', sym: 'symmetry',
        fluor: 'fluorescence', cert: 'certs', treat: 'treatments',
      };
      if (key in lists) (state[lists[key]] as string[]) = [];
      if (['carat', 'price', 'ratio', 'table', 'depth'].includes(key)) (state[key as 'carat'] as Range) = {};
      state.page = 1;
    } else if (clear) {
      state = { ...emptyState(), sort: state.sort, view: state.view };
    } else if (pageBtn) {
      state.page = Number(pageBtn.dataset.gotoPage);
      writeForm(state);
      render(true);
      if (hadFocus) focusResults();
      return;
    }
    writeForm(state);
    render();
    if (clear) {
      // Clear all hides itself (and so does the empty-state button), so focus moves to the search box.
      search.focus();
    } else if (hadFocus) {
      const buttons = chips.querySelectorAll<HTMLButtonElement>('button');
      const next = chipIndex >= 0 ? buttons[Math.min(chipIndex, buttons.length - 1)] : undefined;
      if (next) next.focus();
      else focusResults();
    }
  });

  /** Moves focus to the result count, which also announces the new results. */
  function focusResults(): void {
    count.tabIndex = -1;
    count.focus({ preventScroll: true });
  }

  rows.addEventListener('change', (event) => {
    const box = event.target as HTMLInputElement;
    if (!box.matches('.js-select')) return;
    if (box.checked) selected.add(box.value);
    else selected.delete(box.value);
    box.closest('tr')?.classList.toggle('is-selected', box.checked);
    updateBulk();
  });
  root.querySelector('.js-select-all')?.addEventListener('change', (event) => {
    const on = (event.target as HTMLInputElement).checked;
    rows.querySelectorAll<HTMLInputElement>('.js-select').forEach((box) => {
      box.checked = on;
      if (on) selected.add(box.value);
      else selected.delete(box.value);
      box.closest('tr')?.classList.toggle('is-selected', on);
    });
    updateBulk();
  });
  bulk.querySelector('#bulk-trade')?.addEventListener('change', updateBulk);
  bulk.querySelector('#bulk-save')?.addEventListener('click', () => {
    setShortlist([...getShortlist(), ...selected]);
    syncShortlist(document);
  });
  bulk.querySelector('#bulk-clear')?.addEventListener('click', () => {
    selected.clear();
    render();
  });
  bulk.querySelector('#bulk-compare')?.addEventListener('click', () => {
    if (selected.size < 2 || selected.size > MAX_COMPARE) return;
    setCompare([...selected]);
    location.href = withBase('/compare/');
  });

  csvButton?.addEventListener('click', async () => {
    await data;
    // Checked stones (table view) download on their own; otherwise every stone that matches.
    const picked = csvUsesSelection() ? selectedStones() : applyFilters(stones, state);
    const matches = sortStones(picked, state.sort);
    const blob = new Blob([stonesCsv(matches, origin)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'laboratory-grown-diamonds.csv';
    // Some browsers (Safari, older Firefox) need the link in the page, and cancel the download if
    // the file's address is released straight away, so release it a little later.
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  });

  document.addEventListener('currencychange', () => updateBulk());
}
