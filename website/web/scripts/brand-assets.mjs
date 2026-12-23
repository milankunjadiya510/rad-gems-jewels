// Writes the logo files, site icons, share image and visiting card. Usage: npm run brand-assets
// Letters are font outlines from brand-glyphs.json, so no font is needed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, '..');
const root = join(web, '..', '..');
const glyphFile = JSON.parse(readFileSync(join(here, 'brand-glyphs.json'), 'utf8'));
const SERIF = { glyphs: glyphFile.display.styles.light, unitsPerEm: glyphFile.display.unitsPerEm, capHeight: glyphFile.display.capHeight };
const SERIF_ITALIC = { ...SERIF, glyphs: glyphFile.display.styles.italic };
const SANS = { glyphs: glyphFile.weights[400], unitsPerEm: glyphFile.unitsPerEm, capHeight: glyphFile.capHeight };

// Champagne is deeper on light backgrounds and paler on dark ones, so it reads on both.
const CHARCOAL = '#1A1D22';
const IVORY = '#F6F3EC';
const CHAMPAGNE = '#A8854A';
const CHAMPAGNE_LIGHT = '#D6BC8B';
const SLATE = '#5B616B';
const INK = '#0E1116'; // the site's darkest background, for the app icon

const TONES = {
  light: { seal: CHAMPAGNE, letters: CHARCOAL, name: CHARCOAL, gold: CHAMPAGNE, descriptor: SLATE, descriptorOpacity: 1 },
  reversed: { seal: CHAMPAGNE_LIGHT, letters: IVORY, name: IVORY, gold: CHAMPAGNE_LIGHT, descriptor: IVORY, descriptorOpacity: 0.7 },
};

// The seal, 100 units square: an asscher step cut seen from above.
const SEAL = 100;
const CORNER = 25; // length of each cut corner along the sides
const GIRDLE = [0, 3]; // outer band: from the edge, inward
const STEP = [6.6, 7.5]; // the step
const TABLE = [11, 12.2]; // the table, which holds the monogram
const FACET = 0.9; // width of a corner facet line
const MONO_WIDTH = 52; // the RAD cipher's width inside the seal

const NAME = ['RAD GEMS ', '&', ' JEWELS'];
const DESCRIPTOR = 'LABORATORY-GROWN DIAMONDS';
const NAME_TRACKING = 0.085;
const DESCRIPTOR_TRACKING = 0.2;
// A hairline outline in the letter color, so the light serif name holds up at header size.
const NAME_WEIGHT = 0.7;

const n = (value) => String(Math.round(value * 100) / 100);

/** Places a glyph outline (font units, y down) as relative commands in tenths, to keep it small. */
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


/** Text as one path; `cap` is the capital height in logo units. */
function text(str, face, cap, tracking) {
  const { glyphs } = face;
  const k = cap / face.capHeight;
  const chars = [...str];
  const firstInk = chars.find((ch) => glyphs[ch].d) ?? chars[0];
  const first = glyphs[firstInk];
  const lead = chars.indexOf(firstInk);
  const last = glyphs[chars[chars.length - 1]];
  let advance = 0;
  chars.forEach((ch, i) => {
    advance += glyphs[ch].advance + (i < chars.length - 1 ? tracking * face.unitsPerEm : 0);
  });
  let leadAdvance = 0;
  for (let i = 0; i < lead; i++) leadAdvance += glyphs[chars[i]].advance + tracking * face.unitsPerEm;
  const width = (advance - leadAdvance - first.xMin - last.advance + (last.d ? last.xMax : last.advance)) * k;
  const fullAdvance = advance * k;
  const at = (x, baseline) => {
    let pen = x - (leadAdvance + first.xMin) * k;
    let d = '';
    for (const ch of chars) {
      if (glyphs[ch].d) d += placeGlyph(glyphs[ch].d, pen, baseline, k);
      pen += (glyphs[ch].advance + tracking * face.unitsPerEm) * k;
    }
    return d;
  };
  const penAfter = (x) => x - (leadAdvance + first.xMin) * k + fullAdvance + tracking * face.unitsPerEm * k;
  return { width, at, penAfter, k };
}

