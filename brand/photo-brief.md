# RAD Gems & Jewels photography brief

What to photograph for the website, and the rules every photo follows. The shot-by-shot guide for products is in `photo-guide/README.md`.

## Rules

- A photo on a product page shows that exact stone or piece. Its file name starts with the stock number or design code shown on the page and on its certificate.
- Never edit in sparkle, fire, facets or a different metal color. Crop, straighten, and adjust exposure and white balance only.
- Photos of our workshop, stock, certificates and hallmarks must show the real subject. An illustration may explain a process, but is never used as proof.
- No faces, unless the person has agreed in writing. Hands are fine.
- The example pictures in `photo-guide/` are references only: never publish them as our products.

## Products

- **Use:** stone and jewelry pages and cards.
- **Files:** 1,600 × 1,600 px WebP (or high-quality JPEG), keeping the originals.
- **Background:** off-white (#F6F3EC) with a soft natural shadow.
- **Add them to the site:** save the main photo (shot 1 in the guide) under the code alone, for example `D-10240.webp` or `R-0101.jpg`, then run `node scripts/product-photos.mjs <folder>` in `website/web`. It replaces the product's catalog picture and removes its "Representative image" label.

## Workshop

- **Use:** Home and Our story.
- **File:** 1,600 × 1,200 px, horizontal.
- **Shot:** inside our Surat polishing unit: a craftsperson's hands and the polishing wheel, with the work surface in view. Soft side light, neutral white balance. Leave space on one side for text.

## CVD rough, planning and polishing

- **Use:** Home ("From seed to light" steps), Our story and Learn.
- **Files:** three photos, 1,200 × 900 px each.
- **Shots:** CVD rough held in clean tweezers; planning or marking the rough; polishing a stone on the wheel. Keep the true color and scale.

## Packaging

- **Use:** Our story and International orders.
- **Shot:** a piece in its box, with the outer box and shipping carton, from about 30° above.

## Pictures to replace with real photos

These places show illustrations today (listed in `website/web/src/lib/photos.ts`). Replace each when a real photo exists.

| Where | Real photo to take |
|---|---|
| Home, top | A stone from our stock on a dark surface |
| Home, steps 01 to 03 | CVD rough, planning and polishing (above) |
| Home, step 04 | A stone from our stock in tweezers, ideally with its girdle inscription under a loupe |
| Home, the two audience cards | An engagement ring from our range; our parcel papers and stones |
| Home and Custom design, jewelry category tiles | Pieces from our range in each category (they use the category page pictures) |
| Our story, top | Inside our Surat polishing unit (see Workshop) |
| Our story, "Selling worldwide" | Our packaging with a stone or piece from our range |
| Custom design, top | A real design sketch or CAD drawing |
| For jewelers, top | Stones from our stock in a sorting tray |
| Jewelry listing, top | Pieces from our range on the off-white background |
| International orders, top | Our packaging, ready to ship |
| Shape pages, top | A stone of that shape from our stock |
| Jewelry category pages, top | Pieces from our range in that category |
| Guides and Learn | Real rough, stones, tools and pieces where they help |

Our story's "40 years in Surat" and the Home heritage section already show our own polishing unit.
