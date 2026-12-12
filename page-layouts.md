# Page layouts (wireframes)

- Date: 30 November 2026
- Status: first draft, for your review (prices now shown in US$)

These grey drawings show where each part goes on a page. They are not the final design, colours, photos or wording, and all stones, prices and numbers are samples. The yellow notes on each picture explain why that part is there.

**Where to see them:** the `screenshots/wireframes/` folder. You can also open the HTML files in the `wireframes/` folder in any browser.

| Page | Pictures |
|---|---|
| Home | `home-desktop.png`, `home-mobile.png` |
| Diamond search, grid view | `diamond-search-desktop.png`, `diamond-search-mobile.png` |
| Diamond search, table view for jewellers | `diamond-search-table-desktop.png` |
| Stone page | `stone-desktop.png`, `stone-mobile.png` |
| Jewellery product page | `jewellery-product-desktop.png`, `jewellery-product-mobile.png` |
| For jewellers (trade) | `trade-desktop.png` |

## 1. Home

From top to bottom:

1. **Top bar** with four promises: cut in Surat, IGI certificates you can verify, insured worldwide shipping, and your WhatsApp reply time.
2. **Header.**
   - Menu: Laboratory-grown diamonds, Jewellery, Custom design, For jewellers, Learn, About.
   - A currency selector (US$ by default; ₹, £, A$, €, ¥, AED and HK$ shown as approximate amounts), the shortlist and a WhatsApp button.
3. **Opening section.**
   - A headline about cutting and polishing in your Surat workshop.
   - Buttons for "Search our 1,000 diamonds" and "Custom jewellery", plus a link for jewellers.
   - A silent video from rough to polished stone.
4. **Four trust cards:** certificate you can verify, your own workshop, insured shipping, a real person on WhatsApp.
5. **Search by shape**, with quick carat, colour and clarity choices.
6. **New in stock:** four stones.
7. **Two paths:** one for private buyers, one for jewellers.
8. **Jewellery:** gold and silver tabs with categories.
9. **From CVD rough to a certified diamond:** your four process steps, with photos.
10. **How to check a certificate.**
11. **Guides.**
12. **Questions:** shipping, import duties, certificates, trade prices, custom designs.
13. **Footer** with your legal name, Surat address, GSTIN and IEC, and the line "All diamonds we sell are laboratory-grown diamonds".

## 2. Diamond search, grid view

- **Filters:**
  - shape, carat and price
  - colour, clarity, and cut, polish and symmetry
  - fluorescence
  - certificate: IGI (every stone is IGI certified, confirmed 1 December 2026)
  - treatment ("as grown" or treated)
  - matched pairs only
- **Results:** a card for each stone with a video preview, grades, price and price per carat. Selected stones can show "Price on request".
- **Pages:** numbered pages, so search engines can find every stone.
- **Mobile:** filters sit behind a "Filters" button, and results show in two columns.
- **Bottom of the page:** "Can't find the stone you need?" with WhatsApp and email buttons.

## 3. Diamond search, table view for jewellers

- **Columns:** stock number, shape, carat, colour, clarity, polish, symmetry, fluorescence, measurements, lab, report number, treatment, video, price per carat and total price.
- **Selecting stones:** jewellers tick the stones they want. A bar at the bottom shows the count, total carats and total price, with buttons to:
  - enquire on WhatsApp
  - email the list
  - add the stones to the shortlist
- **Download:** "Download list (Excel)" saves the filtered results.
- **Message preview:** shows the exact WhatsApp message, with every stock number and report number.

## 4. Stone page

- **Media:** 360° video that plays only when tapped, photos, and the certificate image.
- **Title and grades:** "1.02 ct oval laboratory-grown diamond (CVD)", with the key grades.
- **Price:** your US$ price and the price per carat, with an approximate amount in the visitor's own currency, plus "Jeweller? Ask for the trade price".
- **Enquiry:** WhatsApp and email buttons, and a preview of the message.
- **Certificate box:**
  - the report number
  - "Verify on IGI website" and the certificate PDF
  - the growth method and treatment
- **Two links:**
  - "Set this diamond" (custom jewellery)
  - shipping and duties
