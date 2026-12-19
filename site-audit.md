# RAD Gems & Jewels website audit

- Scope: content, compliance, SEO, accessibility, UI/UX, responsive design, performance and development quality
- Build reviewed: Astro static site with sample loose-stone and jewelry data
- How to read this file: the sections from "Executive result" to "SEO launch checklist" record the first audit (165 pages, when every stone was IGI certified). Everything after them is a dated log, oldest first. The newest state is at the end; what is still open is under "Still open" and "Still open from the audit".

## Executive result

The site has a fast and technically sound foundation. Static rendering, small scripts, one self-hosted font, preview-mode indexing protection, product pages, report links and prefilled inquiries all work well. The audit produced no broken internal links, missing titles or descriptions, duplicate titles, duplicate descriptions, H1 errors or malformed JSON-LD.

The site is **not ready for launch** because business identity, policies, terms, real stock, exact reports, and real media are still missing. (Hours and reply time were confirmed.) Preview mode correctly prevents the sample catalog from being indexed.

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
- sources for IGI verification, the IGI Laboratory-Grown Diamond Report and the BIS terminology summary (because every stone is IGI certified)

The page uses original desktop and mobile SVG illustrations for the CVD process and report verification.

### Contact

`/contact/` now provides:

- direct WhatsApp, call and email actions
- a clear no-showroom statement
- an inquiry builder for private buyers and jewelers
- topics for loose laboratory-grown diamonds, jewelry, custom work and existing orders
- country, stock/design/order reference and question fields, plus name, email and phone or WhatsApp number
- WhatsApp and email messages generated from the buyer’s choices
- an accurate privacy explanation: the website does not store the draft; opening WhatsApp sends the draft to WhatsApp as part of the link, and RAD Gems & Jewels receives it only after the buyer presses Send
- business-hours, reply-time, office and company placeholders shown transparently
- ContactPage and Organization/contactPoint structured data

Contact remains `noindex` and outside the sitemap until the legal name, full address, GSTIN and IEC are confirmed. (Hours and reply time were confirmed.)

### Shared fixes

- Corrected the skipped heading level in loose-stone search results.
- Added the currency selector and shortlist count to the mobile menu.
- Removed repeated FAQ content and repeated descriptions from paginated inventory pages.
- Made paginated titles, descriptions and breadcrumbs unique.
- Reduced overlong product metadata from almost every product page to one non-product placeholder page.
- Extended the wording check to reject an unqualified use of “diamond.”
- Added exact `treatmentDetail` data to the sample loose stones and jewelry. Sample post-growth records use IGI’s own wording, “Indications of post-growth treatment”.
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
- ~~confirmed business hours and reply time~~ Done: Monday to Saturday, 9 a.m. to 7 p.m. IST; within 4 business hours
- ~~whether office visits are available by appointment~~ Done: by appointment only

### Policies and international selling

The policy pages and International orders were built (see the update log), with every unconfirmed term in [brackets]. Still to confirm and approve with a legal adviser:

- shipping and delivery terms
- returns, refunds and cancellation terms
- exchange and buyback terms
- warranty
- privacy notice and terms of use
- grievance process
- UK/EU withdrawal wording
- EU responsible-person details, if required
- Japan’s mail-order legal notice

International orders is built. Delivery times are confirmed per quote until the business publishes them.

### Real inventory evidence

Before preview mode is disabled, replace:

- sample loose stones and report numbers
- sample jewelry designs, weights, prices and treatment details
- catalog pictures and line drawings on product pages (real photos of each stone and piece replace them)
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

Follow `brand/photo-brief.md`. The site shows no photos of individual people. Do not use an invented workshop, product, grading report or hallmark as if it were real.

## High-priority product and UX work

- ~~Build the real International orders page.~~ Done.
- ~~Build Custom design and preserve the selected stone in the generated inquiry.~~ Done.
- ~~Build the For jewelers page.~~ Done. The trade price list is now published there (see "Trade price list for jewelers"); a jeweler login can still come later (D18).
- ~~Add jewelry to the shortlist; the current shortlist stores loose stones only.~~ Done.
- ~~Add side-by-side comparison for up to four loose stones.~~ Done (see the update log).
- Decide D19: whether the business offers cutting to order from CVD rough.
- Add daily exchange rates with a visible rate date.
- ~~Add price, carat and shape filters to jewelry when real stock arrives.~~ Done, on the sample designs. (New arrivals and Ready to ship filters were added.)
- Track WhatsApp and email clicks only after consent requirements and Analytics are configured.

## Data-model risks

- Update: every stone is IGI certified, so the model now allows IGI only and the GIA references are removed. IGI reports use letter color and clarity grades, which the model already requires. Later update: the stock is mixed, so a stone may have no report (`lab` and `reportNo` null, our own grading); see "Stones with or without an IGI certificate".
- The exact-treatment field added during this audit must be required for every post-growth record in Payload import validation.
- Resolved: Product structured data now carries a build-time drawing per shape or jewelry category. Swap in real product photos when they arrive (`src/lib/product-image.ts`).
- Resolved: price-on-request stones no longer output Product markup, because Google needs a priced Offer.

## Performance and maintainability

Current strengths (before the redesign; re-measure after it, since the shared CSS and global script grew with the new design and motion):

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

## Update log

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

- One reference site was readable. It shows no certificates, grades, gold weights, filters or size guide, and uses wording the BIS rules ban, so nothing on this site needed correcting. Its New arrivals idea was adopted.
- Two others could not be read (certificate errors on the connection).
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

- The review site is live at https://milankunjadiya510.github.io/rad-gems-jewels/ (it was at /seedlight/ until the repository was renamed). A GitHub Actions workflow runs the checks and publishes it on every push to `main`. Preview mode keeps every page `noindex`. The first deploy was verified: every main page, the styles, the Jost font and the stone data load, missing pages return the site's 404, and the live home page matches the local build.
- Every internal link now goes through `withBase()`, so the site works in that folder as well as at a domain root. A test build in the folder checked 16,314 internal links across 228 pages: all carry the folder and resolve, every absolute address (canonical, share images, structured data, sitemap) includes it, and the search, shortlist and Custom design scripts load their data from it.
- The wording check now ignores web addresses, so a folder name containing "diamond" isn't flagged.

### Repository housekeeping

- The day's 19 commits were combined into one commit, "Redesign the site and build the full page set", with identical files.
- Kiro's `cloudflare-hosting` branch was rebuilt on that commit, checked, merged into `main` as a fast-forward and deleted. The backup tags made for the change were deleted afterwards.
- The repository was renamed from `cvd-diamond-website` to `seedlight-atelier` (renamed again to `seedlight`), and GitHub Pages was switched to the GitHub Actions source. The local folder was renamed to match.
- Later the same day, the whole history was combined into one commit per day, with identical files. Later work, such as the process pictures, was added to that day's commit.
- The owner made it a rule: one commit per day. Each day's commits were combined into one, with identical files, the original dates and short messages.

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
- They are stand-ins, so their descriptions claim nothing about our own workshop or stock, and they never stand in for products, certificates or hallmarks. The unused pictures (four of jewelry and two of workshop machines) were deleted, so every file in `src/assets/photos/` is listed in `photos.ts`. Home step 04 "The proof" shows loose stones, not a report; its crop leaves out a card with an invented logo and the name without its descriptor.
- Phones download 4 to 44 KB per picture (AVIF, with WebP and JPEG fallbacks), and pictures below the first screen load as they come near. Checked at 320, 375, 414, 768, 1024 and 1440 px, with and without motion: no sideways scrolling, no text over a picture, and every picture shows. `npm run check`, the build and a folder build pass.
- To do: replace them with real photos (the list is in `brand/photo-brief.md`).

### Empty areas filled

- A check of the first screen of every page type found three empty areas. Jewelry got the loose stones picture; Policies and each policy page got a box beside the title ("Key facts" on the hub, "In brief" on each policy, from `KEY_FACTS` and each policy's `keyPoints` in `src/lib/policies.ts`, with unconfirmed terms still in [brackets]); the Shortlist got a "How it works" box and, while it is empty, a search button, links to every shape and four new stones to save from.
- International orders shows the owner's packaging picture on the review site (owner's decision). It contains an imitation IGI report and a DHL logo, so it is marked `data-launch-blocker` and a launch build (`PUBLIC_PREVIEW=false`) fails until it is replaced.

### Whole-site check

