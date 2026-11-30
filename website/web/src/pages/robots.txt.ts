import type { APIRoute } from 'astro';
import { site } from '../config/site';

// While the site shows sample stock, ask search engines not to crawl it.
export const GET: APIRoute = ({ site: siteUrl }) => {
  const body = site.preview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', siteUrl).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
