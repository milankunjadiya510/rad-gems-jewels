// Draws the RAD Gems & Jewels logo from one set of measurements, then writes every logo file:
//   brand/logo/      SVG masters (text converted to paths), light and reversed
//   brand/exports/   profile picture for WhatsApp Business, Instagram and LinkedIn
//   public/          favicon, app icon, logo PNG for structured data, share image
//   src/assets/brand/ the lockups the Logo component inlines
// Usage: npm run brand-assets
// Letters are Jost outlines stored in brand-glyphs.json, so no font is needed to draw the logo.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, '..');
const root = join(web, '..', '..');
const font = JSON.parse(readFileSync(join(here, 'brand-glyphs.json'), 'utf8'));

// Brand colours (brand guide).
const INK = '#0E1116';
const IVORY = '#F6F3EC';
const SEED_GOLD = '#A57A2F';
const LIGHT_GOLD = '#D9B877';
const SLATE = '#5B616B';

// Light version for light backgrounds; reversed for dark ones (gold becomes Light Gold).
const TONES = {
  light: { facet: INK, lit: SEED_GOLD, name: INK, gold: SEED_GOLD, descriptor: SLATE, descriptorOpacity: 1 },
  reversed: { facet: IVORY, lit: LIGHT_GOLD, name: IVORY, gold: LIGHT_GOLD, descriptor: IVORY, descriptorOpacity: 0.72 },
};

// The mark: a brilliant-cut stone, 100 units square. The crown (top) carries the initials
// RAD, cut out of it so the background shows through. A gold band is the girdle, the stone's
// widest edge. The pavilion (bottom) narrows to the point, with three facet cuts that meet
// near it. Cuts and letters are holes, not painted lines, so the mark works on any background.
const MARK = 100;
const CROWN = { top: 6, girdle: 34, table: [27, 73] }; // the table is the crown's flat top
const BAND = [34.9, 38.1]; // the gold girdle band
const PAVILION = { top: 39, point: 98 };
const CUT = 1.6; // width of the facet cuts
// Clear space around the logo: a third of the mark's height.

const NAME = 'RAD GEMS & JEWELS';
const INITIALS = 'RAD';
const DESCRIPTOR = 'LABORATORY-GROWN DIAMONDS';
// Letter spacing, in em.
const NAME_TRACKING = 0.14;
const DESCRIPTOR_TRACKING = 0.16;

const n = (value) => String(Math.round(value * 100) / 100);

/** The crown (with the initials cut out), the girdle band and the pavilion (with its cuts). */
function markPaths({ initials = true } = {}) {
  const [l, r] = CROWN.table;
  let crown = `M${l} ${CROWN.top}L${r} ${CROWN.top}L${MARK - 2} ${CROWN.girdle}L2 ${CROWN.girdle}Z`;
  if (initials) {
    const t = text(INITIALS, 400, 14, 0.14);
    crown += t.at(MARK / 2 - t.width / 2, 27);
  }
  const band = `M2 ${BAND[0]}L${MARK - 2} ${BAND[0]}L${MARK - 2} ${BAND[1]}L2 ${BAND[1]}Z`;
  const cx = MARK / 2;
  let pavilion = `M2 ${PAVILION.top}L${MARK - 2} ${PAVILION.top}L${cx} ${PAVILION.point}Z`;
  // Three cuts from the girdle toward the point. Each tapers to nothing just short of the
  // point, so they never overlap (an overlap would fill in again under the even-odd rule).
  const h = CUT / 2;
  const end = PAVILION.point - 6;
  for (const x of [28, 50, 72]) {
    const tip = cx + ((x - cx) * (PAVILION.point - end)) / (PAVILION.point - PAVILION.top);
    pavilion += `M${n(x - h)} ${PAVILION.top}L${n(x + h)} ${PAVILION.top}L${n(tip)} ${end}Z`;
  }
  return { crown, band, pavilion };
}

function mark(x, y, size, tone) {
  const { crown, band, pavilion } = markPaths();
  const k = size / MARK;
  const body =
    `<path fill="${tone.facet}" fill-rule="evenodd" d="${crown}"/>` +
    `<path fill="${tone.lit}" d="${band}"/>` +
    `<path fill="${tone.facet}" fill-rule="evenodd" d="${pavilion}"/>`;
  return x || y || k !== 1 ? `<g transform="translate(${n(x)} ${n(y)})${k !== 1 ? ` scale(${n(k)})` : ''}">${body}</g>` : body;
}