- **Lower on the page:** the full details table, your promises (exchange, buyback, returns), questions, and similar stones.
- **Mobile:** a WhatsApp / Email / Save bar stays fixed at the bottom of the screen.

## 5. Jewellery product page

- **Options:** metal (18K yellow, white or rose gold, 14K gold, 925 silver), centre diamond chosen from your stock, and ring size.
- **Price breakdown:**
  - gold weight × today's rate
  - centre diamond and side diamonds
  - making charges
  - GST, only for orders delivered in India
  - a note that buyers abroad pay their own import duties
- **WhatsApp message:** includes the design, metal, size and diamond chosen, so your team can quote straight away.
- **Short facts:** making time, hallmark (with the HUID on the invoice), and a link for jewellers who want the design in bulk.
- **Lower on the page:** detail tabs (diamonds and certificate, shipping and duties, exchange and buyback, care) and similar designs.

## 6. For jewellers (trade)

- **Opening section:**
  - Headline: wholesale laboratory-grown diamonds and jewellery manufacturing, direct from your Surat cutting unit.
  - Buttons: "Send a requirement" and "Request stock list (Excel)".
- **Four reasons:** direct from the cutter, about 1,000 stones in stock, matched pairs and calibrated sizes (to confirm), and custom manufacturing from a sketch or CAD file.
- **How trade orders work:** requirement, quote, payment, insured shipping.
- **Trade enquiry form:** it fills in a WhatsApp message or an email, so no server is needed at launch.
- **Lower on the page:** questions from jewellers (minimum order, certificates, pairs, shipping and duties, CAD, memo) and your company details.

## Placeholders you'll need to fill in

- ~~Your WhatsApp reply time and business hours~~ Received 1 December 2026
- ~~The countries you ship to~~ Worldwide, with free insured shipping
- Exchange and buyback percentages, and the return period
- ~~Making time for made-to-order jewellery~~ Received: typically 15 to 20 business days
- Whether you supply matched pairs and calibrated sizes
- Legal company name, Surat address, GSTIN and IEC number

## Not drawn yet

These pages are simpler and use the same header and footer. I'll draw them after you approve the six above:

- guide pages
- About us
- Custom design
- International orders
- Contact
- Policies

Update, 1 December 2026: every page in this list is now built directly in the website code, in the new design, without separate wireframes: Learn (the guide), Our story (About us), Custom design, International orders, Contact and the Policies (shipping, returns, exchange and buyback, warranty, privacy, terms). The For jewelers page was added too. The live pages, not these wireframes, are now the reference for layout.

Later on 1 December 2026: stone and jewelry pages gained a trust row under the inquiry buttons and, on desktop, an inquiry bar that slides up as you scroll; the empty media tiles were removed until real photos arrive; the Custom design brief became five short steps (piece, metal, budget, idea and stone, contact) with the piece, email and phone required; and every layout was checked on phones from 320 px wide. See `site-audit.md`.

8 December 2026: on phones, stone and jewelry pages show a shorter picture (4:3) so the price is on the first screen, and the sticky inquiry bar shows the price and hides while the main buttons are in view. Product pages gained "About this stone" or "About this design", a "Before you pay" line (live video, 48-hour hold) and, under the buttons, the email address with copy buttons; the long "How ordering works" list became one link. New landing pages (by carat, IGI report, as-grown, gold, silver, ready to ship) use the listing layout with their own intro and tips, and Our story has a "Who you are dealing with" section. The jewelry listing shows 24 designs at a time with "Show more designs".

9 December 2026: the jewelry listing's filter panel starts with a search box, and its category buttons show counts. Cards of gold designs made in several colors have a line such as "In yellow, white or rose gold". The Contact tiles each say what the channel is best for.

10 December 2026: the stone search panel now matches the jewelry one. Sort sits in the top bar beside the search box. Each shape shows a live count of stones that pass the other filters; shapes with none are dimmed. Grade chips are pills. On phones, the shapes scroll sideways in one line, and the Filters button shows a gold badge with how many filters are on. Under the panel come the stone count, a removable chip for each filter and "Clear all". When nothing matches, the page offers "Clear all filters" and "Ask us to check our stock and rough". Stone cards now have a shorter, warmer picture with a soft shadow under the stone. A rounded tag on the picture says "IGI certified" or "Our grading · IGI on request". The price is larger, and color, clarity and cut (or polish) sit in three small tiles, in full words. A line divides the buttons from the rest. The collection links (Half carat, 1 carat …) have space above them, so they no longer touch the line under the header. Jewelry cards follow the same style: a warm picture with a shadow and rounded tags ("Ready to ship" has a gold dot). Small gold dots in yellow, white and rose sit beside "In yellow, white or rose gold". The price is larger. Tiles show Metal, Center (the center stone shape, left out when there is none) and Stones (total carat). A footer holds the category, the design code and "View design →".

