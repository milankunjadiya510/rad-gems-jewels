// Jewelry and watch columns for the Excel template. Values must match src/lib/jewelry.ts and shapes.ts.
import { AS_GROWN, OUR_AS_GROWN, REPORT_NUMBER, SHAPES, TREATMENTS, YES_NO } from './stock-columns.mjs';

export { REPORT_NUMBER };

export const CATEGORIES = ['Engagement rings', 'Rings', 'Wedding bands', 'Earrings', 'Pendants', 'Necklaces', 'Bracelets', 'Mangalsutras', 'Nose pins', "Men's jewelry"];
export const METALS = ['18K gold', '14K gold', '925 silver'];
export const PLATINGS = ['None', 'Rhodium', 'Black rhodium', '18K yellow gold'];
export const STONE_COLORS = ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'D–E', 'E–F', 'F–G', 'G–H', 'H–I', 'I–J'];
export const STONE_CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'VVS', 'VVS–VS', 'VS', 'VS–SI', 'SI'];
export const AVAILABILITY = ['Ready to ship', 'Made to order'];
export const RING_SIZES = Array.from({ length: 20 }, (_, i) => String(3 + i / 2));
export const CASE_SHAPES = ['Round', 'Square', 'Rectangular', 'Oval', 'Cushion'];
export const MOVEMENTS = ['Quartz', 'Automatic'];
export const CRYSTALS = ['Sapphire', 'Mineral'];
export const BANDS = ['Strap', 'Bracelet'];

/** Same letters as the site's design codes: one or two, then 3 to 6 digits. */
export const DESIGN_CODE = /^[A-Z]{1,2}-?\d{3,6}$/i;

// neededWhen: an Excel test with {key} for a cell in the same row; the cell turns red while it is empty.
// formula: worked out by Excel, never typed.
const GOLD = 'LEFT({metal},2)="18",LEFT({metal},2)="14"';
const noColor = `AND(OR(${GOLD}),{yellow}<>"Yes",{white}<>"Yes",{rose}<>"Yes")`;

const start = (code, name) => [
  { key: 'code', header: 'Design code', required: true, text: true, width: 13, example: 'EXAMPLE', note: `One or two letters, then 3 to 6 digits, for example ${code}. Must be unique. Name the photo with the same code.` },
  { key: 'name', header: 'Design name', required: true, width: 30, example: name, note: 'The name buyers see. Use your own name, never the name of another brand\'s design.' },
];
const metal = (exampleMetal, colors) => [
  { key: 'metal', header: 'Metal', required: true, list: METALS, width: 12, example: exampleMetal, note: 'Choose from the list.' },
  { key: 'yellow', header: 'Yellow gold', required: false, list: YES_NO, neededWhen: noColor, width: 9, example: colors[0], note: 'Gold only. Yes if you offer this design in yellow gold. Choose Yes for at least one gold color.' },
  { key: 'white', header: 'White gold', required: false, list: YES_NO, neededWhen: noColor, width: 9, example: colors[1], note: 'Gold only. Yes if you offer this design in white gold.' },
  { key: 'rose', header: 'Rose gold', required: false, list: YES_NO, neededWhen: noColor, width: 9, example: colors[2], note: 'Gold only. Yes if you offer this design in rose gold.' },
  { key: 'plating', header: 'Silver plating', required: false, list: PLATINGS, neededWhen: '{metal}="925 silver"', width: 16, example: null, note: 'Silver only. Choose None if the silver is not plated.' },
];
const quality = [
  { key: 'color', header: 'Stone color', required: true, list: STONE_COLORS, width: 9, example: 'E–F', note: 'One grade, or a range for small stones.' },
  { key: 'clarity', header: 'Stone clarity', required: true, list: STONE_CLARITIES, width: 10, example: 'VS', note: 'One grade, or a range for small stones.' },
  { key: 'treatment', header: 'Treatment', required: true, list: TREATMENTS, width: 46, example: OUR_AS_GROWN, note: `No IGI jewelry report: choose one of the two "(no IGI report)" lines. With a report: choose the statement the report prints, word for word, such as "${AS_GROWN}". If any stone in the piece is treated, choose a treated line.` },
  { key: 'reportNo', header: 'IGI jewelry report number', required: false, text: true, width: 18, example: null, note: 'Only if this piece has its own IGI jewelry report, exactly as printed. Otherwise leave empty.' },
  { key: 'availability', header: 'Availability', required: true, list: AVAILABILITY, width: 15, example: 'Made to order', note: 'Ready to ship only if the finished piece is in your hands now.' },
];
const usd = (key, header, example, note) => ({ key, header, required: true, number: [0, 1000000], format: '#,##0', width: 12, example, note });
const end = [
  { key: 'isNew', header: 'Show as new', required: false, list: YES_NO, width: 9, example: 'No', note: 'Yes shows a "New" label. Empty means No.' },
  { key: 'description', header: 'Extra description', required: false, width: 50, example: null, note: 'Optional, one or two short sentences. The site already writes the metal, weight and stones.' },
];

