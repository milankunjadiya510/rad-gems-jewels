# Website code

Astro 7 and Tailwind CSS 4, built as static pages, with a small Cloudflare Worker for the forms, the inquiries dashboard and the exchange rates. Setup, commands and hosting are in the main `README.md`, two folders up. The project rules are in `.kiro/steering/project-context.md`.

## Pages (`src/pages/`)

| Path | Page |
|---|---|
| `index.astro` | Home |
| `laboratory-grown-diamonds/` | Stone search (grid and jewelers' table, paginated), one page per stone (`[slug].astro`), a landing page per shape (`shape/[shape].astro`) and by carat, IGI report and as-grown (`[collection].astro`) |
| `jewelry/` | Jewelry listing, one page per design or watch (`[slug].astro`), a landing page per category (`category/[category].astro`) and for gold, silver and ready to ship (`[collection].astro`) |
| `custom-design.astro` | Custom design, with the six-step design brief |
| `for-jewelers.astro`, `for-jewelers/trade-price-list.csv.ts` | Trade page, the trade price list and its CSV download |
| `international-orders.astro` | Ordering, payment, shipping, duties and currencies |
| `learn.astro`, `learn/[guide].astro`, `learn/glossary.astro`, `learn/ring-size-guide/printable-sizer.astro` | Learn hub, guides, glossary and the printable ring sizer |
| `about.astro`, `contact.astro` | Our story and Contact |
| `policies/` | Policies hub and one page per policy |
| `shortlist.astro`, `compare.astro` | Shortlist and stone comparison, kept in the visitor's browser (noindex) |
| `404.astro`, `robots.txt.ts`, `sitemap-dates.json.ts` | Not found page, robots.txt and the sitemap's dates |
| `images/` | Share images drawn at build time for each shape and jewelry category |

## Code

| Path | What it holds |
|---|---|
| `src/config/site.ts` | Business details, currencies and menu. Every page reads them from here |
| `src/lib/` | Shared logic: stock (`stones.ts`), jewelry (`jewelry.ts`), filters, card and table HTML (`render.ts`), inquiry links and messages (`enquiry.ts`, `contact-message.ts`, `custom-message.ts`, `trade-message.ts`), guides (`guides.ts`), glossary, policies, trade prices, landing pages (`landing.ts`, `collections.ts`), structured data (`listing.ts`), pictures (`photos.ts`, `product-photo.ts`, `product-image.ts`), ring sizes, formatting (`format.ts`) and `withBase()` for links (`url.ts`) |
| `src/components/` | Header, footer, logo, cards, search page, Send button (`DirectSend.astro`), Private selection card, cookie banner, FAQ list, action rows, trust row, partner note and other shared parts |
| `src/layouts/Base.astro` | Page shell: titles, meta tags, structured data, header and footer |
| `src/scripts/` | Browser scripts: site-wide behavior (`global.ts`), shortlist, comparison and currency (`client.ts`), search, jewelry listing, forms, Send button, cookie consent and inquiry tracking |
| `src/styles/` | `global.css` (design system), `chrome.css` (header and footer), `editorial.css`, `home.css`, `learn.css`, `selection.css`. One rule per line |
| `src/data/` | `stones.default.json` and `jewelry.default.json` (default lists), `stones.json` once the real stock is imported, `product-photos.json` |
| `src/assets/` | Logo lockups, illustrations and the site's pictures |
| `public/` | Product pictures (`images/products/`), `_headers` (security headers and caching), `_redirects`, the web manifest |
| `worker/index.js` | The Worker: `/api/enquiry` (saves the message, then emails it through Zoho), `/api/event` (inquiry counts), `/api/rates` (daily exchange rates), the daily job |
| `worker/admin.js`, `worker/access.js` | The inquiries dashboard at `/admin/`, behind Cloudflare Access |
| `migrations/` | D1 database tables (inquiries, filtered messages, exchange rates) |
| `redirect/` | The small Worker that sends radgemsjewels.com to www |
| `wrangler.jsonc` | Worker settings: domain, database, daily job, analytics dataset, rate limit |

## Scripts (`scripts/`)

| Script | What it does |
|---|---|
| `check-wording.mjs` | Fails the build on banned terms, bare "diamond" and British spellings |
| `check-site.mjs` | Fails the build on broken links, title, description, heading or ID problems, missing alt text, bad structured data, sitemap errors, `example.com` links and, in a launch build, placeholders or default data |
| `check-contact.mjs` | Tests the inquiry message builders |
| `import-stock.mjs`, `stock-columns.mjs`, `stock-template.mjs` | Stock import, its columns and the Excel template |
| `jewelry-columns.mjs`, `jewelry-template.mjs` | The jewelry and watch columns and their Excel template |
| `product-photos.mjs` | Adds product photos and updates `product-photos.json` |
| `brand-assets.mjs`, `brand-glyphs.json` | Draws every logo file, the favicon, share picture and visiting card |
| `make-default-stones.mjs`, `make-default-jewelry.mjs` | Write the default lists |
| `inquiry-report.mjs` | Inquiry counts from Cloudflare Analytics Engine |

## Before every deploy

```
npm run check
npm run build
```

Both must pass. Check layout changes at 360, 390, 768, 1280 and 1440 px for sideways scrolling and overlapping text.
