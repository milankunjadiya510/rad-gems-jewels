# RAD Gems & Jewels photography brief

The site uses original diagrams for education and contact pages. Do not use an invented image as proof of the workshop, a product or a certificate. The site shows no photos of individual people. Those trust images must show the real business.

## Workshop hero

- **Use:** home page and Our story page.
- **File:** 1,600 × 1,200 px, WebP and full-resolution original.
- **Shot:** a wide, horizontal photograph inside the real Surat polishing unit. Show one craftsperson and the polishing wheel, with the work surface and safety equipment visible. Keep faces natural and do not stage machinery that is not normally used.
- **Light:** soft side light, neutral white balance. Avoid a dark luxury-advertising look.
- **Composition:** leave clear space on the left or right for text. Do not put a loose stone close to the lens; the workshop must remain identifiable.
- **Alt text draft:** `A craftsperson polishing a stone in the RAD Gems & Jewels workshop in Surat.`

## CVD rough, planning and polishing

- **Use:** Learn and Our story pages. A photo of each stone's own rough crystal can also go in the "From rough to polished" section of its stone page (the empty placeholder box there was removed).
- **Files:** three photographs, each 1,200 × 900 px.
- **Shots:** the real CVD rough held with clean tweezers; planning or marking the rough; polishing a stone at the real unit.
- **Accuracy:** preserve the true color and scale. Do not add sparkle, fire, or facets in editing.

## Product photography

The shot-by-shot guide, with example pictures for every angle and the tabletop setup, is in `photo-guide/README.md`. Its pictures are references only, not photos of our stock: never publish them as our products.

- **Use:** loose laboratory-grown diamond and jewelry pages.
- **Files:** 1,600 × 1,600 px WebP (front), plus side/detail/worn views where relevant.
- **Background:** consistent off-white (#F6F3EC) with a soft natural shadow.
- **Accuracy:** photograph the exact stock item. The page's stock number or design code must match the file name and certificate.
- **Jewelry:** show the actual metal color; no color replacement in editing.

## Catalog pictures on product pages

Until real photos exist, 163 of the 185 products (98 of the 120 stones and all 65 designs) show a catalog picture based on their own details. It is labeled "Representative image" on the card and the page, with a note that it is not a photo of that stone or piece. The other products show the line drawing. These pictures were made for the sample stock, so they stop matching when the stock Excel brings new stock numbers.

To add real photos, name each file with the stock number or design code alone, for example `D-10240.webp` or `R-0101.jpg`, and run `node scripts/product-photos.mjs <folder>` in `website/web`. The script takes one picture per product (use shot 1 from the photo guide) and skips names with a shot number, such as `D-10240-1.webp`. A real photo replaces the catalog picture and the label goes away. The `--catalog` option adds catalog pictures instead, which keep the label; any other option stops the script. In the page code these pictures are called catalog pictures (`photo-tag`, `photo-note`), never "sample".

## If a stand-in picture is used

A made picture may explain an abstract process, as the site's CVD chamber diagram does. Never use a stand-in picture as evidence of the real workshop, people, stock, certification, hallmark, or finished product.

## Illustrations in use until real photos arrive

These stand-in pictures are on the site (listed in `website/web/src/lib/photos.ts`). Unlike the rule above, they show no visible label, so replace each with a real photo of the same subject as soon as one exists.

Several of them were made again to match the others (off-white background, soft daylight): the polishing room, the stone on the wheel, the round stone face up and from the side, and the round, oval and emerald-cut stones. The three Our story pictures are the owner's own choice.

| Where | Illustration now | Real photo to take |
|---|---|---|
| Our story, top | The owner's chosen picture: a polished round stone in tweezers on a dark surface (our own photo of two scaife benches stays in `photos.ts` as `ourBenches`, unused) | A sharp photo inside our Surat polishing unit (see Workshop hero) |
| Our story, "Selling worldwide" | The owner's chosen picture: a solitaire ring in a navy velvet box with white flowers | Our real packaging with a stone or piece from our range |
| Our story, "40 years in Surat" | The owner's chosen picture: a hand holding a ring with tweezers over a tray of loose stones, cropped so no face shows | Polishing a stone at the real unit, hands only |
| Home, steps 01 to 03 | Rough in tweezers, marking the rough, a stone on the wheel | CVD rough, planning and polishing above |
| Home, step 04 "The proof" | A round stone in tweezers, with an oval and an emerald cut | A stone from our stock in tweezers, ideally with its girdle inscription under a loupe |
| Custom design, top | A ring sketch with a loupe and a stone | A real design sketch or CAD drawing |
| For jewelers, top | Stones in a sorting tray | Stones from our stock in a sorting tray |
| Jewelry listing, top | A gold pendant, a silver band and gold studs on ivory linen | Real pieces from our range on the off-white background |
| Home, top | A polished round stone on a dark surface | A stone from our stock, photographed on the same dark surface |
| Home, the two audience cards | A gold solitaire on linen; stones on a parcel paper with a loupe and tweezers | A real engagement ring from our range; our own parcel papers and stones |
| Home, the four jewelry category tiles | The same pictures as the tops of the Engagement rings, Rings, Wedding bands and Watches pages | Pieces from our range in each category (replacing a category's page-top picture changes its tile too) |
| Custom design, "What we make" tiles | The same pictures as the tops of the ten jewelry category pages | Pieces from our range in each category (replacing a category's page-top picture changes its tile too) |
| International orders, top | A gift box, a ring box, a shipping carton and a globe | Our real packaging, ready to ship |
| Shape pages, top | A loose stone of the page's shape on a pale stone surface | A stone of that shape from our stock, on the off-white background |
| Jewelry category pages, top | Typical pieces of the category on ivory linen | Pieces from our range in that category |
| Guides, top | A picture of the guide's subject (rough crystals, stones, bands, rings) | Real rough, stones and pieces from our stock where it helps |
| Learn, the 4Cs | A round stone face up and from the side, loupes on a bench, a polishing wheel | The same subjects, with real stones and tools |
