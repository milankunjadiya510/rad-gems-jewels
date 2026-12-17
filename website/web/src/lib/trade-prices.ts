// Trade price list for jewelers: our selling prices for laboratory-grown diamonds (CVD), D to F
// color, in US$ per carat. Copied exactly from the business's price sheet received on
// 2 December 2026 ("PURCHASE 5000$ / DEF Colour / All Prices"). To change prices, edit this file
// and update PRICE_LIST_DATE; the For jewelers page and the CSV download both read from here.

export const PRICE_LIST_DATE = '2026-12-02';
/** The sheet's prices apply to orders of this value or more (its heading: "PURCHASE 5000$"). */
export const MIN_ORDER_USD = 5000;

/**
 * Small sizes bought by sieve come without individual certificates (confirmed 2 December 2026).
 * BIS IS 19469 still requires the growth method and any post-growth treatment to be disclosed,
 * and with no report to state it, the site must. Replace this with the business's answer, for
 * example "none (as grown)" or "HPHT-treated".
 */
export const SMALL_SIZE_TREATMENT = '[to confirm]';

/**
 * Small sizes, bought by sieve size. Spans copy the sheet's merged cells: `wSpan` is how many
 * rows a weight covers (0 means the row above covers it), `mmSpan` the same for the diameter
 * and both prices. An empty weight ('') is a blank cell in the sheet.
 */
export interface SieveRow {
  weight?: string;
  wSpan?: number;
  sieve: string;
  mm?: string;
  mmSpan?: number;
  vvsVs?: number;
  si?: number;
}

const row = (weight: string, sieve: string, mm: string, vvsVs: number, si: number): SieveRow => ({ weight, sieve, mm, vvsVs, si });

export const SIEVE_ROWS: SieveRow[] = [
  row('0.002', '0000-000', '0.70', 125, 120),
  row('0.003', '0000-000', '0.80', 125, 120),
  row('0.004', '0000-00', '0.90', 108, 104),
  row('0.005', '00-0', '1.00', 89, 86),
  row('0.006', '0-1', '1.10', 77, 73),
  row('0.007', '1-1.5', '1.15', 67, 63),
  row('0.008', '1.5-2', '1.20', 81, 78),
  { weight: '0.010', wSpan: 2, sieve: '2-2.5', mm: '1.25-1.35', mmSpan: 2, vvsVs: 67, si: 58 },
  { wSpan: 0, sieve: '2.5-3', mmSpan: 0 },
  { weight: '0.012', sieve: '3-3.5', mm: '1.35-1.45', mmSpan: 2, vvsVs: 49, si: 42 },
  { weight: '', sieve: '3.5-4', mmSpan: 0 },
  { weight: '0.015', wSpan: 2, sieve: '4-4.5', mm: '1.45-1.55', mmSpan: 2, vvsVs: 51, si: 49 },
  { wSpan: 0, sieve: '4.5-5', mmSpan: 0 },
  row('0.016', '5-5.5', '1.55', 44, 39),
  { weight: '0.020', wSpan: 2, sieve: '5.5-6', mm: '1.60', vvsVs: 42, si: 40 },
  { wSpan: 0, sieve: '6-6.5', mm: '1.70', vvsVs: 42, si: 40 },
  row('', '6.5-7', '1.80', 40, 37),
  { weight: '0.030', wSpan: 2, sieve: '7-7.5', mm: '1.90', vvsVs: 41, si: 39 },
  { wSpan: 0, sieve: '7.5-8', mm: '2.00', vvsVs: 44, si: 42 },
  row('0.039', '8-8.5', '2.10', 40, 39),
  row('0.044', '8.5-9', '2.20', 43, 41),
  row('0.052', '9-9.5', '2.30', 46, 44),
  row('0.058', '9.5-10', '2.40', 45, 43),
  row('0.069', '10-10.5', '2.50', 46, 44),
  row('0.074', '10.5-11', '2.60', 40, 37),
  row('0.078', '11-11.5', '2.70', 46, 40),
  row('0.086', '11.5-12', '2.80', 48, 42),
  { weight: '0.10', wSpan: 4, sieve: '12-12.5', mm: '2.90', vvsVs: 51, si: 45 },
  { wSpan: 0, sieve: '12-12.5', mm: '2.95', vvsVs: 53, si: 46 },
  { wSpan: 0, sieve: '12.5-13', mm: '3.00', vvsVs: 53, si: 46 },
  { wSpan: 0, sieve: '12.5-13', mm: '3.05', vvsVs: 51, si: 45 },
  row('0.12', '13-13.5', '3.10', 44, 39),
  row('0.13', '13.5-14', '3.20', 43, 37),
  row('0.14', '14-14.5', '3.30', 42, 36),
  row('0.15', '14.5-15', '3.40', 41, 36),
  row('0.17', '15-15.5', '3.50', 44, 40),
];

