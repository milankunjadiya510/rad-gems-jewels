---
inclusion: always
---

# RAD Gems & Jewels: project rules

## Business

- **RAD Gems & Jewels**, trade name **RAD Exports** (GST registration, proprietorship, GSTIN 24GXIPD0275H1ZM), Surat, Gujarat, India. The IEC is not issued yet: it stays hidden while `site.iec` is in [brackets].
- We buy CVD rough and cut and polish every stone in our own Surat workshop, center stones and the smallest side stones alike. The jewelry is crafted by trusted manufacturing partners: never say the jewelry is made in our workshop (use `PartnerCraft.astro`).
- Heritage: 40 years of cutting and polishing in Surat. Never write 40 years of laboratory-grown diamonds.
- We sell loose stones, gold and silver jewelry, watches and custom jewelry, worldwide, to private buyers and to jewelers (trade price list on For jewelers). No showroom; office visits by appointment.
- Stock is mixed: a stone either has its own IGI report, or shows our own grading and our own treatment disclosure, with an IGI report on request, included in the price. Never claim every stone has an IGI report. The site names no lab other than IGI. Show IGI's treatment statement word for word: "As Grown – No indication of post-growth treatment" or "Indications of post-growth treatment".
- Grading promise: if IGI grades the color or clarity more than one grade lower than we did, the buyer can cancel for a full refund or keep the stone at a lower price matching IGI's grades (`/learn/how-we-grade/`).
- Ordering: no online checkout. The buyer inquires by WhatsApp, email or a form; we confirm the details in writing; the buyer pays in full, in advance (abroad: PayPal or Payoneer; India: Razorpay or bank transfer, from `site.paymentMethods` through `paymentText()`). Free insured shipping worldwide; the buyer pays import duties. GST for buyers in India: 1.5% on loose stones, 3% on jewelry (`site.gstRates`).
- No buyback. Exchange credit is 100% of the invoice value. Warranty 12 months. Policy terms live in `src/lib/policies.ts`; times (reply, making, dispatch, returns, holds) live in `src/config/site.ts`. Never type them into a page.
- No people on the site: no founder or partner names, photos or bios (the owner's decision). The grievance officer's name appears only where the policies require it.
- Prices are set in US$. Other currencies are approximate, converted at the daily exchange rates.

## Wording (BIS IS 19469:2025). The build fails if these are broken

- Always write "laboratory-grown diamond" in full ("laboratory-grown diamond (CVD)" is fine). Never "lab-grown", "lab grown", "lab created", "lab diamond" or "LGD". The one exception: the naming note on `/learn/what-is-a-cvd-laboratory-grown-diamond/` quotes "lab-grown diamonds" and "lab diamonds" to explain the name; `check-wording.mjs` allows only those quotes, only there.
- "Diamond" alone means a natural diamond: always pair it with the full term.
- Never use "real", "genuine", "natural" or "precious" for these stones, and never "pure", "cultured", "nature's", "earth-friendly" or "eco-friendly".
- Always disclose the growth method and any post-growth treatment.
- American English: jewelry, jeweler, color, center, gray, inquire and inquiry, 12-hour times ("9 a.m. to 7 p.m."). Never "enquire" or "enquiry" in visible text (code names such as `enquiry.ts` stay).
- Plain English, short sentences: many readers are not native English speakers.
- Unconfirmed facts go in [square brackets]; a launch build refuses to publish any page that still shows one.
- Never write how a picture or the data was made, or call data sample, test, dummy or stand-in, anywhere (site text, file names, class names, comments, docs, commit messages). Use "catalog picture" or "illustration", and "default" for the example stock. Keep the visible "Representative image" label on catalog pictures.
- Persuasion only where true: no invented reviews, ratings, counters or countdowns.

## Brand and design

- Name "RAD Gems & Jewels" always comes with "laboratory-grown diamonds". Tagline: "From seed to light." (the CVD seed plate).
- Logo: a step-cut seal with the RAD cipher, and the name in Cormorant Garamond with an italic champagne ampersand. Files in `brand/logo/`, drawn by `npm run brand-assets`; never edit the SVGs by hand. Use `Logo.astro` in pages.
- Colors: Ink #0E1116, Ivory #F6F3EC, Gold #A57A2F (lines and large text only), Light Gold #D9B877 (gold on dark), Slate #5B616B (body text).
- Type: Jost (300 and 400) for text, Cormorant Garamond for display headings, both self-hosted.
- Pages open with `<div class="lux">` and reuse the shared classes in `global.css` (cards, panels, action rows, FAQ). CSS is written one rule per line.
- Every page works from 320 px wide, without JavaScript (`needs-js` and `no-js-only`), and with reduced motion. Inputs are 16 px on phones.
- Pictures: illustrations may explain a process or set a section's mood (listed in `src/lib/photos.ts`), but never stand in for a product, certificate, hallmark or our workshop. Product pages show a real photo of that exact item, or a catalog picture labeled "Representative image". See `brand/photo-brief.md`.
- Never copy another business's products, names, photos, prices or wording, and never name another business in the repository.

## SEO

- One H1 per page; unique titles and descriptions (160 characters or fewer); the brand is added to a title only when it stays within 60 characters.
- Structured data: one Organization (`organizationJsonLd()` in `src/lib/listing.ts`) that other pages reference by `@id`; Product only when a price is shown; BreadcrumbList, ItemList, FAQPage and Service where they fit.
- Sold stones carry "noindex, follow" and leave the sitemap. Stone addresses use only the stock number and shape.
- Internal links always go through `withBase()` (or path helpers that use it), so the GitHub Pages copy works too.
- Until launch, every page carries noindex (`site.preview`). Launch with `PUBLIC_PREVIEW=false`.

## Forms and data

- Contact, Custom design and For jewelers build a message (`src/lib/*-message.ts`). On the live domain, Send message posts it to `/api/enquiry`; the Worker saves it in D1 for 12 months and emails it to hello@ through Zoho, Reply-To the buyer. WhatsApp and email remain as the other way.
- The robot check never throws a message away: it saves it under "Filtered" in the dashboard. A send under 3 seconds asks the buyer to press Send again.
- Never pre-select a choice that would appear in the message as if the buyer made it. Keep `scripts/check-contact.mjs` passing.
- Stock comes only from the Excel template through `npm run import-stock`.
- Secrets are set only with `npx wrangler secret put`, typed by the owner. Never put a password or token in the code, docs or chat.

## Workflow

- Before committing: `npm run check` and `npm run build` in `website/web`. Both must pass.
- Deploy with `npx wrangler deploy` after a passing build, then check the live page.
- Commit straight to `main` and push. During the day, each change is its own commit. When the day is complete, combine that day's commits into one, keeping the day's date, with a short message whose subject ends with the date in brackets; push with `git push --force-with-lease`.
- Keep `README.md`, `website/web/README.md` and this file in step with the site.