- Build: `npm run check` reports 0 errors, 0 warnings and 0 hints; the build and wording check pass for 228 pages. "natural" appears on 3 pages, each time comparing with natural diamonds.
- Links and search settings, on a GitHub Pages folder build: no broken links, pictures or files; one main heading per page; every page has its own title and a description of 160 characters or less, a canonical link and "noindex".
- Layout, on 50 pages covering every page type at 320, 375, 414, 768, 1024 and 1440 px: no sideways scrolling, no text over text and no text over pictures.
- In Chrome, all 227 pages and the 404 page: no script errors, no failed requests and no broken pictures. Every picture has alt text and every link, button and form field has a name. No ID repeats, nothing stays hidden after scrolling, and no "undefined" or "NaN" appears.
- Features tested: search filters, sorting and the address that keeps them; the shortlist heart, header counter and Shortlist page; currency switching, which stays after a reload; the Custom design required-field errors and the stone carried over from the site; the Contact message; ring and watch options in the WhatsApp message; the mobile menu and Escape. Without JavaScript the pages keep their content and fallback notes.
- Tidy-up: comments in `src/lib` that only repeated the code were removed, an out-of-date payment example and two British spellings were corrected, and two unused imports were removed from `SearchPage.astro`. Rule and reason comments were kept. Nothing on the site changed.

### Brand name shortened to "Seedlight" (later replaced by RAD Gems & Jewels)

- The owner dropped "Atelier". The brand is now "Seedlight", always with the descriptor "Laboratory-grown diamonds". Reasons: "atelier" is used by many luxury brands, suggests the jewelry is made in-house (it is made by partners), and made the name and descriptor long for handles, packaging and speech.
- `site.brand` in `src/config/site.ts` is "Seedlight", so page titles, structured data, the footer and share text follow. Hard-coded mentions (home eyebrow, About, Contact, Learn, Policies, header link name, web app manifest) were changed too.
- Logo: `npm run brand-assets` redraws every file. The "ATELIER" line is replaced by a short gold line between "SEEDLIGHT" and the descriptor, so the lockup keeps its gold accent. The mark, colors and typeface are unchanged.
- The GitHub repository, the local folder, the review site address and the Cloudflare project name were renamed from "seedlight-atelier" to "seedlight" the same day. The review site moved to https://milankunjadiya510.github.io/seedlight/; GitHub Pages does not redirect the old address.
- Still to decide at the time: the domain and the legal company name (now RAD Gems & Jewels; see the update log).

### Review fixes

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

### Search page and footer from two reference sites

The owner shared screenshots of two sites as references (home and diamond listing of each; one could not be opened). Only their layout and features were studied. Both use wording the BIS rules ban (for example "Lab Grown" and "lab-grown"), so none of their text, names, photos or prices was used.

