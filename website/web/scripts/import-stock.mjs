// Imports your stock list (the Excel template, or a CSV with the same headings) into the site:
// it checks every row and writes src/data/stones.json, which the site then uses in place of the
// sample stones. All or nothing: if any row has a problem, nothing is written and every problem
// is listed with its row number.
// Usage (in website/web):
//   npm run import-stock -- "C:\path\to\stock.xlsx"          check and import
//   npm run import-stock -- "C:\path\to\stock.xlsx" --check  check only, write nothing
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import {
  AS_GROWN,
  CLARITIES,
  OUR_AS_GROWN,
  OUR_TREATED,
  COLORS,
  COLUMNS,
  EXAMPLE_ID,
  FLUORESCENCE,
  GRADES,
  REPORT_NUMBER,
  SHAPES,
  STATUSES,
  STOCK_NUMBER,
  TREATED,
  YES_NO,
} from './stock-columns.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'src', 'data', 'stones.json');

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('Give the stock file: npm run import-stock -- "C:\\path\\to\\stock.xlsx" [--check]');
  process.exit(1);
}
if (!existsSync(file)) {
  console.error(`File not found: ${file}`);
  process.exit(1);
}

// ----- Read the rows ---------------------------------------------------------------------------
/** Any cell value as a plain number, string, Date or null. */
function plain(v) {
  if (v === null || v === undefined) return null;
  if (v instanceof Date || typeof v === 'number' || typeof v === 'boolean') return v;
  if (typeof v === 'object') {
    if ('result' in v) return plain(v.result); // formula
    if ('richText' in v) return v.richText.map((t) => t.text).join('');
    if ('text' in v) return String(v.text); // hyperlink
    if ('error' in v) return null;
  }
  const s = String(v).trim();
  return s === '' ? null : s;
}

/** A small CSV reader: commas, quoted fields with "" inside, Windows or Unix lines. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') field += '"', i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(field), (field = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field), rows.push(row), (row = []), (field = '');
    } else field += c;
  }
  if (field !== '' || row.length) row.push(field), rows.push(row);
  return rows;
}

/** [{ excelRow, values: [...] }] plus the heading row. */
async function readRows(path) {
  if (extname(path).toLowerCase() === '.csv') {
    const rows = parseCsv(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
    return { headings: rows[0] ?? [], rows: rows.slice(1).map((values, i) => ({ excelRow: i + 2, values: values.map(plain) })) };
  }
  // The streaming reader: the full reader crashes on files whose cell notes were saved by another
  // program (Excel, Google Sheets, Python), and notes don't matter here. It doesn't know sheet
  // names, so the stock sheet is the one whose first row has a "Stock number" heading.
  const reader = new ExcelJS.stream.xlsx.WorkbookReader(path, { sharedStrings: 'cache', styles: 'cache', hyperlinks: 'ignore', worksheets: 'emit', entries: 'emit' });
  let found = null;
  for await (const ws of reader) {
    let headings = null;
    const rows = [];
    for await (const row of ws) {
      const values = (row.values ?? []).slice(1).map(plain);
      if (row.number === 1) headings = values.map((v) => (v === null ? '' : String(v)));
      else if (headings && !found) rows.push({ excelRow: row.number, values: headings.map((_, i) => values[i] ?? null) });
    }
    if (!found && headings?.some((h) => norm(h) === norm(COLUMNS[0].header))) found = { headings, rows };
  }
  return found ?? { headings: [], rows: [] };
}

// ----- Check and convert ----------------------------------------------------------------------
const norm = (s) => String(s).toLowerCase().replace(/\*/g, '').replace(/[–—-]/g, '-').replace(/\s+/g, ' ').trim();
const ALIASES = {
  grade: { ex: 'Excellent', exc: 'Excellent', excellent: 'Excellent', vg: 'Very good', 'very good': 'Very good', g: 'Good', gd: 'Good', good: 'Good', id: 'Ideal', ideal: 'Ideal' },
  fluorescence: { non: 'None', nil: 'None', none: 'None', n: 'None', fnt: 'Faint', faint: 'Faint', f: 'Faint', med: 'Medium', medium: 'Medium', m: 'Medium', stg: 'Strong', strong: 'Strong', s: 'Strong' },
  status: { available: 'Available', 'in stock': 'Available', 'on hold': 'On hold', hold: 'On hold', 'on-hold': 'On hold', sold: 'Sold' },
  yesno: { yes: 'Yes', y: 'Yes', true: 'Yes', 1: 'Yes', no: 'No', n: 'No', false: 'No', 0: 'No' },
};
/** Words the BIS rules ban, anywhere in the sheet. */
const BANNED = /\blab[\s-]?(grown|created|diamonds?)\b|\bLGDs?\b|\breal\s+diamonds?\b/i;

const errors = [];
const warnings = [];

function pickList(value, list, aliases) {
  const key = norm(value);
  if (aliases && aliases[key]) return aliases[key];
  return list.find((v) => norm(v) === key) ?? null;
}

function toNumber(value) {
  if (typeof value === 'number') return value;
  const cleaned = String(value).replace(/[^0-9.\-]/g, '');
  const n = Number(cleaned);
  return cleaned === '' || !Number.isFinite(n) ? null : n;
}

function toDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'number') return new Date(Date.UTC(1899, 11, 30) + value * 86400000).toISOString().slice(0, 10); // Excel serial
  const s = String(value).trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null;
}

