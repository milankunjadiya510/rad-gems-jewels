// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Pages kept out of the sitemap (they carry "noindex").
const NOINDEX = [
  '/shortlist/',
  '/custom-design/',
  '/for-jewelers/',
  // Keep Contact out of the sitemap until legal details, address, hours and reply time are confirmed.
  '/contact/',
  '/international-orders/',
];

export default defineConfig({
  // Replace with the real domain before launch (a .com address suits a worldwide audience).
  site: 'https://www.example.com',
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
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [sitemap({ filter: (page) => !NOINDEX.some((path) => new URL(page).pathname === path) })],
});