/** The eight corners of an octagon inset `t` from the edge (corners cut at 45°), clockwise. */
function octagonPoints(t, size = SEAL, corner = CORNER) {
  const c = corner - t * (2 - Math.SQRT2);
  const a = t;
  const b = size - t;
  return [
    [a + c, a], [b - c, a], [b, a + c], [b, b - c],
    [b - c, b], [a + c, b], [a, b - c], [a, a + c],
  ];
}

const polygon = (pts) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
const octagon = (t, size = SEAL, corner = CORNER) => polygon(octagonPoints(t, size, corner));

function bar([x1, y1], [x2, y2], w) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ox = (-(y2 - y1) / len) * (w / 2);
  const oy = ((x2 - x1) / len) * (w / 2);
  return polygon([[x1 + ox, y1 + oy], [x2 + ox, y2 + oy], [x2 - ox, y2 - oy], [x1 - ox, y1 - oy]]);
}

/** Girdle, step and table as even-odd rings, plus a facet line at each corner. */
function sealLines() {
  const rings = [GIRDLE, STEP, TABLE].map(([a, b]) => octagon(a) + octagon(b)).join('');
  const from = octagonPoints(GIRDLE[1] - 0.3);
  const to = octagonPoints(TABLE[0] + 0.3);
  const facets = from.map((p, i) => bar(p, to[i], FACET)).join('');
  return { rings, facets };
}

/** RAD cipher on a 40-unit cap height; counters run anticlockwise for the non-zero fill rule. */
const CIPHER = (() => {
  const T = 5.8; // stem
  const t = 1.45; // hairline
  const sh = 1.3; // serif thickness
  const parts = [];
  // R: stem, serifs, bowl and leg.
  parts.push(polygon([[9.4 - T, 0], [9.4, 0], [9.4, 40], [9.4 - T, 40]]));
  parts.push(polygon([[0.8, 0], [12, 0], [12, sh], [0.8, sh]]));
  parts.push(polygon([[0.8, 40 - sh], [12.4, 40 - sh], [12.4, 40], [0.8, 40]]));
  parts.push(
    `M9.4 0H15.6C22.9 0 26.2 4.7 26.2 10.3C26.2 15.9 22.9 20.6 15.6 20.6H9.4Z` +
      `M9.4 ${t}V${20.6 - t}H15.2C18.8 ${20.6 - t} 20.3 16.4 20.3 10.3C20.3 4.2 18.8 ${t} 15.2 ${t}Z`,
  );
  parts.push(polygon([[13.6, 19.2], [20.2, 19.2], [31.2, 40], [24.4, 40]]));
  // A: hairline up to the apex, thick stroke down to the D's foot.
  const apex = [40.4, -1.2];
  const footL = [28.4, 40];
  const footR = [54.4, 40];
  const thickL = [footR[0] - T, 40];
  const slope = (apex[0] - footR[0]) / (apex[1] - footR[1]); // dx per dy along the thick stroke
  const thinIn = [footL[0] + t * 1.15, 40];
  const thinSlope = (apex[0] - footL[0]) / (apex[1] - footL[1]);
  // Top of the counter, where the two inner edges meet.
  const yMeet = 40 + (thinIn[0] - thickL[0]) / (slope - thinSlope);
  const xMeet = thickL[0] + slope * (yMeet - 40);
  parts.push(polygon([footL, apex, footR, thickL, [xMeet, yMeet], thinIn]));
  // Crossbar, below the middle as in a Roman A.
  const yBar = 27.4;
  const xa = thinIn[0] + thinSlope * (yBar - 40) - 0.3;
  const xb = thickL[0] + slope * (yBar - 40) + 0.3;
  parts.push(polygon([[xa, yBar], [xb, yBar], [xb, yBar + t], [xa, yBar + t]]));
  // D: stem from the shared foot, serif and bowl.
  parts.push(polygon([[footR[0] - T, 0], [footR[0], 0], [footR[0], 40], [footR[0] - T, 40]]));
  parts.push(polygon([[footR[0] - T - 2.6, 0], [footR[0], 0], [footR[0], sh], [footR[0] - T - 2.6, sh]]));
  const s = footR[0];
  parts.push(
    `M${s} 0H${s + 4}C${s + 16.6} 0 ${s + 23.6} 8.6 ${s + 23.6} 20C${s + 23.6} 31.4 ${s + 16.6} 40 ${s + 4} 40H${s}Z` +
      `M${s} ${t}V${40 - t}H${s + 3.8}C${s + 12.2} ${40 - t} ${s + 16.8} 31.6 ${s + 16.8} 20C${s + 16.8} 8.4 ${s + 12.2} ${t} ${s + 3.8} ${t}Z`,
  );
  return { d: parts.join(''), width: s + 23.6 - 0.8, left: 0.8, top: apex[1], height: 40 - apex[1] };
})();

