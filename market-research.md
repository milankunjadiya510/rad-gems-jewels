# Market research and platform recommendation

- Project: website for loose CVD laboratory-grown diamonds and gold and silver jewellery (India)
- Decided: no online payment at launch; customers enquire by WhatsApp and email

## 1. Summary

Five Indian brands that sell laboratory-grown diamond jewellery online were reviewed. They are not named in this document.

**What all five do well**

- Every product page shows an itemised price: metal, diamonds, making charges and GST.
- Exchange and buyback terms are given as percentages, typically 100% of the diamond value on exchange and 80% on buyback.
- Customers can reach a person easily: WhatsApp, phone, store visits and, at two of them, video calls.
- The two brands with the most search visibility win searches that don't name a brand, through price guides, comparison articles and city pages. They appeared in 11 and 12 of my 14 test searches.

**Where all five fall short**

1. None has a search tool for loose laboratory-grown diamonds. One lists 31 loose stones, with no search.
2. None shows a certificate report number, a "verify" link or a HUID on the product pages I checked.
3. All five use terms that India's diamond standard IS 19469:2025 disallows, such as "lab grown", "LGD", "real diamonds" and "eco-friendly". None puts "laboratory-grown" in its product names.
4. Their mobile pages are slow. Lighthouse performance scores ranged from 6 to 51 out of 100, and product pages weighed 6 to 43 MB.
5. Every site contradicts itself somewhere: different return periods, exchange percentages, certificate labs or phone numbers on different pages.
6. I found no silver jewellery set with laboratory-grown diamonds at any of the five.

**What this means for us:** become the specialist for CVD laboratory-grown diamonds. Every stone should be searchable, certified and verifiable, and every page should use compliant wording and load fast. An enquiry on WhatsApp or email should take one tap.

**Platform recommendation:** build the site custom, using Astro for the website and Payload CMS as the admin, hosted on Cloudflare. In Payload your staff manage products and upload stock from Excel. WordPress would work, but WordPress sites are slower on average and need constant plugin updates. The loose-diamond search would need custom code there anyway. Details in section 6.

## 2. How the five were chosen

I compared nine Indian brands that sell laboratory-grown diamond jewellery online, using these sources:

- **Search visibility.** I ran 14 searches that don't name a brand and counted how often each brand appeared in the top 10 results. Treat these counts as a rough guide, not exact Google rankings.
- **Site audit.** For each brand I checked the homepage, robots.txt and sitemap: number of pages, titles, structured data and platform.
- **Market presence.** Stores, funding and brand ambassadors, from news reports.
- **Advertising.** Meta's public Ad Library for active ads in India, which covers Instagram and Facebook.
- **Speed and design.** Lighthouse mobile tests for the five.

The 14 searches used the short form "lab grown", because that is what shoppers type:

- best lab grown diamond jewellery brands India 2026
- CVD diamond jewellery online India buy certified
- buy loose lab grown diamonds online India IGI certified
- lab grown diamond silver jewellery India brand
- lab grown diamond rings India online
- CVD diamond price in India 1 carat
- lab grown diamond earrings online India
- lab grown diamond mangalsutra online
- lab grown diamond solitaire ring price India
- lab grown diamond vs natural diamond India which is better
- what is CVD diamond
- lab grown diamond pendant for women India
- lab grown diamond store Mumbai
- IGI certified lab grown diamond bracelet India

The five chosen covered the strongest search visibility, the biggest audience and content library, the market leader for CVD, and one large brand on a custom-built site (useful for the platform decision). Brands that sell many gemstones, natural diamonds or moissanite alongside laboratory-grown diamonds were left out.

For "what is CVD diamond", no Indian brand appeared. The results were a grading lab and foreign retailers, so that topic is open for a CVD specialist.

**Limitations**

- Scope: these five sell mainly to retail buyers in India. You've since confirmed that you also sell worldwide and to jewellers, which this review doesn't cover.
- I have no traffic figures. The traffic tools either blocked my server or need paid accounts.
- Each Lighthouse figure is a single lab run from a server outside India. Indian visitors will see different numbers, but the comparison between sites is still useful.

