// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Pages kept out of the sitemap (they carry "noindex").
const NOINDEX = [
  '/shortlist/',
  '/compare/',
  // Keep Contact out of the sitemap until legal details, address, hours and reply time are confirmed.
  '/contact/',
  // Sold stones: their pages stay up (they list similar stones) but carry "noindex".
  ...soldStonePaths(),
];

/** Pages of stones marked sold, from the imported stock list or, until there is one, the sample. */
function soldStonePaths() {
  const read = (/** @type {string} */ file) => {
    try {
      return JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
    } catch {
      return null;
    }
  };
  /** @type {Array<{ id: string; shape: string; status?: string }>} */
  const stones = read('./src/data/stones.json') ?? read('./src/data/stones.sample.json') ?? [];
  return stones.filter((s) => s.status === 'sold').map((s) => `/laboratory-grown-diamonds/${`${s.id}-${s.shape}`.toLowerCase()}/`);
}

// The site's public address. Canonical links, share images, the sitemap and the page links in
// WhatsApp and email inquiries are built from it. Set SITE_URL in the host's build settings
// (Cloudflare: Settings > Build > Variables and secrets), for example the workers.dev address
// until the real domain is connected. A .com address suits a worldwide audience.
const siteUrl = process.env.SITE_URL?.trim();
// A launch build (PUBLIC_PREVIEW=false lets Google index the pages) must know the real address:
// without it every canonical link, the sitemap and the structured data would point at
// www.example.com, and Google would index that instead of the site.
if (process.env.PUBLIC_PREVIEW === 'false' && !siteUrl) {
  throw new Error('PUBLIC_PREVIEW=false needs SITE_URL (the real domain, for example https://www.radgemsandjewels.com).');
}

// The folder the site lives in. Leave BASE_PATH unset for a domain root (local, Cloudflare, the
// real domain). GitHub Pages serves this project from /<repository name>/ (rad-gems-jewels), and
// its workflow sets BASE_PATH from the repository name. Internal links go through withBase() in src/lib/url.ts.
const basePath = process.env.BASE_PATH?.trim();
const base = basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}/` : '/';

// "Last updated" dates for the sitemap, from src/pages/sitemap-dates.json.ts. The sitemap is
// written after the pages, so the file is already in dist/ when it is read (once, on first use).
/** @type {Record<string, string> | undefined} */
let sitemapDates;
const lastmod = (/** @type {string} */ path) => {
  if (!sitemapDates) {
    try {
      sitemapDates = JSON.parse(readFileSync(new URL('./dist/sitemap-dates.json', import.meta.url), 'utf8'));
    } catch {
      sitemapDates = {}; // no dates rather than a failed build
    }
  }
  return sitemapDates?.[path];
};

export default defineConfig({
  site: siteUrl ? (/^https?:\/\//.test(siteUrl) ? siteUrl : `https://${siteUrl}`) : 'https://www.example.com',
  base,
  trailingSlash: 'always',
  // The brand's only typeface. Astro downloads it at build time and serves it from this site.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Jost',
      cssVariable: '--font-jost',
      weights: [300, 400],
      styles: ['normal'],
      subsets: ['latin'],
    },
    // Display serif for the large editorial lines on Home and in the header and footer
    // (decided 18 December 2026). Jost stays the typeface for body text, navigation and headings.
    {
      provider: fontProviders.fontsource(),
      name: 'Cormorant Garamond',
      cssVariable: '--font-display',
      weights: [300],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      // Compare without the base folder, so the list above works in a subfolder too.
      filter: (page) => {
        const pathname = new URL(page).pathname;
        const plain = base !== '/' && pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname;
        return !NOINDEX.includes(plain);
      },
      serialize: (item) => {
        const date = lastmod(new URL(item.url).pathname);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
});
