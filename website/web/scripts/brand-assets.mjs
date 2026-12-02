// Draws the Seedlight logo from one set of measurements, then writes every logo file:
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

// The mark (redrawn 2 December 2026): "From seed to light."
// A diamond 100 units tall. In its base sits the seed, a small gold diamond that shares the
// bottom point. The stone rises up and out from it in two facets, parted by one vertical cut
// from the seed's tip to the top point. That cut reads three ways: the stone's facets, a sprout
// rising from the seed, and a beam of light running from the seed to the top.
// CVD laboratory-grown diamonds really do grow up from a seed plate.
const MARK = 100;
const GAP = 4; // width of the cuts
const SEED = 44; // the seed's height (and width), as a share of the mark
// Clear space around the logo is the seed's height: 44% of the mark.

const NAME = 'SEEDLIGHT';
const DESCRIPTOR = 'LABORATORY-GROWN DIAMONDS';
// Letter spacing, in em.
const NAME_TRACKING = 0.3;
const DESCRIPTOR_TRACKING = 0.16;

const n = (value) => String(Math.round(value * 100) / 100);

/**
 * The two facets and the seed, for a mark whose top-left corner is at (x, y).
 * `gap` is the cut width in the drawing's own units (the favicon uses a whole pixel).
 */
function markPaths(x, y, size, { gap = (GAP * size) / MARK, seed = (SEED * size) / MARK } = {}) {
  const cx = x + size / 2;
  const bottom = y + size;
  const h = gap / 2;
  // A diamond that shares the mark's bottom point, `s` tall and wide.
  const diamond = (s) => ({ top: [cx, bottom - s], right: [cx + s / 2, bottom - s / 2], left: [cx - s / 2, bottom - s / 2] });
  const outer = diamond(size);
  // The facets stop one cut short of the seed. The edges run at 45 degrees, so growing the
  // diamond by gap * sqrt(2) moves its upper edges out by exactly one cut width.
  const inner = diamond(seed + gap * Math.SQRT2);
  const p = ([px, py]) => `${n(px)} ${n(py)}`;
  // Each facet: its top beside the vertical cut, the outer corner, the inner corner, and the
  // inner top beside the cut. Moving h sideways along a 45-degree edge moves h down too.
  const facet = (side) => {
    const corner = side > 0 ? 'right' : 'left';
    return `M${p([cx + side * h, outer.top[1] + h])}L${p(outer[corner])}L${p(inner[corner])}L${p([cx + side * h, inner.top[1] + h])}Z`;
  };
  const s = diamond(seed);
  return {
    facets: facet(-1) + facet(1),
    seed: `M${p(s.top)}L${p(s.right)}L${p([cx, bottom])}L${p(s.left)}Z`,
  };
}

function mark(x, y, size, tone) {
  const { facets, seed } = markPaths(x, y, size);
  return `<path fill="${tone.facet}" d="${facets}"/><path fill="${tone.lit}" d="${seed}"/>`;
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
  const name = text(NAME, 300, 36, NAME_TRACKING);
  const descriptor = text(DESCRIPTOR, 400, 10.7, DESCRIPTOR_TRACKING);
  const x = MARK + 46;
  const width = x + Math.max(name.width, descriptor.width);
  const body = [
    mark(0, 0, MARK, tone),
    `<path fill="${tone.name}" d="${name.at(x, 50)}"/>`,
    `<rect fill="${tone.gold}" x="${n(x)}" y="62" width="34" height="1.2"/>`,
    descriptorPath(tone, descriptor.at(x, 86.5)),
  ].join('');
  return { width, height: MARK, body };
}

/** Primary logo: mark on top, then name, a thin gold line and the descriptor, centred. */
function stacked(toneName) {
  const tone = TONES[toneName];
  const name = text(NAME, 300, 24, NAME_TRACKING);
  const descriptor = text(DESCRIPTOR, 400, 6.2, DESCRIPTOR_TRACKING);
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
 * Browser tab icon, drawn on a 16 px grid. The mark is centred on x = 7.5, so the one-pixel
 * vertical cut fills pixel column 7 exactly, sharp at 16 px and at 32 px. The seed is a little
 * larger than in the logo so it still reads as a gold diamond at 16 px. With a dark browser
 * theme it switches to the reversed colours.
 */
function favicon() {
  const { facets, seed } = markPaths(0.5, 0.5, 14, { gap: 1, seed: 6.6 });
  const light = TONES.light;
  const dark = TONES.reversed;
  const style = `<style>.f{fill:${light.facet}}.g{fill:${light.lit}}@media (prefers-color-scheme:dark){.f{fill:${dark.facet}}.g{fill:${dark.lit}}}</style>`;
  return svg(16, 16, `${style}<path class="f" d="${facets}"/><path class="g" d="${seed}"/>`);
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
    write(join(root, 'brand', 'logo', `seedlight-${kind}${suffix}.svg`), svg(art.width, art.height, art.body));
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
await png(join(root, 'brand', 'exports', 'seedlight-profile-1080.png'), canvas(1080, 1080, markOnly('light'), 520, IVORY), { opaque: true });
