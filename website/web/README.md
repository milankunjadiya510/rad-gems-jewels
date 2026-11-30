# Website code (Astro)

Setup steps and project status are in the main `README.md`, two folders up.

## Folders

| Path | What it holds |
|---|---|
| `src/pages/` | One file per page or route. Stone pages come from `laboratory-grown-diamonds/[slug].astro` |
| `src/components/` | Header, footer, logo, cards, and the laboratory-grown diamond search |
| `src/assets/brand/` | Logo lockups that `Logo.astro` puts in the page. Made by `scripts/brand-assets.mjs` |
| `src/assets/editorial/` | Original CVD, grading-report and contact illustrations used by Learn and Contact |
| `src/lib/` | Shared logic: stock data, filters, card and table HTML, inquiry links, currency formatting |
| `src/scripts/` | Small browser scripts: search, shortlist, currency switcher |
| `src/config/site.ts` | Business details, currencies and menu. Placeholders are in [brackets] |
| `src/data/stones.sample.json` | Sample stock. Replaced by Payload CMS in Milestone 2 |
| `src/data/jewelry.sample.json` | 30 sample jewelry designs, made by `scripts/generate-sample-jewelry.mjs`. Replaced by Payload CMS |
| `scripts/check-wording.mjs` | Fails the build on banned terminology, bare "diamond" wording and British spellings |
| `scripts/check-contact.mjs` | Regression checks for the Contact inquiry message builder |
| `scripts/brand-assets.mjs` | Draws every logo file from one set of measurements (`npm run brand-assets`). Letters come from `brand-glyphs.json` (Jost outlines) |

## Commands

```
npm install          # once
npm run dev          # http://localhost:4321
npm run build        # build into dist/ and run the wording check
npm run preview      # view the built site
npm run check        # type check and Contact message tests
```
