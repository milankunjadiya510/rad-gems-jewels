// Site paths that work both at the top of a domain and in a subfolder (GitHub Pages serves this
// site from /seedlight-atelier/, the repository name). The subfolder comes from the BASE_PATH build variable, which
// astro.config.mjs passes to Astro as `base`; locally and on Cloudflare it is just "/".
// Always write internal links as withBase('/jewelry/') rather than a bare '/jewelry/'.

const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/');

/** Adds the site's base path to an internal path. Safe to call twice on the same path. */
export function withBase(path: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(path)) return path; // https:, mailto:, tel:, #anchor
  if (BASE !== '/' && (path === BASE.slice(0, -1) || path.startsWith(BASE))) return path;
  return BASE + path.replace(/^\//, '');
}

/** Removes the base path, for comparing a page address with a plain internal path. */
export function withoutBase(pathname: string): string {
  return BASE !== '/' && pathname.startsWith(BASE) ? `/${pathname.slice(BASE.length)}` : pathname;
}
