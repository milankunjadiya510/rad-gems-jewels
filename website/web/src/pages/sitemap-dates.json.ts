import type { APIRoute } from 'astro';
import { getGuides, guidePath } from '../lib/guides';
import { shapePagePath } from '../lib/landing';
import { listingPage } from '../lib/listing';
import { SHAPE_IDS } from '../lib/shapes';
import { forSale, getStones, stonePath } from '../lib/stones';
import { withBase } from '../lib/url';

// Sitemap dates { "/path/": "YYYY-MM-DD" }, read by astro.config.mjs. Only real dates:
// Google stops trusting dates that change on every build.
export const GET: APIRoute = () => {
  const dates: Record<string, string> = {};
  const all = getStones();
  const inStock = forSale(all);
  const newest = (stones: typeof all) => stones.reduce((d, s) => (s.addedAt > d ? s.addedAt : d), '');

  for (const s of all) dates[stonePath(s)] = s.addedAt;
  const latest = newest(inStock);
  if (latest) {
    dates[withBase('/laboratory-grown-diamonds/')] = latest;
    const { pages } = listingPage(1);
    for (let p = 2; p <= pages; p++) dates[withBase(`/laboratory-grown-diamonds/page/${p}/`)] = latest;
  }
  for (const shape of SHAPE_IDS) {
    const d = newest(inStock.filter((s) => s.shape === shape));
    if (d) dates[shapePagePath(shape)] = d;
  }
  for (const g of getGuides()) dates[withBase(guidePath(g.slug))] = g.updated;

  return new Response(JSON.stringify(dates), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