function cipher(cx, cy, width) {
  const k = width / CIPHER.width;
  const x = cx - (CIPHER.left + CIPHER.width / 2) * k;
  const y = cy - (CIPHER.top + CIPHER.height / 2) * k;
  return { transform: `translate(${n(x)} ${n(y)}) scale(${Math.round(k * 10000) / 10000})`, d: CIPHER.d };
}

function seal(x, y, size, tone) {
  const k = size / SEAL;
  const { rings, facets } = sealLines();
  const c = cipher(SEAL / 2, SEAL / 2, MONO_WIDTH);
  const body =
    `<path fill="${tone.seal}" fill-rule="evenodd" d="${rings}"/>` +
    `<path fill="${tone.seal}" d="${facets}"/>` +
    `<path fill="${tone.letters}" transform="${c.transform}" d="${c.d}"/>`;
  return x || y || k !== 1 ? `<g transform="translate(${n(x)} ${n(y)})${k !== 1 ? ` scale(${n(k)})` : ''}">${body}</g>` : body;
}

const svg = (width, height, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(width)} ${n(height)}"${extra}>${body}</svg>\n`;

const descriptorPath = (tone, d) =>
  `<path fill="${tone.descriptor}"${tone.descriptorOpacity < 1 ? ` fill-opacity="${tone.descriptorOpacity}"` : ''} d="${d}"/>`;

function nameLine(tone, x, baseline, cap) {
  const [before, amp, after] = NAME;
  const a = text(before, SERIF, cap, NAME_TRACKING);
  const b = text(amp, SERIF_ITALIC, cap * 1.12, 0);
  const c = text(after, SERIF, cap, NAME_TRACKING);
  const xb = a.penAfter(x); // after the space that ends "RAD GEMS "
  const xc = b.penAfter(xb) + leadSpace(after, cap);
  return {
    width: xc + c.width - x,
    body:
      `<path fill="${tone.name}" stroke="${tone.name}" stroke-width="${n(NAME_WEIGHT * cap / 27)}" stroke-linejoin="round" d="${a.at(x, baseline)}${c.at(xc, baseline)}"/>` +
      `<path fill="${tone.gold}" stroke="${tone.gold}" stroke-width="${n(NAME_WEIGHT * cap / 27)}" stroke-linejoin="round" d="${b.at(xb, baseline)}"/>`,
  };
}
/** Width of the spaces before the first letter of `str` (text() measures from the first ink). */
function leadSpace(str, cap) {
  const k = cap / SERIF.capHeight;
  let w = 0;
  for (const ch of str) {
    if (ch !== ' ') break;
    w += (SERIF.glyphs[' '].advance + NAME_TRACKING * SERIF.unitsPerEm) * k;
  }
  return w;
}

function horizontal(toneName) {
  const tone = TONES[toneName];
  const x = SEAL + 30;
  const name = nameLine(tone, x, 50, 27);
  const descriptor = text(DESCRIPTOR, SANS, 10.4, DESCRIPTOR_TRACKING);
  const width = x + Math.max(name.width, descriptor.width);
  const body = [
    seal(0, 0, SEAL, tone),
    name.body,
    `<rect fill="${tone.gold}" x="${n(x)}" y="64" width="30" height="1.1"/>`,
    descriptorPath(tone, descriptor.at(x, 83.4)),
  ].join('');
  return { width, height: SEAL, body };
}

