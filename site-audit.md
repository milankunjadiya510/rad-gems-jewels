# Seedlight website audit

- Scope: content, compliance, SEO, accessibility, UI/UX, responsive design, performance and development quality
- Audit date: November 30, 2026
- Build reviewed: Astro static site with sample loose-stone and jewelry data

## Executive result

The site has a fast and technically sound foundation. Static rendering, small scripts, one self-hosted font, preview-mode indexing protection, product pages, report links and prefilled inquiries all work well. The audit produced no broken internal links, missing titles or descriptions, duplicate titles, duplicate descriptions, H1 errors or malformed JSON-LD.

The site is **not ready for launch** because business identity, policies, terms, real stock, exact reports, and real media are still missing. (Hours and reply time were confirmed on December 1, 2026.) Preview mode correctly prevents the sample catalog from being indexed.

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
- sources for IGI verification, the IGI Laboratory-Grown Diamond Report and the BIS terminology summary (GIA references removed on December 1, 2026, because every stone is IGI certified)

The page uses original desktop and mobile SVG illustrations for the CVD process and report verification.

### Contact

`/contact/` now provides:

- direct WhatsApp, call and email actions
- a clear no-showroom statement
- an inquiry builder for private buyers and jewelers
- topics for loose laboratory-grown diamonds, jewelry, custom work and existing orders
- country, stock/design/order reference and question fields, plus name, email and phone or WhatsApp number (added December 1, 2026)
- WhatsApp and email messages generated from the buyer’s choices
- an accurate privacy explanation: the website does not store the draft; opening WhatsApp sends the draft to WhatsApp as part of the link, and Seedlight receives it only after the buyer presses Send
- business-hours, reply-time, office and company placeholders shown transparently
- ContactPage and Organization/contactPoint structured data

Contact remains `noindex` and outside the sitemap until the legal name, full address, GSTIN and IEC are confirmed. (Hours and reply time were confirmed on December 1, 2026.)

### Shared fixes

- Corrected the skipped heading level in loose-stone search results.
- Added the currency selector and shortlist count to the mobile menu.
- Removed repeated FAQ content and repeated descriptions from paginated inventory pages.
- Made paginated titles, descriptions and breadcrumbs unique.
- Reduced overlong product metadata from almost every product page to one non-product placeholder page.
- Extended the wording check to reject an unqualified use of “diamond.”
- Added exact `treatmentDetail` data to the sample loose stones and jewelry. Since December 1, 2026, sample post-growth records use IGI’s own wording, “Indications of post-growth treatment”.
- Prevented browsers from synthesizing unapproved Jost weights.
- Added Contact message regression checks to `npm run check`.
- Added `brand/photo-brief.md` for real workshop and product photography.

## Launch blockers

These items require business facts, legal advice or real inventory and could not be completed safely during this audit.

### Business and legal identity

Confirm and enter:

- legal company name
- full Surat office address
- GSTIN and IEC
- grievance officer details
- ~~confirmed business hours and reply time~~ Done December 1, 2026: Monday to Saturday, 9 a.m. to 7 p.m. IST; within 4 business hours
- ~~whether office visits are available by appointment~~ Done December 1, 2026: by appointment only

### Policies and international selling

The policy pages and International orders were built on December 1, 2026 (see the update log), with every unconfirmed term in [brackets]. Still to confirm and approve with a legal adviser:

- shipping and delivery terms
- returns, refunds and cancellation terms
- exchange and buyback terms
- warranty
- privacy notice and terms of use
- grievance process
- UK/EU withdrawal wording
- EU responsible-person details, if required
- Japan’s mail-order legal notice

International orders is built (December 1, 2026). Delivery times are confirmed per quote until the business publishes them.

### Real inventory evidence

Before preview mode is disabled, replace:

- sample loose stones and report numbers
- sample jewelry designs, weights, prices and treatment details
- illustration placeholders on product pages
- report placeholders and generic jewelry report references
- sample exchange rates

Every real post-growth record must contain the treatment statement exactly as its IGI report words it, usually “Indications of post-growth treatment”. The sample records are examples, not claims about real stock.

### Real photography

The educational SVGs are original illustrations. They are not presented as evidence of the real business. Use real photographs for:

- the Surat polishing unit
- CVD rough, planning and polishing
- each loose laboratory-grown diamond
- each jewelry design
- grading reports and hallmarks

Follow `brand/photo-brief.md`. The site shows no photos of individual people. Do not use an AI-generated workshop, product, grading report or hallmark as if it were real.

## High-priority product and UX work

