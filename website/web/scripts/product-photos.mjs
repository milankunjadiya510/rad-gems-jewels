// Adds product pictures (file named by stock number or design code) and rebuilds product-photos.json.
//   node scripts/product-photos.mjs <folder> [--catalog]   no folder: only rebuild the list
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const outDir = join(root, 'public/images/products');
const listFile = join(root, 'src/data/product-photos.json');

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const pick = (data, key) => (Array.isArray(data) ? data : data[key]);
const stockFile = existsSync(join(root, 'src/data/stones.json')) ? 'stones.json' : 'stones.default.json';
const jewelryFile = existsSync(join(root, 'src/data/jewelry.json')) ? 'jewelry.json' : 'jewelry.default.json';
const stoneIds = new Set(pick(readJson(join(root, 'src/data', stockFile)), 'stones').map((s) => s.id));
const designCodes = new Set(pick(readJson(join(root, 'src/data', jewelryFile)), 'jewelry').map((j) => j.code));

const list = existsSync(listFile) ? readJson(listFile) : {};
const [folder, flag] = process.argv.slice(2);
// Unknown options stop the script, so catalog pictures are never added as real photos.
if (flag && flag !== '--catalog') {
  console.error(`Unknown option ${flag}. Use --catalog for catalog pictures, or no option for real photos.`);
  process.exit(1);
}

if (folder) {
  const catalog = flag === '--catalog';
  let added = 0;
  for (const file of readdirSync(folder).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
    const id = parse(file).name.replace(/^(stone|jewelry)-/, '');
    const kind = stoneIds.has(id) ? 'stones' : designCodes.has(id) ? 'jewelry' : null;
    if (!kind) {
      console.warn(`Skipped ${file}: no stone or design with the code ${id}`);
      continue;
    }
    // Never let a catalog picture replace a real photo.
    if (catalog && list[`${kind}/${id}`] === 'photo') {
      console.warn(`Skipped ${file}: ${id} already has a real photo`);
      continue;
    }
    mkdirSync(join(outDir, kind), { recursive: true });
    const input = sharp(join(folder, file)).rotate();
    await input.clone().resize(1024, 1024, { fit: 'cover' }).webp({ quality: 80 }).toFile(join(outDir, kind, `${id}.webp`));
    await input.clone().resize(720, 720, { fit: 'cover' }).webp({ quality: 78 }).toFile(join(outDir, kind, `${id}-720.webp`));
    await input.clone().resize(480, 480, { fit: 'cover' }).webp({ quality: 76 }).toFile(join(outDir, kind, `${id}-480.webp`));
    list[`${kind}/${id}`] = catalog ? 'catalog' : 'photo';
    added++;
  }
  console.log(`Added ${added} ${catalog ? 'catalog pictures' : 'photos'}.`);
}

// Create any missing 720 px file from the 1024 px one.
for (const key of Object.keys(list)) {
  const big = join(outDir, `${key}.webp`);
  const mid = join(outDir, `${key}-720.webp`);
  if (existsSync(big) && !existsSync(mid)) await sharp(big).resize(720, 720, { fit: 'cover' }).webp({ quality: 78 }).toFile(mid);
}

// Keep only entries whose files exist.
const clean = {};
for (const key of Object.keys(list).sort()) {
  if (existsSync(join(outDir, `${key}.webp`)) && existsSync(join(outDir, `${key}-480.webp`)) && existsSync(join(outDir, `${key}-720.webp`))) clean[key] = list[key];
}
writeFileSync(listFile, `${JSON.stringify(clean, null, 1)}\n`);
console.log(`${Object.keys(clean).length} products have a picture (src/data/product-photos.json).`);