/** Sizes sold by fraction of a carat ("1/5" etc.): weight per stone ('' = blank), diameter, VVS-VS. */
export const GROUP_ROWS: Array<{ group: string; rows: Array<[string, string, number]> }> = [
  { group: '1/5', rows: [['0.18', '3.60', 44], ['0.20', '3.70', 55], ['0.21', '3.80', 52]] },
  { group: '1/4', rows: [['0.23', '3.90', 65], ['0.25', '4.00', 73], ['0.27', '4.10', 62]] },
  { group: '1/3', rows: [['0.28', '4.20', 62], ['0.30', '4.30', 64], ['0.34', '4.40', 60], ['0.37', '4.50', 60]] },
  { group: '3/8', rows: [['', '4.60', 59], ['', '4.70', 60], ['', '4.80', 59], ['', '4.90', 71]] },
];

/** Sizes sold by diameter: [range in mm, VVS-VS]. */
export const DIAMETER_ROWS: Array<[string, number]> = [
  ['5.00-5.10', 76],
  ['5.50-5.60', 64],
  ['6.00-6.10', 64],
  ['6.50-6.60', 71],
  ['7.00-7.10', 67],
];

/**
 * Sizes sold by weight: [range in carats, VVS-VS, note]. The sheet's "73-79" and "1.11-1.45"
 * overlapped their neighbors; the business corrected them to 0.74-0.79 and 1.11-1.21 on
 * 2 December 2026.
 */
export const WEIGHT_ROWS: Array<[string, number, string?]> = [
  ['0.50-0.54', 74],
  ['0.55-0.59', 71],
  ['0.60-0.64', 71],
  ['0.65-0.69', 62],
  ['0.70-0.73', 62],
  ['0.74-0.79', 67],
  ['0.80-0.84', 67],
  ['0.85-0.89', 64],
  ['0.90-0.94', 62],
  ['0.95-0.99', 68],
  ['1.00-1.10', 71],
  ['1.11-1.21', 64],
  ['1.22-1.28', 71],
  ['1.45-1.49', 68],
  ['1.50-1.60', 71],
  ['1.61-1.99', 64],
  ['2.00-2.10', 92],
  ['2.50-2.59', 92],
  ['3.00-3.10', 83],
];

/** "1.25-1.35" becomes "1.25–1.35" for display. */
export const dash = (range: string): string => range.replace(/(\d)-(\d)/g, '$1–$2');

/** The whole list as a spreadsheet (CSV, opens in Excel). Merged weights are repeated per row. */
export function priceListCsv(): string {
  const cell = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const line = (...cells: Array<string | number>) => cells.map(cell).join(',');
  const out = [
    line(`RAD Gems & Jewels trade price list, ${PRICE_LIST_DATE}`),
    line('Laboratory-grown diamonds (CVD), D to F color. Prices in US$ per carat, for orders of US$5,000 or more. Your written quote confirms the final price.'),
    line(`Small sizes bought by sieve come without individual certificates. Post-growth treatment of small sizes: ${SMALL_SIZE_TREATMENT}.`),
    '',
    line('Small sizes by sieve'),
    line('Weight per stone (ct)', 'Sieve size', 'Diameter (mm)', 'VVS-VS (US$/ct)', 'SI (US$/ct)'),
  ];
  let weight = '';
  let mm: SieveRow = SIEVE_ROWS[0];
  for (const r of SIEVE_ROWS) {
    if (r.wSpan !== 0) weight = r.weight ?? '';
    if (r.mmSpan !== 0) mm = r;
    // Excel turns sieve sizes such as "0-1" into dates, so write them as text formulas.
    out.push(line(weight, `="${r.sieve}"`, mm.mm ?? '', mm.vvsVs ?? '', mm.si ?? ''));
  }
  out.push('', line('Size groups'), line('Group', 'Weight per stone (ct)', 'Diameter (mm)', 'VVS-VS (US$/ct)'));
  for (const g of GROUP_ROWS) for (const [w, d, p] of g.rows) out.push(line(g.group, w, d, p));
  out.push('', line('By diameter'), line('Diameter (mm)', 'VVS-VS (US$/ct)'));
  for (const [d, p] of DIAMETER_ROWS) out.push(line(d, p));
  out.push('', line('By weight'), line('Weight per stone (ct)', 'VVS-VS (US$/ct)', 'Note'));
  for (const [w, p, note] of WEIGHT_ROWS) out.push(line(w, p, note ?? ''));
  // A byte order mark, so Excel reads the file as UTF-8.
  return `﻿${out.join('\r\n')}\r\n`;
}
