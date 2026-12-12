# Seedlight photography brief

The site uses original diagrams for education and contact pages. Do not use an invented image as proof of the workshop, a product or a certificate. The site shows no photos of individual people (decided 1 December 2026). Those trust images must show the real business.

## Workshop hero

- **Use:** home page and Our story page.
- **File:** 1,600 × 1,200 px, WebP and full-resolution original.
- **Shot:** a wide, horizontal photograph inside the real Surat polishing unit. Show one craftsperson and the polishing wheel, with the work surface and safety equipment visible. Keep faces natural and do not stage machinery that is not normally used.
- **Light:** soft side light, neutral white balance. Avoid a dark luxury-advertising look.
- **Composition:** leave clear space on the left or right for text. Do not put a loose stone close to the lens; the workshop must remain identifiable.
- **Alt text draft:** `A craftsperson polishing a stone in the Seedlight unit in Surat.`

## CVD rough, planning and polishing

- **Use:** Learn and Our story pages. A photo of each stone's own rough crystal can also go in the "From rough to polished" section of its stone page (the empty placeholder box there was removed on 1 December 2026).
- **Files:** three photographs, each 1,200 × 900 px.
- **Shots:** the real CVD rough held with clean tweezers; planning or marking the rough; polishing a stone at the real unit.
- **Accuracy:** preserve the true color and scale. Do not add sparkle, fire, or facets in editing.

## Product photography

The shot-by-shot guide, with example pictures for every angle and the tabletop setup, is in `photo-guide/README.md` (11 December 2026). Its pictures are references only, not photos of our stock: never publish them as our products.

- **Use:** loose laboratory-grown diamond and jewelry pages.
- **Files:** 1,600 × 1,600 px WebP (front), plus side/detail/worn views where relevant.
- **Background:** consistent off-white (#F6F3EC) with a soft natural shadow.
- **Accuracy:** photograph the exact stock item. The page's stock number or design code must match the file name and certificate.
- **Jewelry:** show the actual metal color; no color replacement in editing.

## Sample product pictures (11 December 2026)

Until real photos exist, every stone and jewelry design on the site shows a representative image based on its own details, labeled "Representative image" on the card and the page, with a note that it is not a photo of that stone or piece. They were made for the sample stock, so they stop matching when the stock Excel brings new stock numbers. To add real photos, name each file with the stock number or design code and run `node scripts/product-photos.mjs <folder>` in `website/web`: a real photo replaces the sample and the label goes away.

## If a stand-in picture is used

A made picture may explain an abstract process, as the site's CVD chamber diagram does. Never use a stand-in picture as evidence of the real workshop, people, stock, certification, hallmark, or finished product.

## Illustrations in use until real photos arrive (1 December 2026)

These stand-in pictures are on the site (listed in `website/web/src/lib/photos.ts`). Unlike the rule above, they show no visible label (decided 1 December 2026), so replace each with a real photo of the same subject as soon as one exists.

On 11 December 2026 six of them were made again to match the others (off-white background, soft daylight): the polishing room, the hand on a polishing arm, the stone on the wheel, the round stone face up and from the side, and the round, oval and emerald-cut stones. The last two moved from JPEG to WebP.

| Where | Illustration now | Real photo to take |
|---|---|---|
| Our story, top | Our own photo (4 December 2026): two scaife benches in our Surat polishing unit, cropped so no face shows. A sharper original camera file would improve it | Done |
| Our story, "Selling worldwide" | A gold solitaire in an ivory box and two loose stones in front of a globe | Our real packaging with a stone or piece from our range |
| Our story, "40 years in Surat" | A hand on a polishing arm | Polishing a stone at the real unit, hands only |
| Home, steps 01 to 03 | Rough in tweezers, marking the rough, a stone on the wheel | CVD rough, planning and polishing above |
| Home, step 04 "The proof" | A round stone in tweezers, with an oval and an emerald cut | A stone from our stock in tweezers, ideally with its girdle inscription under a loupe |
| Custom design, top | A ring sketch with a loupe and a stone | A real design sketch or CAD drawing |
| For jewelers, top | Stones in a sorting tray | Stones from our stock in a sorting tray |
| Jewelry listing, top | A gold pendant, a silver band and gold studs on ivory linen | Real pieces from our range on the off-white background |
| Home, top | A polished round stone on a dark surface | A stone from our stock, photographed on the same dark surface |
| Home, the two audience cards | A gold solitaire on linen; stones on a parcel paper with a loupe and tweezers | A real engagement ring from our range; our own parcel papers and stones |
| International orders, top | A gift box, a ring box, a shipping carton and a globe | Our real packaging, ready to ship |
| Shape pages, top | A loose stone of the page's shape on a pale stone surface | A stone of that shape from our stock, on the off-white background |
| Jewelry category pages, top | Typical pieces of the category on ivory linen | Pieces from our range in that category |
| Guides, top | A picture of the guide's subject (rough crystals, stones, bands, rings) | Real rough, stones and pieces from our stock where it helps |
| Learn, the 4Cs | A round stone face up and from the side, loupes on a bench, a polishing wheel | The same subjects, with real stones and tools |
