# Laboratory-grown (CVD) diamond website

Website project for a Surat business that cuts CVD rough into laboratory-grown diamonds and sells loose stones and gold and silver jewelry worldwide, to private buyers and jewelers. Customers inquire by WhatsApp or email; the site takes no online payment at launch.

## What's in this folder

| Item | What it is |
|---|---|
| `website-brief.md` | The project brief: decisions, products, pages, features, legal rules, open questions (D1 to D21) |
| `competitor-research.md` | Analysis of the top 5 Indian competitors and the platform recommendation |
| `page-layouts.md` | Notes on the page layouts, and what we take from a reference site's diamond listing |
| `site-audit.md` | Site audit (30 November 2026) and the log of the 1 December 2026 redesign, SEO and content changes, the whole-site review fixes, the Custom design form, motion and the phone layout checks |
| `wireframes/` | Grey layout drawings as HTML files. Open any `.html` file in a browser |
| `brand/` | Seedlight logo files (`logo/`, SVG) and exports such as the 1080 px profile picture (`exports/`). Redraw them with `npm run brand-assets` |
| `stock/` | `seedlight-stock-template.xlsx`, the Excel template your team fills in with the real stock list (see "Import your stock list" below) |
| `screenshots/` | Competitor screenshots, a reference site reference, wireframe pictures, and screenshots of the working build |
| `website/web/` | The website code (Astro), with sample stock and sample jewelry |
| `.kiro/steering/` | Project rules that Kiro reads automatically in every session |

## Set up on your PC (Windows)

You don't need XAMPP for this project. It runs on Node.js, not on Apache or PHP. Keeping the folder in `D:\xampp\htdocs` is fine.

1. Install **Node.js** (the LTS version, 22.23.4 or newer) from https://nodejs.org.
2. Get the project so you have `D:\xampp\htdocs\seedlight\`, for example with `git clone https://github.com/milankunjadiya510/seedlight.git` inside `D:\xampp\htdocs`.
3. In Kiro IDE, open the folder `D:\xampp\htdocs\seedlight`.
4. Open a terminal in Kiro IDE and run:

   ```
   cd website\web
   npm install
   npm run dev
   ```

5. Open http://localhost:4321/laboratory-grown-diamonds/ in your browser.

Other commands (run them inside `website\web`):

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `website\web\dist`, then runs the wording check and the site check (links, titles, descriptions, headings, IDs, alt text, structured data, sitemap) |
| `npm run preview` | Shows the built site at http://localhost:4321 |
| `npm run check` | Type-checks the code and tests the Contact, Custom design and trade inquiry message builders |
| `npm run sample-data` | Regenerates the sample stock in `src\data\stones.sample.json` |
| `npm run sample-jewelry` | Regenerates the 65 sample designs (50 pieces of jewelry and 15 watches) in `src\data\jewelry.sample.json` |
| `npm run brand-assets` | Redraws the logo files, favicon, app icon, share image and profile picture |
| `npm run import-stock -- "C:\path\to\stock.xlsx"` | Checks your stock list and, if every row is right, makes it the site's stock. Add `--check` to check only |
| `npm run stock-template` | Redraws the Excel template in `stock\` (only needed if the columns change) |

## Import your stock list

Until you import a stock list, the site shows 120 sample stones. To put your real stock on the site:

1. Copy `stock\seedlight-stock-template.xlsx` and open the copy in Excel. The "How to fill" sheet explains every column.
2. On the "Stones" sheet, fill one row per stone from row 3, copying each grade and number from the stone's own IGI report, or, for a stone with no report yet, leaving the report number empty and entering our own grading. Row 2 is an example; it is never imported. Most columns have drop-down lists. A CSV with the same headings works too.
3. Check it: `npm run import-stock -- "C:\path\to\your-copy.xlsx" --check` (inside `website\web`). It lists every problem with its row number and what to change. Nothing is imported while any row has a problem.
4. Import it: run the same command without `--check`. It writes `website\web\src\data\stones.json`; from then on the site shows your stones instead of the samples.
5. Run `npm run build`, look at the site with `npm run dev`, then commit and push. The review site updates in a couple of minutes.

To change stock later, edit your sheet and import it again. Stones keep the "Date added" from their first import unless the sheet gives one. The importer refuses: a treatment that isn't IGI's exact statement ("As Grown – No indication of post-growth treatment" or "Indications of post-growth treatment"), a duplicate stock number or IGI report number, a stock number that isn't letters then digits (such as D-10234), values outside the lists, numbers out of range, and wording such as "lab grown", "LGD" or "real diamond". The build checks the imported file again, so a stone the site can't show stops the build instead of reaching the site.

The site downloads its font (Jost) the first time you run `npm run dev` or `npm run build`, so it needs an internet connection then.

Don't open the `dist` folder through XAMPP (http://localhost/...). A normal build expects to sit at the top of a domain, so its pages break inside a sub-folder. Use `npm run preview` instead. (A build made with `BASE_PATH`, like the GitHub Pages one, works in its folder.)

If http://localhost:4321/ says "This site can't be reached", the dev server isn't running: start it with `npm run dev` in `website\web`. It doesn't start by itself after a restart.

## Put the site online (Cloudflare)

Cloudflare hosts the site on its free plan and builds it from this GitHub repository. After the first setup, every push to `main` goes live within a few minutes. A build that fails the wording check or the site check is not published. `website/web/wrangler.jsonc` tells Cloudflare to serve the built pages as static files.

First-time setup:

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. Open **Workers & Pages**, select **Create application**, then **GitHub**. Allow Cloudflare to read the `seedlight` repository.
3. Select the repository and enter these settings:

   | Setting | Value |
   |---|---|
   | Project name | `seedlight` (it must match `name` in `wrangler.jsonc`) |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` (the default) |
   | Advanced settings > Path | `website/web` |