function stacked(toneName) {
  const tone = TONES[toneName];
  const probe = nameLine(tone, 0, 0, 19);
  const descriptor = text(DESCRIPTOR, SANS, 6.6, DESCRIPTOR_TRACKING);
  const width = Math.max(probe.width, descriptor.width, SEAL);
  const mid = width / 2;
  const name = nameLine(tone, mid - probe.width / 2, 150, 19);
  const rule = 26;
  const body = [
    seal(mid - SEAL / 2, 0, SEAL, tone),
    name.body,
    `<rect fill="${tone.gold}" x="${n(mid - rule / 2)}" y="164" width="${rule}" height="0.9"/>`,
    descriptorPath(tone, descriptor.at(mid - descriptor.width / 2, 184)),
  ].join('');
  return { width, height: 184.5, body };
}

/** Seal and name without the descriptor, for small places such as the header. */
function signature(toneName) {
  const tone = TONES[toneName];
  const x = SEAL + 26;
  const cap = 30;
  const name = nameLine(tone, x, SEAL / 2 + cap / 2, cap);
  return { width: x + name.width, height: SEAL, body: seal(0, 0, SEAL, tone) + name.body };
}

const sealOnly = (toneName) => ({ width: SEAL, height: SEAL, body: seal(0, 0, SEAL, TONES[toneName]) });

function canvas(w, h, art, artWidth, background) {
  const k = artWidth / art.width;
  const x = (w - art.width * k) / 2;
  const y = (h - art.height * k) / 2;
  const bg = background ? `<rect width="${w}" height="${h}" fill="${background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg}<g transform="translate(${n(x)} ${n(y)}) scale(${k})">${art.body}</g></svg>`;
}

/** Tab icon without the step lines, so it stays clear at 16 px. */
function favicon() {
  const size = 32;
  const c = cipher(size / 2, size / 2 + 0.2, 24.5);
  return svg(
    size,
    size,
    `<path fill="${CHAMPAGNE}" d="${octagon(0, size, size * CORNER / SEAL)}"/>` +
      `<path fill="${CHARCOAL}" stroke="${CHARCOAL}" stroke-width="${n(0.35 / (24.5 / CIPHER.width))}" stroke-linejoin="round" transform="${c.transform}" d="${c.d}"/>`,
  );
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
  mark: sealOnly,
  horizontal,
  signature,
  stacked,
};

for (const [kind, draw] of Object.entries(drawings)) {
  for (const tone of ['light', 'reversed']) {
    const art = draw(tone);
    const suffix = tone === 'reversed' ? '-reversed' : '';
    write(join(root, 'brand', 'logo', `rad-gems-${kind}${suffix}.svg`), svg(art.width, art.height, art.body));
  }
}

// Lockups the Logo component inlines.
for (const [kind, draw] of [['horizontal', horizontal], ['signature', signature]]) {
  for (const tone of ['light', 'reversed']) {
    const art = draw(tone);
    const suffix = tone === 'reversed' ? '-reversed' : '';
    write(join(web, 'src', 'assets', 'brand', `logo-${kind}${suffix}.svg`), svg(art.width, art.height, art.body));
  }
}

const fav = favicon();
write(join(web, 'public', 'favicon.svg'), fav);
// App icon: full square, because iOS and Android round the corners themselves.
await png(join(web, 'public', 'apple-touch-icon.png'), canvas(180, 180, sealOnly('reversed'), 112, INK), { opaque: true });
// Transparent, so it sits on any light background.
await png(join(web, 'public', 'logo-512.png'), canvas(512, 512, stacked('light'), 420));
// Share image: logo stays inside the center square, which WhatsApp may crop to.
await png(join(web, 'public', 'og-image.png'), canvas(1200, 630, stacked('light'), 470, IVORY), { opaque: true });
// Profile picture: the seal fits inside the circle social networks crop to.
await png(join(root, 'brand', 'exports', 'rad-gems-profile-1080.png'), canvas(1080, 1080, sealOnly('light'), 560, IVORY), { opaque: true });