## 3. What the market looks like

### 3.1 At a glance

- **Prices seen:** about ₹1,500 to ₹21.4 lakh.
- **Metals:** 9KT, 14KT and 18KT gold; some platinum. No silver with laboratory-grown diamonds.
- **Platforms:** four of the five use Shopify; one moved from WordPress to a custom Next.js site in mid-2026.
- **Stores:** from one boutique to 350+ stores.
- **Exchange and buyback:** 90% to 100% of the diamond value on exchange, 80% to 90% on buyback, often with fees or caps.
- **Returns:** 15 days at most brands, often with a fee; one brand's pages disagree (7, 3 or 15 days).
- **WhatsApp on the product page:** a generic message, the product name, the page link, a floating button with no message, or no WhatsApp at all.

### 3.2 Features

| Feature | The five brands reviewed | Our site |
|---|---|---|
| Loose-diamond search | None (one lists 31 stones with no search) | Yes |
| Shape and carat filters | Two of five, partly | Yes |
| Colour, clarity and lab filters | None | Yes |
| Certificate number and verify link | None | Yes |
| HUID shown | None | Yes |
| Growth method and treatment per stone | One shows "CVD", none shows treatment | Yes |
| Price breakdown | All five | Yes |
| Product video | Three of five, some only on some products | Yes, plays on tap |
| WhatsApp message with product details | At most the product name or page link | Name, stock number, options and link |
| Video consultation | Two of five | Yes, via WhatsApp |
| Silver jewellery with laboratory-grown diamonds | None | Yes |
| Wording that follows IS 19469:2025 | None | Yes |

### 3.3 Mobile speed

Lighthouse 13.6, mobile settings, single run.

| | Range across the five | Target for our site |
|---|---|---|
| Homepage score | 6 to 41 | 90+ |
| Product page score | 35 to 51 | 90+ |
| Product page LCP | 3.7 to 14.7 s | 2.5 s or less |
| Product page TBT | 1,449 to 5,115 ms | 200 ms or less |
| Product page weight | 6.2 to 43.0 MB | Under 1.5 MB before any video plays |

Notes:
- Scores are out of 100.
- **LCP** is the time until the main image or text appears; Google counts 2.5 seconds or less as good.
- **TBT** is the time scripts freeze the page.
- One homepage transferred 93.8 MB in the test, mostly video.

### 3.4 SEO structure

- Sitemaps listed 1,378 to 10,189 URLs.
- No homepage had one clear H1: empty, the logo, the brand name only, hidden, or four H1s.
- All had product structured data, but one contradicted its own page.
- Up to 204 of 356 homepage images had no alt text.
- Issues found: duplicate and test pages in sitemaps, 404s in sitemaps, store data for the wrong city, guides that don't link to products, and missing redirects.

### 3.5 Marketing

- Active Meta ads in India ranged from about 7 to about 670 per brand (Meta Ad Library).
- Main ad messages: discounts, coupons and free gifts; stories, store events and creators; answers to buyer doubts (budget, resale); wedding season.
- Three of the five use film celebrities as ambassadors.
- Most show struck-through prices or coupons on products.

## 4. What we should build

### 4.1 Features for launch (enquiry only)

> Update: the site names no lab other than IGI, so the GIA filter and the GIA verify link below were dropped. The stock is mixed: a stone has its own IGI report or none yet (our own grading, IGI report on request), and search has a Certificate filter for the two. The Learn hub has fourteen guides (4.3 lists the first plan).

1. **Loose-diamond search**
   - Filters:
     - shape (with icons)
     - carat and price (sliders)
     - colour, clarity, cut, polish, symmetry and fluorescence
     - certificate lab
     - "as grown" vs "treated"
   - Sorting, a list or grid view, side-by-side comparison of up to four stones, and filter links that can be shared.
   - Stones with GIA "Premium" or "Standard" reports get their own filter, because those reports no longer give colour and clarity grades.