4. Select **Save and Deploy**. When the build finishes, Cloudflare shows the site's address, for example `https://seedlight.<your-subdomain>.workers.dev`.
5. In the project, open **Settings** > **Build** > **Variables and secrets**, add `SITE_URL` with that address, and save. Then start a new build: retry the latest build under **Deployments** > **View build history**, or push any change to `main`. Until `SITE_URL` is set, canonical links, share images and the page links inside WhatsApp and email inquiries point to example.com.

At launch, connect the real domain to the project in Cloudflare, change `SITE_URL` to it, and add `PUBLIC_PREVIEW` with the value `false` so search engines can index the site.

To count visits, open **Analytics & Logs** > **Web Analytics** in Cloudflare, add the site, copy its token, and add it under the same build variables as `PUBLIC_CF_ANALYTICS_TOKEN`; then build again. Every page then loads Cloudflare's beacon, and the privacy policy switches to its analytics paragraph by itself. Cloudflare Web Analytics uses no cookies, so no cookie banner is needed. It counts page views, not clicks on the WhatsApp and email buttons; counting those needs a tool with events (Plausible, or Google Analytics with a consent banner).

GitHub Pages hosts only the review copy below. The live site belongs on Cloudflare: GitHub's terms say Pages shouldn't be used mainly to run an online business. The same code works on both, because every internal link goes through `withBase()`.

## Review site on GitHub Pages

**Live for reviewers: https://milankunjadiya510.github.io/seedlight/** (live since 1 December 2026; at this address since 2 December 2026. The old `/seedlight-atelier/` address no longer works)

The workflow `.github/workflows/deploy-pages.yml` runs the type check, the message tests, the build, the wording check and the site check, then publishes the site on GitHub Pages. It runs on every push to `main`, and the site updates about two minutes later. If a check fails, nothing is published. Follow the runs in the repository's **Actions** tab; **Run workflow** there starts one by hand.

The repository is `https://github.com/milankunjadiya510/seedlight` (renamed from `cvd-diamond-website` on 1 December 2026, then from `seedlight-atelier` on 2 December 2026; the local folder is `D:\xampp\htdocs\seedlight`, renamed to match). The Pages folder comes from the repository name, so a rename needs no code change, only a new run with **Run workflow** (not "Re-run", which keeps the old name). Pages is set to **Settings > Pages > Source: GitHub Actions**; "Deploy from a branch" would publish the README instead of the site.