- ~~Build the real International orders page.~~ Done December 1, 2026.
- ~~Build Custom design and preserve the selected stone in the generated inquiry.~~ Done December 1, 2026.
- ~~Build the For jewelers page.~~ Done December 1, 2026, with trade prices on request. Settle D18 (keep on request, or add a login).
- Add jewelry to the shortlist; the current shortlist stores loose stones only.
- Add side-by-side comparison for up to four loose stones.
- Decide D19: whether the business offers cutting to order from CVD rough.
- Add daily exchange rates with a visible rate date.
- Add price, carat and shape filters to jewelry when real stock arrives. (New arrivals and Ready to ship filters were added December 1, 2026.)
- Track WhatsApp and email clicks only after consent requirements and Analytics are configured.

## Data-model risks

- Update, December 1, 2026: every stone is IGI certified, so the model now allows IGI only and the GIA references are removed. IGI reports use letter color and clarity grades, which the model already requires.
- The exact-treatment field added during this audit must be required for every post-growth record in Payload import validation.
- Resolved December 1, 2026: Product structured data now carries a build-time drawing per shape or jewelry category. Swap in real product photos when they arrive (`src/lib/product-image.ts`).
- Resolved December 1, 2026: price-on-request stones no longer output Product markup, because Google needs a priced Offer.

## Performance and maintainability

Current strengths (measured November 30, 2026, before the redesign; re-measure after it, since the shared CSS and global script grew with the new design and motion):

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
3. Fill in the bracketed policy terms and seller identity, and have the policies legally reviewed.
4. Confirm Contact details, then remove Contact from the sitemap exclusion list.
5. Set `PUBLIC_PREVIEW=false` only for the production build.
6. Confirm `robots.txt` allows crawling and references the production sitemap.
7. Validate Product and Breadcrumb structured data with Google’s Rich Results Test.
8. Submit the sitemap to Google Search Console.
9. Add Analytics with consent handling for applicable visitors.
10. Re-run Lighthouse and the link/metadata audit against the deployed domain.

## Update log: December 1, 2026

All changes below are committed to `main` and pushed. `npm run check` and `npm run build` pass (205 pages, wording check clean), and a link and metadata audit of every built page found no broken links, no duplicate titles or descriptions, no description over 170 characters, valid JSON-LD and exactly one H1 per page.

### Fixes from the code review

- **Wording check:** now also fails on “real”, “genuine” or “precious” before the full term (for example “real laboratory-grown diamond”), on “pure”, and on “nature’s” written with a curly apostrophe.
- **Shortlist:** the WhatsApp and email buttons drop their link when the list is empty or longer than 20 stones, so a keyboard user can’t send an old list.
- **Product structured data:** every product has an image, price-on-request stones get no Product markup, and stones on hold are marked LimitedAvailability.

### Content and business decisions

- **No people on the site:** the partner section on Our story, the LinkedIn link on Contact and the partner portraits in the photo brief were removed.
- **IGI only:** every stone is IGI certified. The certificate filter and all GIA references were removed. Stone pages show the laser inscription, and Learn explains how to check an IGI report and what it shows. Treatment uses IGI’s wording.
- **No preview banner or sample notices:** removed from every page. Preview mode still keeps the site out of search engines.
- **Backup removed:** `backup-before-brand-2026-11-30.zip` was deleted (it was ignored by git).

### Redesign

- New design system in the brand palette and Jost: editorial type scale, dark hero sections, a scrolling announcement bar, a header that shrinks on scroll (solid white so page text never shows through), a full-screen mobile menu, and a larger footer with a call to action.
- Motion: scroll reveal, counters, card hover lift and light sweep, button fills, smooth accordions, page fade transitions, a reading progress bar, back-to-top and shortlist toasts. Everything stops under reduced motion and works without JavaScript.
- Home page: animated gem hero, numbers, an interactive shape explorer, new in stock, jewelry categories, the “from seed to light” process, buyer and jeweler paths, promises and the heritage statement.
- Contact: form with name, email and phone, a two-part layout and a side panel with direct WhatsApp, phone and email.
- Custom design: a full page (process, what we make, metals, FAQ) with a design brief builder. A stone chosen with “Set in jewelry” is pre-filled and shown with its details.
- For jewelers: a full trade page (why buy from us, trade tools, shapes, how trade orders work, FAQ) with a trade inquiry builder (business, contact, interest, shapes, sizes, volume). Trade prices are on request while D18 is open.
- Jewelry: 50 original sample designs (20 new), New badges, New arrivals and Ready to ship filters, a Newest sort and a ring size guide.
- UI fixes: menu no longer wraps at 1,440 px, no horizontal overflow on phones, Learn illustration text no longer overlaps the drawing, the contents bar has no stray scrollbar, and button text stays readable on hover.

### Jewelry made with trusted partners