2. **Stone page.** Each loose stone gets its own page with:
   - a video that plays on tap and a spec table
   - the certificate image, report number and a "Verify on IGI/GIA" link
   - a line stating the growth method and any treatment
   - the price or "Price on request", similar stones and enquiry buttons
3. **Jewellery listings.** Filters for category, metal (gold karat and colour, or 925 silver), price, total carat weight, shape and ready-to-ship.
4. **Jewellery product page.** Each piece's page shows:
   - photos and video, and metal and size options
   - the price breakdown and diamond details
   - BIS hallmark details, with the HUID for ready pieces
   - making time, care notes and enquiry buttons
5. **Enquiry on every page**
   - On mobile, a bar fixed to the bottom of the screen with "WhatsApp" and "Email" buttons.
   - The message is pre-filled with the product name, stock number, chosen options and page link.
   - One phone/WhatsApp number site-wide, with business hours and a stated reply time.
   - Floating buttons must never cover content.
6. **Shortlist.** Visitors save stones and pieces without creating an account, then send the whole list in one WhatsApp message or email.
7. **Custom design request.** A short guided form (piece type, metal, budget, date needed, reference link) opens WhatsApp or email with the details filled in. Customers attach photos in the chat.
8. **Learn hub** with about 12 guides at launch (list in 4.3).
9. **Trust pages**
   - Certification and hallmarking explained.
   - Exchange and buyback, with worked examples.
   - Returns and shipping.
   - About us and your process, and the grievance officer's details.
   - The same numbers used on every page.
10. **Trade enquiries page** for jewellers buying loose stones, if you sell wholesale (decision D5 in the brief).
11. **Measurement.** Google Analytics 4 and Search Console, counting every WhatsApp and email click per product.

### 4.2 Site structure

- Home
- Laboratory-grown diamonds
  - Search
  - Shape pages (round, oval, emerald and so on)
  - Stone pages
- Jewellery
  - Gold, Silver
  - Rings, engagement rings, earrings, pendants, necklaces, bracelets, mangalsutras, nose pins
  - Collections by carat, shape, price and ready-to-ship
  - Product pages
- Custom design
- Learn (guides)
- About us: your story, and how your stones are grown, cut and certified
- Certification and hallmarking
- Policies: exchange and buyback, returns, shipping, privacy, terms, grievance officer
- Contact and FAQ
- For jewellers (trade)
- Shortlist

Example addresses:
- `/laboratory-grown-diamonds/oval/`
- `/laboratory-grown-diamonds/d-10234-oval-1-02-ct-e-vs1/`
- `/jewellery/rings/aria-solitaire-ring/`
- `/learn/what-is-a-cvd-diamond/`

### 4.3 SEO plan

**Wording vs what shoppers type**
- Shoppers type "lab grown diamond", but the standard requires "laboratory-grown diamond".
- We'll use the full term everywhere, plus "CVD", which buyers also search for.
- Ask your lawyer whether the short form may appear in explanatory text, such as a glossary entry.
- The trade-off: we may rank lower than sites that use the short form, but we'll be the compliant choice.

**Own the CVD topic.** No Indian brand appeared for "what is CVD diamond".

**First 12 guides**
- What is a CVD laboratory-grown diamond
- CVD vs HPHT
- Laboratory-grown vs natural diamonds
- How to read an IGI report, and GIA's Premium/Standard reports
- The 4Cs
- 1-carat laboratory-grown diamond price in India (updated monthly from your own stock)
- Choosing a diamond shape
- Gold karats, the BIS hallmark and HUID explained
- Silver jewellery with laboratory-grown diamonds
- Mangalsutra guide
- Engagement ring guide
- Exchange and buyback explained

**Link every guide to the matching search or collection.** The brands that rank best do this.