// Visiting card in mm, 3 mm bleed; frame 4 mm and text at least 6 mm inside the trim.
const CARD = { w: 88.9, h: 50.8, bleed: 3 };
const CARD_NAME = 'Milan Kunjadiya';
/** Matches the GST trade name, so the card agrees with official forms. */
const CARD_ROLE = 'RAD Exports';
const CARD_CONTACTS = [
  ['phone', '+91 87581 50553'],
  ['email', 'hello@radgemsjewels.com'],
  ['web', 'radgemsjewels.com'],
];
const CARD_ADDRESS = ['B-59, Ashwin Society 3, Varachha,', 'Surat 395006, Gujarat, India'];
/** From the GST registration certificate (REG-06), trade name RAD Exports. */
const GSTIN = '24GXIPD0275H1ZM';
const CARD_FRAME = { inset: 4, corner: 2.2, weight: 0.16 };

function cardSvg(body, background) {
  const W = CARD.w + 2 * CARD.bleed;
  const H = CARD.h + 2 * CARD.bleed;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}mm" height="${n(H)}mm" viewBox="0 0 ${n(W)} ${n(H)}"><rect width="${n(W)}" height="${n(H)}" fill="${background}"/><g transform="translate(${CARD.bleed} ${CARD.bleed})">${body}</g></svg>\n`;
}

/** Text in mm, drawn at 10x and scaled down: outlines are in tenths and 0.1 mm is too coarse. */
function cardText(str, face, cap, tracking, x, baseline, fill, align = 'left') {
  const t = text(str, face, cap * 10, tracking);
  const left = align === 'center' ? x * 10 - t.width / 2 : x * 10;
  return `<path transform="scale(.1)" fill="${fill}" d="${t.at(left, baseline * 10)}"/>`;
}

const placeArt = (art, x, y, width) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(width / art.width)})">${art.body}</g>`;

function cardFrame(color) {
  const { inset, corner, weight } = CARD_FRAME;
  const ring = (t) => {
    const a = inset + t;
    const c = corner - t * (2 - Math.SQRT2);
    const r = CARD.w - a;
    const b = CARD.h - a;
    return polygon([[a + c, a], [r - c, a], [r, a + c], [r, b - c], [r - c, b], [a + c, b], [a, b - c], [a, a + c]]);
  };
  return `<path fill="${color}" fill-rule="evenodd" d="${ring(0)}${ring(weight)}"/>`;
}

/** Seal over the GST trade name, for cards that carry the registered name (HKTDC). */
function exportsStacked(toneName) {
  const tone = TONES[toneName];
  const cap = 19;
  const word = text('RAD EXPORTS', SERIF, cap, NAME_TRACKING);
  const descriptor = text(DESCRIPTOR, SANS, 6.6, DESCRIPTOR_TRACKING);
  const width = Math.max(word.width, descriptor.width, SEAL);
  const mid = width / 2;
  const rule = 26;
  const body = [
    seal(mid - SEAL / 2, 0, SEAL, tone),
    `<path fill="${tone.name}" stroke="${tone.name}" stroke-width="${n(NAME_WEIGHT * cap / 27)}" stroke-linejoin="round" d="${word.at(mid - word.width / 2, 150)}"/>`,
    `<rect fill="${tone.gold}" x="${n(mid - rule / 2)}" y="164" width="${rule}" height="0.9"/>`,
    descriptorPath(tone, descriptor.at(mid - descriptor.width / 2, 184)),
  ].join('');
  return { width, height: 184.5, body };
}

function cardFront(art = stacked('reversed'), width = 40) {
  const height = (art.height * width) / art.width;
  return cardSvg(cardFrame(CHAMPAGNE_LIGHT) + placeArt(art, CARD.w / 2 - width / 2, CARD.h / 2 - height / 2 - 0.4, width), CHARCOAL);
}

/** Line icons on a 24-unit grid, stroked in gold. */
const CARD_ICONS = {
  phone: '<rect x="6.5" y="2" width="11" height="20" rx="2.2"/><path d="M10.5 18.2h3"/>',
  email: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6.5 9 6.5 9-6.5"/>',
  web: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  doc: '<path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14 2.5V7h5M9 12h7M9 15.5h7M9 19h4"/>',
  pin: '<path d="M12 21.5s-7-6.4-7-11.6a7 7 0 0 1 14 0c0 5.2-7 11.6-7 11.6z"/><circle cx="12" cy="9.9" r="2.5"/>',
};
const cardIcon = (name, x, centerY, size) =>
  `<g transform="translate(${n(x)} ${n(centerY - size / 2)}) scale(${n(size / 24)})" fill="none" stroke="${CHAMPAGNE}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${CARD_ICONS[name]}</g>`;