- The business confirmed that its jewelry is crafted by trusted manufacturing partners; only the laboratory-grown diamonds are cut in its own workshop. Claims such as “Made in Surat: your piece is made and set for you” and “you talk directly to the workshop that makes it” were corrected.
- A shared “Crafted with trusted partners” section (`PartnerCraft.astro`) carries the business’s partnership message on Home, Our story, Jewelry, Custom design and For jewelers, with a short note on every jewelry category and product page. Custom design has a new FAQ, “Who makes the jewelry?”.
- Two phrases were softened to avoid misleading claims: “100% order fulfilment” became a commitment to fulfilling every order, and “flawless finishing” became “fine finishing”.

### SEO

- Indexable landing pages for all 10 shapes and every jewelry category, each with its own text, ItemList data and links from the footer and breadcrumbs.
- Per-page share images, Twitter tags, `og:locale`, WebSite, Organization, AboutPage, Service and FAQPage data, and a web app manifest.
- Product breadcrumbs include the shape or category. Search titles say “IGI-certified”.
- Custom design and For jewelers are indexable and in the sitemap, with Service and FAQPage data.

### Reference sites reviewed

- reference site C was readable. It shows no certificates, grades, gold weights, filters or size guide, and uses wording the BIS rules ban, so nothing on this site needed correcting. Its New arrivals idea was adopted.
- reference site B and Brand B could not be read (certificate errors on the connection).
- No products, names, photos or prices were copied from any reference site.

### Watches

- 15 original sample watches in a new Watches category (`/jewelry/category/watches/`): 11 in gold (8 in 18K, 3 in 14K) and 4 in 925 sterling silver, 10 quartz and 5 automatic, 6 ready to ship. All are marked New. The 50 existing designs are unchanged.
- Each watch page adds the case, movement, dial, crystal, strap or bracelet, wrist size and where the stones are set. The price breakdown shows the movement on its own line.
- Reference sites: heerok.com, ivevar.in, millenniumjewelery.com, highcaratdiamond.co.in, etsy.com and pearjewel.com could not be opened (certificate errors on the connection), so search results showed which details they list. Most of them sell moissanite watches. These watches use laboratory-grown diamonds only, and no product, name, photo, price or wording was copied.
- Hallmark: India’s hallmarking order exempts watches, so watch pages show “[Hallmark on the case: to confirm]” instead of the HUID line. Water resistance stays “[Rating: to confirm]”.
- Product structured data for watches leaves out `weight`, because the full weight (with the movement and strap) isn’t known.
- Custom design shows no watch tile, because custom watches are not confirmed.
- Checks: `npm run check` and `npm run build` pass (221 pages, wording check clean). The link and metadata audit found no broken links, no duplicate titles or descriptions, valid JSON-LD and one H1 per page. Watch titles are 54 to 64 characters and descriptions 124 to 136. The only description over 160 characters is still the home page (162). Mobile Lighthouse on a watch page: performance 100, accessibility 96 (the known footer link issue), best practices 100. SEO scores 66 only because preview mode blocks indexing.

### Watches review and International orders

- Kiro added 15 sample watches (commit `fd6bd9b`). The review found no bugs: watch data is checked at build time, water resistance and the case hallmark stay in brackets, and watch pages give only the net metal weight.
- Follow-up fixes: a Watches link in the footer and a Watches tile on the home page; a wrist-size option on watch pages that goes into the inquiry message; “The laboratory-grown diamonds are cut…” in the compact partner note, which fits pieces with many stones; the automatic watch renamed “Meridian” so it no longer shares “Atlas” with the men’s band; and a Watches section on Learn (quartz or automatic, fit, keeping it dry, battery and servicing, stone care).
- International orders is built: order steps, payment methods, insured shipping with the buyer’s courier, duties paid by the buyer, documents in every parcel, currencies, main markets and FAQ. Delivery times and returns terms are confirmed per quote until the business publishes them. The “Coming soon” route was removed, and the page is indexable.

### Payments and policies

- International payments are PayPal and Payoneer (confirmed by the business). Buyers in India keep Razorpay and bank transfer. The methods are set once in `site.paymentMethods` and written out by `paymentText()` on every page.
- Policy pages are built: a hub at `/policies/` and pages for shipping, returns and refunds, exchange and buyback, warranty, privacy, and terms of use and sale. Each has a contents sidebar, a last-updated date, seller details and the grievance officer. They are linked from the footer, the stone page promises and International orders.
- Confirmed facts are stated plainly; every unconfirmed term (days, percentages, fees, warranty months, retention period, courts) is in [brackets]. The privacy policy reflects how the site actually works: nothing is stored on our servers, preferences stay in the visitor's browser, and there are no analytics cookies.
- A legal adviser should review the policies before launch (Consumer Protection (E-Commerce) Rules 2020, DPDP Act 2023, and UK and EU consumer rules).

### Business details filled in

