# RAD Gems & Jewels website

The website of RAD Gems & Jewels (trade name RAD Exports), Surat, India: laboratory-grown diamonds (CVD), cut and polished in our own workshop, and gold and silver jewelry set with them, sold worldwide to private buyers and jewelers.

- Live site: **https://www.radgemsjewels.com**
- Email: hello@radgemsjewels.com · WhatsApp and phone: +91 87581 50553
- Buyers inquire by WhatsApp, email or the site's forms; there is no online checkout. Payment is in full, in advance, after we confirm the order.

## What's in this folder

| Item | What it is |
|---|---|
| `website/web/` | The website code (Astro), its Cloudflare Worker and the stock and jewelry data. See `website/web/README.md` |
| `brand/` | Logo files (`logo/`), the profile picture (`exports/`), the visiting card (`card/`), the photography brief (`photo-brief.md`) and the product photo guide (`photo-guide/`) |
| `stock/` | `rad-gems-stock-template.xlsx`, the Excel template for the real stock list, and `rad-gems-jewelry-template.xlsx`, the one for jewelry and watches |
| `.kiro/steering/project-context.md` | The project rules: business facts, wording rules, design and code conventions. `CLAUDE.md` points to the same file |
| `.github/workflows/deploy-pages.yml` | Publishes a review copy on GitHub Pages on every push to `main` |

## Set up on a new computer (Windows)

1. Install **Node.js** 22.23.4 or newer (the LTS version) from https://nodejs.org, **Git** from https://git-scm.com, and **Google Chrome**.
2. Get the code:

   ```
   cd D:\xampp\htdocs
   git clone https://github.com/milankunjadiya510/rad-gems-jewels.git
   cd rad-gems-jewels
   git config user.name "Milan"
   git config user.email "<your email>"
   ```

3. Install and start the site:

   ```
   cd website\web
   npm install
   npm run dev
   ```

   Open http://localhost:4321. The first run downloads the fonts, so it needs internet.
4. Sign in to Cloudflare once, for deploying and for the local Worker: `npx wrangler login`.
5. For testing the forms and the inquiries dashboard locally, create `website\web\.dev.vars` (git ignores it) with:

   ```
   DRY_RUN=1
   ADMIN_DEV_BYPASS=1
   ```

   Then set up the local database once with `npx wrangler d1 migrations apply rad-inquiries --local`, build with `npm run build`, and run `npx wrangler dev`. `DRY_RUN` stops real emails. Never put these two lines in Cloudflare.

The email password for the Send button is already stored in Cloudflare as the Worker secret `SMTP_PASSWORD`; a new computer doesn't need it. Only if it ever has to change, type it yourself with `npx wrangler secret put SMTP_PASSWORD` (a Zoho app password for hello@).

XAMPP isn't needed: the site runs on Node.js. Don't open `dist` through XAMPP; use `npm run dev` or `npx wrangler dev`.

## Everyday commands (inside `website\web`)

| Command | What it does |
|---|---|
| `npm run dev` | Local site at http://localhost:4321, updating as you edit |
| `npm run build` | Builds into `dist`, then runs the wording check and the site check. It must pass before every deploy |
| `npm run check` | Type check and the tests of the inquiry message builders |
| `npx wrangler deploy` | Publishes the last build to www.radgemsjewels.com |
| `npm run import-stock -- "C:\path\to\stock.xlsx" --check` | Checks a stock list; run it again without `--check` to import it |
| `node scripts/product-photos.mjs "C:\path\to\photos"` | Adds real product photos named by stock number or design code |
| `npm run brand-assets` | Redraws the logo files, favicon, share picture and visiting card |
| `npm run inquiry-report` | Counts of WhatsApp, email, phone and form inquiries for the last 30 days (needs `CLOUDFLARE_API_TOKEN` with Account Analytics Read) |
| `npm run default-stones`, `npm run default-jewelry` | Rewrite the default stock and designs shown until the real lists are added |
| `npm run stock-template`, `npm run jewelry-template` | Redraw the Excel templates, only if their columns change |

## Update the live site

1. Make the change and check it with `npm run dev`.
2. `npm run build` (must pass), then `npx wrangler deploy`.
3. Commit and push to `main` (see "Git" below). The push also updates the GitHub Pages review copy.

The build uses https://www.radgemsjewels.com for canonical links, the sitemap and the page links in inquiry messages. A build for another address sets `SITE_URL`.

## Import the real stock list

Until a stock list is imported, the site shows 120 default stones.