The site stays in preview mode: every page carries `noindex`, so friends can review it but search engines won't list the sample stock. Internal links must go through `withBase()` in `website/web/src/lib/url.ts`, so they work in the `/seedlight/` folder and at a domain root.

## Status

- **Milestone 1 (done, sample data):**
  - home page
  - laboratory-grown diamond search with filters, presets, grid and table views
  - bulk WhatsApp and email inquiry, and Excel download
  - currency switcher (US$ base)
  - shortlist
  - one page per stone
  - wording check against BIS IS 19469:2025, including the full-term and American English rules (visible text, attributes and structured data)
  - site check after every build: broken links, titles, descriptions, one H1, repeated IDs, alt text, structured data and sitemap (added 2 December 2026)
- **Milestone 2 (next):** Payload CMS admin with Excel upload for the real stock list.
- **Milestone 3:** jewelry pages, "For jewelers", guides, policy pages, home page polish.
  - Done: the jewelry listing (`/jewelry/`) and one page per design, with 65 sample designs in gold and silver (50 pieces of jewelry and 15 watches; 35 marked as new arrivals), New arrivals and Ready to ship filters, and a ring size guide.
  - Done (1 December 2026): a Watches category (`/jewelry/category/watches/`) with 15 sample watches set with laboratory-grown diamonds. Each page lists the case, movement, dial, crystal, strap or bracelet, wrist size and where the stones are set.
  - Done: complete Learn and Contact pages, original educational illustrations, and `brand/photo-brief.md` for real photography.
  - Done (1 December 2026): full redesign and home page polish, the Custom design page with a design brief builder, the For jewelers trade page with a trade inquiry builder, and SEO landing pages for every shape and jewelry category. See `site-audit.md`.
  - Done (1 December 2026): the International orders page, watches (15 sample designs, with wrist size in the inquiry and a Learn section), and a Watches link in the footer and on the home page. No "Coming soon" pages remain.
  - Done (1 December 2026): policy pages (shipping, returns, exchange and buyback, warranty, privacy, terms), with unconfirmed terms in [brackets] for legal review.
  - Done (1 December 2026): a whole-site review and its fixes. The forms show a "Write to us directly" note when JavaScript is off; payment methods always come from `site.paymentMethods`; as-grown stones quote IGI word for word; sold stones carry no Product markup; empty media tiles were removed; duties are described as an estimate everywhere.
  - Done (1 December 2026): the Custom design brief became five short steps (picture tiles, metal swatches, budget ranges, idea and stone, contact). What we're making, email and phone are required.
  - Done (1 December 2026): motion and buying cues: the home tagline rises word by word, headings rise out of a mask, cards cascade and lean toward the pointer, dark sections glow under the pointer, a trust row sits under every inquiry button, and on desktop an inquiry bar slides up as you scroll. All of it stops under reduced motion.
  - Done (1 December 2026): phone layouts checked on every page type at 320, 375, 414 and 768 px; the jewelry category tiles and the For jewelers shape grid no longer overlap on phones.
  - Done (1 December 2026): pictures that explain the process on Home, Our story, Custom design, For jewelers and Learn, until real photos replace them.
  - Done (2 December 2026): a whole-site check (build, links, search settings, layouts from 320 to 1440 px, browser errors, accessibility names and the main features) found no problems. Unused pictures, comments and imports were removed. See `site-audit.md`.
  - Done (2 December 2026): the brand name became "Seedlight" (no "Atelier") across the site, and every logo file was redrawn with a short gold line in place of "ATELIER".
  - Done (2 December 2026): review fixes, and a site check that runs after every build (broken links, titles, descriptions, headings, alt text, structured data, sitemap).
  - Done (2 December 2026): from two reference sites (Reference site A and Reference site B), a search panel with every filter in view, a stock and IGI report number search, carat and price sliders, measurements on stone cards, "The 4Cs in brief" under the results, and a "Ways to pay" row in the footer. See `site-audit.md`.
  - Done (2 December 2026): a new logo mark and favicon, "From seed to light.": a gold seed in the base of a diamond, with one cut rising from it to the top point. The wordmark, colors and typeface are unchanged. Every logo file was redrawn with `npm run brand-assets`. See `site-audit.md`.
  - Done (2 December 2026): the trade price list for jewelers on the For jewelers page (US$ per carat by size, D to F color, orders of US$5,000 or more), with an Excel download, linked from the search page, every stone page and the home page. To change prices, edit `website/web/src/lib/trade-prices.ts`.
  - Done (2 December 2026): twelve Learn guides at `/learn/<guide>/` (CVD, CVD vs HPHT, laboratory-grown vs natural, IGI reports, the 4Cs, 1-carat prices from our stock, shapes, gold and hallmark, silver, engagement rings, mangalsutras, treatment), each linked to the matching stock. Text in `website/web/src/lib/guides.ts`.
  - Done (3 December 2026): sitemap "last updated" dates where they are known, no canonical link on the 404 page, and longer 1-carat prices, 4Cs and CVD vs HPHT guides.
  - Done (3 December 2026): stone comparison at `/compare/`: up to four stones side by side, added from cards, stone pages, the jewelers' table or the Shortlist.
  - Done (3 December 2026): jewelry in the shortlist (hearts on cards and design pages, one message for stones and jewelry), and price, total carat and center stone shape filters on the jewelry listing.
  - Done (3 December 2026): the stock list Excel template (`stock/`) and `npm run import-stock`, which checks it and makes it the site's stock. See "Import your stock list" above.
  - Done (3 December 2026): review fixes (no preselected jewelry options, "Exchange" instead of "Lifetime exchange", making and dispatch times from one setting, refunds or exchanges within 10 business days for a valid reason, the Excel download of only the checked stones, load errors on the Shortlist and search) and an SEO pass (fuller jewelry descriptions, "How ordering works" on jewelry category pages, shape pages counting the stones with an IGI report). See `site-audit.md`.
  - Done (3 December 2026): recently viewed items (stone, design and home pages), "Set this stone in jewelry" on stone pages, "Choose your center stone" on design pages, and a one-of-a-kind note on stone pages. No reviews, countdowns or stock counters until they can be real. See `site-audit.md`.
  - Done (3 December 2026): stand-in pictures across the site: the home top and audience cards, the jewelry listing, International orders (its temporary picture with an imitation IGI report and a DHL logo is gone), every shape, jewelry category and guide page, and "Selling worldwide" on Our story. Product pages and cards keep their drawings: stand-ins are never used for a stone or design for sale. The top of Our story is a real photo of our own Surat polishing unit (4 December 2026), cropped so no face shows. Every picture has a plain descriptive file name. See `site-audit.md` and `brand/photo-brief.md`.
  - Done (3 December 2026): the footer's payment list no longer says "(India)" after Razorpay and bank transfer; the privacy policy still says Razorpay is for orders in India.
  - Done (4 December 2026): a speed and accessibility check of the built site (phone settings: 85 to 100 for speed, about 1 second to show the main content, no layout shift; accessibility now 100 after underlining the footer phone and email links and darkening the small gold guide numbers); Cloudflare Web Analytics, off until its token is set (see the hosting steps above); and a ring size guide at `/learn/ring-size-guide/` with a US, UK, European and Indian chart and a printable sizer at `/learn/ring-size-guide/printable-sizer/`, linked from ring pages and the footer.
  - Done (8 December 2026): a five-expert audit of all 243 pages (SEO, eCommerce, UX, content and trust, performance) and its P0 and P1 fixes. Jewelry pages no longer quote IGI reports that don't exist yet; the video badge says "360° video on request"; a new guide, `/learn/how-we-grade/`, with the grading promise; stone addresses use only the stock number and shape; the unconfirmed buyback and GST figures are hidden; an `OnlineStore` with the return and shipping terms in the structured data; clearer titles; inquiry messages with the price and the buyer's country, copy buttons for computers without WhatsApp or a mail app, live video calls and 48-hour holds; price on the first screen of phone product pages; the jewelry listing shows 24 at a time (mobile speed 73 to 100); designs in more than one category; "About this stone" and "About this design"; landing pages by carat, IGI report, as-grown, gold, silver and ready to ship; and "Who you are dealing with" on Our story. P2 and P3 items are listed in `site-audit.md`.
  - Done (9 December 2026): from a review of Reference site B in Chrome (layout and features only), a search box on the jewelry listing, live counts on its category buttons, "In yellow, white or rose gold" on cards of designs made in several colors, and a "Best for…" line on each contact channel. See `site-audit.md`.
  - Still to do: real product photos and videos, written descriptions for each real design, the audit's P2 and P3 items, and the confirmed policy terms.