**Technical basics, checked automatically before every release**
- One H1 per page, and unique titles and descriptions.
- Google's "product snippet" structured data on product pages. Google's "merchant listing" type requires online checkout, so it doesn't apply to us.
- Breadcrumbs and Organization data. LocalBusiness data only for real addresses.
- Articles under real author names.
- Image alt text generated from product data.
- Sitemaps that list only live pages, 301 redirects for changed URLs, and real 404 pages.
- A wording check that flags disallowed terms.

**Sold stones** stay online for a while, marked "sold" and showing similar available stones, then leave the sitemap.

**Hindi or Gujarati versions** can come later. One large brand already has hundreds of Hindi articles.

### 4.4 Design direction

The market uses three styles:
- **Discount-led mass market:** promo banners, celebrities and crowded menus.
- **Editorial luxury:** lifestyle photography, serif type and short menus.
- **Clean e-commerce.**

I recommend editorial luxury with technical clarity:
- Large, consistent product photos and video.
- Plenty of white space and one accent colour.
- Serif headings with a clean sans-serif body.
- Spec tables and certificate images given real prominence.
- A short menu: Laboratory-grown diamonds, Jewellery, Custom design, Learn, About, Contact.

Avoid:
- discount-led hero banners
- coupon pop-ups
- full-screen autoplay videos
- countdown timers, which can also count as a misleading design trick under India's dark-patterns guidelines
- floating buttons that cover content

### 4.5 Marketing approach

- **Instagram:** Reels of each stone under magnification and in 360°, certificates verified on screen, your growing, cutting or making process, and styling. Link posts to the stone or product page. Collaborate with creators.
- **Ads:** Instagram and Facebook ads that open a WhatsApp chat, plus Google Search ads on high-intent searches.
- **Not available without online checkout:** Google Shopping ads and free product listings. Google's Merchant Center doesn't accept sites that only take quote requests. If you have a showroom, Google's local inventory listings and a Google Business Profile are open to you.
- **Positioning:** don't lead with discounts; the mass-market brands already compete that way. Lead with transparency and specialisation. Answer buyers' doubts (resale value, durability, how to verify a certificate) in ads and guides.
- **WhatsApp:** use the WhatsApp Business app with its catalogue, quick replies and labels. Send broadcasts only to people who agreed to receive them, as India's data protection law (DPDP) requires.

## 5. Questions that affect the build

These are in the brief's decision list. The ones that matter most for this plan:

- **D1:** Do you sell only in India?
- **D4:** About how many loose stones will you list, and in what format is your stock list?
- **D5:** Do you sell wholesale to jewellers?
- **D13:** Do you have a showroom customers can visit? This decides local SEO and the Google Business Profile.
- **D14:** Do you grow or cut the stones yourselves? If so, it is your strongest trust story.
- **D15:** How large is your silver range with laboratory-grown diamonds? None of the five brands reviewed sells this, so it could lead your marketing.

## 6. Platform: WordPress or a custom build?

### 6.1 Evidence

**Real-user speed by platform.** Share of mobile sites passing all Core Web Vitals (HTTP Archive, October 2026):

| Platform | Mobile pass rate | Sites measured |
|---|---|---|
| Shopify | 76.5% | 450,878 |
| Astro | 72.2% | 53,101 |
| WordPress | 49.0% | 2,513,839 |
| WooCommerce | 40.6% | 522,207 |
| Next.js | 37.2% | 414,664 |

These rates cover all sites on each platform, so they show typical results, not the best possible. Google states that its ranking systems use Core Web Vitals.

**WordPress security.** Figures from Patchstack's report of February 2026, covering 2025:
- There were 11,334 new WordPress vulnerabilities, 42% more than in 2024.
- 91% were in plugins and 9% in themes; WordPress core had only 6.
- 46% had no fix by the time they were made public.
- For the most heavily exploited flaws, attacks started within a weighted median of 5 hours.

**What the market shows**
- The four Shopify stores load 81 to 185 scripts on their homepages.
- The five product pages weighed 6 to 43 MB in my tests.
- The brand that moved from WordPress to a custom site got light HTML, but broke redirects and created duplicate URLs.