- Confirmed by the business and now on the site: hours (Monday to Saturday, 9 a.m. to 7 p.m. IST), reply time (within 4 business hours), making time (typically 15 to 20 business days), BIS hallmark on silver jewelry and on gold watch cases, free worldwide shipping, free return shipping, office visits by appointment only, and the stones the families have cut (natural diamonds, and more recently laboratory-grown diamonds).
- The Learn contents bar was redesigned as numbered pills that follow the section being read (tested by scrolling a real Chrome page to every section), and it turns white with a shadow once it sticks.

### Hosting

- Cloudflare hosting is set up in the code: `website/web/wrangler.jsonc` serves the built site as static files, and the `SITE_URL` build variable sets the site's address. Before this change, every canonical link and share image, and the page link in 1,624 of the 2,766 WhatsApp and email inquiry links, pointed to www.example.com.
- The Cloudflare account and project still have to be created. The steps are in `README.md`.

### GitHub Pages for reviewers

- The review site is live at https://milankunjadiya510.github.io/seedlight/. A GitHub Actions workflow runs the checks and publishes it on every push to `main`. Preview mode keeps every page `noindex`. The first deploy was verified: every main page, the styles, the Jost font and the stone data load, missing pages return the site's 404, and the live home page matches the local build.
- Every internal link now goes through `withBase()`, so the site works in that folder as well as at a domain root. A test build in the folder checked 16,314 internal links across 228 pages: all carry the folder and resolve, every absolute address (canonical, share images, structured data, sitemap) includes it, and the search, shortlist and Custom design scripts load their data from it.
- The wording check now ignores web addresses, so a folder name containing "diamond" isn't flagged.

### Repository housekeeping

- The day's 19 commits were combined into one commit, "Redesign the site and build the full page set (1 December 2026)", with identical files.
- Kiro's `cloudflare-hosting` branch was rebuilt on that commit, checked, merged into `main` as a fast-forward and deleted. The backup tags made for the change were deleted afterwards.
- The repository was renamed from `cvd-diamond-website` to `seedlight-atelier` (renamed again to `seedlight` on 2 December 2026), and GitHub Pages was switched to the GitHub Actions source. The local folder was renamed to match.
- Later the same day, the whole history was combined into one commit per day, 30 November and 1 December 2026, with identical files. Later work on 1 December, such as the process pictures, was added to the 1 December commit.
- On 2 December 2026 the owner made it a rule: one commit per day. The six 1 December commits and the twelve 2 December commits were each combined into one, with identical files, the original dates and short messages.

### Whole-site review fixes

- **Forms without JavaScript:** Contact, Custom design and For jewelers no longer send a default message that ignores what the visitor chose. Without JavaScript the form is hidden and a "Write to us directly" note (`NoJsNote.astro`) offers WhatsApp and email. Controls that only work with JavaScript carry the `needs-js` class: the search filters (replaced by links to the shape pages), save hearts, Copy link, the shape pages' "Filter by grade and price" button and the jewelry option menus.
- **Payments:** the International orders payment cards and the Learn order steps now come from `site.paymentMethods`. No page names the methods by hand.
- **Treatment:** as-grown stones quote IGI's exact words, "As Grown – No indication of post-growth treatment" (`IGI_AS_GROWN` in `stones.ts`).
- **Custom design:** a pre-filled stock stone no longer drops the stone the buyer describes (new test in `check-contact.mjs`).
- **Jewelry pages:** the inquiry links match the chosen options after a reload or Back. Watch pages show "[IGI report for watches: to confirm]" until D21 is answered.
- **Search:** shared links to numbered pages with `?utm_…` or `?fbclid` keep their page. Focus stays in place after paging or removing a filter, and the filter buttons have names for screen readers.
- **Stone pages:** sold stones have no Product markup (their price is hidden). The empty media tiles and the rough-crystal box are removed from stone and jewelry pages until real photos arrive.
- **International orders:** the duties wording now says "estimate" throughout, matching the FAQ and the shipping policy.
- **Header:** the shortlist badge is Ink and Ivory (Seed Gold behind small text was 3.9:1). The page behind the open mobile menu is inert, and the menu closes when the screen widens past 1,280 px, so the page can't stay locked.
- **Descriptions:** Home (157 characters) and International orders (153) are within the 160-character limit.
- Checks: `npm run check` and a folder build pass (228 pages, wording check clean); the link and metadata audit found no broken links and no description over 160 characters.

### Custom design brief redesign

- The brief builder first became four short steps: picture tiles for the piece, color swatches for the metal, budget ranges (optional; tap again to clear) and the idea, with one stone field (a stock number such as D-10234, or a description) and the name. Email, phone, country, size and date were folded under "Add your contact details, size or date". Later the same day the contact details became a fifth step, with email and phone required (see below), so the brief now has five steps.
- Nothing is pre-selected. If the buyer skips the piece or metal, the message asks for advice instead of naming a choice they didn't make (`BRIEF_FALLBACK` in `custom-message.ts`).
- The preview no longer reads the whole message to screen readers on every keystroke.

