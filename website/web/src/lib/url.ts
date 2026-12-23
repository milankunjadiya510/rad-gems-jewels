// Always write internal links as withBase('/jewelry/'), so they work in a subfolder too.

const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/');

/** Safe to call twice on the same path. */
export function withBase(path: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(path)) return path; // https:, mailto:, tel:, #anchor
  if (BASE !== '/' && (path === BASE.slice(0, -1) || path.startsWith(BASE))) return path;
  return BASE + path.replace(/^\//, '');
}

export function withoutBase(pathname: string): string {
  return BASE !== '/' && pathname.startsWith(BASE) ? `/${pathname.slice(BASE.length)}` : pathname;
}