### 6.2 Comparison

| | WordPress (with WooCommerce, used as a catalogue) | Custom build (Astro + Payload CMS) |
|---|---|---|
| SEO | Good with an SEO plugin, which handles titles, sitemaps and redirects by default. Quality depends on the theme and plugins. | Full control of every title, structured-data block and URL, and compliant wording built into templates. We build the sitemap, redirect and 404 checks ourselves. |
| Speed | 49% of WordPress and 41% of WooCommerce sites pass Core Web Vitals on mobile. Staying fast needs caching and strict limits on plugins and images. | 72% of Astro sites pass on mobile. Pages ship little or no JavaScript by default. |
| Scale (thousands of unique stones, daily stock changes) | Works, but filtering on many stone attributes needs paid filter plugins or a search service, and large catalogues need tuning. | Stones live in a database. The search index is built for these exact filters, and pages are served from a global network. |
| Flexibility (diamond search, certificate checks, price formula, shortlist to WhatsApp) | Possible with plugins plus custom PHP. Each plugin adds weight and risk. | Built exactly to your needs. |
| Maintenance and security | Core, theme and plugin updates every week or two, with exposure to plugin vulnerabilities (91% of the 11,334 found in 2025). | The public site exposes no login, database or plugins. The framework, admin and server still need updates, but less often and with much less exposure. |
| Staff editing | Familiar WordPress admin, and bulk CSV import through a plugin. | Admin screens shaped around your product fields, with an official plugin for Excel/CSV import and export. Page layouts are fixed templates, with no drag-and-drop builder. |
| Future (online payment, wholesale login, Hindi pages) | Plugins exist for all of these; it's the easiest path to online payment. | All possible without changing platform, but each needs developer work. |
| Running cost | Hosting in India from ₹69 to ₹599 a month on promotion (renewing at ₹289 to ₹1,599), plus paid plugin licences. | Cloudflare's free tier serves the website: unlimited static pages and 100,000 dynamic requests a day. A small server for the admin is the main cost; I'll price it when we choose the provider. |
| Time to first version | Faster with a ready-made theme. | Longer. I write all of it. |
| Who can change it later | Many WordPress freelancers in India; WordPress runs 38.3% of all websites. | Any JavaScript developer. Astro and Payload are open source and well documented. |

**Shopify**, used by four of the five brands reviewed, has the best real-user speed record. But it is built around online checkout, which you don't need yet, and charges a monthly fee plus app fees. The Shopify stores reviewed are slow because of apps and heavy media. Reconsider Shopify only if you want full online checkout soon and can do without a custom loose-diamond search.

### 6.3 Recommendation: custom build

1. **The core feature is custom work on any platform.** It is a fast search over unique, constantly changing stones. On WordPress it would mean paid filter and import plugins plus custom code.
2. **Speed is where you can stand out.** Astro sites pass Core Web Vitals far more often than WordPress or WooCommerce sites: 72%, against 49% and 41%.
3. **The public site has no login page, database or plugins.** That avoids the plugin vulnerabilities behind 91% of WordPress security issues.
4. **Compliance is enforced in code.** Product names are generated with "laboratory-grown diamond" in them, and the release check flags disallowed words.
5. **Later additions fit the same setup.** Online payment (for example Razorpay), a wholesale login and Hindi pages can be added without changing platform.

**Proposed setup**

| Part | Choice | Why |
|---|---|---|
| Website | Astro 7 | Builds plain HTML pages with very little JavaScript. Interactive parts (filters, shortlist, video) load only where needed. Astro's team joined Cloudflare in January 2026. |
| Styling | Tailwind CSS | Consistent design and small style files |
| Admin and database | Payload CMS (open source, MIT licence) with PostgreSQL | Admin screens shaped around your product fields, an official Excel/CSV import plugin for stock files, and separate roles for staff |
| Images and video | Stored in the admin and delivered resized, in modern formats, through Cloudflare. Videos load only when tapped. | Keeps product pages light |
| Hosting | Cloudflare for the website; a small cloud server in India for the admin and database, with daily backups | The free tier covers the website; only the admin server costs money |
| Enquiries | `wa.me` and `mailto` links with pre-filled product details, with clicks tracked in Google Analytics 4 | Needs no server and no WhatsApp Business API |
| Release checks | Speed budget, broken links, redirects, structured data and a disallowed-words check | Prevents the problems found in the market review |

