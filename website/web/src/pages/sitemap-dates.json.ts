import type { APIRoute } from 'astro';
import { getGuides, guidePath } from '../lib/guides';
import { shapePagePath } from '../lib/landing';
import { listingPage } from '../lib/listing';
import { SHAPE_IDS } from '../lib/shapes';
import { forSale, getStones, stonePath } from '../lib/stones';
import { withBase } from '../lib/url';

// "Last updated" dates for the sitemap, as { "/path/": "YYYY-MM-DD" }, built from the same data
// as the pages. astro.config.mjs reads this file after the build and adds the dates to the
// sitemap. Only pages whose date is known get one: Google stops trusting sitemap dates that
// change on every build, so other pages are left without.
export const GET: APIRoute = () => {
  const dates: Record<string, string> = {};
  const all = getStones();
  const inStock = forSale(all);
  const newest = (stones: typeof all) => stones.reduce((d, s) => (s.addedAt > d ? s.addedAt : d), '');

  // A stone page changes when the stone is added (Milestone 2 can add an updated date).
  for (const s of all) dates[stonePath(s)] = s.addedAt;
  // Listing and shape pages change when a newer stone arrives.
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
  // Guides carry their own updated date (the 1-carat price guide: the build date).
  for (const g of getGuides()) dates[withBase(guidePath(g.slug))] = g.updated;

  return new Response(JSON.stringify(dates), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