- Required since the redesign: what we're making, an email address and a phone number, so the team can always reach the buyer. The send buttons check them first; errors are written under each field, focus moves to the first one, and they clear as soon as the field is fixed.

### Motion and buying experience

- Home hero: the tagline rises word by word out of a soft blur, and "light." catches a gold sheen three times.
- Section headings rise out of a mask as they scroll in. Product cards cascade in four at a time (cards already on screen at load stay still) and lean gently toward a mouse pointer.
- Dark sections: a soft gold light follows a mouse pointer.
- Stone and jewelry pages: a trust row under the inquiry buttons (IGI report or making/dispatch time, free insured shipping, reply time, written confirmation before payment), and on desktop a slim bar with the name, price, WhatsApp and Email slides up once the main buttons scroll away.
- Jewelry cards end with "View design →" and the whole card opens the design.
- All of it stops under reduced motion, the pointer effects need a mouse or trackpad, and without JavaScript every card and heading simply shows.

### Phone and tablet layouts

- Every page type was checked at 320, 375, 414 and 768 px wide (home, search and its numbered pages, a stone, shape pages, the jewelry listing, a ring, a watch, category pages, shortlist, Custom design, For jewelers, International orders, Learn, About, Contact, the policies and 404). The check looks for sideways scrolling, text over text and text over drawings. Before the fixes it found 31 problems on the live site; after them, none.
- Jewelry category tiles (home and Custom design): the drawing was absolutely positioned behind the name, so a two-line name such as "Engagement rings" ran into it on phones. The drawing now sits in the flow and shrinks to fit.
- For jewelers: the shape grid used five columns even at 320 px; it now uses three on phones. Shape names center and wrap instead of spilling into the next column.

### Illustrations

- Pictures that explain a process are on the site (`Illustration.astro`, listed in `src/lib/photos.ts`): Home steps 01 to 04, the top of Our story and "40 years in Surat", the top of Custom design and For jewelers, and the four 4Cs tiles on Learn. On Our story, Custom design and For jewelers they replace the gem drawing. They first carried a visible "Illustration" label; the business removed it the same day.
- They are AI-made, so their descriptions claim nothing about our own workshop or stock, and they never stand in for products, certificates or hallmarks. The unused pictures (four of jewelry and two of workshop machines) were deleted on 2 December 2026, so every file in `src/assets/photos/` is listed in `photos.ts`. Home step 04 "The proof" shows loose stones, not a report; its crop leaves out a card with an invented logo and the name without its descriptor.
- Phones download 4 to 44 KB per picture (AVIF, with WebP and JPEG fallbacks), and pictures below the first screen load as they come near. Checked at 320, 375, 414, 768, 1024 and 1440 px, with and without motion: no sideways scrolling, no text over a picture, and every picture shows. `npm run check`, the build and a folder build pass.
- To do: replace them with real photos (the list is in `brand/photo-brief.md`).

### Empty areas filled

- A check of the first screen of every page type found three empty areas. Jewelry got the loose stones picture; Policies and each policy page got a box beside the title ("Key facts" on the hub, "In brief" on each policy, from `KEY_FACTS` and each policy's `keyPoints` in `src/lib/policies.ts`, with unconfirmed terms still in [brackets]); the Shortlist got a "How it works" box and, while it is empty, a search button, links to every shape and four new stones to save from.
- International orders shows the owner's packaging picture on the review site (owner's decision). It contains an imitation IGI report and a DHL logo, so it is marked `data-launch-blocker` and a launch build (`PUBLIC_PREVIEW=false`) fails until it is replaced.

### Whole-site check: December 2, 2026

- Build: `npm run check` reports 0 errors, 0 warnings and 0 hints; the build and wording check pass for 228 pages. "natural" appears on 3 pages, each time comparing with natural diamonds.
- Links and search settings, on a GitHub Pages folder build: no broken links, pictures or files; one main heading per page; every page has its own title and a description of 160 characters or less, a canonical link and "noindex".
- Layout, on 50 pages covering every page type at 320, 375, 414, 768, 1024 and 1440 px: no sideways scrolling, no text over text and no text over pictures.
- In Chrome, all 227 pages and the 404 page: no script errors, no failed requests and no broken pictures. Every picture has alt text and every link, button and form field has a name. No ID repeats, nothing stays hidden after scrolling, and no "undefined" or "NaN" appears.
- Features tested: search filters, sorting and the address that keeps them; the shortlist heart, header counter and Shortlist page; currency switching, which stays after a reload; the Custom design required-field errors and the stone carried over from the site; the Contact message; ring and watch options in the WhatsApp message; the mobile menu and Escape. Without JavaScript the pages keep their content and fallback notes.
- Tidy-up: comments in `src/lib` that only repeated the code were removed, an out-of-date payment example and two British spellings were corrected, and two unused imports were removed from `SearchPage.astro`. Rule and reason comments were kept. Nothing on the site changed.

