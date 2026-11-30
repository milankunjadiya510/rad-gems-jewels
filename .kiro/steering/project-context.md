---
inclusion: always
---

# Project context: laboratory-grown (CVD) diamond website

## Business
- A Surat (India) company buys CVD rough, then cuts and polishes it in-house. It sells loose laboratory-grown diamonds and gold and silver jewellery set with them, plus custom jewellery orders.
- It sells worldwide, to retail buyers and wholesale to jewellers. The main markets after India are the USA, UK, Australia, Italy, Japan, UAE (Dubai) and Hong Kong.
- About 1,000 stones are in stock. Each is sold on its own with its own certificate (mostly IGI). There are no parcels.
- There is no showroom. Everything runs from the Surat office.
- **Ordering:** there is no online checkout. Customers enquire by WhatsApp or email, and the team confirms the order details with them on WhatsApp and email. The customer then pays in full, in advance, by PayPal, Razorpay or bank transfer. Shipping is worldwide by insured courier, using the service the customer prefers. The buyer pays import duties.
- Prices are set in US$. The other currencies (₹, £, A$, €, ¥, AED, HK$) are approximate conversions for display only.

## Wording rules (BIS IS 19469:2025, based on ISO 18323). Mandatory
- Always write "laboratory-grown diamond" or "laboratory-created diamond" in full. "CVD" may be added, for example "laboratory-grown diamond (CVD)".
- Never use "lab grown", "lab-grown", "lab created", "lab diamond" or "LGD" in site text.
- "Real", "genuine", "natural" and "precious" are reserved for natural diamonds. Never use "pure", "cultured", "nature's", "earth-friendly" or "eco-friendly" for these stones.
- The word "diamond" on its own means a natural diamond, so pair it with the full term.
- Always disclose the growth method and any post-growth treatment.
- `npm run build` runs `scripts/check-wording.mjs`, which fails the build on banned terms. Keep it passing.

## Writing style
- American English across the whole site (decided 30 November 2026): "jewelry", "jeweler", "color", "center", "gray", "inquire" and "inquiry", "check" a box (not "tick"), and 12-hour times ("10 a.m. to 7 p.m."). The site uses `lang="en-US"`. Prices still show "US$", so they can't be mistaken for A$ or HK$.
- `scripts/check-wording.mjs` also fails the build on British spellings and on "diamond" used without "laboratory-grown", "laboratory-created" or "natural" directly before it. Staff in India often type British spellings ("jewellery", "colour"), so this matters for content added in Payload too.
- Plain English and short sentences. Readers include non-native English speakers.
- Placeholders go in [square brackets] until the business confirms them.
- Internal code names (`COLOURS`, `stone.colour`, `enquiry.ts`) keep their old spelling. Visitors never see them.

## Brand: Seedlight Atelier (decided 30 November 2026)
- Name "Seedlight Atelier", descriptor "Laboratory-grown diamonds", tagline "From seed to light." (all in `src/config/site.ts`). Wherever the name appears, "laboratory-grown diamonds" appears with it.
- Story: the partners' families have run a cutting and polishing business in Surat for 40 years. Never suggest 40 years of laboratory-grown diamonds. Partners: Milan Kunjadiya (finance and accounting; in the family business since 10th grade, managing finance and accounting on his own for four years, now full-time; BTech in information technology, Parul University, 2024; web developer in Surat since early 2024) and Ashvin Vavadiya ([AREA]).
- Contact: WhatsApp and phone +91 87581 50553, email milankunjadiya4301@gmail.com (both in `site.ts`).
- Logo: a diamond mark cut into four facets (top-right Seed Gold, the rest Ink, a gold seed dot in the center), then "SEEDLIGHT", "ATELIER" in gold and the descriptor. Files: `brand/logo/` (SVG, text as paths), drawn by `npm run brand-assets` from `scripts/brand-assets.mjs`. Don't edit the SVGs by hand.
- In the site, use `src/components/Logo.astro`: horizontal on light backgrounds, reversed on dark ones (gold becomes Light Gold). The descriptor always stays in the lockup. Clear space: one facet's height (48% of the logo height). Minimum size: mark 16 px, lockup 120 px wide. Never recolor, stretch or add shadows.
- Original diagrams may explain abstract processes. Real workshop, partner, product, certificate and hallmark images must show the real subject; never use AI artwork as evidence. Follow `brand/photo-brief.md`.
- Colors: Ink #0E1116 (logo, headings, buttons), Ivory #F6F3EC (background), Seed Gold #A57A2F (accents), Light Gold #D9B877 (gold on dark), Slate #5B616B (body text). White and tints mixed from these are fine. Seed Gold is only 3.5:1 on Ivory, so use it for the logo, large text and lines, never for small text or links.
- Type: Jost only, self-hosted with Astro's Fonts API. Light (300) with wide spacing for the name and headings, Regular (400) for body text. No other fonts or weights.

## Tech
- Website: Astro 7 and Tailwind CSS 4, in `website/web/`. It is a static build, with small client scripts in `src/scripts/`.
- Stock data: `src/lib/stones.ts` `getStones()` currently reads `src/data/stones.sample.json` (sample data). A post-growth record must include the exact treatment stated by the grading report in `treatmentDetail`; a generic "treated" flag is not enough. Milestone 2 replaces the file with Payload CMS (open source, PostgreSQL) and an Excel/CSV import.
- Jewelry: `src/lib/jewelry.ts` `getJewelry()` reads `src/data/jewelry.sample.json`: 30 SAMPLE designs of our own (19 gold, 11 silver), made by `npm run sample-jewelry`. Weights and prices are examples until the business sends its real designs. Never copy competitors' products, photos or prices onto the site.
- Shared logic lives in `src/lib/`: filters, the HTML renderers used by both the server and the browser, enquiry links (wa.me and mailto) and currency formatting.
- SEO: one H1 per page; unique titles and descriptions; Product (product snippet, not merchant listing) and BreadcrumbList structured data; trailing slashes; and noindex plus `Disallow: /` while `site.preview` is true. Contact stays noindex and out of the sitemap until the legal name, address, GSTIN, IEC, hours and reply time are confirmed.
- Performance budget: little JavaScript, one self-hosted font (Jost), and video that loads only when tapped. The target is a mobile Lighthouse score of 90 or more.
- Hosting plan: Cloudflare for the site, and a small server in India for the Payload admin.

## Open decisions (see website-brief.md)
- D18: trade prices on request, or behind a jeweler login.
- D19: offer "cut to order" from rough, like a reference site's "Cut for You".
- Still needed: a sample of the real stock list (Excel), business hours and reply time, company details, and exchange, buyback and return terms.
