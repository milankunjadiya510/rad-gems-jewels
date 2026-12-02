import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { withBase } from '../lib/url';

// While the site shows sample stock, every page carries "noindex". Crawlers must be allowed to
// read the pages to see it: with "Disallow: /" they never do, and a page linked from elsewhere
// can still be listed by its address alone. So preview mode allows crawling but lists no sitemap.
export const GET: APIRoute = ({ site: siteUrl }) => {
  const body = site.preview
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('/sitemap-index.xml'), siteUrl).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