### Brand name shortened to "Seedlight": December 2, 2026

- The owner dropped "Atelier". The brand is now "Seedlight", always with the descriptor "Laboratory-grown diamonds". Reasons: "atelier" is used by many luxury brands, suggests the jewelry is made in-house (it is made by partners), and made the name and descriptor long for handles, packaging and speech.
- `site.brand` in `src/config/site.ts` is "Seedlight", so page titles, structured data, the footer and share text follow. Hard-coded mentions (home eyebrow, About, Contact, Learn, Policies, header link name, web app manifest) were changed too.
- Logo: `npm run brand-assets` redraws every file. The "ATELIER" line is replaced by a short gold line between "SEEDLIGHT" and the descriptor, so the lockup keeps its gold accent. The mark, colors and typeface are unchanged.
- The GitHub repository, the local folder, the review site address and the Cloudflare project name were renamed from "seedlight-atelier" to "seedlight" the same day. The review site moved to https://milankunjadiya510.github.io/seedlight/; GitHub Pages does not redirect the old address.
- Still to decide: the domain (seedlight.com is taken; seedlightexport.com is planned for the company and trade side) and the legal company name.

### Review fixes: December 2, 2026

A fresh code review found no serious bugs, only the inconsistencies below. All are fixed.

- **Wording check:** it now also reads the text inside structured data (JSON-LD). Search engines can show product names, descriptions and FAQ answers from it, and CMS text typed by staff will reach it in Milestone 2. Nothing on the site broke the rules.
- **New site check:** `scripts/check-site.mjs` runs after the wording check in every `npm run build`, so Cloudflare and GitHub Pages publish nothing that fails it. It turns the hand-run link and metadata audit into a release check: broken internal links and files (and, in a folder build, links missing the `BASE_PATH` folder), every page's title, description (160 characters or fewer) and canonical link, repeated titles or descriptions, exactly one H1, repeated IDs, pictures without alt text, new-tab links without `rel="noopener"`, structured data that doesn't parse, and sitemap entries that weren't built. Titles over 65 characters are reported as a warning. Tested by planting a broken link, a link without the folder and banned words in structured data: both checks failed as they should.
- **Sold stones on the Shortlist:** the card now hides the price and the Inquire and Set in jewelry buttons, like the stone's own page, shows a Sold badge and links to the page with similar stones. The card is no longer faded to 60% (its text was about 2.6:1); only the drawing is faded.
- **Shortlist count:** the Shortlist page drops saved stock numbers that are no longer in the stock data, so the header count matches the cards. It tries once per page load, so storage that can be read but not written can't make it loop.
- **Search:** the pager's scroll is instant under reduced motion; the bulk WhatsApp and Email links carry `aria-disabled` when more than 20 stones are selected, as on the Shortlist; the CSV download no longer releases the file before Safari and older Firefox save it.
- **Custom design:** Space on the chosen budget clears it, for keyboard users; a sold stone carried over with `?stone=` says it is sold instead of showing its price.
- **Titles:** numbered search pages are "IGI-certified laboratory-grown diamonds (CVD), page 2" (53 characters, down from 68).
- **robots.txt in preview mode:** now `Allow: /` with no sitemap, instead of `Disallow: /`. With crawling blocked, search engines never read the `noindex` on each page, and a page linked from elsewhere could still be listed by its address. On GitHub Pages robots.txt sits in the `/seedlight/` folder, where crawlers don't look, so only the Cloudflare preview changes.
- Checks: `npm run check`, the build and a folder build pass (228 pages, wording and site checks clean). In Chrome: the sold card, the shortlist cleanup, the Custom design sold stone and budget, the bulk links, the CSV download and the reduced-motion pager all work, with no script errors.

### Search page and footer from two reference sites: December 2, 2026

The owner shared screenshots of two sites as references: Reference site A (home and diamond listing) and Reference site B (home and diamond listing; this site could not be opened on December 1). Only their layout and features were studied. Both use wording the BIS rules ban (for example "Lab Grown" and "lab-grown"), so none of their text, names, photos or prices was used.

