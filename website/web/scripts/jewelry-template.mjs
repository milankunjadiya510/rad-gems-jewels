// Writes ../../stock/rad-gems-jewelry-template.xlsx. Usage: npm run jewelry-template
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { JEWELRY_COLUMNS, WATCH_COLUMNS } from './jewelry-columns.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', '..', '..', 'stock', 'rad-gems-jewelry-template.xlsx');

const INK = 'FF0E1116';
const SLATE = 'FF5B616B';
const IVORY = 'FFF6F3EC';
const INPUT = 'FFFFF2CC'; // light yellow: cells to fill in
const EXAMPLE = 'FFE7E6E3'; // gray: the example row and automatic cells
const MISSING = 'FFF4B6AE'; // red: needed but still empty
const font = (extra = {}) => ({ name: 'Arial', size: 10, ...extra });
const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });

const wb = new ExcelJS.Workbook();
wb.creator = 'RAD Gems & Jewels';
wb.created = new Date('2026-12-24T00:00:00Z');
wb.calcProperties.fullCalcOnLoad = true;
const help = wb.addWorksheet('How to fill');

function addSheet(name, columns, rows) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
  const letter = Object.fromEntries(columns.map((c, i) => [c.key, ws.getColumn(i + 1).letter]));
  const cells = (text, row) => text.replace(/\{(\w+)\}/g, (_, key) => {
    if (!letter[key]) throw new Error(`${name}: no column "${key}"`);
    return `$${letter[key]}${row}`;
  });
  const last = rows + 2;
  columns.forEach((c, i) => (ws.getColumn(i + 1).width = c.width));

  const head = ws.getRow(1);
  head.height = 44;
  columns.forEach((c, i) => {
    const cell = head.getCell(i + 1);
    cell.value = c.header;
    cell.font = font({ bold: true, color: { argb: c.required ? IVORY : 'FFFFFFFF' } });
    cell.fill = fill(c.required ? INK : SLATE);
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.note = `${c.formula ? '' : c.required ? 'Required. ' : 'Optional or only for some pieces. '}${c.note}`;
  });

  for (let r = 2; r <= last; r++) {
    const row = ws.getRow(r);
    const isExample = r === 2;
    columns.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      cell.font = font(isExample ? { italic: true, color: { argb: SLATE } } : {});
      cell.fill = fill(isExample || c.formula ? EXAMPLE : INPUT);
      if (c.text) cell.numFmt = '@';
      else if (c.format) cell.numFmt = c.format;
      if (c.formula) cell.value = { formula: `IF($A${r}="","",${cells(c.formula, r)})` };
      else if (isExample && c.example !== null) cell.value = c.example;
      if (isExample) return;
      if (c.list) {
        cell.dataValidation = {
          type: 'list', allowBlank: true, formulae: [`"${c.list.join(',')}"`],
          showErrorMessage: true, errorTitle: c.header.slice(0, 32), error: 'Choose a value from the list.',
        };
      } else if (c.number) {
        cell.dataValidation = {
          type: c.whole ? 'whole' : 'decimal', operator: 'between', allowBlank: true, formulae: c.number,
          showErrorMessage: true, errorTitle: c.header.slice(0, 32), error: `Enter a ${c.whole ? 'whole ' : ''}number from ${c.number[0]} to ${c.number[1]}.`,
        };
      } else if (c.key === 'code') {
        cell.dataValidation = {
          type: 'custom', allowBlank: true, formulae: [`COUNTIF($A$3:$A$${last},A${r})=1`],
          showErrorMessage: true, errorTitle: 'Design code', error: 'This code is already on another row. Each design needs its own code.',
        };
      }
    });
  }

  columns.forEach((c, i) => {
    if (!c.required && !c.neededWhen) return;
    const col = ws.getColumn(i + 1).letter;
    // The code column is checked by the name beside it.
    const test = c.key === 'code' ? '$B3<>""' : `$A3<>""${c.neededWhen ? `,${cells(c.neededWhen, 3)}` : ''}`;
    ws.addConditionalFormatting({
      ref: `${col}3:${col}${last}`,
      rules: [{ type: 'expression', priority: i + 1, formulae: [`AND(${test},${col}3="")`], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: MISSING } } } }],
    });
  });
}

addSheet('Jewelry', JEWELRY_COLUMNS, 500);
addSheet('Watches', WATCH_COLUMNS, 200);

[34, 16, 96].forEach((w, i) => (help.getColumn(i + 1).width = w));
const line = (values, opts = {}) => {
  const row = help.addRow(values);
  row.eachCell((cell) => {
    cell.font = font(opts.font);
    cell.alignment = { vertical: 'top', wrapText: values.length > 1 };
    if (opts.fill) cell.fill = fill(opts.fill);
  });
};
line(['RAD Gems & Jewels jewelry list: how to fill it in'], { font: { bold: true, size: 14 } });
line([]);
for (const text of [
  '1. Use the "Jewelry" sheet for rings, earrings, pendants and so on. Use the "Watches" sheet for watches only.',
  '2. One row for each design. Start at row 3. Fill the yellow cells.',
  '3. Row 2 is an example. It never goes on the site.',
  '4. Dark headings are required. Gray headings are optional, or only for some pieces. Hold the mouse over a heading for help.',
  '5. A red cell is still needed. Fill it until no red cells are left.',
  '6. Gray cells in rows 3 and below are worked out by Excel. Do not type in them.',
  '7. Prices are in US dollars, before GST. Buyers see the metal, stones and making prices on the page.',
  '8. Leave out anything you are not sure of. Never guess a weight, grade or treatment.',
  '9. Write "laboratory-grown diamond" in full. Never use short forms (BIS IS 19469:2025).',
  '10. Name each photo with its design code, for example R-0201.jpg.',
]) line([text]);

for (const [title, columns] of [['Jewelry', JEWELRY_COLUMNS], ['Watches', WATCH_COLUMNS]]) {
  line([]);
  line([`${title} sheet`, 'Required', 'What to enter'], { font: { bold: true, color: { argb: IVORY } }, fill: INK });
  for (const c of columns) {
    const allowed = c.numeric ? ' From 3 to 12.5, in half sizes.' : c.list && c.key !== 'treatment' ? ` Choose: ${c.list.join(', ')}.` : c.number ? ` A number from ${c.number[0]} to ${c.number[1]}.` : '';
    line([c.header, c.formula ? 'Automatic' : c.required ? 'Yes' : c.neededWhen ? 'Some pieces' : 'No', `${c.note}${allowed}`]);
  }
}

mkdirSync(dirname(out), { recursive: true });
await wb.xlsx.writeFile(out);
console.log(`Wrote ${out}`);
