# Website code (Astro)

Setup steps and project status are in the main `README.md`, two folders up.

## Folders

| Path | What it holds |
|---|---|
| `src/pages/` | One file per page or route. Stone pages come from `laboratory-grown-diamonds/[slug].astro`, jewelry pages from `jewelry/[slug].astro` (watch pages too, with extra rows for the case, movement, dial, crystal, strap or bracelet and wrist size) |
| `src/pages/laboratory-grown-diamonds/shape/[shape].astro` | SEO landing page per shape, for example `/laboratory-grown-diamonds/shape/oval/` |
| `src/pages/jewelry/category/[category].astro` | SEO landing page per jewelry category, for example `/jewelry/category/earrings/` |
| `src/pages/laboratory-grown-diamonds/[collection].astro`, `src/pages/jewelry/[collection].astro` | Landing pages by carat, IGI report and as-grown (for example `/laboratory-grown-diamonds/1-carat/`) and for gold, silver and ready to ship (`/jewelry/gold/`), defined in `src/lib/collections.ts`. Each is built only with at least 6 items; link to them with `stockPath()` |
| `src/pages/custom-design.astro` | Custom design page with the design brief builder |
| `src/pages/for-jewelers.astro` | Trade page for jewelers with the trade price list (`TradePriceList.astro`, prices in `src/lib/trade-prices.ts`) and the trade inquiry builder. The same prices download as a CSV for Excel from `for-jewelers/trade-price-list.csv.ts` |
| `src/pages/learn.astro`, `src/pages/learn/[guide].astro` | Learn and its fourteen guides, all from `src/lib/guides.ts`; `learn/ring-size-guide/printable-sizer.astro` is the printable ring sizer |
| `src/pages/shortlist.astro`, `src/pages/compare.astro` | Shortlist (stones and jewelry) and stone comparison (up to four), both kept in the visitor's browser and noindex |
| `src/pages/laboratory-grown-diamonds/stones.json.ts`, `src/pages/jewelry/jewelry.json.ts` | The stock and catalog as JSON, which the search, Shortlist, Compare and recently viewed scripts read in the browser |
| `src/pages/robots.txt.ts`, `src/pages/sitemap-dates.json.ts` | robots.txt (no sitemap while in preview) and the sitemap's "last updated" dates |
| `src/pages/policies/` | Policies hub and one page per policy, built from `src/lib/policies.ts` |
| `src/pages/international-orders.astro` | International orders: order steps, payment, shipping, duties, documents, currencies and FAQ |
| `src/pages/images/` | Product images drawn at build time (one PNG per shape and per jewelry category) for structured data and sharing, until real photos arrive |
| `public/images/products/` | Product pictures on cards and product pages, named by stock number or design code: `<id>.webp` (1024 px, for the product page) and `<id>-480.webp` (for cards), in `stones/` and `jewelry/`. Added by `scripts/product-photos.mjs` |
| `src/components/` | Header, footer, logo, cards (`JewelryCard.astro`), the search page shell (`SearchPage.astro`), the trade price list (`TradePriceList.astro`), the partner craft section and note (`PartnerCraft.astro`), recently viewed items (`RecentlyViewed.astro`), the "In brief" box (`KeyPoints.astro`), the gem line drawing (`GemArt.astro`, now only on the 404 page), the laboratory-grown diamond search, the trust row under the inquiry buttons (`TrustRow.astro`), the "Write to us directly" note shown in place of a form when JavaScript is off (`NoJsNote.astro`), the email address and copy buttons under inquiry buttons for computers without WhatsApp or a mail app (`NoAppFallback.astro`), our promises on stone and jewelry pages (`PromiseList.astro`), a process picture (`Illustration.astro`), the question lists (`Faq.astro`: one answer open at a time, the first open on load) and one footer-style action row for calls to action (`ActionRow.astro`: WhatsApp, call, email and other icons) |
| `src/assets/brand/` | Logo lockups that `Logo.astro` puts in the page. Made by `scripts/brand-assets.mjs` |
| `src/assets/editorial/` | Original CVD, IGI report and contact illustrations used by Learn and Contact |
| `src/assets/photos/`, `src/lib/photos.ts` | The site's pictures, listed with their descriptions in `photos.ts` and shown through `Illustration.astro`: stand-in pictures that explain a process or set a section's mood (Home, Our story, Custom design, For jewelers, International orders, the jewelry listing, Learn), the page-top pictures from `shapePhoto()`, `categoryPhoto()` and `guidePhoto()` (the category pictures also fill the jewelry category tiles on Home), and the owner's three chosen pictures on Our story. Never use them for a stone or design for sale. File names describe the picture. Every file in the folder is listed in `photos.ts` (only `workshop` and our own bench photo `ourBenches` are unused, kept until real workshop photos arrive). A new shape or category needs a picture, or the build fails. Replace each with a real photo when one exists |
| `src/lib/` | Shared logic: stock and jewelry data, filters, card and table HTML, guides (`guides.ts`), policies (`policies.ts`), trade prices (`trade-prices.ts`), inquiry links and messages (`enquiry.ts`, `contact-message.ts`, `custom-message.ts`, `trade-message.ts`), landing page text (`landing.ts`), landing pages by carat, report and metal (`collections.ts`), "About this stone" (`stone-notes.ts`), product images (`product-image.ts`), ring size conversions (`ring-sizes.ts`, used by the ring size guide, the printable sizer and ring pages), currency formatting |
| `src/scripts/` | Small browser scripts: site-wide motion, pointer effects, the desktop inquiry bar, shortlist and one-open-at-a-time question lists for older browsers (`global.ts`), shortlist and comparison storage and the currency (`client.ts`), the comparison page (`compare-page.ts`), recently viewed items (`recent.ts`), search, shortlist page, home shape explorer, jewelry listing (filters, word search, category counts, 24 designs at a time) and product, Contact, For jewelers and Custom design forms (the Custom design script also checks the required piece, email and phone) |
| `src/styles/global.css` | The design system: brand colors, Jost type scale, buttons, cards, sections, animations, and the page style every page opens with (`<div class="lux">`: rounded cards and panels with gold hairlines, pill buttons and inputs, step cards, dark and light call to action panels). All motion stops when the visitor asks for reduced motion |
| `src/lib/url.ts` | `withBase()`: adds the base folder to internal links, so the site works at a domain root and in the GitHub Pages folder (`BASE_PATH`) |
| `src/config/site.ts` | Business details, currencies and menu. Placeholders are in [brackets] |
| `src/data/stones.sample.json` | Sample stock of 120 stones, 90 with an IGI report and 30 with our own grading. Replaced by your imported stock list or Payload CMS |
| `src/data/jewelry.sample.json` | 65 original sample designs: 50 pieces of jewelry and 15 watches (35 flagged `isNew`, including every watch), made by `scripts/generate-sample-jewelry.mjs`. Watches carry a `watch` object with their details. A piece has an IGI jewelry report only when `reportNo` is set; `alsoIn` lists extra categories; an optional `description` is the business's own text for "About this design". Replaced by Payload CMS |
| `src/data/product-photos.json`, `src/lib/product-photo.ts` | Which products have a picture: `"photo"` (a real photo of that stone or piece) or `"catalog"` (a catalog picture made from its details; any other value counts as `"catalog"`). A catalog picture always shows the "Representative image" label (`.photo-tag`) and, on the product page, a note with a link asking for photos (`.photo-note`). Safe in the browser, so cards drawn by scripts use it too. Names the browser loads never use words such as "sample" |
| `public/site.webmanifest` | Web app manifest (name, colors, icons) |
| `scripts/check-wording.mjs` | Fails the build on banned terminology, bare "diamond" wording and British spellings, in visible text, attributes and structured data |
| `scripts/check-site.mjs` | Runs after the wording check in every build and fails it on broken internal links (and, with `BASE_PATH`, links missing the folder), missing or repeated titles and descriptions, descriptions over 160 characters, pages without exactly one H1, repeated IDs, pictures without alt text (a bare `alt`, Astro's empty alt for a decorative picture, is allowed), unsafe new-tab links, invalid structured data and sitemap entries that were not built. Long titles are a warning |
| `scripts/check-contact.mjs` | Regression checks for the Contact, Custom design and trade inquiry message builders (including a pre-filled stock stone together with a described stone) |
| `scripts/brand-assets.mjs` | Draws every logo file from one set of measurements (`npm run brand-assets`). Letters come from `brand-glyphs.json` (Jost outlines) |
| `scripts/stock-columns.mjs` | The stock list's columns and allowed values, shared by the template and the importer |
| `scripts/stock-template.mjs` | Writes the Excel template `../../stock/rad-gems-stock-template.xlsx` (`npm run stock-template`) |
| `scripts/import-stock.mjs` | Checks a filled template (or CSV) and writes `src/data/stones.json` (`npm run import-stock -- file.xlsx [--check]`); all or nothing. Uses `exceljs` (dev only; its `uuid` is pinned to a fixed version in `overrides`) and its streaming reader, which copes with cell notes saved by any program |
| `scripts/product-photos.mjs` | Adds pictures from a folder and rewrites `src/data/product-photos.json`: `node scripts/product-photos.mjs <folder>` for real photos, with `--catalog` for catalog pictures (any other option stops it). Files are matched by the code alone (`D-10240.jpg`, optionally `stone-` or `jewelry-` first). A catalog picture never replaces a real photo, and entries without files are dropped |
| `src/data/stones.json` | Your real stock list once imported; `getStones()` uses it instead of `stones.sample.json` and checks every stone at build time |
| `wrangler.jsonc` | Cloudflare hosting: serves `dist/` as static files. Setup steps are under "Put the site online" in the main `README.md` |

## Design and motion

- Brand palette and Jost (300 and 400 only), as in the brand guide.
- Sections fade in as they scroll into view (`data-reveal`), numbers count up (`data-count`), and pages fade into each other in browsers that support view transitions.
- The home tagline rises word by word with a gold sheen on "light."; section headings rise out of a mask; product cards cascade in and lean toward a mouse pointer; dark sections get a soft gold light that follows the pointer.
- Stone and jewelry pages show a trust row under the inquiry buttons, and on desktop an inquiry bar slides up once those buttons (`data-main-cta`) scroll away.
- Controls that need JavaScript carry the `needs-js` class and are hidden without it; their fallback carries `no-js-only`.
- Without JavaScript, every section still shows; with reduced motion, nothing moves. Pointer effects run only with a mouse or trackpad.
- Layouts are checked at 320, 375, 414 and 768 px wide: no sideways scrolling and no text over text or drawings.

## Commands

```
npm install          # once
npm run dev          # http://localhost:4321
npm run build        # build into dist/, then run the wording check and the site check
npm run preview      # view the built site
npm run check        # type check and message builder tests
npm run import-stock -- "C:\path\to\stock.xlsx" --check   # check a stock list (drop --check to import)
node scripts/product-photos.mjs "C:\path\to\photos"       # add real product photos (--catalog for catalog pictures)

# Test the GitHub Pages build locally (folder from BASE_PATH):
# SITE_URL=https://milankunjadiya510.github.io BASE_PATH=/rad-gems-jewels/ npm run build
# (In Windows Git Bash, put MSYS_NO_PATHCONV=1 in front, or /rad-gems-jewels/ becomes a Windows path.)
```