/**
 * Moves and scales a glyph outline (font units, y down) into place. Writes relative
 * commands in tenths of a unit, which keeps the inlined logo small.
 */
function placeGlyph(d, dx, dy, k) {
  const tokens = d.match(/[MLQCZ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const num = (tenths) => {
    const text = String(tenths / 10).replace(/^(-?)0\./, '$1.');
    return text;
  };
  let out = '';
  let px = 0;
  let py = 0; // current point, in tenths
  let sx = 0;
  let sy = 0; // start of the current outline
  let cmd = '';
  let args = [];
  const arity = { M: 2, L: 2, Q: 4, C: 6, Z: 0 };
  const flush = () => {
    const rel = [];
    for (let j = 0; j < args.length; j += 2) {
      const x = Math.round((args[j] * k + dx) * 10);
      const y = Math.round((args[j + 1] * k + dy) * 10);
      rel.push(x - px, y - py);
      if (j + 2 === args.length) {
        px = x;
        py = y;
      }
    }
    if (cmd === 'M') {
      sx = px;
      sy = py;
    }
    let part = cmd.toLowerCase();
    rel.forEach((v, j) => {
      const text = num(v);
      part += j === 0 || text.startsWith('-') ? text : ` ${text}`;
    });
    out += part;
  };
  for (const token of tokens) {
    if (/[A-Z]/.test(token)) {
      if (token === 'Z') {
        out += 'z';
        px = sx;
        py = sy;
        continue;
      }
      cmd = token;
      args = [];
      continue;
    }
    args.push(Number(token));
    if (args.length === arity[cmd]) {
      flush();
      args = [];
    }
  }
  // Start each glyph with an absolute move, so glyphs can be joined in one path.
  return out.replace(/^m(-?[\d.]+)(?: |(?=-))(-?[\d.]+)/, (_, x, y) => `M${num(Math.round(Number(x) * 10))} ${num(Math.round(Number(y) * 10))}`);
}

/** Text as one path. `cap` is the height of a capital letter in logo units. */
function text(str, weight, cap, tracking) {
  const glyphs = font.weights[weight];
  const k = cap / font.capHeight;
  const chars = [...str];
  const first = glyphs[chars[0]];
  const last = glyphs[chars[chars.length - 1]];
  let advance = 0;
  chars.forEach((ch, i) => {
    advance += glyphs[ch].advance + (i < chars.length - 1 ? tracking * font.unitsPerEm : 0);
  });
  // Width of the ink, from the left edge of the first letter to the right edge of the last.
  const width = (advance - last.advance + last.xMax - first.xMin) * k;
  const at = (x, baseline) => {
    let pen = x - first.xMin * k;
    let d = '';
    for (const ch of chars) {
      if (glyphs[ch].d) d += placeGlyph(glyphs[ch].d, pen, baseline, k);
      pen += (glyphs[ch].advance + tracking * font.unitsPerEm) * k;
    }
    return d;
  };
  return { width, at };
}

const svg = (width, height, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(width)} ${n(height)}"${extra}>${body}</svg>\n`;

const descriptorPath = (tone, d) =>
  `<path fill="${tone.descriptor}"${tone.descriptorOpacity < 1 ? ` fill-opacity="${tone.descriptorOpacity}"` : ''} d="${d}"/>`;

/** Mark on the left; name, a short gold line and the descriptor to its right, centred on the mark. */
function horizontal(toneName) {
  const tone = TONES[toneName];
  const name = text(NAME, 300, 30, NAME_TRACKING);
  const descriptor = text(DESCRIPTOR, 400, 10.7, DESCRIPTOR_TRACKING);
  const x = MARK + 46;
  const width = x + Math.max(name.width, descriptor.width);
  const body = [
    mark(0, 0, MARK, tone),
    `<path fill="${tone.name}" d="${name.at(x, 47)}"/>`,
    `<rect fill="${tone.gold}" x="${n(x)}" y="60" width="34" height="1.2"/>`,
    descriptorPath(tone, descriptor.at(x, 86.5)),
  ].join('');
  return { width, height: MARK, body };
}

/** Primary logo: mark on top, then name, a thin gold line and the descriptor, centred. */
function stacked(toneName) {
  const tone = TONES[toneName];
  const name = text(NAME, 300, 18, NAME_TRACKING);
  const descriptor = text(DESCRIPTOR, 400, 7, DESCRIPTOR_TRACKING);
  const width = Math.max(name.width, descriptor.width, MARK);
  const mid = width / 2;
  const rule = 29;
  const body = [
    mark(mid - MARK / 2, 0, MARK, tone),
    `<path fill="${tone.name}" d="${name.at(mid - name.width / 2, 164)}"/>`,
    `<rect fill="${tone.gold}" x="${n(mid - rule / 2)}" y="180.5" width="${rule}" height="0.9"/>`,
    descriptorPath(tone, descriptor.at(mid - descriptor.width / 2, 203)),
  ].join('');
  return { width, height: 203.5, body };
}

const markOnly = (toneName) => ({ width: MARK, height: MARK, body: mark(0, 0, MARK, TONES[toneName]) });

/** Places a drawing, scaled to `size` wide, in the centre of a canvas. */
function canvas(w, h, art, artWidth, background) {
  const k = artWidth / art.width;
  const x = (w - art.width * k) / 2;
  const y = (h - art.height * k) / 2;
  const bg = background ? `<rect width="${w}" height="${h}" fill="${background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg}<g transform="translate(${n(x)} ${n(y)}) scale(${k})">${art.body}</g></svg>`;
}

/**
 * Browser tab icon, drawn on a 16 px grid so every edge is sharp at 16 and 32 px: the crown,
 * a one-pixel gold girdle and the pavilion, with a pixel of space between them. The initials
 * are left out, because they cannot be read at this size. With a dark browser theme it
 * switches to the reversed colours.
 */
function favicon() {
  const crown = 'M4 1L12 1L16 5L0 5Z';
  const band = 'M0 6L16 6L16 7L0 7Z';
  const pavilion = 'M0 8L16 8L8 16Z';
  const light = TONES.light;
  const dark = TONES.reversed;
  const style = `<style>.f{fill:${light.facet}}.g{fill:${light.lit}}@media (prefers-color-scheme:dark){.f{fill:${dark.facet}}.g{fill:${dark.lit}}}</style>`;
  return svg(16, 16, `${style}<path class="f" d="${crown + pavilion}"/><path class="g" d="${band}"/>`);
}

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  const size = typeof content === 'string' ? Buffer.byteLength(content) : content.length;
  console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${path.slice(root.length + 1)}`);
}

async function png(path, svgText, { opaque = false } = {}) {
  let image = sharp(Buffer.from(svgText));
  if (opaque) image = image.removeAlpha();
  write(path, await image.png({ compressionLevel: 9 }).toBuffer());
}

const drawings = {
  mark: markOnly,
  horizontal,
  stacked,
};

// SVG masters.
for (const [kind, draw] of Object.entries(drawings)) {
  for (const tone of ['light', 'reversed']) {
    const art = draw(tone);
    const suffix = tone === 'reversed' ? '-reversed' : '';
    write(join(root, 'brand', 'logo', `rad-gems-${kind}${suffix}.svg`), svg(art.width, art.height, art.body));
  }
}

// Lockups for the Logo component (inlined in the header and footer).
for (const tone of ['light', 'reversed']) {
  const art = horizontal(tone);
  const suffix = tone === 'reversed' ? '-reversed' : '';
  write(join(web, 'src', 'assets', 'brand', `logo-horizontal${suffix}.svg`), svg(art.width, art.height, art.body));
}

// Site icons and images.
write(join(web, 'public', 'favicon.svg'), favicon());
// App icon: full square, because iOS and Android round the corners themselves.
await png(join(web, 'public', 'apple-touch-icon.png'), canvas(180, 180, markOnly('reversed'), 92, INK), { opaque: true });
// Organization logo for search engines: transparent, so it sits on any light background.
await png(join(web, 'public', 'logo-512.png'), canvas(512, 512, stacked('light'), 412));
// Share image (og:image). The logo stays inside the centre square, which WhatsApp may crop to.
await png(join(web, 'public', 'og-image.png'), canvas(1200, 630, stacked('light'), 460, IVORY), { opaque: true });
// Profile picture: the mark fits well inside the circle that social networks crop to.
await png(join(root, 'brand', 'exports', 'rad-gems-profile-1080.png'), canvas(1080, 1080, markOnly('light'), 520, IVORY), { opaque: true });
