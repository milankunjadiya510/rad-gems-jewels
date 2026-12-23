// Enhancement only: without JavaScript the shape rows are plain links.

// Hovering or focusing a shape row shows its picture.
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
  shapeIndex.addEventListener('mouseleave', () => rows.forEach((r) => r.classList.remove('is-on')));
}

export {};