export const JEWELRY_COLUMNS = [
  ...start('R-0201', 'Oval ring with side stones'),
  { key: 'category', header: 'Category', required: true, list: CATEGORIES, width: 18, example: 'Engagement rings', note: 'The main category.' },
  { key: 'alsoIn', header: 'Also show in', required: false, list: CATEGORIES, width: 18, example: null, note: 'Optional second category, for example Wedding bands for a men\'s band. Not the same as the main one.' },
  ...metal('18K gold', ['Yes', 'Yes', 'No']),
  { key: 'netWeightG', header: 'Net metal weight (g)', required: true, number: [0.05, 1000], format: '0.00', width: 11, example: 3.2, note: 'Weight of the metal alone, without stones, in grams. For earrings, the pair.' },
  { key: 'grossWeightG', header: 'Gross weight (g)', required: false, number: [0.05, 1200], format: '0.00', width: 11, example: null, note: 'Weight of the whole piece in grams. Empty: net weight plus the stones (1 carat = 0.2 g).' },
  { key: 'mainShape', header: 'Main stone shape', required: false, list: SHAPES, neededWhen: 'AND({mainShape}="",{sideShape}="")', width: 12, example: 'Oval', note: 'The center stone, or the matching main stones in a pair of earrings. Leave empty if the piece has only small stones.' },
  { key: 'mainCount', header: 'Main stones: how many', required: false, number: [1, 20], whole: true, neededWhen: '{mainShape}<>""', width: 12, example: 1, note: '1 for a solitaire, 2 for a pair of studs.' },
  { key: 'mainCaratEach', header: 'Main stone: carat each', required: false, number: [0.01, 30], format: '0.00', neededWhen: '{mainShape}<>""', width: 12, example: 1, note: 'Weight of ONE main stone, not the total.' },
  { key: 'sideShape', header: 'Small stone shape', required: false, list: SHAPES, neededWhen: 'AND({mainShape}="",{sideShape}="")', width: 12, example: 'Round', note: 'Side, halo or pavé stones. Leave empty if there are none.' },
  { key: 'sideCount', header: 'Small stones: how many', required: false, number: [1, 3000], whole: true, neededWhen: '{sideShape}<>""', width: 12, example: 20, note: 'Number of small stones in the whole piece.' },
  { key: 'sideCaratTotal', header: 'Small stones: total carat', required: false, number: [0.01, 100], format: '0.00', neededWhen: '{sideShape}<>""', width: 12, example: 0.2, note: 'Weight of ALL small stones together.' },
  { key: 'totalCarat', header: 'Total carat (automatic)', formula: 'ROUND(N({mainCount})*N({mainCaratEach})+N({sideCaratTotal}),2)', format: '0.00', width: 12, note: 'Worked out by Excel. Do not type here; use it to check your entries.' },
  ...quality,
  { key: 'ringFrom', header: 'Ring size from (US)', required: false, list: RING_SIZES, numeric: true, neededWhen: 'OR({category}="Engagement rings",{category}="Rings",{category}="Wedding bands",{ringTo}<>"")', width: 10, example: 4, note: 'Rings only: the smallest US size you offer. Half sizes in between are included.' },
  { key: 'ringTo', header: 'Ring size to (US)', required: false, list: RING_SIZES, numeric: true, neededWhen: '{ringFrom}<>""', width: 10, example: 9, note: 'Rings only: the largest US size you offer.' },
  { key: 'lengths', header: 'Lengths (inches)', required: false, text: true, neededWhen: 'OR({category}="Necklaces",{category}="Mangalsutras")', width: 14, example: null, note: 'Necklaces, mangalsutras and chain bracelets: every length you offer, with commas, for example 16, 18.' },
  { key: 'bangles', header: 'Bangle inside diameter (inches)', required: false, text: true, neededWhen: 'AND({category}="Bracelets",{lengths}="")', width: 16, example: null, note: 'Bangles only: every size you offer, with commas, for example 2.4, 2.6, 2.8.' },
  { key: 'letter', header: 'Buyer chooses a letter', required: false, list: YES_NO, width: 11, example: 'No', note: 'Yes for initial pendants. Empty means No.' },
  usd('priceMetal', 'Metal price (US$)', 310, 'Selling price of the metal in US dollars, whole numbers, before GST. Buyers see this split on the page.'),
  usd('priceStones', 'Stones price (US$)', 500, 'Selling price of all the stones together, before GST.'),
  usd('priceMaking', 'Making charges (US$)', 90, 'Making charges, before GST.'),
  { key: 'priceTotal', header: 'Total price (automatic)', formula: 'N({priceMetal})+N({priceStones})+N({priceMaking})', format: '#,##0', width: 12, note: 'Worked out by Excel: the price buyers see, in US dollars. Do not type here.' },
  ...end,
];