- **Milestone 4:** domain, hosting, Google Search Console and Analytics, launch. seedlight.com is taken; seedlightexport.com is planned for the company and trade side, and the customer domain is still to choose.

## Key decisions

- **Stones with or without an IGI report** (decided 3 December 2026; before that, every stone was IGI certified). A stone without a report shows our own grading, states its treatment as our disclosure, and can be IGI certified on request, included in the price. The site names no lab other than IGI. Small sizes sold to jewelers by sieve (0.002 to 0.17 ct) come without individual certificates (confirmed 2 December 2026); their treatment is still to confirm. Treatment is shown in IGI's own words: "As Grown – No indication of post-growth treatment" or "Indications of post-growth treatment".
- **Grading promise** (decided 8 December 2026). If IGI grades the color or clarity of a stone we graded more than one grade lower, the buyer can cancel for a full refund or keep the stone at a lower price. Explained at `/learn/how-we-grade/`.
- **Jewelry IGI reports** (decided 8 December 2026). A piece shows an IGI jewelry report only when it has a real report number; otherwise "IGI report on request, included in the price".
- **Stone addresses** (decided 8 December 2026) use only the stock number and shape, so a regrade never changes them.
- **Live video calls and holds** (confirmed 8 December 2026): a live WhatsApp video on request, and an available stone held for 48 hours.
- **No people on the site** (decided 1 December 2026). The site tells the company's story only: no partner or founder names, bios, photos or LinkedIn links.
- **No preview banner or sample notices** are shown, but the site still asks search engines not to index it until `PUBLIC_PREVIEW=false` is set at launch.
- **Original products only.** Never copy another brand's products, names, photos or prices.
- **Payments.** International buyers pay by PayPal or Payoneer; buyers in India by Razorpay or bank transfer.
- **Who makes what.** Stones are cut and polished in our own Surat workshop; the jewelry is crafted by trusted manufacturing partners.
- **Watches** (sample designs, added 1 December 2026) are set with laboratory-grown diamonds only, never moissanite, and never imitate another brand's watch. The hallmark, water resistance and whether IGI reports cover watches stay in [brackets] until the business confirms them (India's hallmarking rules exempt watches).

The sample stones, jewelry weights, watch details and prices are examples. Placeholders shown in [brackets] are listed in `website/web/src/config/site.ts`. They include the company details (legal name, address, GSTIN, IEC, grievance officer), the GST rate, the buyback percentage and the remaining policy terms. While the GST rate and buyback percentage are unset, the pages hide those lines (8 December 2026). Hours, reply time, making time, hallmarks, free shipping, dispatch time and office visits were confirmed on 1 December 2026. The site text is in American English, and the build fails on British spellings such as "jewellery" or "colour", on banned terminology (including "real", "genuine" or "precious" before the full term, "pure" and "nature's"), and on an unqualified use of "diamond". Contact remains noindex until its company details are confirmed.

## Git

Work is committed straight to `main` and pushed to GitHub (`origin/main`, repository `seedlight`). There are no other branches and no tags. The history has **one commit per day of work** (from 30 November 2026), each with a short message that says what the day changed. During the day, each change is committed and pushed separately, with its own short message. Only when the day is complete (or before the first commit of the next day) are that day's commits combined into the day's one commit, pushed with `git push --force-with-lease`.
