# Seedlight Atelier website audit

- Scope: content, compliance, SEO, accessibility, UI/UX, responsive design, performance and development quality
- Audit date: November 30, 2026
- Build reviewed: Astro static site with sample loose-stone and jewelry data

## Executive result

The site has a fast and technically sound foundation. Static rendering, small scripts, one self-hosted font, preview-mode indexing protection, product pages, report links and prefilled inquiries all work well. The audit produced no broken internal links, missing titles or descriptions, duplicate titles, duplicate descriptions, H1 errors or malformed JSON-LD.

The site is **not ready for launch** because business identity, policies, terms, real stock, exact reports, real media, confirmed hours and reply time are still missing. Preview mode correctly prevents the sample catalog from being indexed.

## Validation results

| Check | Result |
|---|---|
| `npm run check` | Pass: zero Astro/TypeScript diagnostics; Contact message regression checks pass |
| `npm run build` | Pass: 165 pages; terminology and American English checks pass |
| Internal links and assets | 0 broken |
| H1 | Exactly one on every page |
| Metadata | All pages have a title, description and canonical URL |
| Duplicate metadata | 0 duplicate titles; 0 duplicate descriptions |
| JSON-LD | All blocks parse; Product, BreadcrumbList, Organization, FAQPage, WebPage and ContactPage used |
| Mobile Lighthouse, representative pages | Performance 100, Accessibility 100, Best Practices 100 |
| Layout shift | 0 on every tested page |
| Total blocking time | 0 ms on every tested page |
| Launch-mode SEO | 100 on the home and Learn pages |
| Contact indexing | Deliberately blocked until company/address/hours placeholders are resolved |

Representative Lighthouse routes: home, Our story, loose-stone search, a loose-stone page, jewelry listing, a jewelry page, shortlist, Learn and Contact.

## Changes made during the audit

### Learn

`/learn/` is now a complete, indexable guide with:

- a plain-language CVD growth explanation
- accurate 4Cs guidance, including the cut-grade limitation for fancy shapes
- grading-report verification steps
- explicit treatment guidance, including the rule that silence does not prove “as grown”
- 18K gold, 14K gold and 925 silver explanations
- the no-checkout order process
- jewelry-care guidance
- visible FAQs plus FAQ structured data
- sources for IGI verification, GIA report checking and terminology, and the BIS terminology summary

The page uses original desktop and mobile SVG illustrations for the CVD process and report verification.

### Contact

`/contact/` now provides:

- direct WhatsApp, call and email actions
- a clear no-showroom statement
- an inquiry builder for private buyers and jewelers
- topics for loose laboratory-grown diamonds, jewelry, custom work and existing orders
- country, stock/design/order reference and question fields
- WhatsApp and email messages generated from the buyer’s choices
- an accurate privacy explanation: the website does not store the draft; opening WhatsApp sends the draft to WhatsApp as part of the link, and Seedlight Atelier receives it only after the buyer presses Send
- business-hours, reply-time, office and company placeholders shown transparently
- ContactPage and Organization/contactPoint structured data

Contact remains `noindex` and outside the sitemap until the legal name, full address, GSTIN, IEC, hours and reply time are confirmed.

### Shared fixes

- Corrected the skipped heading level in loose-stone search results.
- Added the currency selector and shortlist count to the mobile menu.
- Removed repeated FAQ content and repeated descriptions from paginated inventory pages.
- Made paginated titles, descriptions and breadcrumbs unique.
- Reduced overlong product metadata from almost every product page to one non-product placeholder page.
- Extended the wording check to reject an unqualified use of “diamond.”
- Added exact `treatmentDetail` data to the sample loose stones and jewelry; sample post-growth records now state “HPHT annealing” instead of only “Treated.”
- Prevented browsers from synthesizing unapproved Jost weights.
- Added Contact message regression checks to `npm run check`.
- Added `brand/photo-brief.md` for real workshop, partner and product photography.

## Launch blockers

These items require business facts, legal advice or real inventory and could not be completed safely during this audit.

### Business and legal identity

Confirm and enter:

- legal company name
- full Surat office address
- GSTIN and IEC
- grievance officer details
- confirmed business hours and reply time
- whether office visits are available by appointment

### Policies and international selling

Build and approve:

- shipping and delivery terms
- returns, refunds and cancellation terms
- exchange and buyback terms
- warranty
- privacy notice and terms of use
- grievance process
- UK/EU withdrawal wording
- EU responsible-person details, if required
- Japan’s mail-order legal notice

The International orders page is still a placeholder even though product pages link to it.

### Real inventory evidence

Before preview mode is disabled, replace:

- sample loose stones and report numbers
- sample jewelry designs, weights, prices and treatment details
- illustration placeholders on product pages
- report placeholders and generic jewelry report references
- sample exchange rates

Every real post-growth record must contain the exact treatment stated by its report. The current sample value “HPHT annealing” is an example, not a claim about real stock.

### Real photography

The educational SVGs are original illustrations. They are not presented as evidence of the real business. Use real photographs for:

- the Surat polishing unit
- Milan and Ashvin
- CVD rough, planning and polishing
- each loose laboratory-grown diamond
- each jewelry design
- grading reports and hallmarks

Follow `brand/photo-brief.md`. Do not use an AI-generated person, workshop, product, grading report or hallmark as if it were real.

## High-priority product and UX work

- Build the real International orders page.
- Build Custom design and preserve the selected stone in the generated inquiry.
- Build the For jewelers page and settle D18 (trade prices on request or login).
- Add jewelry to the shortlist; the current shortlist stores loose stones only.
- Add side-by-side comparison for up to four loose stones.
- Decide D19: whether the business offers cutting to order from CVD rough.
- Add daily exchange rates with a visible rate date.
- Add price, carat, shape and ready-to-ship filters to jewelry when real stock arrives.
- Track WhatsApp and email clicks only after consent requirements and Analytics are configured.

## Data-model risks

- The current loose-stone model requires letter color and clarity grades. It must be expanded before importing GIA reports that use the post-October-2025 Premium/Standard description.
- The exact-treatment field added during this audit must be required for every post-growth record in Payload import validation.
- Product structured data has no image until real product images are available. This limits rich-result eligibility.
- A price-on-request product may not qualify for a Google Product snippet because it has no priced Offer.

## Performance and maintainability

Current strengths:

- Astro produces static HTML.
- Representative mobile pages score 100 for performance.
- LCP is roughly 1.2–1.6 seconds in simulated mobile tests.
- Layout shift is zero.
- The largest browser script is about 11 KB; the shared CSS is about 32 KB.
- Jost is self-hosted in two files of about 9–10 KB each.
- Video is still designed to load only when requested.

Maintain these limits when real images and video arrive. Resize product images, serve WebP or AVIF, provide dimensions, lazy-load media below the fold and never autoplay video.

## SEO launch checklist

1. Replace `https://www.example.com` with the real `.com` domain.
2. Replace sample stock, prices, reports and media.
3. Complete policies, seller identity and International orders.
4. Confirm Contact details, then remove Contact from the sitemap exclusion list.
5. Set `PUBLIC_PREVIEW=false` only for the production build.
6. Confirm `robots.txt` allows crawling and references the production sitemap.
7. Validate Product and Breadcrumb structured data with Google’s Rich Results Test.
8. Submit the sitemap to Google Search Console.
9. Add Analytics with consent handling for applicable visitors.
10. Re-run Lighthouse and the link/metadata audit against the deployed domain.