1. Copy `stock\rad-gems-stock-template.xlsx`. The "How to fill" sheet explains every column.
2. On the "Stones" sheet, fill one row per stone from row 3 (row 2 is an example and is never imported). Copy grades from the stone's IGI report; for a stone without a report, leave the report number empty and enter our own grading.
3. Check: `npm run import-stock -- "C:\path\to\copy.xlsx" --check`. It lists each problem with its row. Nothing is imported while any row has a problem.
4. Import: the same command without `--check`. It writes `src\data\stones.json`, which replaces the default stones.
5. Build, deploy and commit.

The importer refuses treatment wording that isn't IGI's exact statement, duplicate stock or report numbers, values outside the lists, and banned wording such as "lab grown" or "real diamond".

## The real jewelry list

Until `src\data\jewelry.json` exists, the site shows the default designs.

Fill a copy of `stock\rad-gems-jewelry-template.xlsx`: one row per design from row 3, on the "Jewelry" or "Watches" sheet. The "How to fill" sheet explains every column, and a needed cell stays red until it is filled. The import command for this file is still to be written.

## Product photos

Every product shows a catalog picture labeled "Representative image" until a real photo exists. To add real photos, follow `brand/photo-guide/README.md`, name each main photo with the code alone (`D-10240.webp`, `R-0101.jpg`) and run `node scripts/product-photos.mjs <folder>`. The real photo replaces the catalog picture and its label.

## Hosting and services

| Service | What it does | Where it is set |
|---|---|---|
| Cloudflare Worker `rad-gems-jewels` | Serves the site at www.radgemsjewels.com and runs `/api/*` and `/admin` | `website/web/wrangler.jsonc`, `worker/` |
| Worker `rad-gems-jewels-redirect` | Sends radgemsjewels.com to https://www | `website/web/redirect/` (deploy with `npx wrangler deploy` inside it, only when it changes) |
| Cloudflare D1 `rad-inquiries` | Keeps each form message for 12 months, and the daily exchange rates | `website/web/migrations/`; a new migration runs with `npx wrangler d1 migrations apply rad-inquiries --remote` before deploying |
| Daily job, 03:00 IST | Deletes old inquiries and fetches the day's exchange rates (European Central Bank) | `triggers` in `wrangler.jsonc` |
| Inquiries dashboard | https://www.radgemsjewels.com/admin/, opened through Cloudflare Access with a one-time PIN sent to hello@ | Cloudflare Zero Trust, team `radgems` |
| Zoho Mail | hello@radgemsjewels.com; the Send button emails through Zoho SMTP | Worker secret `SMTP_PASSWORD` |
| Analytics | Cloudflare Web Analytics on every visit; Google Analytics 4 only after the visitor accepts cookies | `site.googleTagId` in `src/config/site.ts` |
| Google Search Console | Domain property for radgemsjewels.com (verified) | Submit the sitemap at launch |
| GitHub Pages | Review copy, always `noindex` | `.github/workflows/deploy-pages.yml` |

If the Send button stops working, check that `SMTP_PASSWORD` is set and IMAP access is on in Zoho Mail; `npx wrangler tail` shows the error.

## Business details

All details live in `website/web/src/config/site.ts`, and every page reads them from there: brand, legal name, GSTIN, address, phone, email, hours, reply time, making, dispatch and return times, GST rates and payment methods. Policies are in `src/lib/policies.ts`. Change a detail there and it changes on every page.

Still to add: the IEC number (shown everywhere once `site.iec` has no brackets), watch water resistance ratings, the treatment of small sieve sizes, the real stock list and the real jewelry list.

## Launch (opening the site to search engines)

The site is live but asks search engines not to index it. When the documents and real stock are ready:

1. Try a launch build: `PUBLIC_PREVIEW=false npm run build` (in Git Bash). It fails, naming each problem, while any page shows a `[placeholder]` or the stock or jewelry is still the default list.
2. When it passes, deploy it.
3. In Search Console, submit `https://www.radgemsjewels.com/sitemap-index.xml` and request indexing of the home page. In Bing Webmaster Tools, import from Search Console.
4. In Cloudflare, purge the cache.
5. After one to two weeks, check **Pages** in Search Console for pages that should be indexed but aren't.

## Git

Work goes straight to `main` on GitHub (`milankunjadiya510/rad-gems-jewels`); there are no other branches. During the day, each change is its own commit and push. When the day is complete, that day's commits are combined into one commit with a short message ending in the date, pushed with `git push --force-with-lease`.