export const WATCH_COLUMNS = [
  ...start('W-0901', 'Round watch with a set bezel'),
  ...metal('18K gold', ['Yes', 'No', 'No']),
  { key: 'netWeightG', header: 'Net metal weight (g)', required: true, number: [0.05, 1000], format: '0.00', width: 11, example: 12.5, note: 'Weight of the gold or silver alone, in grams, without the movement, glass, strap or stones.' },
  { key: 'sideShape', header: 'Stone shape', required: true, list: SHAPES, width: 12, example: 'Round', note: 'Shape of the stones set on the watch.' },
  { key: 'sideCount', header: 'How many stones', required: true, number: [1, 3000], whole: true, width: 11, example: 44, note: 'Number of stones on the whole watch.' },
  { key: 'sideCaratTotal', header: 'Total carat', required: true, number: [0.01, 100], format: '0.00', width: 10, example: 0.44, note: 'Weight of all the stones together.' },
  { key: 'setOn', header: 'Stones set on', required: true, width: 24, example: 'Bezel', note: 'Where the stones are, for example Bezel, or Dial and bezel.' },
  ...quality,
  { key: 'caseShape', header: 'Case shape', required: true, list: CASE_SHAPES, width: 12, example: 'Round', note: 'Choose from the list.' },
  { key: 'caseWidth', header: 'Case width (mm)', required: true, number: [10, 60], width: 10, example: 30, note: 'Without the crown.' },
  { key: 'caseLength', header: 'Case length (mm)', required: false, number: [10, 70], neededWhen: 'OR({caseShape}="Rectangular",{caseShape}="Oval")', width: 10, example: null, note: 'Only for rectangular and oval cases.' },
  { key: 'thickness', header: 'Case thickness (mm)', required: true, number: [3, 25], width: 10, example: 7.5, note: 'In millimeters.' },
  { key: 'movement', header: 'Movement', required: true, list: MOVEMENTS, width: 11, example: 'Quartz', note: 'Quartz runs on a battery. Automatic winds itself.' },
  { key: 'dial', header: 'Dial', required: true, width: 34, example: 'White dial with baton markers', note: 'Color and markers in a few words.' },
  { key: 'crystal', header: 'Glass', required: true, list: CRYSTALS, width: 10, example: 'Sapphire', note: 'Choose from the list.' },
  { key: 'band', header: 'Band type', required: true, list: BANDS, width: 10, example: 'Strap', note: 'Strap (leather, rubber, satin) or Bracelet (metal).' },
  { key: 'bandText', header: 'Band details', required: true, width: 42, example: 'Black leather strap, 14 mm wide, with a pin buckle', note: 'Color, material, width and clasp.' },
  { key: 'wristMin', header: 'Smallest wrist (cm)', required: true, number: [10, 30], whole: true, width: 10, example: 14, note: 'Smallest wrist the watch fits, in whole centimeters.' },
  { key: 'wristMax', header: 'Largest wrist (cm)', required: true, number: [10, 30], whole: true, width: 10, example: 18, note: 'Largest wrist the watch fits, in whole centimeters.' },
  { key: 'water', header: 'Water resistance', required: true, width: 16, example: '3 ATM', note: 'The rating from the watch maker, for example 3 ATM, or "Not water resistant". Never guess it.' },
  usd('priceMetal', 'Metal price (US$)', 1200, 'Selling price of the metal in US dollars, whole numbers, before GST. Buyers see this split on the page.'),
  usd('priceStones', 'Stones price (US$)', 60, 'Selling price of all the stones together, before GST.'),
  usd('priceMovement', 'Movement price (US$)', 25, 'Selling price of the movement, before GST.'),
  usd('priceMaking', 'Making charges (US$)', 300, 'Making and assembly charges, before GST.'),
  { key: 'priceTotal', header: 'Total price (automatic)', formula: 'N({priceMetal})+N({priceStones})+N({priceMovement})+N({priceMaking})', format: '#,##0', width: 12, note: 'Worked out by Excel: the price buyers see, in US dollars. Do not type here.' },
  ...end,
];
