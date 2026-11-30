# Laboratory-grown (CVD) diamond website

Website project for a Surat business that cuts CVD rough into laboratory-grown diamonds and sells loose stones and gold and silver jewellery worldwide, to private buyers and jewellers. Customers enquire by WhatsApp or email; the site takes no online payment at launch.

## What's in this folder

| Item | What it is |
|---|---|
| `website-brief.md` | The project brief: decisions, products, pages, features, legal rules, open questions (D1 to D20) |
| `competitor-research.md` | Analysis of the top 5 Indian competitors and the platform recommendation |
| `page-layouts.md` | Notes on the page layouts, and what we take from a reference site's diamond listing |
| `wireframes/` | Grey layout drawings as HTML files. Open any `.html` file in a browser |
| `brand/` | Seedlight Atelier logo files (`logo/`, SVG) and exports such as the 1080 px profile picture (`exports/`). Redraw them with `npm run brand-assets` |
| `screenshots/` | Competitor screenshots, a reference site reference, wireframe pictures, and screenshots of the working build |
| `website/web/` | The website code (Astro). Milestone 1: diamond search, stone pages, shortlist, with sample stock |
| `.kiro/steering/` | Project rules that Kiro reads automatically in every session |

## Set up on your PC (Windows)

You don't need XAMPP for this project. It runs on Node.js, not on Apache or PHP. Keeping the folder in `D:\xampp\htdocs` is fine.

1. Install **Node.js** (the LTS version, 22.23.4 or newer) from https://nodejs.org.
2. Unzip the project so you have `D:\xampp\htdocs\cvd-diamond-website\`.
3. In Kiro IDE, open the folder `D:\xampp\htdocs\cvd-diamond-website`.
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
| `npm run build` | Builds the site into `website\web\dist` and runs the wording check |
| `npm run preview` | Shows the built site at http://localhost:4321 |
| `npm run check` | Type-checks the code and tests the Contact inquiry message builder |
| `npm run sample-data` | Regenerates the sample stock in `src\data\stones.sample.json` |
| `npm run sample-jewelry` | Regenerates the 30 sample jewelry designs in `src\data\jewelry.sample.json` |
| `npm run brand-assets` | Redraws the logo files, favicon, app icon, share image and profile picture |

The site downloads its font (Jost) the first time you run `npm run dev` or `npm run build`, so it needs an internet connection then.

Don't open the `dist` folder through XAMPP (http://localhost/...). The site's links expect to sit at the top of a domain, so pages break inside a sub-folder. Use `npm run preview` instead.

## Status

- **Milestone 1 (done, sample data):**
  - home page
  - laboratory-grown diamond search with filters, presets, grid and table views
  - bulk WhatsApp and email inquiry, and Excel download
  - currency switcher (US$ base)
  - shortlist
  - one page per stone
  - wording check against BIS IS 19469:2025, including the full-term and American English rules
- **Milestone 2 (next):** Payload CMS admin with Excel upload for the real stock list.
- **Milestone 3:** jewelry pages, "For jewelers", guides, policy pages, home page polish.
  - Done: the jewelry listing (`/jewelry/`) and one page per design, with 30 sample designs in gold and silver.
  - Done: complete Learn and Contact pages, original educational illustrations, and `brand/photo-brief.md` for real photography.
  - Still to do: Custom design, For jewelers, International orders, policy pages, real product media and home page polish.
- **Milestone 4:** domain, hosting, Google Search Console and Analytics, launch.

The sample jewelry weights and prices are examples. Placeholders shown in [brackets] are listed in `website/web/src/config/site.ts`. They include the company details, business hours, reply time and exchange terms. The site text is in American English, and the build fails on British spellings such as "jewellery" or "colour", on banned terminology, and on an unqualified use of "diamond". The site shows a "preview with sample stock" banner and asks search engines not to index it until `PUBLIC_PREVIEW=false` is set at launch. Contact remains noindex until its company and availability details are confirmed.
