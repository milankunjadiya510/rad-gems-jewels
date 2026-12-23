// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Pages with "noindex", kept out of the sitemap.
const NOINDEX = [
  '/shortlist/',
  '/compare/',
  // Sold stones: pages stay up to list similar stones.
  ...soldStonePaths(),
];

function soldStonePaths() {
  const read = (/** @type {string} */ file) => {
    try {
      return JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
    } catch {
      return null;
    }
  };
  /** @type {Array<{ id: string; shape: string; status?: string }>} */
  const stones = read('./src/data/stones.json') ?? read('./src/data/stones.default.json') ?? [];
  return stones.filter((s) => s.status === 'sold').map((s) => `/laboratory-grown-diamonds/${`${s.id}-${s.shape}`.toLowerCase()}/`);
}

// Public address for canonical links, sitemap and inquiry links. Defaults to the live domain;
// SITE_URL overrides it (the GitHub Pages copy sets its own).
const siteUrl = process.env.SITE_URL?.trim() || 'https://www.radgemsjewels.com';

// Subfolder for GitHub Pages; unset at a domain root. Internal links use withBase().
const basePath = process.env.BASE_PATH?.trim();
const base = basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}/` : '/';

// Sitemap dates from sitemap-dates.json.ts, already in dist/ when the sitemap is written.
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
  site: /^https?:\/\//.test(siteUrl) ? siteUrl : `https://${siteUrl}`,
  base,
  trailingSlash: 'always',
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Jost',
      cssVariable: '--font-jost',
      weights: [300, 400],
      styles: ['normal'],
      subsets: ['latin'],
    },
    // Display serif for large editorial lines; Jost stays for body text and headings.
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
      // Compare without the base folder, so NOINDEX works in a subfolder too.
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
