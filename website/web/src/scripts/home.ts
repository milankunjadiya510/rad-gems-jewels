// Home page shape explorer. Without JavaScript each shape is a link to its own page;
// with it, hovering, focusing or tapping a shape previews it in the panel beside the list.
const root = document.querySelector<HTMLElement>('[data-shape-explorer]');
if (root) {
  const tabs = [...root.querySelectorAll<HTMLAnchorElement>('[role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const finePointer = window.matchMedia('(hover: hover)').matches;

  const select = (tab: HTMLAnchorElement, focus = false) => {
    const shape = tab.dataset.shape;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      const on = p.dataset.panel === shape;
      if (on && p.hidden) {
        // Re-insert the drawing so its line animation plays again.
        const stage = p.querySelector('.shape-stage');
        if (stage) stage.innerHTML = stage.innerHTML;
      }
      p.hidden = !on;
    });
    if (focus) tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1;
    // First tap previews the shape; a tap on the shape already shown opens its page.
    tab.addEventListener('click', (event) => {
      if (tab.getAttribute('aria-selected') !== 'true') {
        event.preventDefault();
        select(tab);
      }
    });
    if (finePointer) tab.addEventListener('mouseenter', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const cols = 5;
      const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
      if (event.key === 'Home') {
        event.preventDefault();
        select(tabs[0], true);
      } else if (event.key === 'End') {
        event.preventDefault();
        select(tabs[tabs.length - 1], true);
      } else if (event.key in moves) {
        event.preventDefault();
        select(tabs[(i + moves[event.key] + tabs.length) % tabs.length], true);
      }
    });
  });
}

export {};
