// Post-build checks (links, titles, headings, alt text, structured data, sitemap); fails the build.
// Usage: node scripts/check-site.mjs [folder]   (default: dist; BASE_PATH for GitHub Pages)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = process.argv[2] ?? 'dist';
const basePath = process.env.BASE_PATH?.trim();
const base = basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}/` : '/';
const MAX_DESCRIPTION = 160;
const LONG_TITLE = 65;

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else files.push(path);
  }
};
walk(root);
const pages = files.filter((f) => f.endsWith('.html'));
const pageName = (file) => `/${relative(root, file).split(sep).join('/')}`;

const problems = [];
const warnings = [];
const fail = (page, message) => problems.push(`✗ ${page}: ${message}`);

function resolves(url) {
  let path = decodeURI(url.split(/[?#]/)[0]);
  if (base !== '/') {
    if (!path.startsWith(base)) return false; // would 404 inside the GitHub Pages folder
    path = `/${path.slice(base.length)}`;
  }
  const file = join(root, path);
  return path.endsWith('/')
    ? existsSync(join(file, 'index.html'))
    : existsSync(file) || existsSync(join(file, 'index.html'));
}

const titles = new Map();
const descriptions = new Map();
for (const file of pages) {
  const page = pageName(file);
  const html = readFileSync(file, 'utf8');

  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) fail(page, `${h1s} main headings (h1); a page needs exactly one`);

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  if (!title) fail(page, 'no title');
  else {
    titles.set(title, [...(titles.get(title) ?? []), page]);
    // Count visible characters: "&#39;" is one.
    const shown = title.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, '_').length;
    if (shown > LONG_TITLE) warnings.push(`• ${page}: title is ${shown} characters; search results cut it off`);
  }
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  if (!description) fail(page, 'no description');
  else {
    descriptions.set(description, [...(descriptions.get(description) ?? []), page]);
    if (description.length > MAX_DESCRIPTION) fail(page, `description is ${description.length} characters (limit ${MAX_DESCRIPTION})`);
  }
  // The 404 page has no canonical link on purpose.
  if (page !== '/404.html' && !/<link rel="canonical" href="[^"]+"/.test(html)) fail(page, 'no canonical link');
  // A build without the real address points every link at the placeholder domain.
  if (/https?:\/\/(www\.)?example\.com/.test(html)) fail(page, 'links to example.com: the build is missing its real address');

  const ids = new Set();
  for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) {
    if (ids.has(id)) fail(page, `id "${id}" is used twice`);
    ids.add(id);
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    // A bare alt is Astro's alt="" (decorative), which is allowed.
    if (!/\salt(="|[\s>/])/.test(tag)) fail(page, `picture without alt text: ${tag.slice(0, 80)}`);
  }
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/\srel="[^"]*noopener/.test(tag)) fail(page, `new-tab link without rel="noopener": ${tag.slice(0, 80)}`);
  }
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch {
      fail(page, 'structured data (JSON-LD) does not parse');
    }
  }

  const urls = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/g)) urls.push(...set.split(',').map((c) => c.trim().split(/\s+/)[0]));
  for (const url of new Set(urls)) {
    if (!url.startsWith('/') || url.startsWith('//')) continue; // external, mailto:, tel:, #anchor
    if (!resolves(url)) fail(page, `broken internal link ${url}`);
  }
}

for (const [title, where] of titles) if (where.length > 1) fail(where.join(', '), `share the title "${title}"`);
for (const [, where] of descriptions) if (where.length > 1) fail(where.join(', '), 'share the same description');

for (const file of files.filter((f) => /sitemap-\d+\.xml$/.test(f))) {
  for (const [, loc] of readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!resolves(new URL(loc).pathname)) fail(pageName(file), `lists ${loc}, which was not built`);
  }
}

// Launch checks: only when pages are indexable.
const robotsOf = (html) => html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '';
const homeFile = join(root, 'index.html');
const isLaunch = existsSync(homeFile) && !/noindex/.test(robotsOf(readFileSync(homeFile, 'utf8')));
if (isLaunch) {
  const indexable = new Set();
  const placeholders = new Map(); // placeholder -> pages that show it
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    if (/noindex/.test(robotsOf(html))) continue;
    const page = pageName(file).replace(/index\.html$/, '');
    if (page !== '/404.html') indexable.add(page);
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    for (const found of new Set([...text.matchAll(/\[[A-Za-z][^\]\n]{2,80}\]/g)].map((m) => m[0]))) placeholders.set(found, [...(placeholders.get(found) ?? []), page]);
  }
  for (const [found, where] of placeholders) {
    fail(`${where.length} indexable page(s), e.g. ${where.slice(0, 2).join(', ')}`, `shows the placeholder ${found}: fill it in (src/config/site.ts, src/lib/policies.ts or the data) before launch`);
  }
  const data = (name) => new URL(`../src/data/${name}`, import.meta.url);
  if (!existsSync(data('stones.json'))) fail('launch', 'the stones are still the default list: import the real stock with npm run import-stock first');
  if (!existsSync(data('jewelry.json'))) fail('launch', 'the jewelry is still the default list: add the real list as src/data/jewelry.json first');
  const listed = new Set();
  for (const file of files.filter((f) => /sitemap-\d+\.xml$/.test(f))) {
    for (const [, loc] of readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) listed.add(`/${new URL(loc).pathname.slice(base.length)}`);
  }
  for (const page of indexable) if (!listed.has(page)) fail(page, 'can be indexed but is missing from the sitemap (see NOINDEX in astro.config.mjs)');
  for (const page of listed) if (!indexable.has(page)) fail(page, 'is in the sitemap but carries noindex (add it to NOINDEX in astro.config.mjs)');
}

for (const w of warnings) console.log(w);
if (problems.length) {
  for (const p of problems) console.error(p);
  console.error(`\nSite check failed: ${problems.length} problem(s) in ${pages.length} pages.`);
  process.exit(1);
}
console.log(`✓ Site check passed for ${pages.length} pages (links, titles, descriptions, headings, IDs, alt text, structured data, sitemap${isLaunch ? ', launch checks' : ''}).`);
