// Home page interactions (redesigned 18 December 2026). Every one is an enhancement: without
// JavaScript the shape rows are plain links, and the statement is fully shown.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Shape index: hovering or focusing a row shows that shape's picture beside the list -----
const shapeIndex = document.querySelector<HTMLElement>('[data-shape-index]');
if (shapeIndex) {
  const rows = [...shapeIndex.querySelectorAll<HTMLAnchorElement>('[data-shape]')];
  const images = [...shapeIndex.querySelectorAll<HTMLElement>('[data-shape-img]')];
  const show = (row: HTMLAnchorElement) => {
    rows.forEach((r) => r.classList.toggle('is-on', r === row));
    images.forEach((img) => img.classList.toggle('is-on', img.dataset.shapeImg === row.dataset.shape));
  };
  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => show(row));
    row.addEventListener('focus', () => show(row));
  });
  // Nothing is highlighted until the visitor points at a row; the first picture shows meanwhile.
  shapeIndex.addEventListener('mouseleave', () => rows.forEach((r) => r.classList.remove('is-on')));
}

// ----- Statement: the words light up one by one as the sentence scrolls up the screen -----
const statement = document.querySelector<HTMLElement>('[data-light-words]');
if (statement && !reducedMotion) {
  // Wrap each word of the text (not the numbers, which count up on their own) in a span.
  const walker = document.createTreeWalker(statement, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  texts.forEach((node) => {
    if (!node.textContent?.trim() || node.parentElement?.closest('.h-num')) return;
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) frag.append(part);
      else {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = part;
        frag.append(span);
      }
    });
    node.replaceWith(frag);
  });
  // Numbers light up with the words around them.
  const all = [...statement.querySelectorAll<HTMLElement>('.w, .h-num')];
  all.forEach((el) => el.classList.add('w'));

  let frame = 0;
  const paint = () => {
    frame = 0;
    const r = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the sentence's top reaches 85% of the screen, 1 when its bottom reaches 45%.
    const start = vh * 0.85;
    const end = vh * 0.45;
    const progress = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
    const lit = progress * all.length;
    all.forEach((el, i) => el.style.setProperty('--o', String(Math.min(1, Math.max(0.16, lit - i + 0.16)))));
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  paint();
}

export {};