/** Round brilliant seen from above, in thin facet lines. */
function brilliantLines(cx, cy, r) {
  const at = (radius, deg) => [n(cx + radius * Math.cos((deg * Math.PI) / 180)), n(cy + radius * Math.sin((deg * Math.PI) / 180))];
  const table = (i) => at(0.52 * r, i * 45 - 67.5);
  const star = (i) => at(0.78 * r, i * 45 - 45);
  const girdle = (j) => at(r, j * 22.5 - 67.5);
  const seg = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  let d = '';
  for (let i = 0; i < 8; i++) {
    d += seg(table(i), table(i + 1)) + seg(table(i), star(i)) + seg(star(i), table(i + 1)) + seg(table(i), girdle(2 * i));
    d += seg(star(i), girdle(2 * i)) + seg(star(i), girdle(2 * i + 1)) + seg(star(i), girdle(2 * i + 2));
  }
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/><path d="${d}"/>`;
}

/** With `gstin`, a GSTIN row joins the block and the layout is set tighter to make room. */
function cardBack(role = CARD_ROLE, gstin = '') {
  const mid = CARD.w / 2;
  const L = gstin
    ? { seal: 6.5, sealSize: 6.6, name: 19.3, role: 22.7, rule: 24.2, block: 28.2, contactStep: 2.7, addressStep: 2.2, group: 3.3 }
    : { seal: 7.4, sealSize: 7.2, name: 21.6, role: 25.1, rule: 26.7, block: 30.8, contactStep: 2.8, addressStep: 2.25, group: 3.4 };
  // A faint diamond tucked into the bottom-right corner, clear of the text; print a proof first.
  const corner = `<g fill="none" stroke="${CHAMPAGNE}" stroke-width="0.13" stroke-opacity="0.17" stroke-linejoin="round">${brilliantLines(CARD.w - 0.5, CARD.h - 0.5, 22)}</g>`;
  const parts = [corner, cardFrame(CHAMPAGNE), seal(mid - L.sealSize / 2, L.seal, L.sealSize, TONES.light)];
  parts.push(cardText(CARD_NAME, SERIF, 2.9, 0.03, mid, L.name, CHARCOAL, 'center'));
  parts.push(cardText(role.toUpperCase(), SANS, 1.15, 0.12, mid, L.role, SLATE, 'center'));
  parts.push(`<rect fill="${CHAMPAGNE}" x="${n(mid - 4)}" y="${n(L.rule)}" width="8" height="0.16"/>`);

  // Icon column plus text, left-aligned as one block that is centered on the card.
  const icon = 2.1;
  const gap = 1.5;
  const contact = { cap: 1.5, tracking: 0.03 };
  const address = { cap: 1.25, tracking: 0.07 };
  const lines = CARD_ADDRESS.map((line) => line.toUpperCase());
  const label = 'GSTIN';
  const labelWidth = text(label, SANS, address.cap * 10, address.tracking).width / 10;
  const labelGap = 1.2;
  const widths = [
    ...CARD_CONTACTS.map(([, line]) => text(line, SANS, contact.cap * 10, contact.tracking).width / 10),
    ...lines.map((line) => text(line, SANS, address.cap * 10, address.tracking).width / 10),
  ];
  if (gstin) widths.push(labelWidth + labelGap + text(gstin, SANS, address.cap * 10, address.tracking).width / 10);
  const left = mid - (icon + gap + Math.max(...widths)) / 2;
  const textX = left + icon + gap;
  let y = L.block;
  CARD_CONTACTS.forEach(([name, line], i) => {
    if (i) y += L.contactStep;
    parts.push(cardIcon(name, left, y - contact.cap / 2, icon));
    parts.push(cardText(line, SANS, contact.cap, contact.tracking, textX, y, CHARCOAL));
  });
  y += L.group;
  parts.push(cardIcon('pin', left, y - address.cap / 2, icon));
  lines.forEach((line, i) => {
    if (i) y += L.addressStep;
    parts.push(cardText(line, SANS, address.cap, address.tracking, textX, y, SLATE));
  });
  if (gstin) {
    y += L.group;
    parts.push(cardIcon('doc', left, y - address.cap / 2, icon));
    parts.push(cardText(label, SANS, address.cap, address.tracking, textX, y, CHAMPAGNE));
    parts.push(cardText(gstin, SANS, address.cap, address.tracking, textX + labelWidth + labelGap, y, CHARCOAL));
  }
  return cardSvg(parts.join(''), IVORY);
}

const pageW = CARD.w + 2 * CARD.bleed;
const pageH = CARD.h + 2 * CARD.bleed;

/** SVG, print sheet and 600 dpi previews for one card. */
async function writeCard(dir, prefix, title, front, back) {
  write(join(dir, `${prefix}-front.svg`), front);
  write(join(dir, `${prefix}-back.svg`), back);
  // Print sheet: open in a browser and print to PDF, one page per side, bleed included.
  write(
    join(dir, 'print.html'),
    `<!doctype html><meta charset="utf-8"><title>${title}</title><style>@page{size:${n(pageW)}mm ${n(pageH)}mm;margin:0}html,body{margin:0}svg{display:block;page-break-after:always;break-after:page}</style>\n${front}${back}`,
  );
  const sides = {};
  for (const [side, svgText] of [['front', front], ['back', back]]) {
    const px = (mm) => Math.round((mm / 25.4) * 600);
    // Pixel sizes instead of mm, so the renderer draws at 600 dpi.
    const pxSvg = svgText.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${px(pageW)}" height="${px(pageH)}"`);
    const full = await sharp(Buffer.from(pxSvg)).png().toBuffer();
    sides[side] = await sharp(full).extract({ left: px(CARD.bleed), top: px(CARD.bleed), width: px(CARD.w), height: px(CARD.h) }).png({ compressionLevel: 9 }).toBuffer();
    write(join(dir, `${prefix}-${side}.png`), sides[side]);
  }
  return sides;
}

