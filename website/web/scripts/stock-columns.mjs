// The stock list's columns, shared by the Excel template (stock-template.mjs) and the importer
// (import-stock.mjs), so the two always agree. The allowed values must match src/lib/stones.ts
// and src/lib/shapes.ts; getStones() checks every imported stone against them at build time, so
// a mismatch fails the build instead of reaching the site.

export const SHAPES = ['Round', 'Oval', 'Emerald', 'Pear', 'Cushion', 'Princess', 'Radiant', 'Marquise', 'Asscher', 'Heart'];
export const COLORS = ['D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2'];
export const GRADES = ['Ideal', 'Excellent', 'Very good', 'Good'];
export const FLUORESCENCE = ['None', 'Faint', 'Medium', 'Strong'];
/** IGI's two treatment statements, word for word (src/lib/stones.ts IGI_AS_GROWN). */
export const AS_GROWN = 'As Grown – No indication of post-growth treatment';
export const TREATED = 'Indications of post-growth treatment';
/**
 * Our own statements, for a stone with no IGI report yet (mixed stock, 3 December 2026). The site
 * shows them as our disclosure, never as IGI's words.
 */
export const OUR_AS_GROWN = 'As grown (no IGI report)';
export const OUR_TREATED = 'Post-growth treated (no IGI report)';
export const TREATMENTS = [AS_GROWN, TREATED, OUR_AS_GROWN, OUR_TREATED];
export const STATUSES = ['Available', 'On hold', 'Sold'];
export const YES_NO = ['Yes', 'No'];

/** Same pattern the Custom design brief uses to spot a stock number (src/lib/custom-message.ts). */
export const STOCK_NUMBER = /^[A-Z]{1,2}-?\d{3,6}$/i;
/** IGI report numbers: letters (such as LG) and digits, no spaces. */
export const REPORT_NUMBER = /^[A-Z]{0,4}\d{6,15}$/i;
/** A row with this stock number is the template's example and is never imported. */
export const EXAMPLE_ID = 'EXAMPLE';

/**
 * key: the stone field it fills. header: the exact column heading in the template.
 * required: the row is refused without it. list: allowed values (a drop-down in Excel).
 * number: [min, max]. width: column width in Excel. note: help shown on the heading.
 */
export const COLUMNS = [
  { key: 'id', header: 'Stock number', required: true, width: 14, example: 'D-10234', note: 'Your stock number: one or two letters, then 3 to 6 digits, for example D-10234. Must be unique.' },
  { key: 'shape', header: 'Shape', required: true, list: SHAPES, width: 12, example: 'Round', note: 'Choose from the list.' },
  { key: 'carat', header: 'Carat', required: true, number: [0.01, 30], width: 9, example: 1.02, note: 'Weight in carats, two decimals, as on the IGI report.' },
  { key: 'colour', header: 'Color', required: true, list: COLORS, width: 8, example: 'F', note: 'D to J, as on the IGI report.' },
  { key: 'clarity', header: 'Clarity', required: true, list: CLARITIES, width: 9, example: 'VS1', note: 'FL to SI2, as on the IGI report.' },
  { key: 'cut', header: 'Cut', required: false, list: GRADES, width: 11, example: 'Excellent', note: 'IGI grades cut on round stones only. Leave empty for other shapes.' },
  { key: 'polish', header: 'Polish', required: true, list: GRADES, width: 11, example: 'Excellent', note: 'As on the IGI report. EX, VG and G are accepted too.' },
  { key: 'symmetry', header: 'Symmetry', required: true, list: GRADES, width: 11, example: 'Excellent', note: 'As on the IGI report. EX, VG and G are accepted too.' },
  { key: 'fluorescence', header: 'Fluorescence', required: true, list: FLUORESCENCE, width: 13, example: 'None', note: 'As on the IGI report.' },
  { key: 'lengthMm', header: 'Length (mm)', required: true, number: [0.5, 40], width: 11, example: 6.45, note: 'First measurement on the IGI report (length, or diameter for rounds).' },
  { key: 'widthMm', header: 'Width (mm)', required: true, number: [0.5, 40], width: 11, example: 6.48, note: 'Second measurement on the IGI report.' },
  { key: 'depthMm', header: 'Depth (mm)', required: true, number: [0.3, 30], width: 11, example: 3.98, note: 'Third measurement on the IGI report.' },
  { key: 'tablePct', header: 'Table %', required: true, number: [40, 90], width: 9, example: 57, note: 'Table percentage from the IGI report, for example 57.' },
  { key: 'depthPct', header: 'Depth %', required: true, number: [40, 90], width: 9, example: 61.6, note: 'Total depth percentage from the IGI report, for example 61.6.' },
  { key: 'reportNo', header: 'IGI report number', required: false, width: 18, example: 'LG619312345', note: 'Exactly as printed on the report and laser-inscribed on the girdle. Must be unique. Leave empty for a stone with no IGI report yet: its grades are then shown as our own, and IGI certification is offered on request, included in the price.' },
  { key: 'treatment', header: 'Treatment (as on the IGI report)', required: true, list: TREATMENTS, width: 46, example: AS_GROWN, note: 'With an IGI report: choose the statement the report prints, word for word. With no report: choose "As grown (no IGI report)" or "Post-growth treated (no IGI report)", our own disclosure.' },
  { key: 'priceUsd', header: 'Price (US$)', required: false, number: [1, 5000000], width: 12, example: 1250, note: 'Selling price in US dollars, whole numbers. Leave empty for "price on request".' },
  { key: 'status', header: 'Status', required: false, list: STATUSES, width: 11, example: 'Available', note: 'Available (the default), On hold or Sold. Sold stones keep their page but leave search.' },
  { key: 'addedAt', header: 'Date added', required: false, width: 12, example: '2026-12-03', note: 'Optional. A date, or YYYY-MM-DD. Empty: the date of the first import (kept on later imports).' },
  { key: 'hasVideo', header: '360° video', required: false, list: YES_NO, width: 10, example: 'No', note: 'Yes if the stone has a 360° video. Empty means No.' },
  { key: 'roughCarat', header: 'Rough carat', required: false, number: [0.01, 100], width: 11, example: 3.1, note: 'Optional: weight of the CVD rough the stone was cut from.' },
];