Stone page (10 December 2026): the picture has the card look and the certificate tag. A Size panel under it shows length, width, depth and length-to-width ratio. On wide screens both stay in view while the details scroll. The four fact boxes are separate rounded tiles. Shortlist, compare, 360° video, copy link and "set in jewelry" form one row of pills. The IGI box has a gold top edge. The color and clarity scales are pill tracks with this stone's grade raised, and group names under them (Colorless and Near colorless; Flawless and internally flawless, Very, very slightly included, Very slightly included, Slightly included). Full details sit in a white panel. Our promises are cards with icons, with "Every detail confirmed in writing" added.

Jewelry page (11 December 2026): the same look as the stone page. The picture has the "Ready to ship" or "Made to order" tag and a metal tag ("18K gold", "925 silver"). A Metal and stones panel under it shows net metal, gross weight, number of stones and total carat (watches: case size, movement, net metal and total carat), with gold dots and "Made in yellow, white or rose gold" when there is a choice. On wide screens both stay in view while the details scroll. Under the title, four tiles show Metal, Carat, Color and Clarity. The price and its breakdown sit in one white panel with a gold top edge. Shortlist, live video call, copy link and "Choose another center stone" are one row of pills. Links to About this design, Details and Center stone sit above those sections. Details sit in a white panel beside Our promises.

Product pictures (11 December 2026): every stone and design shows a picture made from its own details (shape, color, clarity and length to width for a stone; category, metal, gold color and stones for a design) in place of the line drawing, on its cards and its page. Each one carries a small dark "Representative image" tag. On the product page a line under the picture says it is a representative image, not a photo of that stone or piece, with a WhatsApp link asking for photos. A real photo of the exact item replaces the sample and the tag disappears.

Home page (same day): three fact pills under the hero buttons (IGI report on request, included; Free insured shipping worldwide; the reply time). The four numbers sit in one white panel with dividers, with less empty space around them. The shape tiles are rounded white cards showing how many are in stock; on phones the names are in normal case so they don't break. The quote section has less empty space.

## What we take from a reference site's diamond listing

You pointed me to a reference diamond listing. Screenshots are in the `screenshots/reference/` folder. What the build will use:

- **A compact filter bar:** shape icons, then carat, price, cut, clarity and colour drop-downs, sorting, and an "All filters" panel. The panel holds the less common filters: length-to-width ratio, table, depth, polish, symmetry, fluorescence, certificate and treatment.
- **Quick choices for private buyers:** "Most brilliant", "Best colour" and "Best value" set several filters at once.
- **Large stone images**, with a short line of grades under each one and two clear actions. a reference site's actions are "Add to ring" and "Buy diamond". Ours are "Enquire" and "Set in jewellery".
- **A grid or list view switch.** Our list view is the jewellers' table.
- **The stone detail.** a reference site shows a large 360° video beside the price and grades, with sections for the 4Cs, rough, specs and certificate, and a "Talk to a diamond expert" button.
- **The rough.** a reference site shows the rough crystal each diamond was cut from. You cut your own stones too, so each stone page can show its rough weight and a photo of the crystal.
- **Cut to order.** a reference site offers "Cut for You", cutting a stone to the buyer's shape and size. You could offer the same from your rough (D19 in the brief).

What we won't copy:

- **Wording.** a reference site calls its stones "brand-named diamonds" and its FAQ calls them "real". In India a brand name alone isn't enough disclosure, and "real" isn't allowed. We use "laboratory-grown diamond (CVD)".
- **Diamond links.** a reference site opens each diamond in a pop-up, and tells search engines to index only the listing page. We give each stone its own page, because your WhatsApp messages link to a specific stone, and the certificate details deserve a page of their own.