- **Filter panel:** the search filters are now all in view, as on both references, instead of in drop-downs. From the top: a search box for a stock number or IGI report number (spaces, dashes and case don't matter, so "d10234" finds D-10234) with Reset filters; the shapes; color, clarity and cut grade as chips; carat and price as number boxes with a two-handle slider (the slider ends come from the stock); then All filters, Sort and two links (the 4Cs on Learn, and a WhatsApp message asking us to check our stock and rough). The search is part of the address (`?q=`), so a shared link keeps it.
- **Phones:** the search box, a Filters button and the shapes stay in view; the grades, sliders and the rest open with the button, which shows how many filters are set behind it. Checked at 320 and 375 px: no sideways scrolling.
- **Stone cards:** a line with the measurements, depth and table, as one reference shows.
- **The 4Cs in brief:** four cards under the results on the first search page, in our own words, linking to the full guide on Learn. The "In our stock now" grade ranges are worked out from the stock, so they stay true when the real stock list arrives.
- **Footer:** a "Ways to pay" row (PayPal, Payoneer, Razorpay and bank transfer for India), written from `site.paymentMethods` as words, not card or wallet logos.
- Not taken: a "Singles / Pairs" toggle and "Request matched pair" (matched pairs are not confirmed, D18), "Add to cart" (no checkout), a cookie banner (the site sets no cookies), card network logos and trade body badges (memberships not confirmed), and a "Non-Certified" category (every stone is IGI certified).
- Checks: `npm run check`, the build and a folder build pass (228 pages, wording and site checks clean). In Chrome, 20 checks pass: search by stock and report number, the search chip and its removal, sliders by keyboard and by typing, handles that can't cross, Reset filters, a shared link, HTML in the search text shown as text, and the phone Filters button at 320 and 375 px, with no script errors.

### New logo mark and favicon (later replaced by the RAD Gems & Jewels mark)

- **Concept:** "From seed to light." The mark is a diamond whose base is the seed: a small Seed Gold diamond (44% of the mark's height) sharing the bottom point. The stone rises up and out from it in two Ink facets, parted by one vertical cut from the seed's tip to the top point. The cut reads three ways: a facet line, a sprout rising from the seed, and a beam of light running through the stone. It also tells the true CVD story: the stones grow up from a seed plate.
- **How it was chosen:** about a dozen geometric concepts were drawn and judged at full size and at real 16 and 32 px tab sizes, on light and dark. Rejected: a drop or pear shape (read as a sailboat), the classic gem outline with a crown and pavilion (generic), a kite over a seed (read as an exclamation mark), layered stripes (read as an insect), a marquise split in two (read as a coffee bean), a line rising from a seed (read as a thermometer), and stacked chevrons (read as a signal icon). Four-pointed stars were avoided because they are common among jewelers.
- **Kept:** the wordmark (SEEDLIGHT in Jost Light), the short gold line, the descriptor in Jost Regular, the palette (Ink, Ivory, Seed Gold, Light Gold), the light and reversed versions, the minimum sizes, and the family resemblance to the first mark (a diamond, cuts between facets and one gold element).
- **Favicon:** the same mark on a 16 px grid, centered on x = 7.5 so its 1 px cut fills one pixel column, sharp at 16 and 32 px, with a slightly larger seed so it still reads as a gold diamond at 16 px. In a dark browser theme it switches to Ivory and Light Gold.
- **Files:** `npm run brand-assets` redrew every logo file from `markPaths()` in `scripts/brand-assets.mjs`: the SVG masters in `brand/logo/` (mark, horizontal, stacked, each light and reversed), the header and footer lockups, `favicon.svg`, the app icon, `logo-512.png` for structured data, the share image and the 1,080 px profile picture. The header, footer and favicon change without any page edits.
- **Clear space:** now the seed's height (44% of the logo height), down from one facet (48%), so the existing header and footer spacing still provides it.
- Checks: `npm run check` and the build pass (228 pages, wording and site checks clean). Checked in Chrome: the desktop and phone headers, the footer, and the favicon in a light and a dark browser tab.

### Trade price list for jewelers

- The business sent its trade selling prices for jewelers (a sheet headed "PURCHASE 5000$ / DEF Colour / All Prices"). They are on the For jewelers page as "Our prices for jewelers", right after "Why jewelers buy from us": small sizes by sieve (0.002 to 0.17 ct, VVS–VS and SI), size groups (1/5 to 3/8 ct), by diameter (5.00 to 7.10 mm) and by weight (0.50 to 3.10 ct), in US$ per carat for D to F color, for orders of US$5,000 or more, with the sheet's date.
- The data is copied exactly from the sheet into `src/lib/trade-prices.ts`, including its merged cells (one weight across several sieve sizes) and its blank weights (shown as "–"). It was checked row by row against the sheet. A spreadsheet download (`/for-jewelers/trade-price-list.csv`) comes from the same data; sieve sizes are written so Excel doesn't turn "0-1" into a date.
- Two weight ranges in the sheet overlap (0.70–0.73 and 0.73–0.79 ct; 1.11–1.45 ct covers 1.22–1.28 and touches 1.45–1.49). They are published as given and marked [to confirm].
- The site says every stone has its own IGI report. That is confirmed for stones in the stock table, not for small sizes bought by sieve, so the list says "[Certificates for small sizes bought by sieve: to confirm.]"
- Wording changed from "trade prices on request" to the published list: the For jewelers hero ("See trade prices" and "Request a quote"), the order steps, the trade FAQ (with a new "Is there a minimum order?" answer) and the page description. The search page's "Trade prices for jewelers" line, its jeweler FAQ, every stone page ("See our trade price list") and the home page's wholesale card link to the list.
- On phones the price tables wrap their headers and tighten their cells, so all columns fit from 320 px; checked at 320, 375, 414, 768 and 1440 px.
- Answered later the same day: the weight ranges are 0.74–0.79 and 1.11–1.21 ct (the [to confirm] marks were removed), and small sizes by sieve come without individual certificates. Every claim that said every stone has an IGI report now says "in our stock" (the announcement bar, the home page, Our story, Contact, the products section of the terms) or names the small sizes (For jewelers hero, reasons, FAQ and Service data, with a new FAQ "Do small sizes come with certificates?"). The price list states the small sizes' growth method (CVD) and their post-growth treatment, which is still [to confirm] (`SMALL_SIZE_TREATMENT` in `src/lib/trade-prices.ts`), because BIS IS 19469 requires it to be disclosed.
- Checks: `npm run check`, the build and a folder build pass (228 pages, wording and site checks clean).

### Learn guides

- Twelve guides at `/learn/<guide>/`, from the plan in `market-research.md` (section 4.3): what a CVD laboratory-grown diamond is, CVD vs HPHT, laboratory-grown vs natural, how to read an IGI report, the 4Cs, 1-carat prices, choosing a shape, gold karats with the BIS hallmark and HUID, silver jewelry, engagement rings, mangalsutras, and post-growth treatment. The planned "exchange and buyback" guide waits for the confirmed terms; post-growth treatment took its place, because disclosure rules make it essential.
- All text is in `src/lib/guides.ts`, rendered by one template, `src/pages/learn/[guide].astro`: breadcrumbs, read time and date, the contents bar, a sidebar linking to the matching stock, visible questions, and related guides. Search data: Article (author and publisher: the company, as the site names no people), FAQPage and BreadcrumbList.
- The 1-carat price guide is worked out from the stock at build time (0.90 to 1.19 ct, by color, clarity, shape and treatment), leaves out any group of fewer than three stones, and updates when the stock list changes.
- Every guide links to the stock it describes (shape pages, filtered searches, jewelry categories), and the stock links back: stone pages (report and treatment guides), shape pages (shape guide), jewelry categories (engagement ring, mangalsutra or gold guide) and the search page's 4Cs links. The Learn page opens with a grid of all twelve.
- Wording: every "diamond" carries the full term, no other lab is named, no "real", "pure" or eco claims. IGI's own phrase is not quoted where it lacks the hyphen. Titles keep the brand suffix only when they stay within 65 characters.
- Checks: `npm run check` and the build pass (240 pages, wording and site checks clean). In Chrome, the Learn page and all twelve guides at 320 and 1440 px: no sideways scrolling, one H1, every contents link has its section, no script errors.

## Update log

### SEO fixes

- **Sitemap dates:** 147 of the 237 sitemap entries now carry a `lastmod` date: the 120 stone pages (the date the stone was added), the search listing and its numbered pages and the ten shape pages (the newest stone they show), and the twelve guides (their updated date). Pages without a known date are left without one, because Google ignores sitemap dates that change on every build. The dates come from `src/pages/sitemap-dates.json.ts`, built from the same data as the pages, and work in the GitHub Pages folder build too.
- **404 page:** no canonical link or og:url any more. It is served at addresses that don't exist, so naming `/404/` as its address was wrong. It stays noindex and out of the sitemap.

### Longer guides

- The three guides most likely to be searched are now about two and a half times longer: **1-carat prices** (1,163 words), **the 4Cs** (1,242) and **CVD vs HPHT** (956).
- 1-carat prices: price per carat by size band and the typical face-up size near 1 carat for each shape, both worked out from the stock (groups of fewer than three stones left out), plus how to get the most for a budget, what the price includes (IGI report, free insured shipping, duties paid by the buyer, payment methods from `site.paymentMethods`) and three more questions. The stock supports the guide's statement that price per carat usually rises with size (US$399 at 0.50 to 0.69 ct, US$628 at 1.50 to 1.99 ct).
- The 4Cs: a table of common weights, the usual kinds of inclusions and why their position matters, proportions many buyers look for in a round brilliant, fluorescence, starting points for three goals, what matters beyond the 4Cs, and three more questions.
- CVD vs HPHT: a short history, how labs tell the methods apart, what they have in common (type IIa), what it means when you buy, and three more questions.
- Answers in the guides' questions can now contain links; search engines get them as plain text.
- Checks: `npm run check`, the build and a folder build pass (240 pages, wording and site checks clean). In Chrome, the Learn page and the three guides at 320 and 1440 px: no sideways scrolling, one H1, every contents link has its section, no script errors.

### Stone comparison

- **Compare up to four stones side by side** at `/compare/`, a launch feature in the brief. Like the shortlist, the choice is kept in the visitor's browser, so the page is noindex and out of the sitemap, and is built in the browser from `stones.json`.
- **Ways in:** a compare button (two arrows) beside the heart on every stone card, "Add to compare" on each stone page, "Compare selected" in the jewelers' table (two to four checked stones; it says why when it is off), and "Compare these stones" on the Shortlist page (the first four for sale). A fifth stone is refused with a message.
- **Finding it again:** a compare icon with a count in the header and a "Compare" line in the phone menu, shown only once a stone is added, plus a footer link. No floating bar, so nothing covers the page.
- **The page:** a column per stone and a row per detail (price and price per carat in the chosen currency, shape, carat, color, clarity, cut, polish, symmetry, fluorescence, measurements, ratio, table, depth, growth method, treatment, IGI report link, status), with Inquire and Set in jewelry per stone. Rows where all stones match are dimmed, and "Show only differences" hides them. One WhatsApp or email message asks about all the stones still for sale, with "I'm a jeweler" for trade prices. Sold stones show "Sold" and a link to similar stones. On phones the row labels stay in view while the stones scroll sideways.
- **Care:** removing a stone moves keyboard focus to the count line, which announces the change; stock numbers no longer in the stock list are dropped once, as on the Shortlist; nothing works without JavaScript except a note pointing to the stone pages.
- Checks: `npm run check`, the build and a folder build pass (241 pages, wording and site checks clean). In Chrome, 25 checks pass: adding from cards, the limit of four, removing, the header count, the compare page (columns, rows, matching rows, only differences, one message, trade prices, remove with focus, clear all, dropped stock numbers), the stone page button, "Compare selected" in the table, the Shortlist button, and no sideways page scrolling at 320 and 375 px, with no script errors.

### Jewelry in the shortlist, and jewelry filters

- **Shortlist:** every jewelry card has a heart, and each design page has "Add to shortlist". Designs are stored in the same shortlist as stones, as `j:` and the design code (`JEWELRY_PREFIX`), so the header count, toasts and storage are shared; toasts name the design ("R-0101 Aria solitaire ring"), never the stored code. The Shortlist page shows "Laboratory-grown diamonds" and "Jewelry" as two groups when both are saved, and one WhatsApp or email message lists both ("For the jewelry, please confirm the sizes and metal colors with me", because the shortlist doesn't record them); with stones only, the message is unchanged. Compare stays for stones.
- The Shortlist's cleanup of missing items now checks both the stock and the catalog, so saved jewelry is never dropped as an unknown stock number.
- **One card markup:** `jewelryCardHtml()` in `src/lib/jewelry-card.ts` draws jewelry cards for the server (listing, category and design pages, through `JewelryCard.astro`) and the browser (the Shortlist, from `/jewelry/jewelry.json`), so they can't drift apart. Design names in toasts are escaped, ready for CMS data.
- **Filters on `/jewelry/`:** price (US$) and total carat, each with number boxes and a two-handle slider whose ends come from the catalog, and a center stone shape menu listing only shapes the designs use, plus Reset filters. They join category, metal, New arrivals and Ready to ship, and are kept in the address (`?price=`, `?carat=`, `?shape=`), so links share. The row needs JavaScript and is hidden without it; every design still shows.
- Note: the price slider spans the whole catalog, up to the most expensive watch, so low prices sit close together at its left end; the number boxes are exact. A stepped price slider could be added with the real prices.
- Checks: `npm run check` and the build pass (241 pages, wording and site checks clean). In Chrome, 22 new checks pass (jewelry hearts, toasts, the design page button, cleanup keeping jewelry, two groups, one message, subject, removing a design, stones-only message unchanged, price, carat and shape filters, reset, a shared link, and 320 and 375 px with no sideways scrolling or script errors), and the earlier comparison and review-fix checks still pass.

### Stock template and import

- The business uploads its stock to the site through this template; nothing else goes into the stock list.
- **Template:** `stock/rad-gems-stock-template.xlsx` (made by `npm run stock-template`). A "How to fill" sheet explains every column; the "Stones" sheet has 21 columns, dark headings for required ones and grey for optional, a note on each heading, a grey example row (row 2, never imported), and 2,000 yellow input rows with drop-downs (shape, color, clarity, grades, fluorescence, IGI's two treatment statements, status, video) and number checks.
- **Import:** `npm run import-stock -- file.xlsx [--check]` reads the template or a CSV with the same headings, accepts common short forms (EX, VG, G; "f" for F), works out the length-to-width ratio, keeps each stone's first "Date added" on later imports, and writes `src/data/stones.json`. It is all or nothing: any problem stops it, listed by row with the fix. It refuses non-IGI treatment wording, duplicate stock or report numbers, badly formed stock or report numbers, missing required cells, values outside the lists, numbers out of range and banned wording, and warns (but imports) on a round without a cut grade, a cut grade on another shape, width larger than length, or no price.
- **Site:** `getStones()` uses `stones.json` when it exists, otherwise the sample stones, and checks every stone at build time, so a file the site can't show stops the build.
- `exceljs` 4.4.0 was added as a development tool only (nothing changes for visitors); its `uuid` is pinned to 11.1.1 in `overrides`, so `npm audit` reports no vulnerabilities. The importer uses its streaming reader, because the full reader crashes on cell notes saved by other programs.
- Tests: the template was checked with openpyxl (sheets, headings, notes, every column's drop-down or number check covering rows 3 to 2002). All 120 sample stones were typed into a copy (with abbreviations and mixed case) and imported with zero field differences; the CSV of the same sheet passed; a sheet with nine planted mistakes was refused with every mistake named and nothing written; a changed price reached the stone's page; and an invalid shape in `stones.json` stopped the build. The test file was removed, so the site still shows the sample stones.

### Stones with or without an IGI certificate

- **The business decided** to sell stones with or without an IGI certificate, as the customer needs. Its answers: the stock is mixed (some stones have an IGI report, others don't); a stone without a report shows the business's own grading; an IGI report for such a stone is available on request, included in the price (trade prices too, confirmed the same day), and only adds time before dispatch; and the business knows each stone's treatment, so the site states it as their own disclosure.
- **Data:** `lab` and `reportNo` are null for a stone without a report, and a treated one carries "Post-growth treated" (never IGI's words). `getStones()` refuses half a report or IGI wording on a stone without one. Helpers in `src/lib/stones.ts` write every label: `isCertified()`, `certificateText()`, `certificateShort()`, `gradedBy()`, `stoneTreatmentText()`; `verifyUrl()` returns null without a report.
- **Stone pages without a report:** the box reads "Graded in our Surat workshop", explains that the grades are ours and that an IGI report can be added before dispatch, included in the price, with the dispatch date confirmed in the quote, and has an "Ask for an IGI report" WhatsApp button. Treatment reads "Post-growth treated, as we disclose it" or "As grown, as we disclose it"; the trust row says "IGI report on request, included in the price"; there is no verify link; the Product data has no report number.
- **Elsewhere:** cards say "IGI certified" or "Our grading · IGI on request"; the jewelers' table shows "IGI" and the report link, or "–" and "On request"; the spreadsheet download has "Graded by" and "IGI report no." columns; the comparison adds a "Graded by" row; inquiry messages say "our grading, no IGI report yet"; search has a Certificate filter (IGI certified, No IGI report yet; `?cert=`); Custom design shows "our grading, IGI report on request".
- **Text:** every claim that every stone has an IGI report was rewritten (announcement bar, search page title, description, intro, list and FAQ, home, Our story, Contact, Custom design, For jewelers, International orders, Learn, the guides, the products section of the terms and the trade price list). The Learn treatment section now explains both cases.
- **Stock template and import:** the IGI report number is optional; the treatment list adds "As grown (no IGI report)" and "Post-growth treated (no IGI report)", and the importer refuses IGI's words on a stone without a report number, or ours on a stone with one.
- **Sample stones:** every fourth one (30 of 120) has no report, chosen by position, so every other sample value is unchanged.
- Checks: `npm run check` and the build pass (241 pages, wording and site checks clean). A mixed sheet (90 with reports, 30 without) imported with zero differences, and both kinds of mismatched treatment wording were refused. In Chrome, 9 new checks pass (both Certificate filters and the chip, the table, the stone page box and "Ask for an IGI report", the inquiry message, the comparison rows, no script errors), and the earlier review-fix, comparison and jewelry checks still pass.

### Review fixes

- **No preselected jewelry options:** the gold color, chain length, bangle size and letter now start on "Choose…" or "Not sure yet", and the inquiry message says "not chosen yet" for each, as it already did for ring size.
- **Exchange:** the policy heading is "Exchange", not "Lifetime exchange".
- **Refund and exchange period:** loose laboratory-grown diamonds and jewelry can be returned for a refund, or exchanged, within 10 business days of delivery, for a valid and acceptable reason. It is `site.returnWindow` in `src/config/site.ts`, used by the Returns and Exchange policies and the International orders FAQ. The returns policy says we confirm in writing whether a reason is accepted before the item is sent, asks for the IGI report only if the item came with one, and no longer excludes made-to-order, custom, resized and engraved pieces. The exchange credit ([x]% of the invoice value) is still to confirm.
- **One setting for times:** `site.dispatchTime` (2 to 3 business days) joins `site.makingTime`; the policies, International orders and jewelry pages read both from `src/config/site.ts`.
- **Pause button:** added, then removed the same day at the business's request (it looked out of place). The announcement bar still pauses on hover, and the strips stand still when the device asks for reduced motion.
- **Spreadsheet download:** in the table view, when stones are checked, the button reads "Download N selected (Excel)" and exports only those; otherwise every matching stone.
- **Load errors:** the Shortlist shows "Your saved items could not load…" instead of "Nothing saved yet" when its data fails; the search page's count says the stock list could not load; the comparison page now also treats an error response as a failed load.
- Checks: `npm run check` and the build pass (241 pages). In Chrome, 9 checks pass (pause, remembered across pages, play; CSV label and a 3-stone export; Shortlist and search load errors with the stock list blocked; no script errors).

### SEO pass

- An audit of all 241 built pages (titles, descriptions, structured data, breadcrumbs, heading order, image sizes, link text, canonical links, Open Graph and thin pages) found the base sound: every page but the home, 404, Shortlist and Comparison has a BreadcrumbList; stones and designs have full Product data with Offer; titles are 30 to 65 characters.
- **Descriptions:** jewelry design and category descriptions (27 under 110 characters) now end with "Free insured shipping worldwide." when it fits within 160 characters.
- **Category pages:** each jewelry category page gains a "How ordering works" section (the four steps, making and dispatch times from the site settings, the hallmark as the hallmark guide states it, free shipping, and a link to the loose stock), lifting all of them past 250 words.
- **Certificate wording:** shape page descriptions said "N certified … diamonds"; with mixed stock they now say how many have an IGI report ("11 with an IGI report, IGI on request for the rest"). The home page heading and two home paragraphs no longer call every stone certified.
- Left as is: the policy pages' short descriptions and text, until their terms are confirmed. Shipping details and a return policy are not in the Product data: the shipping destinations are not confirmed, and returns depend on an accepted reason.

### Browsing and buying experience

- Reviewed from a buyer's side. Already in place: similar stones and designs, the sticky inquiry bar, shortlist and comparison, the trust row, "How ordering works" and the motion. Not added on purpose: customer reviews and ratings (there are none yet, and invented ones are not allowed), countdowns or "only N left" counters, a cart and checkout (sales close on WhatsApp or email), and image zoom or galleries (until the real photos arrive).
- **Stone pages promised the old terms:** "Our promises" still said "Exchange … for life" and "Returns within [x] days … with the IGI report". It now reads "Refund or exchange: within 10 business days of delivery, for a valid reason we confirm first" (`site.returnWindow`), and buyback keeps its [x]%.
- **Recently viewed:** stone and design pages remember the last 12 items seen on this device (`recent` in localStorage, `src/scripts/recent.ts`, `RecentlyViewed.astro`). The four newest, other than the current page, show at the bottom of stone and design pages and under "New in stock" on the home page. The block stays hidden until there is something to show, so crawlers and first visits never see it; sold stones and removed designs drop out. The privacy policy now lists it with the shortlist, comparison and currency.
- **Set this stone in jewelry:** stone pages show up to four designs made around one center stone of the same shape (engagement rings first, then pendants, rings and earrings), with an "Ask about a setting" WhatsApp message and a link to Custom design with the stone filled in. On the sample stock, 84 of 120 stone pages have one.
- **Choose your center stone:** design pages with a single center stone show up to four stock stones of that shape from 85% to 125% of its weight, closest first, and a "See all N stones" link to the search when there are more. The text says the price includes the design's stone and that we confirm the price for another. On the sample stock, 8 of 65 designs have matches; the real stock of about 1,000 stones will fill most.
- **One of a kind:** under the inquiry buttons on stone pages, "One of a kind: we have only this one stone with these exact measurements and grades." It is true of every stone, so it is the only scarcity cue on the site.
- Checks: `npm run check` and the build pass (241 pages). In Chrome, 9 new checks pass (recently viewed hidden for a new visitor, shown on the next stone, design and home pages in the order seen, prices and hearts working on its cards; designs for a stone; center stone picks and their search), and the mixed stock, jewelry, comparison and review-fix checks still pass.

### Section pictures (first five)

- Made in Figma (file "Seedlight website images", wordpressdev's team), checked at full size, saved as WebP in `src/assets/photos/` and listed in `src/lib/photos.ts`. None has text, a logo, a document or a person in it.
- **Home, top:** a polished round stone on a dark surface (`heroRound`), in place of the line drawing. The drawing (`GemArt`) was still used on Our story then; after "Selling worldwide" got its picture the same day, it is only on the 404 page.
- **Home, the two audience cards:** a gold solitaire ring on ivory linen (`solitaireOnLinen`) and stones on an open parcel paper with a loupe and tweezers (`parcelPaper`).
- **Jewelry listing, top:** a gold pendant, a silver band and gold studs on ivory linen (`jewelryOnLinen`), in place of the repeat of home step 04.
- **International orders, top:** a gift box, a ring box, a shipping carton and a globe (`internationalOrders`). It replaces the temporary picture with the imitation IGI report, the DHL logo and the invented box name, so that launch blocker is gone.
- Product pages and cards still show drawings: stand-in pictures are never used for a stone or design for sale (the owner's choice).
- **The rest, same day (approved by the owner):** 32 more in one series on ivory. Each of the 10 shape pages shows a loose stone of its shape, each of the 11 jewelry category pages shows typical pieces of the category (men's jewelry on dark linen), and 11 of the 12 guides show a picture of their subject beside the title (the mangalsutra guide reuses the category picture). They come from `shapePhoto()`, `categoryPhoto()` and `guidePhoto()` in `src/lib/photos.ts`, which replace the shape outline and jewelry drawing that sat there. Nothing shows a report, hallmark, stamp, engraving or brand name, and the watch dial is blank. The pictures sit in the right column from 768 px and are hidden on phones, as the drawings were.
- **File names (same day):** all 49 pictures in `src/assets/photos/` were renamed to plain descriptions of what they show (for example `oval-cut-laboratory-grown-diamond.webp`, `gold-mangalsutra-with-laboratory-grown-diamond-pendant.webp`), with `git mv`, so every file is byte-for-byte the same. The files carry no EXIF, XMP or other embedded data, and neither do the published copies Astro makes. Alt text is unchanged. After the build, all 1,374 picture links on the 241 pages point to files that exist.
- **Our story (same day):** the top first showed a made picture of a polishing bench; the owner found it did not look real, so it was replaced by a real photograph, `scaifePolishing`: "Diamond Polisher" by Andere Andre on Wikimedia Commons, released into the public domain (https://commons.wikimedia.org/wiki/File:Diamond_Polisher.jpg), cropped to the hand, polishing arm and spinning scaife so no face shows. It is someone else's workshop, so its description claims nothing about ours; replace it with a photo of our own polishing unit. Also, "Selling worldwide" shows a gold solitaire in an ivory box and two loose stones before a globe (`ringWithGlobe`), in place of the line drawing. The earlier polishing-room picture (`PHOTOS.workshop`) stays in `photos.ts`, unused, until a real workshop photo replaces it. Figma's image tool makes at most 1280 px on the long side, not 4K; that is more than the page shows (the pictures display at up to about 600 px wide, 1200 px on high-density screens).

## Speed, analytics and ring sizes

- **Speed check (Lighthouse, phone settings, built site):** speed 85 to 100 on the home page, Our story, jewelry listing, a shape page, a category page, a guide, the search, a stone page, a design page and International orders. The main content shows in about 0.9 to 1.4 seconds and nothing shifts while loading (CLS 0). Best practices 100. The search score (66 to 69) only reflects preview mode's noindex; it goes away at launch. The new pictures did not slow anything: pages weigh 64 to 145 KB on first load.
- **Accessibility, fixed:** the footer phone number and email were links told apart only by color; they are now underlined. The small gold numbers in a guide's contents (3.9:1 on white) are now a darker gold (6.4:1). Accessibility is 100 on the pages rechecked.
- **Analytics:** Cloudflare Web Analytics, loaded only when `PUBLIC_CF_ANALYTICS_TOKEN` is set at build time (`site.analyticsToken`). It uses no cookies. The privacy policy changes with it: without the token it still says there are no analytics cookies; with it, it describes Cloudflare Web Analytics and what it records. Tested both ways (243 pages with the beacon, none without). It counts visits, not inquiry clicks.
- **Ring size guide:** `/learn/ring-size-guide/` with how to measure a ring or a finger, a chart from US 3 to 12½ with UK and Australian, European, Indian, inside diameter and circumference, tips and the ordering steps. All sizes come from `src/lib/ring-sizes.ts` (diameter = 11.63 + 0.8128 × US size; European = circumference; UK one letter per half size; Indian ≈ circumference − 40), and the table on ring pages now uses it too, with an Indian column and a link to the guide. The printable sizer (`/learn/ring-size-guide/printable-sizer/`) is drawn in millimeters, with a 5 cm check line; in print it measures exactly 180 mm wide. It is linked from the guide, ring pages and the footer's Help list. The engagement ring guide's sizing step now links to it.
- **Our story, our own photo:** the top of Our story now shows two scaife benches in our own Surat polishing unit (`ourBenches`, `laboratory-grown-diamond-polishing-benches-surat.webp`), from photos the business sent, cropped so no face shows. The public-domain Commons photo it replaced is removed. Of the three photos sent, the other two show faces or are too blurry to crop. The files sent look heavily processed; the original camera files would give a sharper picture.

### Still open

- Low-priority review items: the announcement strip under reduced motion and long bulk-email links in Windows mail apps. (Since fixed: the 404 page's canonical link, and a launch build without `SITE_URL`, which now stops; a preview build without it still links to example.com.) (Fixed: the CSV selection, Shortlist load errors, the letter pendant default, the making time on International orders and "Lifetime exchange".)
- The exchange credit percentage, and whether made-to-order, custom and engraved pieces are excluded from returns.
- Cloudflare account and project for the live site (steps in `README.md`), then the real domain (radgemsandjewels.com looks unregistered; confirm with a registrar). Then set `SITE_URL` and a company email on the domain.
- The remaining policy terms and company details, then a legal review.
- D18: the trade price list is published. Still open: the post-growth treatment of small sizes, and whether to add a jeweler login.
- Real stock, real jewelry designs and prices, real photos and videos, and the company details in [brackets].
- D21: confirm that watches are sold, and send the real designs, movements, water resistance, warranty and hallmark details.
- The contact email contains a personal name; a company address (for example info@ the real domain) is recommended before launch.
- From the earlier review, still to build or decide: ~~the 12 guides~~ (see "Learn guides" above; next, lengthen the most-searched ones, such as the 1-carat price guide); a rule for sold stones in Milestone 2 (sold stone pages now carry noindex and leave the sitemap; still to decide: when to redirect or remove them, for example after 60 days); and the Japan mail-order legal notice and EU responsible person for the policy pages (brief, section 8).


## Five-expert audit and fixes

A review of all 243 pages from five sides: technical SEO, eCommerce architecture, UX and conversion, content and trust (E-E-A-T), and performance. It used the built site, the source code, phone and desktop screenshots, an axe accessibility scan of 10 pages and Lighthouse on 9 pages. Grades: technical SEO A−, eCommerce architecture B−, UX B, content and trust C+, performance A−. The weak points were trust (promises the pages didn't keep, no published grading method), thin template text on product pages, addresses that would break at full stock, and phone product screens with no price on the first screen.

### P0, fixed (trust and correctness)

- **Jewelry IGI reports:** 50 jewelry pages quoted an IGI jewelry report and IGI's treatment wording that don't exist yet. A piece now has a report only when its `reportNo` is set; otherwise it says "IGI report on request, included in the price" and the treatment is our own disclosure. Watches keep "[IGI report for watches: to confirm]".
- **"360° video" badge without a video:** now "360° video on request", and the stone page links to a pre-filled WhatsApp request (`videoMessage()`).
- **How we grade:** a new guide, `/learn/how-we-grade/`, linked from "our grading" on stone pages. The grading promise (decided by the business): if IGI grades the color or clarity more than one grade lower than we did, the buyer can cancel for a full refund or keep the stone at a lower price. Our grading tools stay "[to confirm]". Learn now has 14 guides, and its count comes from the guide list.
- **Stone addresses:** now the stock number and shape only (`/laboratory-grown-diamonds/d-10243-round/`), so an IGI regrade never changes an address. The old review-site addresses return 404, which is fine before launch.
- **Placeholders shown to visitors:** the "[x]%" buyback line (121 pages) and "[GST rate]" (67 pages) are hidden until `site.buybackPercent` and `site.gstRate` are set. The exchange and buyback policy page itself keeps "[x]%" as a legal draft.

### P1, fixed (high impact)

- **Structured data:** the home page's Organization is now an `OnlineStore` with the return policy (10 business days, free return shipping) and free insured shipping to the main markets; every offer links to it as its seller.
- **Titles:** jewelry titles name "laboratory-grown diamond" within 65 characters (`jewelrySeoTitle()`); stone titles add ", IGI" when the stone has a report.
- **Inquiries:** pre-filled messages name the item, the listed US$ price, a "My country:" line and what to confirm. Under the buttons, the email address and copy buttons serve computers without WhatsApp or a mail app (`NoAppFallback.astro`). Confirmed by the business: live video calls on request and holding a stone for 48 hours, offered on stone pages ("Before you pay").
- **Phone product pages:** the picture is shorter (4:3) so the price shows on the first screen, the sticky bar shows the price, and it hides while the main buttons are on screen.
- **Jewelry listing speed:** it shows 24 designs at a time with "Show more designs", and cards are moved only when the order changes. Mobile Lighthouse went from 73 to 100.
- **Designs in several categories:** for example the men's band also under wedding bands (`alsoIn`).
- **Text of each page's own:** "About this stone" on stone pages (size, proportions against ideal ranges, yield from the rough, price per carat against similar stones) and "About this design" on jewelry pages (from the data, or the business's own description when written). The long "How ordering works" lists became one line linking to International orders. Unique text on stone pages rose only from about 12.8% to 14.0%; real photos, video and written design descriptions are what will change this.
- **Landing pages:** stone pages for half a carat, 1 carat, 1.5 carats, 2 carats, 3 carats, IGI-certified and as-grown stones, and jewelry pages for gold, silver and ready to ship. Each has its own intro and tips and is built only with at least 6 items. Guides link to them.
- **Company proof:** Our story has "Who you are dealing with", listing facts a buyer paying in advance can check. Legal name, address, GSTIN and IEC appear only once confirmed; no trade memberships are listed (none confirmed).
- Checks: `npm run check` and the build pass; the site check now decodes HTML entities before measuring titles.

### Still open from the audit (P2 and P3, not started)

- **P2:** a plan for sold stones (date, then noindex, then redirect; the noindex part is done); splitting shape pages into pages of 24; a `public/_headers` file (caching, security headers, noindex on the JSON and CSV files); about 136 MB of unused PNG fallback images (`fallbackFormat="jpg"`); phone search (sort next to Filters, a "Show N stones" button, jewelry filters closed on phones); a next step when a search finds nothing; returns and dispatch time in the trust row; guide bylines (a company role, not a person) and sources; the 1-carat guide's date from the newest stone, not the build day; guide links from product pages; navigation showing every category; the trade price link lower on product pages; `"workers_dev": false` at launch.
- **P3:** "a oval / a emerald" on shape pages, the 404 page's sold-stone wording, the policies' "Last updated" date, shape labels breaking mid-word on phones, `fetchpriority` and lazy loading for pictures, guides' own share images, `mpn` holding the report number, on-hold stones as out of stock, and the Custom design form requiring a phone for email senders. (Fixed since: repeated H1s on stone pages.)
- **For the business to decide:** one domain or two, the "lab grown" search term with a legal adviser, Google Merchant Center (needs a way to buy on the product page), whether PayPal purchase protection applies, and a privacy-safe counter for inquiry clicks.

## Ideas from a reference site

A reference site (a cutter and exporter) was read in Chrome for the first time; the plain web fetch still fails on its certificate. Its home, diamond, jewelry, about and contact pages were reviewed for layout and features only. The site already had most of them: stock and report number search, grid and table views, carat and price sliders, price per carat, a currency picker, shortlist and comparison, copy link, a "can't find it?" prompt, a trade price list, custom design, hours and an FAQ.

### Built

- **Jewelry search:** a search box on the jewelry listing (`?q=`). It looks in each design's name, code, categories, metal, gold colors and center shape, ignores accents ("pave" finds "pavé") and a plural "s", and matches only the start of a word, so "ring" doesn't find earrings but "stone" finds "three-stone".
- **Counts on the category buttons:** "All (65)", "Rings (6)" and so on, counting the designs that pass every other filter, updated as filters change.
- **Gold colors on cards:** the 31 gold designs made in more than one color show "In yellow, white or rose gold" (also on Shortlist and recently viewed cards).
- **What each contact channel is for:** WhatsApp for quick questions, photos, IGI report copies (for stones that have one), live video calls and 48-hour holds; phone for talking through a choice or an order; email for written quotes, long lists and attachments.
- **Filter panel redesign (same day, the owner's request):** the jewelry filters now match the stone search panel: search and Sort in one top bar; categories in one row with count badges (one sideways-scrolling line on phones, empty ones dimmed); Availability and Metal as segmented switches beside Center stone; price and carat below. On phones the finer filters open with a Filters button showing how many are in use. Under the panel: the design count, a removable chip for each filter in use and "Clear all"; when nothing matches, "Clear all filters" and "Ask us to make it".
- **Stone search panel matched (the owner's request):** the same layout on the stone search. Sort is in the top bar, and Reset filters is replaced by "Clear all" under the panel. Each shape shows a live count, dimmed when zero. Grade chips are pills. On phones the shapes scroll sideways, and the Filters button shows a gold badge. Under the panel come the count, removable chips and "Clear all". When nothing matches, the page offers "Clear all filters" and "Ask us to check our stock and rough".
- **Stone cards (the owner's request):** a warmer, shorter picture with a shadow under the stone. A certificate tag sits on the picture ("IGI certified" or "Our grading · IGI on request"). The price is larger, color, clarity and cut or polish appear as tiles, and a divider sits above the buttons. Jewelry cards are unchanged. The collection links above the search panel got the space they were missing.
- **Jewelry cards (the owner's request):** the same style as the stone cards. A warm picture with a shadow, and rounded availability tags. Gold color dots sit beside "In yellow, white or rose gold". The price is larger, with Metal, Center and Stones tiles. A footer holds the category, the code and "View design".
- **Stone page and home page (the owner's request):** stone page: the picture stays in view with a Size panel under it, fact tiles, a row of action pills, an IGI box with a gold edge, grade scales with group names, details in a panel and promise cards. Home: fact pills under the hero buttons, the numbers in one panel, shape tiles with stock counts, and less empty space. Also fixed two missing spaces on the stone page ("in a design", "buyer. How ordering works").
- Checks: `npm run check` and the build pass (254 pages); in Chrome the search, counts, address and reset work, nothing scrolls sideways at 390 px, and there are no browser errors.

### Waiting for the business

Matched pairs (a "Matching pair or exact size?" request on the search; the For jewelers page promises no pairs yet), a proforma invoice on request, melee or calibrated parcels for jewelers, fancy-color laboratory-grown diamonds as a category, and an Instagram strip (only with a real account, products only).

### Not taken, on purpose

"100% GIA & IGI certified" (our stock is mixed), "lifetime setting warranty", "armored escrow", "4K 360° video for all stones", "24×7" and "reply within 2 hours" (nothing confirms them), founders' names and photos (no people on the site), Kimberley Process wording (natural diamonds only), sign-in, cart and "Add to bag" (no checkout by design), "Lab Grown" in product names (BIS wording), and a contact form that shows a fixed "Message sent" reference. Their pages load Tailwind and animation libraries from CDNs in the browser; ours stay static and fast.

## Update log

- **Jewelry page:** the same look as the stone page. On wide screens the picture stays in view with a Metal and stones panel under it; four fact tiles sit under the title, the price and its breakdown are in one panel, and the actions are one row of pills. Our promises became one shared component, `src/components/PromiseList.astro`, used by stone and jewelry pages.
- **Section pictures:** six were made again to match the others (off-white background, soft daylight): the polishing room, the hand on a polishing arm, the stone on the wheel, the round stone face up and from the side, and the round, oval and emerald-cut stones. The last two moved from JPEG to WebP.
- **Product photo guide:** `brand/photo-guide/README.md` shows the tabletop setup and every shot for stones and jewelry, each with an example picture. The examples are references only, never photos of our products.
- **Catalog pictures:** 120 of the 185 products (61 of the 120 stones and 59 of the 65 designs) show a picture made from their own details in place of the line drawing, on their cards and their page, with the pendants laid flat. Each is labeled "Representative image", and the product page adds a note that it is not a photo of that stone or piece, with a WhatsApp link asking for photos. Until then, product pages and cards showed only line drawings. `scripts/product-photos.mjs` adds pictures and keeps the list in `src/data/product-photos.json`; a real photo replaces a catalog picture and removes the label. The prompt list used to make the pictures is `brand/product-photo-prompts.json`. Structured data and share images still use the line drawings.
- **Speed and SEO check (Lighthouse, mobile and desktop):** home, stone search, a stone page, a shape page, the jewelry listing, a jewelry page and a guide. Desktop: performance 100 on every page, LCP 0.3 to 0.4 s. Mobile: performance 85 to 100 (home about 92 over three runs), LCP 0.9 to 1.7 s, no layout shift (CLS 0), and accessibility and best practices 100 everywhere. SEO scores 66 to 69 only because every page carries "noindex" until launch; a test launch build (`PUBLIC_PREVIEW=false` with a domain) scores SEO 100 on every page tested.
- **Launch guard:** `astro.config.mjs` now stops the build when `PUBLIC_PREVIEW=false` is set without `SITE_URL`, because canonical links, the sitemap and the structured data would otherwise point at www.example.com.

- **Catalog pictures, third batch:** 43 more (the six remaining designs, with the four men's pieces now shown as one piece each, and 37 stones), so 163 of the 185 products have one: all 65 designs and 98 of the 120 stones. The other 22 stones keep the line drawing until the Figma picture credits reset on 1 January 2027; their picture descriptions are in `brand/product-photo-prompts.json` with `"done": false`.
- **Page code without "sample" (the owner's request):** the label on product pictures and the note under them use the classes `photo-tag` and `photo-note`, and `src/data/product-photos.json` marks the 120 representative images as `"catalog"`. The HTML, CSS and scripts the browser loads no longer contain the word "sample". Visitors see no change: the "Representative image" label and the note with its photo request link stay. `scripts/product-photos.mjs` takes `--catalog` and stops on any other option, and any list value other than `"photo"` still shows the label.
- Checks: `npm run check` and the build pass (254 pages). None of the 288 text files in the built site contains "sample"; the label is on the same 222 pages and the note on the same 120.
- **Docs (same day):** both README files, `website-brief.md`, `page-layouts.md`, the photo brief, the photo guide, the project rules and this log now call these pictures catalog pictures and give the current count (120 of 185 products). The photo brief and guide now say the import takes one photo per product, named by its code alone (`D-10240.webp`); names with a shot number, such as `D-10240-1.webp`, are skipped.
- **Home jewelry tiles (same day, the owner's request):** the four category tiles under "Fine jewelry" show each category's page-top picture (`categoryPhoto()`) above the number, name and "Discover" link, in place of the line drawing. The picture is in the normal flow, never behind text, with an empty alt because the tile's text names the category. It moves in slightly on hover, only when the visitor allows motion. The Custom design page's tiles keep their drawings. The site check now accepts a bare `alt`, which is how Astro writes an empty alt; an `img` with no alt at all still fails.
- Checks: `npm run check` and the build pass (254 pages). In Chrome at 320, 375, 414, 768, 1024, 1280 and 1440 px, the four pictures load, nothing scrolls sideways, no text overlaps a picture or other text, and the tiles in each row have the same height.
- **Other businesses' names removed (same day, the owner's request):** no doc, code comment, wireframe, screenshot or file name names another business or its website. `competitor-research.md` became `market-research.md`: the same findings, build plan, SEO plan and platform decision, with no brand names, domains or brand news sources. The other docs, two code comments and the wireframes use neutral words ("a reference site", "the five brands reviewed"). The competitor and reference screenshots were deleted, and the wireframe screenshots were captured again because the old ones showed names in their notes. The project rules now say never to name another business in the repository.
- **Git history rewritten (same day, the owner's request):** the same files and old screenshots were removed from every earlier commit, names in older versions of the docs were replaced with neutral labels, and `main` was force-pushed. The latest files did not change. Any other copy of the repository must be downloaded again.
- Checks: `npm run check` and the build pass (254 pages); a search of every commit and the built site finds none of the names.
- **Custom design brief (the owner's request, layout ideas from a reference page, no wording copied):** the brief now sits right after "How it works", as one centered card under a centered heading. Every choice is an option card with a radio dot: the piece (eight, with small drawings), the metal (six, with swatches) and the budget (four). A new center stone step has a shape drop-down, a carat weight and a stock number, written into the message as "Oval, about 1.50 ct". Name, phone and email sit in one row, and one full-width button sends the brief on WhatsApp, with email as a link under it. Not taken: platinum, high budget tiers, card network logos, membership badges, "founding gemologists" and armored courier claims.
- Checks: `npm run check` and the build pass (254 pages). In Chrome at 320 to 1440 px no option card overflows and nothing scrolls sideways; a send with empty fields shows the three errors and opens nothing, and they clear once fixed.
- **Custom design, "What we make" (the owner's request):** the ten category tiles show each category's page-top picture (`categoryPhoto()`, square) above its name, in place of the line drawing, like the home tiles. Checked at 375, 768 and 1440 px: all ten pictures load, the tiles in each row have the same height, and nothing scrolls sideways.
- **Stone search shapes (the owner's request):** the ten shape buttons now share the panel's full width in one even row from 1024 px (two rows of five from 768 px; phones keep the sideways-scrolling line), and each button has room above its icon, so the count no longer touches it. Checked at 375, 768, 1024, 1280, 1440 and 1920 px: no count overlaps an icon and nothing scrolls sideways.
- **Version stamp (the owner's request, to rule out caching):** every page has a `site-version` meta tag, and the review copy's footer ends with "Review copy, version" plus the commit and build time. The day's commit is tagged `v2026.12.14`.
- **Footer and call to action redesign (the owner's request):** the call to action is now a framed panel with a soft gold glow and a faint drawn diamond: the same heading, one line saying what to send and the reply time, three confirmed facts (IGI report on request, insured shipping worldwide, cut in our Surat workshop) and two action rows, WhatsApp in gold and Email, each with an icon, a short purpose line and an arrow. Below it, the brand column carries the logo, the heritage line, the tagline and the contact details (phone, email, hours, moved up from the bottom bar) beside four link columns whose titles line up. Payment methods are rounded chips in their own strip, and the legal bar is quieter. Checked at 320, 375, 768, 1024 and 1440 px: nothing overflows or scrolls sideways; Lighthouse accessibility and best practices 100.
- **Header redesign to match the footer (the owner's request):** the announcement strip has the footer's soft gold glow and small gold diamonds; the bar is frosted white with a fading gold hairline in place of the grey border; nav links rest in slate and turn ink with a gold line; the currency select and icon buttons are rounded pills; WhatsApp is a gold pill like the footer's main action. The phone menu has a soft gold glow, the footer's two action rows (WhatsApp, Contact) and a phone and hours list. A first version put the blur on the header itself, which trapped the full-screen phone menu inside the bar; the blur now sits on a background layer. Checked at 375, 1280 and 1440 px, scrolled and with the menu open; Lighthouse accessibility and best practices 100 on Home and Custom design.
- **Home, Our story and Contact matched to the header and footer (the owner's request):** a shared page layer (`.lux`) gives these pages pill buttons, rounded cards and pictures with gold hairlines, glowing gold primary buttons and diamond bullets. Home: the shape panel, the four steps, the promises and the heritage quote are cards. Our story: the company details are a card and "Talk to us" is a light panel with the footer's WhatsApp and Email rows. Contact: the direct contact box is an ink panel with three action rows (WhatsApp, Call, Email), and the form, hours and company details are cards. Content and wording unchanged. Checked at 375 and 1440 px with no sideways scroll; Lighthouse accessibility and best practices 100 on all three pages.
- **Jewelry and stone pages matched to the header and footer (the owner's request):** the listings, collections, categories, shapes and both product pages use the same page layer. The filter panel, product cards, spec boxes, price and certificate panels, details tables, promise rows and the partner note are rounded with gold hairlines; inputs, buttons and the pager are pills. "Want a different design?" and "Can't find the stone you need?" now use the footer's action rows (WhatsApp, and Custom design or Other ways to reach us). Content unchanged. Checked at 375 and 1440 px with no sideways scroll; Lighthouse accessibility and best practices 100 on the jewelry list, a jewelry design, the stone search and a stone page.
- **FAQ accordion (the owner's request):** the six question lists (stone search, Learn, each guide, Custom design, For jewelers, International orders) now share one component. Only one answer opens at a time, and the first question, already the one visitors ask most on each page, is open when the page loads. Rows are compact and rounded; the open row lifts onto white with a gold hairline, and its plus turns into a gold minus. Answers slide open in browsers that can animate to the content's height and open at once in others; with reduced motion they open without animation. Checked on all six pages (one open on load, opening another closes the first, closing leaves none open); Lighthouse accessibility and best practices 100 on For jewelers and a guide.
- **Custom design and For jewelers matched to the header and footer (the owner's request):** both pages use the page layer. The numbered steps on both are separate rounded cards that lift on hover, in place of one joined grid. For jewelers: the three numbers sit in one framed panel, the four tools on the dark band are framed cards, "Talk to our team" is the ink panel with WhatsApp, Call and Email rows (as on Contact), the quote form is a rounded card, and the price tables are rounded. A missing space before "See the trade price list" was fixed. The back to top button is now a round pill on every page. Content unchanged. Checked at 375 and 1440 px with no sideways scroll; Lighthouse accessibility and best practices 100 on both pages.
- **Remaining pages matched to the header and footer (the owner's request):** International orders (step cards, framed payment cards on the dark band, currency pills), Learn (rounded diagrams, the IGI report fields as separate cards), each guide (rounded tables, the dark sidebar box as the ink panel), Policies (rounded key facts and cards; the dark band is now the ink panel with WhatsApp and Email rows), each policy, Shortlist, Compare and the 404 page now use the page layer. Content unchanged. Checked at 375 and 1440 px with no sideways scroll; Lighthouse accessibility and best practices 100 on International orders, Learn, a guide, Policies, a policy, Shortlist and Compare.
- **Printable ring sizer matched (the owner's request):** on screen, the five steps are a card with gold numbered badges and the sheet preview is a rounded card with a gold hairline; buttons are pills. The printed sheet is unchanged and still measures 180 mm wide (checked in print mode). Printing used to add blank pages after the sheet, because the hidden page still took up space; the print rules now take everything but the sheet out of the layout, so it prints on one A4 page. Every page now shares the design. Checked at 375 and 1440 px with no sideways scroll; Lighthouse accessibility and best practices 100.
- **Our story pictures replaced (the owner's request):** the owner supplied one picture with three panels and asked to use them. The top is now a polished round stone in tweezers on a dark surface (4:3); "40 years in Surat" is a hand holding a ring with tweezers over a tray of loose stones, cropped so the face in the original does not show, because the site shows no photos of individual people (4:3); "Selling worldwide" is a solitaire ring in a navy velvet box (4:3). Their descriptions claim nothing about our workshop, people or stock. The source is 1,024 px wide, so each panel is about 600 to 820 px wide, enough for the page at normal density but soft on high-density screens; larger originals would help. The two earlier made pictures (hand on a polishing arm, ring before a globe) were removed; our own bench photo stays in `photos.ts`, unused, for a sharper reshoot. No Figma credits were used (they run out until 1 January 2027).
- **Our story hero matched to the other dark heroes (the owner's request):** the top had no buttons and a short, wide picture, so it looked empty. It now has the same layout as Custom design and International orders: the gold "Explore our stones" and light "Talk to us" buttons (the second jumps to the talk panel lower down), three confirmed facts with gold diamond bullets (cut and polished in our Surat workshop, IGI report on request included, free insured shipping worldwide), and the stone picture recropped to 4:3 over the home page's soft gold glow. Checked at 375, 1440 and 1920 px with no sideways scroll; Lighthouse accessibility and best practices 100.
- **Brand renamed to RAD Gems & Jewels (the owner's request):** "Seedlight" is replaced everywhere on the site and in the docs: `site.brand`, page titles, structured data, the header link name, Home, Our story, Contact, Learn, Policies, the ring sizer sheet, the trade price list and its file name, the web app manifest (short name "RAD Gems"), the stock template (now `stock/rad-gems-stock-template.xlsx`) and the Cloudflare project name (`rad-gems-jewels`). The local folder stayed "seedlight" until 18 December 2026, when it was renamed `rad-gems-jewels`. The tagline "From seed to light." is kept: it describes how CVD stones grow, not the old name.
- **New logo mark (chosen by the owner from three options):** a brilliant-cut stone: an Ink crown with RAD cut out of it, a gold girdle band and an Ink pavilion with three facet cuts. The wordmark is "RAD GEMS & JEWELS" in Jost Light with a short gold line and the descriptor. The favicon is the stone without the letters. `npm run brand-assets` redrew every file (`brand/logo/rad-gems-*.svg`, the profile picture, favicon, app icon, logo PNG and share image); Jost letters for the new name were added to `scripts/brand-glyphs.json`. The header menu gap narrows below 1536 px so the longer name never touches the menu.
- Checks: `npm run check` and the build pass (254 pages); no sideways scroll at 375, 1280, 1440 and 1920 px.
- **SEO check of the whole site (the owner's request):** all 254 built pages were read (titles, descriptions, headings, canonical links, robots, share tags, structured data, images, internal links, sitemap), and a copy built with launch settings was tested: Lighthouse SEO 100 on Home, stone search, a stone page, the jewelry listing, a jewelry page, a guide, Our story and For jewelers. No missing or repeated titles or descriptions, one H1 per page, valid structured data on 252 pages, and at launch robots.txt names a sitemap of the indexable pages.
- **Fixed from it:** (1) the longer brand name pushed 109 titles past 60 characters, so the layout now leaves the brand off when a title would pass 60 (titles under 30 characters keep it); the home title dropped "(CVD)". (2) Sold stones (D-10267, D-10426, D-10585) were in the sitemap with nothing linking to them; their pages now carry noindex and leave the sitemap, and still list similar stones. (3) Stones of the same weight and shape shared an H1; the H1 now adds color and clarity. (4) The IGI guide title became "How to read an IGI report for a laboratory-grown diamond", and the Terms description was written out in full.
- Still over 60 characters: the stone and jewelry product titles (they must name "laboratory-grown diamond" in full, plus weight, metal or grade) and the short policy titles that keep the brand. Search results may shorten their ends.
- **Docs checked against the site (18 December 2026, the owner's request):** every md file was compared with the code and a fresh build (`npm run check`: 0 errors and 0 warnings; `npm run build`: 254 pages, wording and site checks clean). Fixed: the review site address and `BASE_PATH` example in the project rules (still `/seedlight/`), the README's folder name, the Our story picture (the docs still said our bench photo was at the top; it is the owner's chosen stone picture, and `ourBenches` and `workshop` are unused), "trade prices on request" (the price list is published), the brief's D7 and D17 and its product rows (stock is mixed, with or without an IGI report), the brief's Home row (no reviews until real ones exist) and jewelry filters, the guide count (fourteen), the website README's page, component, script and library lists, and the open items above. The wireframe notes, the market research and the first Learn and Contact review now say what changed since they were written.
- Found and not yet fixed: shape pages write "a oval", "a emerald" and "a asscher" in the "Choosing a …" heading and the share image description (P3 above); four titles are 66 to 68 characters (the printable ring sizer and the Exchange and buyback, Returns and Terms policies), because short titles keep the brand.