- **Filter panel:** the search filters are now all in view, as on both references, instead of in drop-downs. From the top: a search box for a stock number or IGI report number (spaces, dashes and case don't matter, so "d10234" finds D-10234) with Reset filters; the shapes; color, clarity and cut grade as chips; carat and price as number boxes with a two-handle slider (the slider ends come from the stock); then All filters, Sort and two links (the 4Cs on Learn, and a WhatsApp message asking us to check our stock and rough). The search is part of the address (`?q=`), so a shared link keeps it.
- **Phones:** the search box, a Filters button and the shapes stay in view; the grades, sliders and the rest open with the button, which shows how many filters are set behind it. Checked at 320 and 375 px: no sideways scrolling.
- **Stone cards:** a line with the measurements, depth and table, as Reference site B shows.
- **The 4Cs in brief:** four cards under the results on the first search page, in our own words, linking to the full guide on Learn. The "In our stock now" grade ranges are worked out from the stock, so they stay true when the real stock list arrives.
- **Footer:** a "Ways to pay" row (PayPal, Payoneer, Razorpay and bank transfer for India), written from `site.paymentMethods` as words, not card or wallet logos.
- Not taken: a "Singles / Pairs" toggle and "Request matched pair" (matched pairs are not confirmed, D18), "Add to cart" (no checkout), a cookie banner (the site sets no cookies), card network logos and trade body badges (memberships not confirmed), and Reference site A's "Non-Certified" category (every stone is IGI certified).
- Checks: `npm run check`, the build and a folder build pass (228 pages, wording and site checks clean). In Chrome, 20 checks pass: search by stock and report number, the search chip and its removal, sliders by keyboard and by typing, handles that can't cross, Reset filters, a shared link, HTML in the search text shown as text, and the phone Filters button at 320 and 375 px, with no script errors.

### New logo mark and favicon: December 2, 2026

- **Concept:** "From seed to light." The mark is a diamond whose base is the seed: a small Seed Gold diamond (44% of the mark's height) sharing the bottom point. The stone rises up and out from it in two Ink facets, parted by one vertical cut from the seed's tip to the top point. The cut reads three ways: a facet line, a sprout rising from the seed, and a beam of light running through the stone. It also tells the true CVD story: the stones grow up from a seed plate.
- **How it was chosen:** about a dozen geometric concepts were drawn and judged at full size and at real 16 and 32 px tab sizes, on light and dark. Rejected: a drop or pear shape (read as a sailboat), the classic gem outline with a crown and pavilion (generic), a kite over a seed (read as an exclamation mark), layered stripes (read as an insect), a marquise split in two (read as a coffee bean), a line rising from a seed (read as a thermometer), and stacked chevrons (read as a signal icon). Four-pointed stars were avoided because Reference site A uses one.
- **Kept:** the wordmark (SEEDLIGHT in Jost Light), the short gold line, the descriptor in Jost Regular, the palette (Ink, Ivory, Seed Gold, Light Gold), the light and reversed versions, the minimum sizes, and the family resemblance to the first mark (a diamond, cuts between facets and one gold element).
- **Favicon:** the same mark on a 16 px grid, centered on x = 7.5 so its 1 px cut fills one pixel column, sharp at 16 and 32 px, with a slightly larger seed so it still reads as a gold diamond at 16 px. In a dark browser theme it switches to Ivory and Light Gold.
- **Files:** `npm run brand-assets` redrew every logo file from `markPaths()` in `scripts/brand-assets.mjs`: the SVG masters in `brand/logo/` (mark, horizontal, stacked, each light and reversed), the header and footer lockups, `favicon.svg`, the app icon, `logo-512.png` for structured data, the share image and the 1,080 px profile picture. The header, footer and favicon change without any page edits.
- **Clear space:** now the seed's height (44% of the logo height), down from one facet (48%), so the existing header and footer spacing still provides it.
- Checks: `npm run check` and the build pass (228 pages, wording and site checks clean). Checked in Chrome: the desktop and phone headers, the footer, and the favicon in a light and a dark browser tab.

### Trade price list for jewelers: December 2, 2026

- The business sent its trade selling prices for jewelers (a sheet headed "PURCHASE 5000$ / DEF Colour / All Prices"). They are on the For jewelers page as "Our prices for jewelers", right after "Why jewelers buy from us": small sizes by sieve (0.002 to 0.17 ct, VVS–VS and SI), size groups (1/5 to 3/8 ct), by diameter (5.00 to 7.10 mm) and by weight (0.50 to 3.10 ct), in US$ per carat for D to F color, for orders of US$5,000 or more, dated December 2, 2026.
- The data is copied exactly from the sheet into `src/lib/trade-prices.ts`, including its merged cells (one weight across several sieve sizes) and its blank weights (shown as "–"). It was checked row by row against the sheet. A spreadsheet download (`/for-jewelers/trade-price-list.csv`) comes from the same data; sieve sizes are written so Excel doesn't turn "0-1" into a date.
- Two weight ranges in the sheet overlap (0.70–0.73 and 0.73–0.79 ct; 1.11–1.45 ct covers 1.22–1.28 and touches 1.45–1.49). They are published as given and marked [to confirm].
- The site says every stone has its own IGI report. That is confirmed for stones in the stock table, not for small sizes bought by sieve, so the list says "[Certificates for small sizes bought by sieve: to confirm.]"
- Wording changed from "trade prices on request" to the published list: the For jewelers hero ("See trade prices" and "Request a quote"), the order steps, the trade FAQ (with a new "Is there a minimum order?" answer) and the page description. The search page's "Trade prices for jewelers" line, its jeweler FAQ, every stone page ("See our trade price list") and the home page's wholesale card link to the list.
- On phones the price tables wrap their headers and tighten their cells, so all columns fit from 320 px; checked at 320, 375, 414, 768 and 1440 px.
- Answered later the same day: the weight ranges are 0.74–0.79 and 1.11–1.21 ct (the [to confirm] marks were removed), and small sizes by sieve come without individual certificates. Every claim that said every stone has an IGI report now says "in our stock" (the announcement bar, the home page, Our story, Contact, the products section of the terms) or names the small sizes (For jewelers hero, reasons, FAQ and Service data, with a new FAQ "Do small sizes come with certificates?"). The price list states the small sizes' growth method (CVD) and their post-growth treatment, which is still [to confirm] (`SMALL_SIZE_TREATMENT` in `src/lib/trade-prices.ts`), because BIS IS 19469 requires it to be disclosed.
- Checks: `npm run check`, the build and a folder build pass (228 pages, wording and site checks clean).

### Learn guides: December 2, 2026

- Twelve guides at `/learn/<guide>/`, from the plan in `competitor-research.md` (section 6.3): what a CVD laboratory-grown diamond is, CVD vs HPHT, laboratory-grown vs natural, how to read an IGI report, the 4Cs, 1-carat prices, choosing a shape, gold karats with the BIS hallmark and HUID, silver jewelry, engagement rings, mangalsutras, and post-growth treatment. The planned "exchange and buyback" guide waits for the confirmed terms; post-growth treatment took its place, because disclosure rules make it essential.
- All text is in `src/lib/guides.ts`, rendered by one template, `src/pages/learn/[guide].astro`: breadcrumbs, read time and date, the contents bar, a sidebar linking to the matching stock, visible questions, and related guides. Search data: Article (author and publisher: the company, as the site names no people), FAQPage and BreadcrumbList.
- The 1-carat price guide is worked out from the stock at build time (0.90 to 1.19 ct, by color, clarity, shape and treatment), leaves out any group of fewer than three stones, and updates when the stock list changes.
- Every guide links to the stock it describes (shape pages, filtered searches, jewelry categories), and the stock links back: stone pages (report and treatment guides), shape pages (shape guide), jewelry categories (engagement ring, mangalsutra or gold guide) and the search page's 4Cs links. The Learn page opens with a grid of all twelve.
- Wording: every "diamond" carries the full term, no other lab is named, no "real", "pure" or eco claims. IGI's own phrase is not quoted where it lacks the hyphen. Titles keep the brand suffix only when they stay within 65 characters.
- Checks: `npm run check` and the build pass (240 pages, wording and site checks clean). In Chrome, the Learn page and all twelve guides at 320 and 1440 px: no sideways scrolling, one H1, every contents link has its section, no script errors.

### Still open

- Before launch: replace the temporary International orders picture (`PHOTOS.internationalTemporary` in `src/lib/photos.ts`) and remove its `data-launch-blocker` marker.
- Low-priority review items: the announcement strip under reduced motion, a pause control for the moving strips, long bulk-email links in Windows mail apps, the CSV download exporting every filtered stone rather than the selection, shortlist errors shown as an empty list, the letter pendant defaulting to "A", the hard-coded making time on International orders, "Lifetime exchange" shown as confirmed, a missing `SITE_URL` building example.com links, and the 404 page's canonical link.
- Cloudflare account and project for the live site (steps in `README.md`), then the real domain: seedlightexport.com for the company and trade side, and a customer domain still to choose (seedlight.com is taken). Then set `SITE_URL` and a company email on the domain.
- The remaining policy terms and company details, then a legal review.
- D18: keep trade prices on request, or add a jeweler login.
- Real stock, real jewelry designs and prices, real photos and videos, and the company details in [brackets].
- D21: confirm that watches are sold, and send the real designs, movements, water resistance, warranty and hallmark details.
- The contact email contains a personal name; a company address (for example info@ the real domain) is recommended before launch.
- From the December 2 review, still to build or decide: ~~the 12 guides~~ (built December 2, see "Learn guides" above; next, lengthen the most-searched ones, such as the 1-carat price guide); a rule for sold stones in Milestone 2 (they stay in the sitemap and indexable for good; the plan is to drop them after a while, for example 60 days); and the Japan mail-order legal notice and EU responsible person for the policy pages (brief, section 8).

