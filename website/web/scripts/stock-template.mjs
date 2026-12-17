// Writes the Excel template your team fills in with the stock list:
//   ../../stock/rad-gems-stock-template.xlsx
// Usage: npm run stock-template
// The columns come from stock-columns.mjs, the same file the importer reads.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { COLUMNS, EXAMPLE_ID } from './stock-columns.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', '..', '..', 'stock', 'rad-gems-stock-template.xlsx');
const ROWS = 2000; // rows prepared with drop-downs and checks

const INK = 'FF0E1116';
const SLATE = 'FF5B616B';
const IVORY = 'FFF6F3EC';
const INPUT = 'FFFFF2CC'; // light yellow: cells to fill in
const EXAMPLE = 'FFE7E6E3'; // grey: the example row
const font = (extra = {}) => ({ name: 'Arial', size: 10, ...extra });

const wb = new ExcelJS.Workbook();
wb.creator = 'RAD Gems & Jewels';
wb.created = new Date('2026-12-03T00:00:00Z');

// Sheets in the order people see them: the help first, then the stock list.
const help = wb.addWorksheet('How to fill');
const ws = wb.addWorksheet('Stones', { views: [{ state: 'frozen', xSplit: 1, ySplit: 1 }] });

// ----- The "Stones" sheet ---------------------------------------------------------------------
ws.columns = COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width }));

const head = ws.getRow(1);
head.height = 32;
COLUMNS.forEach((c, i) => {
  const cell = head.getCell(i + 1);
  cell.font = font({ bold: true, color: { argb: c.required ? IVORY : 'FFFFFFFF' } });
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.required ? INK : SLATE } };
  cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cell.note = `${c.required ? 'Required. ' : 'Optional. '}${c.note}`;
});

// Row 2: the example (grey, italic). The importer skips the stock number EXAMPLE.
const example = ws.getRow(2);
COLUMNS.forEach((c, i) => {
  const cell = example.getCell(i + 1);
  cell.value = c.key === 'id' ? EXAMPLE_ID : c.key === 'addedAt' ? new Date(`${c.example}T00:00:00Z`) : c.example;
  cell.font = font({ italic: true, color: { argb: SLATE } });
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: EXAMPLE } };
});
example.getCell(1).note = 'Example row: shows the format. It is never imported, and you can delete it.';

// Rows 3 onward: yellow input cells with drop-downs and number checks.
for (let r = 3; r <= ROWS + 2; r++) {
  const row = ws.getRow(r);
  COLUMNS.forEach((c, i) => {
    const cell = row.getCell(i + 1);
    cell.font = font();
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: INPUT } };
    if (c.list) {
      cell.dataValidation = {
        type: 'list',
        allowBlank: !c.required,
        formulae: [`"${c.list.join(',')}"`],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: c.header,
        error: `Choose one of: ${c.list.join(', ')}.`,
      };
    } else if (c.number) {
      cell.dataValidation = {
        type: 'decimal',
        operator: 'between',
        allowBlank: true,
        formulae: c.number,
        showErrorMessage: true,
        errorTitle: c.header,
        error: `Enter a number from ${c.number[0]} to ${c.number[1]}.`,
      };
    } else if (c.key === 'addedAt') {
      cell.numFmt = 'yyyy-mm-dd';
    }
    if (c.key === 'id' || c.key === 'reportNo') cell.numFmt = '@'; // keep as text
  });
}
// Number formats for the example and input rows.
COLUMNS.forEach((c, i) => {
  const fmt = c.key === 'carat' || c.key.endsWith('Mm') || c.key === 'roughCarat' ? '0.00' : c.key === 'priceUsd' ? '#,##0' : c.key === 'addedAt' ? 'yyyy-mm-dd' : null;
  if (fmt) for (let r = 2; r <= ROWS + 2; r++) ws.getRow(r).getCell(i + 1).numFmt = fmt;
});

// ----- The "How to fill" sheet --------------------------------------------------------------
help.getColumn(1).width = 32;
help.getColumn(2).width = 12;
help.getColumn(3).width = 92;
const line = (values, opts = {}) => {
  const row = help.addRow(values);
  row.eachCell((cell) => {
    cell.font = font(opts.font);
    cell.alignment = { vertical: 'top', wrapText: true };
    if (opts.fill) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: opts.fill } };
  });
  return row;
};
line(['RAD Gems & Jewels stock list: how to fill it in'], { font: { bold: true, size: 14 } });
line([]);
line(['1. One row per stone, on the "Stones" sheet. Fill the yellow cells, from row 3.']);
line(['2. Stone with an IGI report: copy every grade and number from the report, and choose IGI\'s treatment statement. The site shows them next to a link to IGI\'s report check, so they must match.']);
line(['   Stone with no IGI report yet: leave "IGI report number" empty, enter our own grading, and choose "As grown (no IGI report)" or "Post-growth treated (no IGI report)". The site labels the grades as ours and offers an IGI report on request, included in the price.']);
line(['3. Dark headings are required; grey headings are optional. Hover over a heading for help.']);
line(['4. The grey row 2 is an example. It is never imported; you can delete it.']);
line(['5. Save the file, then run:  npm run import-stock -- "path\\to\\your-file.xlsx"  (in website\\web). Nothing is imported if any row has a problem: the list names the row and the fix.']);
line(['6. Wording: never type "lab grown", "lab-grown", "LGD" or "real". The site always says "laboratory-grown diamond" (BIS IS 19469:2025).']);
line([]);
line(['Column', 'Required', 'What to enter'], { font: { bold: true, color: { argb: IVORY } }, fill: INK });
for (const c of COLUMNS) {
  const allowed = c.list ? ` Allowed: ${c.list.join(', ')}.` : c.number ? ` A number from ${c.number[0]} to ${c.number[1]}.` : '';
  line([c.header, c.required ? 'Yes' : 'No', `${c.note}${allowed}`]);
}
line([]);
line(['Added by the site, not the sheet: the length-to-width ratio (from length and width), the growth method (CVD) and the lab (IGI).'], { font: { italic: true, color: { argb: SLATE } } });

mkdirSync(dirname(out), { recursive: true });
await wb.xlsx.writeFile(out);
console.log(`Wrote ${out}`);
