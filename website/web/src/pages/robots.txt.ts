import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { withBase } from '../lib/url';

// Preview pages are noindex; crawlers must be allowed in to see that, so no Disallow, no sitemap.
export const GET: APIRoute = ({ site: siteUrl }) => {
  const body = site.preview
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('/sitemap-index.xml'), siteUrl).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
