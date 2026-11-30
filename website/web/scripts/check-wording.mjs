// Checks the built pages for wording that India's BIS standard IS 19469:2025 disallows
// for laboratory-grown diamonds, and for British spellings (the site uses American English).
// Runs after every build; the build fails if it finds any.
// Usage: node scripts/check-wording.mjs [folder]   (default: dist)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? 'dist';

// Not allowed: short forms and words reserved for natural diamonds or misleading.
const BANNED = [
  [/\blab[\s-]?grown\b/i, 'use "laboratory-grown diamond" in full'],
  [/\blab[\s-]?created\b/i, 'use "laboratory-created diamond" in full'],
  [/\blab[\s-]?diamonds?\b/i, 'use "laboratory-grown diamond" in full'],
  [/\bLGDs?\b/, 'abbreviation not allowed'],
  [/\breal diamonds?\b/i, '"real" is reserved for natural diamonds'],
  [/\bgenuine diamonds?\b/i, '"genuine" is reserved for natural diamonds'],
  [/\bcultured\b/i, 'not allowed for laboratory-grown diamonds'],
  [/\bnature'?s\b/i, 'not allowed for laboratory-grown diamonds'],
  [/\bearth[\s-]friendly\b/i, 'not allowed for laboratory-grown diamonds'],
  [/\beco[\s-]friendly\b/i, 'avoid unless your adviser approves the claim'],
];
const BARE_DIAMOND = /(?<!laboratory-grown )(?<!laboratory-grown-)(?<!laboratory-created )(?<!laboratory-created-)(?<!natural )\bdiamonds?\b/i;
// Allowed in comparisons, but worth a human look.
const REVIEW = [/\bnatural\b/i, /\bpure\b/i, /\bsustainab/i];
// The site uses American English. These British spellings fail the build too.
const BRITISH = [
  [/\bjewell(?:ery|er|ers|ed)\b/i, 'jewelry, jeweler'],
  [/\bcolour/i, 'color'],
  [/\bcentre/i, 'center'],
  [/\bgrey\b/i, 'gray'],
  [/\benquir/i, 'inquire, inquiry'],
  [/\bvapour\b/i, 'vapor'],
  [/\bfavourite/i, 'favorite'],
  [/\bcatalogue/i, 'catalog'],
  [/\blicence\b/i, 'license'],
  [/\b(?:organis|customis|personalis|recognis|realis|minimis|prioritis|apologis)(?:e|es|ed|ing|ation)\b/i, 'spell it with -ize'],
  [/\b(?:cancell|travell|label{2}|model{2})(?:ed|ing)\b/i, 'one l: canceled, traveled, labeled'],
  [/\bbehaviour|\bhonour|\bmetre\b|\bprogramme\b|\bwhilst\b|\bjudgement\b|\bfulfilment\b/i, 'American spelling'],
  [/\btick(?:s|ed)?\b/i, 'say "check" for boxes'],
];

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) files.push(path);
  }
};
walk(root);

const visibleText = (html) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ');

let problems = 0;
const reviews = new Map();
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  // Check visible text and the attributes people see (titles, descriptions, image text).
  const attrs = [...html.matchAll(/\b(?:content|alt|title|aria-label)="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const text = `${visibleText(html)} ${attrs}`;
  for (const [pattern, why] of BANNED) {
    const match = text.match(pattern);
    if (match) {
      problems++;
      console.error(`✗ ${relative(root, file)}: "${match[0]}" (${why})`);
    }
  }
  for (const [pattern, fix] of BRITISH) {
    const match = text.match(pattern);
    if (match) {
      problems++;
      console.error(`✗ ${relative(root, file)}: "${match[0]}" (American English: ${fix})`);
    }
  }
  const bareDiamond = text.match(BARE_DIAMOND);
  if (bareDiamond) {
    problems++;
    console.error(`✗ ${relative(root, file)}: "${bareDiamond[0]}" (pair it with "laboratory-grown" or "laboratory-created")`);
  }
  for (const pattern of REVIEW) {
    const match = text.match(pattern);
    if (match) reviews.set(match[0].toLowerCase(), (reviews.get(match[0].toLowerCase()) ?? 0) + 1);
  }
}

for (const [word, count] of reviews) console.log(`• review: "${word}" appears on ${count} page(s); check it's only used in comparisons`);
if (problems) {
  console.error(`\nWording check failed: ${problems} problem(s) in ${files.length} pages.`);
  process.exit(1);
}
console.log(`✓ Wording check passed for ${files.length} pages.`);