If you'd rather not run any server, Sanity is a hosted alternative for the admin. It is free to start and costs $15 per user per month on paid plans, but the free plan caps the number of documents.

### 6.4 When WordPress would be the better choice

- You want staff to change page layouts themselves with a drag-and-drop builder.
- You plan to hand the site to a local WordPress freelancer or agency.
- The catalogue stays small (a few hundred pieces) and you drop the loose-diamond search.
- You want online payment very soon with minimal development.

In that case, use WordPress with WooCommerce in catalogue mode, a lightweight theme, an SEO plugin, managed hosting with caching, and a strict limit on plugins.

### 6.5 Risks of the custom build

| Risk | How we handle it |
|---|---|
| You depend on a developer for new features | Open-source tools and documented code in your own GitHub repository, so any JavaScript developer can take over |
| SEO basics are easy to miss in a custom build | Automated checks before every release: sitemap, redirects, 404 pages, structured data and wording |
| The admin server needs upkeep | Monthly updates, daily database backups, two-step login for staff, and an admin that isn't publicly listed |
| The first version takes longer than a WordPress theme | Launch in phases. Phase 1 is the catalogue, stone search and enquiry flow |
| Payload's hosted service doesn't take new projects (its team joined Figma in 2025) | We run it on our own server. The data is in standard PostgreSQL and can be moved |

## 7. Sources

Standards and Google:
- [GJEPC: BIS standard IS 19469:2025](https://gjepc.org/solitaire/bis-standards-align-with-global-consumer-protection-guidelines-for-diamonds/)
- [Moneycontrol: what can be called a diamond](https://www.moneycontrol.com/news/india/buying-a-diamond-new-bis-rules-define-what-can-and-can-t-be-called-a-diamond-13781158.html)
- [GIA: descriptive terms for laboratory-grown diamonds](https://www.gia.edu/gia-news-press/new-descriptive-terminology-for-laboratory-grown-diamonds)
- [Google: page experience and Core Web Vitals](https://developers.google.com/search/docs/appearance/page-experience)
- [Google: product snippets](https://developers.google.com/search/docs/appearance/structured-data/product)
- [Google: merchant listings](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)
- [Google Merchant Center: checkout requirement](https://support.google.com/merchants/answer/10249082?hl=en)
- [Google Merchant Center: local inventory](https://support.google.com/merchants/answer/3271956?hl=en)
- [WhatsApp: click to chat](https://faq.whatsapp.com/5913398998672934)
- [Meta Ad Library](https://www.facebook.com/ads/library/) (India, active ads)

Platforms:
- [HTTP Archive Core Web Vitals data by technology, October 2026](https://cdn.httparchive.org/v1/cwv?technology=WordPress,WooCommerce,Shopify,Next.js,Astro&start=latest&geo=ALL&rank=ALL) (also shown in the [Tech Report](https://httparchive.org/reports/techreport/tech))
- [Patchstack: State of WordPress Security in 2026](https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/)
- [W3Techs: WordPress usage](https://w3techs.com/technologies/details/cm-wordpress)
- [Astro 7 release](https://astro.build/blog/astro-7/)
- [Cloudflare acquires Astro](https://www.businesswire.com/news/home/20260116386991/en)
- [Payload joins Figma](https://www.figma.com/blog/payload-joins-figma/)
- [Payload import/export plugin](https://payloadcms.com/docs/plugins/import-export)
- [Sanity pricing](https://www.sanity.io/pricing)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Hostinger India WordPress hosting](https://www.hostinger.com/in/wordpress-hosting)

Content was rephrased for compliance with licensing restrictions.