/** Both sides stacked on a soft background, for sending on chat or email. */
async function writeShare(path, sides) {
  const W = 1840;
  const cardW = 1600;
  const cardH = Math.round((cardW * CARD.h) / CARD.w);
  const x = (W - cardW) / 2;
  const top = 120;
  const gap = 100;
  const H = top * 2 + cardH * 2 + gap;
  const place = (png, y) =>
    `<rect x="${x}" y="${y + 14}" width="${cardW}" height="${cardH}" rx="22" fill="#000" fill-opacity="0.16" filter="url(#s)"/>` +
    `<image x="${x}" y="${y}" width="${cardW}" height="${cardH}" clip-path="url(#c${y})" href="data:image/png;base64,${png.toString('base64')}"/>` +
    `<clipPath id="c${y}"><rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="22"/></clipPath>`;
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="s" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="26"/></filter></defs><rect width="${W}" height="${H}" fill="#E8E4DA"/>${place(sides.front, top)}${place(sides.back, top + cardH + gap)}</svg>`;
  write(path, await sharp(Buffer.from(svgText)).jpeg({ quality: 90, mozjpeg: true }).toBuffer());
}

await writeCard(join(root, 'brand', 'card'), 'rad-gems-card', 'RAD Gems &amp; Jewels visiting card', cardFront(), cardBack());

// HKTDC card: the GST trade name on the front, the GST designation as the role.
const hktdcDir = join(root, 'brand', 'card', 'hktdc');
// Same scale as the main card's lockup, so seal and letters keep their size.
const hktdcArt = exportsStacked('reversed');
const hktdcFront = cardFront(hktdcArt, (40 * hktdcArt.width) / stacked('reversed').width);
const hktdcSides = await writeCard(hktdcDir, 'rad-exports-card', 'RAD Exports visiting card', hktdcFront, cardBack('Proprietor', GSTIN));
await writeShare(join(hktdcDir, 'rad-exports-card-share.jpg'), hktdcSides);