const { headings, rows } = await readRows(file);
const byHeading = new Map(headings.map((h, i) => [norm(h), i]));
const index = {};
for (const c of COLUMNS) {
  const i = byHeading.get(norm(c.header));
  if (i === undefined) {
    if (c.required) errors.push(`The heading "${c.header}" is missing from the first row. Use the template's headings.`);
  } else index[c.key] = i;
}
const known = new Set(COLUMNS.map((c) => norm(c.header)));
headings.forEach((h) => h && !known.has(norm(h)) && warnings.push(`Column "${h}" is not used and was ignored.`));

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
const previousDate = new Map(previous.map((s) => [s.id, s.addedAt]));
const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local date

const stones = [];
const seenIds = new Map();
const seenReports = new Map();

if (!errors.length) {
  for (const { excelRow, values } of rows) {
    const get = (key) => (index[key] === undefined ? null : values[index[key]]);
    if (values.every((v) => v === null)) continue; // empty row
    const rawId = get('id');
    if (rawId !== null && String(rawId).trim().toUpperCase() === EXAMPLE_ID) continue; // the template's example
    const where = `Row ${excelRow}${rawId ? ` (${rawId})` : ''}`;
    const problem = (msg) => errors.push(`${where}: ${msg}`);
    const note = (msg) => warnings.push(`${where}: ${msg}`);

    for (const v of values) if (typeof v === 'string' && BANNED.test(v)) problem(`"${v}" uses wording the BIS rules ban. Write "laboratory-grown diamond" in full, or leave it out.`);

    // Required cells first.
    for (const c of COLUMNS) if (c.required && get(c.key) === null) problem(`"${c.header}" is empty.`);

    const id = rawId === null ? null : String(rawId).trim().toUpperCase();
    if (id && !STOCK_NUMBER.test(id)) problem(`stock number "${id}" should be one or two letters, then 3 to 6 digits, like D-10234.`);
    if (id && seenIds.has(id)) problem(`stock number ${id} is also on row ${seenIds.get(id)}.`);
    if (id) seenIds.set(id, excelRow);

    const reportNo = get('reportNo') === null ? null : String(get('reportNo')).replace(/\s+/g, '').toUpperCase();
    if (reportNo && !REPORT_NUMBER.test(reportNo)) problem(`IGI report number "${reportNo}" doesn't look like one (letters such as LG, then 6 to 15 digits).`);
    if (reportNo && seenReports.has(reportNo)) problem(`IGI report number ${reportNo} is also on row ${seenReports.get(reportNo)}.`);
    if (reportNo) seenReports.set(reportNo, excelRow);

    const list = (key, allowed, aliases) => {
      const v = get(key);
      if (v === null) return null;
      const found = pickList(v, allowed, aliases);
      if (!found) problem(`"${COLUMNS.find((c) => c.key === key).header}" is "${v}"; use one of: ${allowed.join(', ')}.`);
      return found;
    };
    const shapeLabel = list('shape', SHAPES);
    const colour = get('colour') === null ? null : list('colour', COLORS);
    const clarity = list('clarity', CLARITIES);
    const cut = list('cut', GRADES, ALIASES.grade);
    const polish = list('polish', GRADES, ALIASES.grade);
    const symmetry = list('symmetry', GRADES, ALIASES.grade);
    const fluorescence = list('fluorescence', FLUORESCENCE, ALIASES.fluorescence);
    const status = list('status', STATUSES, ALIASES.status) ?? 'Available';
    const video = list('hasVideo', YES_NO, ALIASES.yesno) ?? 'No';

    const number = (key, decimals) => {
      const c = COLUMNS.find((col) => col.key === key);
      const v = get(key);
      if (v === null) return null;
      const n = toNumber(v);
      if (n === null) return problem(`"${c.header}" is "${v}", not a number.`), null;
      if (n < c.number[0] || n > c.number[1]) problem(`"${c.header}" is ${n}; it should be from ${c.number[0]} to ${c.number[1]}.`);
      return decimals === 0 ? Math.round(n) : Math.round(n * 10 ** decimals) / 10 ** decimals;
    };
    const carat = number('carat', 2);
    const lengthMm = number('lengthMm', 2);
    const widthMm = number('widthMm', 2);
    const depthMm = number('depthMm', 2);
    const tablePct = number('tablePct', 1);
    const depthPct = number('depthPct', 1);
    const priceUsd = number('priceUsd', 0);
    const roughCarat = number('roughCarat', 2);

    // Treatment: with an IGI report, IGI's own words; without one, our two statements
    // (case and dash style may differ). The two must match the report column.
    let treatment = null;
    const certified = reportNo !== null;
    const t = get('treatment');
    if (t !== null) {
      const v = norm(t);
      if (v === norm(AS_GROWN) || v === norm(OUR_AS_GROWN)) treatment = 'as-grown';
      else if (v === norm(TREATED) || v === norm(OUR_TREATED)) treatment = 'post-growth';
      else problem(`treatment "${t}" must be one of: "${AS_GROWN}", "${TREATED}" (with an IGI report), or "${OUR_AS_GROWN}", "${OUR_TREATED}" (without one).`);
      const igiWords = v === norm(AS_GROWN) || v === norm(TREATED);
      if (treatment && certified && !igiWords) problem(`this stone has an IGI report, so its treatment must be IGI's words: "${AS_GROWN}" or "${TREATED}".`);
      if (treatment && !certified && igiWords) problem(`this stone has no IGI report number, so its treatment can't be IGI's words; choose "${OUR_AS_GROWN}" or "${OUR_TREATED}", or add the report number.`);
    }

    let addedAt = null;
    if (get('addedAt') !== null) {
      addedAt = toDate(get('addedAt'));
      if (!addedAt) problem(`"Date added" is "${get('addedAt')}"; use a date or YYYY-MM-DD.`);
    }
    if (!addedAt) addedAt = (id && previousDate.get(id)) || today;

    // Gentle checks: fine to import, but worth a look.
    if (shapeLabel === 'Round' && !cut) note('a round stone usually has an IGI cut grade; add it if the report shows one.');
    if (shapeLabel && shapeLabel !== 'Round' && cut) note(`IGI grades cut on round stones only; check the cut "${cut}" for this ${shapeLabel.toLowerCase()}.`);
    if (lengthMm && widthMm && widthMm > lengthMm) note('width is larger than length; IGI lists the longer measurement first.');
    if (priceUsd === null && status !== 'Sold') note('no price, so it shows "Price on request".');

    stones.push({
      id,
      shape: shapeLabel?.toLowerCase(),
      carat,
      colour,
      clarity,
      cut,
      polish,
      symmetry,
      fluorescence,
      lengthMm,
      widthMm,
      depthMm,
      ratio: lengthMm && widthMm ? Math.round((lengthMm / widthMm) * 100) / 100 : null,
      tablePct,
      depthPct,
      lab: certified ? 'IGI' : null,
      reportNo,
      growth: 'CVD',
      treatment,
      // Our wording for a treated stone without a report matches OUR_TREATED in src/lib/stones.ts.
      treatmentDetail: treatment === 'post-growth' ? (certified ? TREATED : 'Post-growth treated') : null,
      ...(roughCarat !== null ? { roughCarat } : {}),
      priceUsd,
      status: status === 'On hold' ? 'on-hold' : status.toLowerCase(),
      addedAt,
      hasVideo: video === 'Yes',
    });
  }
  if (!stones.length && !errors.length) errors.push('No stones found. Fill the "Stones" sheet from row 3 (row 2 is the example).');
}

// ----- Report ----------------------------------------------------------------------------------
for (const w of warnings) console.log(`• ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\nNothing imported: ${errors.length} problem(s). Fix them in the sheet and run the import again.`);
  process.exit(1);
}
const count = (pred) => stones.filter(pred).length;
console.log(
  `✓ ${stones.length} stones checked: ${count((s) => s.status === 'available')} available, ${count((s) => s.status === 'on-hold')} on hold, ${count((s) => s.status === 'sold')} sold; ${count((s) => s.priceUsd === null)} on request; ${count((s) => s.lab === 'IGI')} with an IGI report, ${count((s) => s.lab === null)} without.`,
);
if (checkOnly) {
  console.log('Check only: nothing was written.');
} else {
  writeFileSync(OUT, `${JSON.stringify(stones, null, 1)}\n`);
  console.log(`Wrote ${OUT}. The site now uses these stones: run "npm run build" to check, then commit and push.`);
}
