// Learn guides. Always write "laboratory-grown diamond"; no other lab named; no "real", "pure",
// "precious" or eco claims. Inline markup: **bold** and [text](/path/).
import { site } from '../config/site';
import { gstSentence, paymentText } from './format';
import { RING_SIZER_PATH, RING_SIZES } from './ring-sizes';
import { CATEGORIES } from './jewelry';
import { SHAPE_IDS, SHAPE_LABELS, type Shape } from './shapes';
import { forSale, getStones, IGI_AS_GROWN, type Stone } from './stones';
import { stockPath } from './collections';

export type Block =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { note: string }
  | { table: { caption: string; head: string[]; rows: string[][] } };

export interface Guide {
  slug: string;
  /** Page title (search results). The brand is added by the layout. */
  title: string;
  /** Meta description, 160 characters or fewer. */
  description: string;
  /** Short name for cards and the Learn hub. */
  short: string;
  eyebrow: string;
  intro: string;
  /** YYYY-MM-DD. */
  updated: string;
  sections: Array<{ id: string; heading: string; blocks: Block[] }>;
  faqs: Array<[string, string]>;
  /** Links to the stock this guide is about: [label, path, one line]. */
  shop: Array<[string, string, string]>;
  related: string[];
  /** The Learn topic it is filed under (TOPICS). */
  topic: TopicId;
  /** Three short lines shown as "In short" at the top of the guide. */
  takeaways: string[];
  /** A diagram shown after one of its sections. */
  figure?: { after: string; kind: 'cvd' | 'report' };
}

/** A guide as written below; its topic and summary are added from GUIDE_META. */
type GuideDraft = Omit<Guide, 'topic' | 'takeaways' | 'figure'>;

const WRITTEN = '2026-12-02';
const IMPROVED = '2026-12-24';
const usd = (n: number) => `US$${Math.round(n).toLocaleString('en-US')}`;
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Price rows for the 1-carat guide, from the stones for sale between 0.90 and 1.19 ct. */
function oneCaratPrices() {
  const stones = forSale(getStones()).filter((s) => s.carat >= 0.9 && s.carat <= 1.19 && s.priceUsd !== null);
  const row = (label: string, group: Stone[]): string[] | null => {
    if (group.length < 3) return null; // too few to call a range
    const prices = group.map((s) => s.priceUsd as number);
    return [label, String(group.length), usd(Math.min(...prices)), usd(median(prices)), usd(Math.max(...prices))];
  };
  const by = (pairs: Array<[string, (s: Stone) => boolean]>) =>
    pairs.map(([label, test]) => row(label, stones.filter(test))).filter((r): r is string[] => r !== null);
  const colors = by([
    ['D to F (colorless)', (s) => 'DEF'.includes(s.colour)],
    ['G to J (near colorless)', (s) => 'GHIJ'.includes(s.colour)],
  ]);
  const clarities = by([
    ['FL, IF and VVS', (s) => ['FL', 'IF', 'VVS1', 'VVS2'].includes(s.clarity)],
    ['VS', (s) => ['VS1', 'VS2'].includes(s.clarity)],
    ['SI', (s) => ['SI1', 'SI2'].includes(s.clarity)],
  ]);
  const treatments = by([
    ['As grown', (s) => s.treatment === 'as-grown'],
    ['Post-growth treated', (s) => s.treatment === 'post-growth'],
  ]);
  const shapes = by(SHAPE_IDS.map((shape): [string, (s: Stone) => boolean] => [SHAPE_LABELS[shape], (s) => s.shape === shape]));
  const all = row('All 0.90 to 1.19 ct stones', stones);

  // Rupee rows: {inr:…} is converted at the daily rate on the page.
  const gst = 1 + Number.parseFloat(site.gstRates.stones) / 100;
  const amounts = stones.map((s) => s.priceUsd as number);
  const rupeeRow = (label: string, n: number) => [label, `{inr:${Math.round(n)}}`, `{inr:${(n * gst).toFixed(2)}}`, usd(n)];
  const rupees =
    amounts.length < 3 ? [] : [rupeeRow('Lowest', Math.min(...amounts)), rupeeRow('Middle', median(amounts)), rupeeRow('Highest', Math.max(...amounts))];

  const priced = forSale(getStones()).filter((s) => s.priceUsd !== null);
  const bands: Array<[string, number, number]> = [
    ['0.50 to 0.69 ct', 0.5, 0.69],
    ['0.70 to 0.89 ct', 0.7, 0.89],
    ['0.90 to 1.19 ct', 0.9, 1.19],
    ['1.20 to 1.49 ct', 1.2, 1.49],
    ['1.50 to 1.99 ct', 1.5, 1.99],
    ['2.00 ct and over', 2, Number.POSITIVE_INFINITY],
  ];
  const perCarat = bands
    .map(([label, lo, hi]) => {
      const group = priced.filter((s) => s.carat >= lo && s.carat <= hi);
      if (group.length < 3) return null;
      return [label, String(group.length), usd(median(group.map((s) => (s.priceUsd as number) / s.carat))), usd(median(group.map((s) => s.priceUsd as number)))];
    })
    .filter((r): r is string[] => r !== null);

  // Median face-up size per shape for 0.90 to 1.19 ct stones.
  const sizes = SHAPE_IDS.map((shape) => {
    const group = forSale(getStones()).filter((s) => s.shape === shape && s.carat >= 0.9 && s.carat <= 1.19);
    if (group.length < 3) return null;
    const mm = (v: number) => v.toFixed(1);
    return [
      shapeLink(shape),
      String(group.length),
      `${mm(median(group.map((s) => s.lengthMm)))} × ${mm(median(group.map((s) => s.widthMm)))} mm`,
      `${median(group.map((s) => s.carat)).toFixed(2)} ct`,
    ];
  }).filter((r): r is string[] => r !== null);

  return { count: stones.length, all, rupees, colors, clarities, treatments, shapes, perCarat, sizes };
}

/** Prices for the 2- and 3-carat guide. Groups with fewer than three priced stones are left out. */
function largeStonePrices() {
  const priced = forSale(getStones()).filter((s) => s.priceUsd !== null);
  const pick = (lo: number, hi: number) => priced.filter((s) => s.carat >= lo && s.carat <= hi);
  const amounts = (group: Stone[]) => group.map((s) => s.priceUsd as number);
  const row = (label: string, group: Stone[]) => [label, String(group.length), usd(Math.min(...amounts(group))), usd(median(amounts(group))), usd(Math.max(...amounts(group)))];
  const enough = ([, group]: [string, Stone[]]) => group.length >= 3;
  const sizes = (
    [
      ['0.90 to 1.19 ct', pick(0.9, 1.19)],
      ['2.00 to 2.49 ct', pick(2, 2.49)],
      ['2.50 to 2.99 ct', pick(2.5, 2.99)],
      ['3.00 to 3.99 ct', pick(3, 3.99)],
      ['4.00 ct and over', pick(4, Number.POSITIVE_INFINITY)],
    ] as Array<[string, Stone[]]>
  ).filter(enough);
  const two = pick(2, 2.49);
  const grades = (
    [
      ['D to F color', two.filter((s) => 'DEF'.includes(s.colour))],
      ['G to J color', two.filter((s) => 'GHIJ'.includes(s.colour))],
      ['FL, IF and VVS clarity', two.filter((s) => ['FL', 'IF', 'VVS1', 'VVS2'].includes(s.clarity))],
      ['VS clarity', two.filter((s) => ['VS1', 'VS2'].includes(s.clarity))],
    ] as Array<[string, Stone[]]>
  ).filter(enough);
  const gst = 1 + Number.parseFloat(site.gstRates.stones) / 100;
  const answer = (label: string, group: Stone[]) =>
    group.length < 3
      ? `We have too few priced stones of ${label} right now to show a range. Ask us for a quote.`
      : `In our stock today, stones of ${label} cost ${usd(Math.min(...amounts(group)))} to ${usd(Math.max(...amounts(group)))}, with a middle price of ${usd(median(amounts(group)))}. Color, clarity, cut and shape make the difference.`;
  return {
    bySize: sizes.map(([label, group]) => row(label, group)),
    rupees: sizes.map(([label, group]) => {
      const middle = median(amounts(group));
      return [label, `{inr:${Math.round(middle)}}`, `{inr:${(middle * gst).toFixed(2)}}`];
    }),
    grades: grades.map(([label, group]) => row(label, group)),
    two: answer('2.00 to 2.49 ct', two),
    three: answer('3.00 to 3.99 ct', pick(3, 3.99)),
  };
}

const head = ['Group', 'Stones', 'Lowest', 'Middle', 'Highest'];
const shapeLink = (shape: Shape) => `[${SHAPE_LABELS[shape]}](/laboratory-grown-diamonds/shape/${shape}/)`;

export function getGuides(): Guide[] {
  const p = oneCaratPrices();
  const big = largeStonePrices();
  const today = new Date().toISOString().slice(0, 10);

  const drafts: GuideDraft[] = [
    {
      slug: 'what-is-a-cvd-laboratory-grown-diamond',
      title: 'What is a CVD laboratory-grown diamond?',
      description: 'CVD full form: chemical vapor deposition. How a CVD laboratory-grown diamond is grown from a seed, cut and graded. A plain guide from our Surat workshop.',
      short: 'What is a CVD laboratory-grown diamond?',
      eyebrow: 'The basics',
      intro: 'A CVD laboratory-grown diamond is grown from carbon on a small seed, in a chamber, over a few weeks. Here is how it is made, how it is cut and graded, and how to tell what you are buying.',
      updated: IMPROVED,
      sections: [
        {
          id: 'meaning',
          heading: 'CVD full form and meaning',
          blocks: [
            'The full form of **CVD** is **chemical vapor deposition**: carbon from a gas (the vapor) settles (is deposited) on a seed and builds a crystal. It is one of the two ways laboratory-grown diamonds are grown; the other is HPHT (high pressure, high temperature). See [CVD vs HPHT](/learn/cvd-vs-hpht/). Every stone we sell is grown by CVD.',
            'A **laboratory-grown diamond** is grown by people in a controlled process, not mined from the earth. Its carbon atoms sit in the same crystal structure as those of a natural diamond, so it has the same hardness and the same way of bending and returning light.',
            { note: 'Many people search for “lab-grown diamonds” or “lab diamonds”. In India, the BIS standard IS 19469:2025 says the correct name is “laboratory-grown diamond” or “laboratory-created diamond”, written in full. Short forms are not allowed when selling, and the unqualified word is reserved for natural diamonds. That is why you will always see the full term on this site.' },
          ],
        },
        {
          id: 'growing',
          heading: 'How a CVD crystal grows',
          blocks: [
            { steps: [
              '**The seed.** A thin, flat plate of laboratory-grown diamond is placed in a sealed chamber. The new crystal copies its structure.',
              '**The gas.** The chamber is filled with a carbon-rich gas, usually methane mixed with hydrogen.',
              '**The plasma.** Energy, often from microwaves, turns the gas into a glowing plasma. Carbon is freed from the gas.',
              '**The layers.** The carbon settles on the seed, atom by atom, and the crystal grows upward in layers. This takes a few weeks.',
              '**The rough.** The result is a flat, square block of rough crystal. It is often slightly brownish, which is why some stones receive a treatment after growth to improve their color.',
            ] },
            'Our families have cut and polished in Surat for 40 years. We buy this CVD rough and cut and polish every stone in our own workshop.',
          ],
        },
        {
          id: 'cutting',
          heading: 'From rough to a polished stone',
          blocks: [
            'Each rough crystal is studied and marked to get the best stone from it. It is then sawn, shaped, and polished facet by facet, the same craft used for natural diamonds. A round brilliant has 57 or 58 facets.',
            'The polished stone is then graded. Some of our stones have their own report from IGI (International Gemological Institute), which confirms that the stone is laboratory-grown and states its growth method and any treatment. The report number is laser-inscribed on the girdle. We grade the others in our workshop and disclose any treatment ourselves, with an IGI report on request, included in the price. See [how we grade](/learn/how-we-grade/).',
          ],
        },
        {
          id: 'buying',
          heading: 'What to check when you buy',
          blocks: [
            { list: [
              'The full name on the listing and the invoice: “laboratory-grown diamond”, with the growth method.',
              'A grading report you can verify on the lab’s own website. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
              'The treatment statement: as grown, or treated after growth. See [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
              'The 4Cs: carat, color, clarity and cut. See [the 4Cs guide](/learn/the-4cs/).',
            ] },
          ],
        },
      ],
      faqs: [
        ['What is the full form of CVD?', 'Chemical vapor deposition. Carbon from a gas settles on a seed plate, layer by layer, and grows into a laboratory-grown diamond crystal.'],
        ['Is a CVD laboratory-grown diamond a simulant?', 'No. Simulants such as cubic zirconia or moissanite are different materials that only look similar. A laboratory-grown diamond has the same crystal structure and hardness as a natural diamond, but it must always be sold under its full name.'],
        ['How long does it take to grow one?', 'Usually a few weeks in the chamber, depending on the size of the crystal. Cutting, polishing and grading then take more time.'],
        ['Can you tell it from a natural diamond by eye?', 'No. Telling them apart needs specialized laboratory instruments. That is why an independent grading report and full disclosure matter.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'With an IGI report, or one on request at no extra cost.'],
        ['Our story', '/about/', '40 years of cutting and polishing in Surat.'],
      ],
      related: ['cvd-vs-hpht', 'laboratory-grown-vs-natural-diamonds', 'how-to-read-an-igi-report'],
    },

    {
      slug: 'cvd-vs-hpht',
      title: 'CVD vs HPHT laboratory-grown diamonds',
      description: 'CVD and HPHT are the two ways laboratory-grown diamonds are grown. How they differ, why HPHT is also a treatment, and what matters more when you choose.',
      short: 'CVD vs HPHT',
      eyebrow: 'Growth methods',
      intro: 'Laboratory-grown diamonds are grown in one of two ways: CVD or HPHT. Both grow the same carbon crystal as a natural diamond. The method is worth knowing, but it tells you less about a stone than its grading report does.',
      updated: '2026-12-03',
      sections: [
        {
          id: 'two-methods',
          heading: 'Two ways to grow the crystal',
          blocks: [
            '**CVD (chemical vapor deposition)** grows the crystal from a carbon-rich gas. In a low-pressure chamber, a plasma frees carbon from the gas, and it settles on a flat seed plate in layers. See [how a CVD crystal grows](/learn/what-is-a-cvd-laboratory-grown-diamond/).',
            '**HPHT (high pressure, high temperature)** copies the conditions deep in the earth. A large press squeezes a carbon source and a small seed at very high pressure and heat, with molten metal helping the carbon move onto the seed.',
          ],
        },
        {
          id: 'compared',
          heading: 'Side by side',
          blocks: [
            { table: {
              caption: 'CVD and HPHT growth compared',
              head: ['', 'CVD', 'HPHT'],
              rows: [
                ['How it works', 'Carbon from a gas settles on a seed plate', 'A press dissolves carbon in molten metal and grows it on a seed'],
                ['Conditions', 'Low pressure, a plasma', 'Very high pressure and heat'],
                ['Rough crystal', 'Flat, square, grown in layers', 'Blocky, with many crystal faces'],
                ['Typical features', 'Can grow slightly brownish; color is often improved after growth', 'Can contain tiny metallic inclusions from the molten metal'],
                ['On the IGI report', 'Growth method stated in the comments', 'Growth method stated in the comments'],
              ],
            } },
          ],
        },
        {
          id: 'hpht-treatment',
          heading: 'HPHT is also a treatment',
          blocks: [
            'This is where buyers often get confused. HPHT is not only a way to grow a crystal; the same high pressure and heat can also be applied to a finished CVD crystal for a short time to improve its color. That is a **post-growth treatment**, and the grading report must say so.',
            'So a stone can be “grown by CVD” and also “HPHT treated”. Both facts are disclosed, separately. Read more in [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
          ],
        },
        {
          id: 'history',
          heading: 'A short history',
          blocks: [
            'HPHT growth came first: it was achieved in the 1950s, and for decades it made mostly small crystals for industry, such as cutting and drilling tools. CVD was developed later. As both methods improved, they began to produce larger, clearer crystals, and by the 2010s colorless laboratory-grown diamonds from both methods were being cut for jewelry in large numbers.',
            'Today both methods are used side by side. Many of the colorless laboratory-grown diamonds cut in India are grown by CVD.',
          ],
        },
        {
          id: 'telling-apart',
          heading: 'How labs tell them apart',
          blocks: [
            'The growth method leaves traces that a gem lab can read, though you cannot see them with your eyes or a loupe:',
            { list: [
              '**CVD** crystals grow in layers, and the layers can show as fine, parallel growth lines under special lighting.',
              '**HPHT** crystals grow outward from the seed in sectors, which can show as a cross-like pattern. Some contain tiny metallic inclusions, and some glow for a moment after ultraviolet light is switched off.',
            ] },
            'Labs use spectroscopy (reading how the stone absorbs light) and fluorescence imaging to confirm the method, then state it on the report.',
          ],
        },
        {
          id: 'in-common',
          heading: 'What they have in common',
          blocks: [
            'Both methods usually grow type IIa crystal: carbon with almost no nitrogen, a type that is rare among natural diamonds. Both make stones with the same hardness and the same way of handling light, and both are graded on the same 4Cs. Both must be sold as laboratory-grown diamonds, with the growth method and any treatment disclosed.',
          ],
        },
        {
          id: 'which',
          heading: 'Which is better?',
          blocks: [
            'Neither method is better in itself. Both can produce excellent stones and weak ones. Judge each stone by its grading report: color, clarity, cut, polish and symmetry, and its treatment statement.',
            'We grow nothing ourselves: we buy CVD rough and cut and polish it in our Surat workshop, so every stone in our stock is a CVD laboratory-grown diamond.',
          ],
        },
        {
          id: 'when-buying',
          heading: 'What it means when you buy',
          blocks: [
            { list: [
              'Read the **growth method** and the **treatment line** on the report: they are two separate facts.',
              'Choose on **cut, color and clarity**, not on the method.',
              'If you prefer an untreated stone, filter for **as grown**.',
              'Check the report on the lab’s own website. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
            ] },
          ],
        },
      ],
      faqs: [
        ['Do CVD and HPHT stones look different?', 'Not to the eye. Once cut and polished, the growth method can only be identified with laboratory instruments, which is why the grading report states it.'],
        ['Is an HPHT-treated CVD stone worse?', 'Not necessarily. The treatment improves color and must be disclosed. Some buyers prefer as-grown stones, so compare grades, treatment and price together.'],
        ['Are HPHT-grown stones magnetic?', 'Some can be weakly drawn to a strong magnet because of tiny metallic inclusions from growth. It does not affect how they look or wear.'],
        ['Do you sell HPHT-grown stones?', 'No. Every stone in our stock is grown by CVD: its IGI report says so, or its page does if it has no report yet. Some of our stones are HPHT treated after growth, and their pages (and reports) say that too.'],
        ['Does the growth method change the price?', 'Not by itself. Price follows the 4Cs and treatment. See our [1-carat price guide](/learn/one-carat-laboratory-grown-diamond-price/) for how our stock is priced.'],
      ],
      shop: [
        ['As-grown stones', stockPath('as-grown'), 'Stones with no post-growth treatment, as their IGI report or we state it.'],
        ['All stones', '/laboratory-grown-diamonds/', 'Filter by treatment, grades and price.'],
      ],
      related: ['post-growth-treatment-explained', 'what-is-a-cvd-laboratory-grown-diamond', 'how-to-read-an-igi-report'],
    },

    {
      slug: 'laboratory-grown-vs-natural-diamonds',
      title: 'Laboratory-grown vs natural diamonds',
      description: 'What is the difference between laboratory-grown and natural diamonds? Origin, price, resale, testing and names compared, with a short answer first.',
      short: 'Laboratory-grown vs natural',
      eyebrow: 'Know the difference',
      intro: 'A laboratory-grown diamond and a natural diamond are the same material, made in very different ways. Here is what is the same, what is not, and how the law expects them to be named.',
      updated: IMPROVED,
      sections: [
        {
          id: 'short-answer',
          heading: 'The short answer',
          blocks: [
            'A laboratory-grown diamond is not an imitation. It is crystallized carbon, with the same structure, hardness and sparkle as a natural diamond. Cubic zirconia and moissanite are different materials that only look similar. See [moissanite compared](/learn/moissanite-vs-laboratory-grown-diamond/).',
            'The difference is where it comes from. One is grown in weeks; the other formed in the earth and was mined. That changes the price, the resale value and the name the law requires, but not how the stone looks or wears.',
          ],
        },
        {
          id: 'same',
          heading: 'What is the same',
          blocks: [
            'Both are carbon atoms in the same crystal structure. So both have the same hardness (10 on the Mohs scale), the same way of bending light, and the same sparkle once cut well. Both are graded on the same 4Cs.',
          ],
        },
        {
          id: 'different',
          heading: 'What is different',
          blocks: [
            { table: {
              caption: 'Laboratory-grown and natural diamonds compared',
              head: ['', 'Laboratory-grown diamond', 'Natural diamond'],
              rows: [
                ['Origin', 'Grown in weeks, by CVD or HPHT', 'Formed in the earth over a very long time, then mined'],
                ['Price', 'Much lower for the same grades', 'Much higher for the same grades'],
                ['Resale', 'Low; the market is limited', 'Varies; usually below the price paid'],
                ['Supply', 'Not limited by mining', 'Limited by what is mined'],
                ['Identification', 'Laboratory instruments; stated on the report', 'Laboratory instruments; stated on the report'],
                ['Name in India', '“Laboratory-grown diamond” in full', 'The unqualified word, or “natural diamond”'],
              ],
            } },
            'Because they cannot be told apart by eye, the difference must always be disclosed. A stone in our stock with an IGI report has it identify the stone as laboratory-grown and state its growth method; for any other stone, we get an IGI report on request, included in the price.',
          ],
        },
        {
          id: 'naming',
          heading: 'How they must be named',
          blocks: [
            'India’s BIS standard IS 19469:2025, based on the international standard ISO 18323, reserves the unqualified word for natural diamonds. A laboratory-grown stone must be called “laboratory-grown diamond” or “laboratory-created diamond”, in full, and words such as “real”, “genuine”, “natural” and “precious” are reserved for natural diamonds. Any treatment must be disclosed.',
            'If a seller uses short forms or vague names, ask for the full description in writing.',
          ],
        },
        {
          id: 'choosing',
          heading: 'Things to think about',
          blocks: [
            { list: [
              '**Budget.** For the same budget, a laboratory-grown diamond can be larger or higher in grade.',
              '**Resale.** The resale market for laboratory-grown diamonds is limited, and prices change as growing improves. Buy for beauty and wear, not as an investment. See [do they hold their value?](/learn/laboratory-grown-diamond-resale-value/)',
              '**Proof.** Ask for an independent grading report and check it on the lab’s own website.',
            ] },
          ],
        },
      ],
      faqs: [
        ['What is the difference between a laboratory-grown diamond and a natural diamond?', 'Origin. A laboratory-grown diamond is grown in weeks by CVD or HPHT; a natural diamond formed in the earth and was mined. The crystal, hardness and grading scales are the same, but the price and resale value differ, and the origin must always be disclosed.'],
        ['Are laboratory-grown diamonds cheaper than natural diamonds?', 'Yes, much cheaper for the same size and grades. Our [1-carat price guide](/learn/one-carat-laboratory-grown-diamond-price/) shows what the stones in our stock cost today.'],
        ['Is a laboratory-grown diamond worth buying?', 'If you want a larger or higher-graded stone for your budget, and you are buying it to wear, yes. If resale value matters most to you, it is not the right choice.'],
        ['Is a laboratory-grown diamond as hard as a natural diamond?', 'Yes. Both have the same carbon crystal structure and rate 10 on the Mohs hardness scale, so they wear the same way in jewelry.'],
        ['Will a jeweler know it is laboratory-grown?', 'Not by eye. Gem labs use special instruments. The laser-inscribed report number on the girdle links the stone to its report.'],
        ['Does a laboratory-grown diamond keep its value?', 'Its beauty lasts, but resale prices for laboratory-grown diamonds are low and change with the market, and we do not buy stones back. Choose one for its beauty, not as an investment.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'With an IGI report, or one on request at no extra cost.'],
        ['Exchange policy', '/policies/exchange/', 'Our terms, before you buy.'],
      ],
      related: ['what-is-a-cvd-laboratory-grown-diamond', 'how-to-read-an-igi-report', 'one-carat-laboratory-grown-diamond-price'],
    },

    {
      slug: 'how-to-read-an-igi-report',
      title: 'How to read an IGI report for a laboratory-grown diamond',
      description: 'What each part of an IGI report for a laboratory-grown diamond means, how to check it on IGI’s website, and how the girdle inscription links stone and report.',
      short: 'How to read an IGI report',
      eyebrow: 'Grading reports',
      intro: 'Stones in our stock come with their own report from IGI (International Gemological Institute), or we get one for you on request, included in the price. Here is what each part means, and how to check that the report and the stone belong together.',
      updated: WRITTEN,
      sections: [
        {
          id: 'parts',
          heading: 'What is on the report',
          blocks: [
            { table: {
              caption: 'The main parts of an IGI report',
              head: ['Part', 'What it tells you'],
              rows: [
                ['Report number', 'The stone’s identity. It is also laser-inscribed on the girdle.'],
                ['Description', 'That the stone is laboratory-grown.'],
                ['Shape and cutting style', 'For example round brilliant, or oval modified brilliant.'],
                ['Measurements', 'Length × width × depth in millimeters. Compare these with the listing.'],
                ['Carat weight', 'The weight, to two decimal places. One carat is 0.2 grams.'],
                ['Color grade', 'From D (no color) down the alphabet.'],
                ['Clarity grade', 'From FL (flawless) to I (included), seen under 10× magnification.'],
                ['Cut grade', 'For round brilliants: how well the cut returns light.'],
                ['Polish and symmetry', 'The quality of the finish, for every shape.'],
                ['Fluorescence', 'Whether the stone glows under ultraviolet light, and how strongly.'],
                ['Comments', 'The growth method (for example CVD) and the treatment statement.'],
              ],
            } },
          ],
        },
        {
          id: 'treatment-line',
          heading: 'The treatment line',
          blocks: [
            `Look for one of two statements. **“${IGI_AS_GROWN}”** means the lab found no sign of treatment after growth. **“Indications of post-growth treatment”** means the stone was treated after growth, usually to improve its color.`,
            'If a report says neither, ask the seller before you assume the stone is as grown. More in [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
          ],
        },
        {
          id: 'verify',
          heading: 'How to check a report',
          blocks: [
            { steps: [
              'Find the report number on the listing. On our stone pages it links straight to IGI’s report check.',
              'Or open [IGI’s report check](https://www.igi.org/Verify-Your-Report/) and enter the number yourself.',
              'Compare IGI’s record with the listing: shape, weight, measurements, color, clarity, growth method and treatment must all match.',
              'When you have the stone, look at its girdle with a loupe or ask a jeweler: the inscribed number must be the report number.',
            ] },
          ],
        },
        {
          id: 'grades',
          heading: 'Reading the grades together',
          blocks: [
            'No single grade makes a stone. A well-cut G color can look brighter than a poorly cut D. Read the [4Cs guide](/learn/the-4cs/) to weigh them, and use the stock filters to compare stones side by side.',
          ],
        },
      ],
      faqs: [
        ['Does every stone come with an IGI report?', 'Not every one. Each stone page says whether the stone has an IGI report and links to IGI’s own record when it does. A stone without one is [graded in our workshop](/learn/how-we-grade/), and we get an IGI report for you on request, included in the price. Small sizes sold to jewelers by sieve come without individual certificates.'],
        ['What if the inscription is hard to see?', 'It is very small. Use a 10× loupe, or ask any jeweler to read it under magnification.'],
      ],
      shop: [
        ['Stones with reports', '/laboratory-grown-diamonds/', 'Every stone page links to its IGI record.'],
        ['Glossary', '/learn/glossary/', 'Every term on a report, explained in a line or two.'],
      ],
      related: ['how-we-grade', 'the-4cs', 'post-growth-treatment-explained'],
    },

    {
      slug: 'how-we-grade',
      title: 'How we grade laboratory-grown diamonds',
      description: 'How our Surat workshop grades stones that have no IGI report yet, how to get an IGI report included in the price, and what we do if IGI grades lower.',
      short: 'How we grade',
      eyebrow: 'Grading reports',
      intro: 'Some stones in our stock have their own IGI report. The others are graded in our Surat workshop, on the same scales IGI uses, until you ask for an IGI report, which is included in the price. Here is how we grade, where our grades can differ from IGI’s, and what we do if they do.',
      updated: '2026-12-08',
      sections: [
        {
          id: 'two-kinds',
          heading: 'Two kinds of stone in our stock',
          blocks: [
            { list: [
              '**With an IGI report.** The grades on the stone page are IGI’s, and the report number links to IGI’s own record. The number is also laser-inscribed on the girdle.',
              '**Without an IGI report yet.** The grades are ours, and the page says “our grading” next to them. The treatment is our own disclosure, never written in IGI’s words.',
            ] },
            `Every stone page says which kind it is. You can also see [only stones with an IGI report](${stockPath('igi-certified')}) or [only stones graded by us](/laboratory-grown-diamonds/?cert=none).`,
          ],
        },
        {
          id: 'method',
          heading: 'How we grade',
          blocks: [
            'We cut and polish every stone in our own Surat workshop, from CVD rough we buy ourselves, so we grade each one where it was cut. We use the same scales as IGI, so you can compare our grades with an IGI report line by line.',
            { table: {
              caption: 'What we grade, on IGI’s scales',
              head: ['Grade', 'Scale'],
              rows: [
                ['Carat weight', 'To two decimal places. One carat is 0.2 grams.'],
                ['Color', 'From D (no color) down the alphabet.'],
                ['Clarity', 'From FL (flawless) to I (included), seen under 10× magnification.'],
                ['Cut', 'For round brilliants: Ideal, Excellent, Very good or Good.'],
                ['Polish and symmetry', 'Ideal, Excellent, Very good or Good, for every shape.'],
                ['Measurements', 'Length × width × depth in millimeters.'],
                ['Growth method and treatment', 'CVD, and whether the stone was treated after growth, as we disclose it.'],
              ],
            } },
            { note: '[Our grading tools, lighting and reference stones: to confirm]' },
          ],
        },
        {
          id: 'differences',
          heading: 'Where our grades can differ from IGI’s',
          blocks: [
            'Color and clarity are judged by eye, clarity under magnification. Two skilled graders can place the same stone one grade apart: G or H for color, VS1 or VS2 for clarity. Carat weight and measurements rarely differ.',
            'That is why a stone we graded says “our grading” on its page, and never “IGI”.',
          ],
        },
        {
          id: 'if-igi-grades-lower',
          heading: 'If IGI grades lower than we did',
          blocks: [
            'You can ask for an IGI report on any stone that has none yet. It is included in the price, trade prices too. It only adds time before dispatch, and your quote confirms how long.',
            { note: 'If IGI grades the color or clarity of your stone more than one grade lower than we did, you choose: cancel the order for a full refund, or keep the stone at a lower price that matches IGI’s grades.' },
            'A difference of one grade is a normal difference between graders, and the order stays as quoted.',
          ],
        },
        {
          id: 'check-yourself',
          heading: 'Checking a stone yourself',
          blocks: [
            { steps: [
              'Ask for an IGI report before dispatch. Then check it on [IGI’s website](https://www.igi.org/Verify-Your-Report/), as explained in [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
              'When the stone arrives, compare its weight and measurements with the stone page, or ask a jeweler you trust to check them.',
              `If something is not as described, contact us within ${site.returnWindow} of delivery. See our [returns policy](/policies/returns/).`,
            ] },
          ],
        },
      ],
      faqs: [
        ['Is your grading the same as IGI’s?', 'We use the same scales, so the grades can be compared directly. But our grades are our own, and the stone page says so. Only an IGI report gives IGI’s grades.'],
        ['Does an IGI report cost extra?', 'No. It is included in the price, trade prices too. It adds time before dispatch, and your quote confirms how long.'],
        ['What happens if IGI grades my stone lower?', 'If the color or clarity is more than one grade lower than ours, you choose: cancel for a full refund, or keep the stone at a lower price that matches IGI’s grades. A difference of one grade does not change the order.'],
      ],
      shop: [
        ['Stones with an IGI report', stockPath('igi-certified'), 'IGI’s grades, with a link to IGI’s own record.'],
        ['Stones graded by us', '/laboratory-grown-diamonds/?cert=none', 'IGI report on request, included in the price.'],
      ],
      related: ['how-to-read-an-igi-report', 'the-4cs', 'post-growth-treatment-explained'],
    },

    {
      slug: 'the-4cs',
      title: 'The 4Cs of a laboratory-grown diamond',
      description: 'Carat, color, clarity and cut, explained simply for laboratory-grown diamonds, with the grade ranges most buyers choose and how to weigh one against another.',
      short: 'The 4Cs',
      eyebrow: 'Carat, color, clarity, cut',
      intro: 'The 4Cs are how every laboratory-grown diamond is graded and priced. Each one is simple on its own. The skill is in weighing them against each other for your budget.',
      updated: '2026-12-03',
      sections: [
        {
          id: 'carat',
          heading: 'Carat: weight, not size',
          blocks: [
            'One carat is 0.2 grams, divided into 100 points: a 0.75 ct stone is “75 points”. Carat is weight, so two stones of the same weight can look different in size if one is cut deeper. Always compare the measurements in millimeters too.',
            { table: {
              caption: 'Common weights',
              head: ['Weight', 'Also called', 'Grams'],
              rows: [
                ['0.25 ct', '25 points, a quarter carat', '0.05 g'],
                ['0.50 ct', '50 points, half a carat', '0.10 g'],
                ['0.75 ct', '75 points, three quarters', '0.15 g'],
                ['1.00 ct', 'One carat', '0.20 g'],
                ['1.50 ct', 'One and a half carats', '0.30 g'],
                ['2.00 ct', 'Two carats', '0.40 g'],
              ],
            } },
            'Prices per carat often step up at round weights such as 0.50, 1.00 and 1.50 ct. A stone just under, for example 0.95 ct, can look almost the same size for less. Our [1-carat price guide](/learn/one-carat-laboratory-grown-diamond-price/) shows how this works in our stock.',
          ],
        },
        {
          id: 'color',
          heading: 'Color: from D down the alphabet',
          blocks: [
            { table: {
              caption: 'Color grades',
              head: ['Grades', 'What you see'],
              rows: [
                ['D, E, F', 'Colorless. Differences can only be seen side by side, by a trained eye.'],
                ['G, H', 'Near colorless. Looks white face up for most people, especially in white metal.'],
                ['I, J', 'Near colorless, with a faint warmth. Can look lovely in yellow or rose gold.'],
              ],
            } },
            'Color shows more in step cuts (emerald, asscher) and in the pointed tips of pears and marquises than in round brilliants.',
          ],
        },
        {
          id: 'clarity',
          heading: 'Clarity: features under magnification',
          blocks: [
            { table: {
              caption: 'Clarity grades',
              head: ['Grades', 'What it means'],
              rows: [
                ['FL, IF', 'Flawless, or internally flawless. No features inside at 10×.'],
                ['VVS1, VVS2', 'Very, very slightly included. Very hard to see even at 10×.'],
                ['VS1, VS2', 'Very slightly included. Usually clean to the eye.'],
                ['SI1, SI2', 'Slightly included. Often clean to the eye in brilliant cuts; check the stone.'],
              ],
            } },
            'Step cuts have large, open facets that show inclusions more, so choose VS or better for emerald and asscher shapes.',
            'The features themselves are usually tiny crystals, pinpoints, small feathers (fine breaks inside the stone) and clouds of pinpoints. Laboratory-grown diamonds can also show their own growth features, such as small dark specks of graphite. What matters is not only the grade but where a feature sits and how dark it is: a dark crystal under the table is easier to see than a white pinpoint near the edge, where a prong may cover it.',
          ],
        },
        {
          id: 'cut',
          heading: 'Cut, polish and symmetry',
          blocks: [
            'Cut decides how much light a stone returns, and it is the C you notice most. IGI gives a cut grade (Ideal, Excellent, Very good, Good) to round brilliants. For other shapes, look at polish and symmetry, which are graded on every stone, and at the proportions.',
            { table: {
              caption: 'Proportions many buyers look for in a round brilliant',
              head: ['Measure', 'Range many buyers look for', 'Why it matters'],
              rows: [
                ['Table', '54 to 60%', 'The top facet. Too large gives less fire; too small, less brightness.'],
                ['Depth', '59 to 63%', 'Too deep hides weight underneath and looks smaller; too shallow leaks light.'],
                ['Crown angle', 'About 34 to 35°', 'Balances brightness and fire.'],
                ['Pavilion angle', 'About 40.6 to 41°', 'Sends light back up through the top.'],
                ['Girdle', 'Thin to slightly thick', 'Too thin chips easily; too thick adds hidden weight.'],
                ['Culet', 'None or very small', 'A large culet shows as a dark dot in the center.'],
              ],
            } },
            'These are guides, not rules: the cut grade already weighs them together. For fancy shapes there is no cut grade, so look for Excellent polish and symmetry, a depth under about 65% so weight is not hidden underneath, and a length-to-width ratio you like. Our filters let you set the table, the depth and the ratio.',
          ],
        },
        {
          id: 'fluorescence',
          heading: 'Fluorescence',
          blocks: [
            'Some stones glow, usually blue, under ultraviolet light such as a black light. IGI grades it as None, Faint, Medium or Strong. In normal light it almost never shows. In rare cases, strong fluorescence can make a stone look slightly hazy in bright daylight, so with a strong grade, ask us for a video.',
          ],
        },
        {
          id: 'starting-points',
          heading: 'Good starting points',
          blocks: [
            { table: {
              caption: 'Starting points for three goals',
              head: ['If you want', 'Start with', 'Why'],
              rows: [
                ['The best value', 'G to H color, VS2 to SI1 clarity (eye-clean), Excellent cut', 'Looks white and clean once set, for much less than the top grades'],
                ['A balanced ring stone', 'F to G color, VS1 to VS2 clarity, Ideal or Excellent cut', 'Bright and clean, with a comfortable margin'],
                ['The top grades', 'D to E color, IF to VVS clarity, Ideal cut', 'For buyers who want the highest grades on the report'],
              ],
            } },
            'In step cuts (emerald, asscher), move one step up in clarity and color from these starting points.',
          ],
        },
        {
          id: 'balance',
          heading: 'Weighing them for your budget',
          blocks: [
            { list: [
              '**Put cut first.** A well-cut stone looks brighter and larger than a poorly cut one of higher color or clarity.',
              '**Go eye-clean, not flawless.** VS2 and above usually look clean to the eye; SI1 often does, stone by stone.',
              '**Match color to metal.** G or H often looks as white as D in a setting, and I or J suits yellow and rose gold.',
              '**Check the treatment line too.** It is not a C, but it is part of what you are buying.',
            ] },
          ],
        },
        {
          id: 'beyond',
          heading: 'Beyond the 4Cs',
          blocks: [
            'Two stones with the same four grades can still differ. Before you choose, also check:',
            { list: [
              '**The report itself**: that it matches the stone and checks out on the lab’s own website. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
              '**Treatment**: as grown, or treated after growth. See [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
              '**Proportions and ratio**: for fancy shapes, the outline you like matters more than any grade.',
              '**Where the inclusions sit**: ask us for a closer look if a stone’s clarity is SI.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Which C matters most?', 'Cut, because it decides the sparkle. Then choose the color and clarity that look right to you within your budget.'],
        ['Is fluorescence bad?', 'Not usually. Faint fluorescence rarely shows. Strong fluorescence can make a stone look slightly hazy in daylight in some cases, so compare videos or ask us.'],
        ['Is a D color worth it?', 'Only if you want the top grade on the report. Once set, most people cannot tell D from F, or F from G, so many buyers put the difference into cut or size instead.'],
        ['What does “eye-clean” mean?', 'That no inclusion can be seen without magnification, from a normal viewing distance. VS2 and above usually look clean to the eye; SI1 often does, depending on where the inclusions sit.'],
        ['Do the 4Cs work the same for laboratory-grown and natural diamonds?', 'Yes. Both are graded on the same scales for carat, color, clarity and cut. The report also states that the stone is laboratory-grown, its growth method and any treatment.'],
      ],
      shop: [
        ['Most brilliant', '/laboratory-grown-diamonds/?cut=Ideal,Excellent&polish=Excellent&sym=Excellent', 'Top cut, polish and symmetry.'],
        ['Best value', '/laboratory-grown-diamonds/?color=F,G,H&clarity=VS1,VS2,SI1', 'Grades that look excellent for less.'],
      ],
      related: ['choosing-a-shape', 'how-to-read-an-igi-report', 'one-carat-laboratory-grown-diamond-price'],
    },

    {
      slug: 'one-carat-laboratory-grown-diamond-price',
      title: '1-carat laboratory-grown diamond prices',
      description: 'What a 1-carat laboratory-grown diamond (CVD) costs, in US$ and Indian rupees, by color, clarity, shape and treatment, from the stones we have for sale.',
      short: '1-carat prices',
      eyebrow: 'Prices from our stock',
      intro: `What does a 1-carat laboratory-grown diamond cost? These ranges come straight from the ${p.count} stones of 0.90 to 1.19 ct in our stock, updated whenever our stock list changes. Prices are in US$.`,
      updated: today,
      sections: [
        {
          id: 'overall',
          heading: 'The overall range',
          blocks: [
            p.all
              ? { table: { caption: 'Prices of 0.90 to 1.19 ct stones in our stock', head, rows: [p.all] } }
              : 'We have too few stones of this size in stock right now to show a range. Ask us and we will check our stock and rough.',
            '“Middle” is the median: half the stones cost less, half cost more. Each stone’s exact price is on its page, and stones marked “price on request” are not counted.',
          ],
        },
        {
          id: 'price-in-india',
          heading: '1-carat price in India, in rupees',
          blocks: [
            ...(p.rupees.length
              ? [
                  { table: { caption: 'Approximate prices in rupees of 0.90 to 1.19 ct stones in our stock, before and with GST', head: ['Price', 'Rupees, before GST', `Rupees, with ${site.gstRates.stones} GST`, 'US$'], rows: p.rupees } } as Block,
                ]
              : ['We have too few stones of this size in stock right now to show a range.']),
            `Our prices are set in US$, so the rupee amounts are approximate and move with the daily exchange rate. ${gstSentence('on top of the price', 'stones')} Your written quote confirms the final amount.`,
            `Buyers in India pay by ${site.paymentMethods.india.join(' or ')}. Insured shipping across India is free, and there is no import duty on an order delivered in India. To see every price on the site in rupees, choose ₹ in the currency menu.`,
          ],
        },
        {
          id: 'by-color',
          heading: 'By color',
          blocks: p.colors.length ? [{ table: { caption: 'Prices by color', head, rows: p.colors } }] : ['Too few stones to compare right now.'],
        },
        {
          id: 'by-clarity',
          heading: 'By clarity',
          blocks: p.clarities.length ? [{ table: { caption: 'Prices by clarity', head, rows: p.clarities } }] : ['Too few stones to compare right now.'],
        },
        {
          id: 'by-shape',
          heading: 'By shape and treatment',
          blocks: [
            ...(p.shapes.length ? [{ table: { caption: 'Prices by shape (shapes with at least three stones)', head, rows: p.shapes } } as Block] : []),
            ...(p.treatments.length ? [{ table: { caption: 'Prices by treatment', head, rows: p.treatments } } as Block] : []),
            'Shapes with fewer than three stones of this size are left out, so a single stone never stands in for a range.',
          ],
        },
        {
          id: 'per-carat',
          heading: 'How price per carat grows with size',
          blocks: [
            'Price per carat is the stone’s price divided by its weight. It is the fairest way to compare stones of different sizes, because a heavier stone is not simply a lighter one multiplied: larger rough is harder to grow and to cut well, so each carat usually costs more as the stone gets heavier.',
            ...(p.perCarat.length
              ? [{ table: { caption: 'Middle price per carat and middle price, by size, across our stock', head: ['Size', 'Stones', 'Middle per carat', 'Middle price'], rows: p.perCarat } } as Block]
              : []),
            'Read across the rows to see where a step up in size costs the most. If two sizes are close in price per carat, the larger stone may be the better use of your budget; if the jump is steep, a stone just below the step can give you nearly the same look for less.',
          ],
        },
        {
          id: 'size',
          heading: 'How big a 1-carat stone looks',
          blocks: [
            'Carat is weight, so the same weight faces up at different sizes in different shapes. Long shapes spread their weight across the finger; deep cuts keep some of it underneath, where you cannot see it.',
            ...(p.sizes.length
              ? [{ table: { caption: 'Typical face-up size near 1 carat, by shape, measured from our stock', head: ['Shape', 'Stones', 'Length × width', 'Typical weight'], rows: p.sizes } } as Block]
              : []),
            'These are the middle measurements of the stones between 0.90 and 1.19 ct in our stock. Every stone page shows its own length, width and depth, so compare the millimeters, not only the carats.',
          ],
        },
        {
          id: 'what-moves-price',
          heading: 'What moves the price',
          blocks: [
            { list: [
              '**Color and clarity**, most of all at the top grades. The step from G to D, or from VS to VVS, often costs more than it changes the look.',
              '**Cut quality**: Ideal and Excellent cuts cost more and look brighter. This is the C you see most.',
              '**Weight steps**: stones at 1.00 ct and above often cost more per carat than stones just under.',
              '**Shape**: shapes that keep more of the rough, or are in high demand, are priced differently. Compare within one shape first.',
              '**Treatment**: some buyers pay more for an as-grown stone. See [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
            ] },
            'A laboratory-grown diamond costs much less than a natural diamond of the same grades. Jewelers buying in volume can see our [trade price list](/for-jewelers/#trade-prices).',
          ],
        },
        {
          id: 'budget',
          heading: 'Getting the most for your budget',
          blocks: [
            { steps: [
              '**Choose the shape first.** It changes the look and the size more than any grade. See [choosing a shape](/learn/choosing-a-shape/).',
              '**Keep the cut high.** Ideal or Excellent for rounds; Excellent polish and symmetry for other shapes.',
              '**Then choose color and clarity you cannot tell apart from the top grades.** For most people, G to H and VS look white and clean once set.',
              '**Look just under the round weights.** A 0.95 ct stone faces up almost like a 1.00 ct stone.',
              '**Compare price per carat**, not only the total, when you weigh two sizes.',
              '**Check the report** and its treatment line before you decide. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
            ] },
          ],
        },
        {
          id: 'included',
          heading: 'What the price includes',
          blocks: [
            { list: [
              '**An IGI report**: the stone’s own, which you can check on IGI’s website before you pay, or, for a stone without one, a report we get for you before dispatch, included in the price.',
              '**Free, fully insured shipping** worldwide, by the courier service you prefer.',
              '**Import duties and taxes are not included.** The buyer pays them in their own country, and your quote includes an estimate.',
              `**Payment** in full, after we confirm the order with you in writing: ${paymentText()}.`,
            ] },
            'Prices are set in US$. The other currencies on the site are approximate conversions for display only; your written quote confirms the final price.',
          ],
        },
      ],
      faqs: [
        ['What is the price of a 1-carat laboratory-grown diamond in India?', `It depends on the color, clarity, shape and treatment. The [table in rupees](/learn/one-carat-laboratory-grown-diamond-price/#price-in-india) shows the lowest, middle and highest prices in our stock, before and with ${site.gstRates.stones} GST.`],
        ['Why do two 1-carat stones cost different amounts?', 'Because of color, clarity, cut, polish, symmetry, fluorescence and treatment. Compare those on each stone page.'],
        ['Are the prices final?', 'They are our listed prices in US$. Other currencies on the site are approximate, and your written quote confirms the final price before you pay.'],
        ['Is a 0.95 ct stone a good buy?', 'Often, yes. It faces up almost the same as a 1.00 ct stone, and stones just under a round weight usually cost less per carat. Compare the millimeters on both stone pages.'],
        ['Can you find a 1-carat stone you do not list?', 'Tell us the shape and grades you want. We check our stock and our rough, and reply with what we can offer.'],
        ['Do jewelers get different prices?', 'Yes. Our trade price list, in US$ per carat by size, is on the For jewelers page, for orders of US$5,000 or more.'],
      ],
      shop: [
        ['All 0.90 to 1.19 ct stones', stockPath('1-carat'), 'Every stone in this size, with its price.'],
        ['Under 1 carat', '/laboratory-grown-diamonds/?carat=0.9-0.99', 'Nearly the same size, often for less.'],
        ['2- and 3-carat prices', '/learn/two-and-three-carat-laboratory-grown-diamond-prices/', 'What a larger stone costs.'],
      ],
      related: ['the-4cs', 'choosing-a-shape', 'engagement-ring-guide'],
    },

    {
      slug: 'choosing-a-shape',
      title: 'Choosing a laboratory-grown diamond shape',
      description: 'The ten laboratory-grown diamond shapes we cut, compared: how each looks, the length-to-width ratios to look for, and how shape changes color and clarity.',
      short: 'Choosing a shape',
      eyebrow: 'Ten shapes',
      intro: 'Shape changes everything: how big a stone looks, how it sparkles, and which grades you need. Here are the ten shapes we cut, and what to look for in each.',
      updated: WRITTEN,
      sections: [
        {
          id: 'families',
          heading: 'Brilliant cuts and step cuts',
          blocks: [
            '**Brilliant cuts** (round, oval, pear, marquise, heart, cushion, princess, radiant) have many small, angled facets that break light into sparkle. They hide small inclusions and a little color well.',
            '**Step cuts** (emerald, asscher) have long, flat facets in rows, like stairs. They give a calm, mirror-like flash and show the inside of the stone clearly, so choose higher clarity.',
          ],
        },
        {
          id: 'shapes',
          heading: 'The ten shapes',
          blocks: [
            { table: {
              caption: 'Shapes compared',
              head: ['Shape', 'Looks', 'Length to width', 'Tip'],
              rows: [
                [shapeLink('round'), 'The most sparkle', 'About 1.00', 'The only shape with a cut grade'],
                [shapeLink('oval'), 'Long, looks larger for its weight', '1.30 to 1.50', 'Check for a dark “bow tie” across the middle'],
                [shapeLink('pear'), 'A soft drop', '1.45 to 1.75', 'Protect the point with a prong'],
                [shapeLink('marquise'), 'Long and slim, the most spread', '1.85 to 2.10', 'Color can show in the tips'],
                [shapeLink('heart'), 'Romantic, bold', '0.90 to 1.10', 'Best from about 0.70 ct, so the shape reads'],
                [shapeLink('cushion'), 'Soft square, gentle sparkle', '1.00 to 1.10 (or longer)', 'Shows a little more color'],
                [shapeLink('princess'), 'Sharp square, bright', '1.00 to 1.05', 'Protect the corners'],
                [shapeLink('radiant'), 'Trimmed corners, lots of sparkle', '1.00 to 1.35', 'Hides inclusions well'],
                [shapeLink('emerald'), 'Long step cut, elegant flash', '1.30 to 1.50', 'Choose VS or better'],
                [shapeLink('asscher'), 'Square step cut, deco look', '1.00 to 1.05', 'Choose VS or better, higher color'],
              ],
            } },
          ],
        },
        {
          id: 'size',
          heading: 'Which shapes look biggest',
          blocks: [
            'For the same weight, long shapes (marquise, oval, pear) spread more across the finger than round or square ones. Deep cuts hide weight underneath, so compare the length and width in millimeters on each stone page, and use the L/W filter to find the outline you like.',
          ],
        },
      ],
      faqs: [
        ['Which shape sparkles most?', 'The round brilliant, closely followed by radiant, oval and pear. Step cuts flash rather than sparkle.'],
        ['Which shape hides inclusions best?', 'Brilliant cuts with many facets, such as round, radiant and cushion. Step cuts show them most.'],
      ],
      shop: SHAPE_IDS.slice(0, 4).map((shape): [string, string, string] => [
        `${SHAPE_LABELS[shape]} stones`,
        `/laboratory-grown-diamonds/shape/${shape}/`,
        `Every ${SHAPE_LABELS[shape].toLowerCase()} laboratory-grown diamond in our stock.`,
      ]),
      related: ['the-4cs', 'engagement-ring-guide', 'one-carat-laboratory-grown-diamond-price'],
    },

    {
      slug: 'gold-karats-hallmark-huid',
      title: 'Gold karats, the BIS hallmark and HUID',
      description: 'What 18K and 14K gold mean, how yellow, white and rose gold differ, and how to read and check the BIS hallmark and 6-digit HUID on gold jewelry in India.',
      short: 'Gold karats, hallmark and HUID',
      eyebrow: 'Jewelry metals',
      intro: 'Our gold jewelry is made in 18K and 14K gold and carries India’s BIS hallmark with an HUID. Here is what those marks mean and how to check them yourself.',
      updated: WRITTEN,
      sections: [
        {
          id: 'karats',
          heading: 'What a karat means',
          blocks: [
            'Karat (K) tells you how much of the metal is gold, out of 24 parts. The rest is other metals that make it harder and set its color.',
            { table: {
              caption: 'Gold karats and gold content',
              head: ['Karat', 'Gold content', 'Hallmark grade', 'Notes'],
              rows: [
                ['24K', '99.9%', '–', 'Too soft for set jewelry'],
                ['22K', '91.6%', '22K916', 'Traditional in India; soft for stone settings'],
                ['18K', '75.0%', '18K750', 'Rich color, holds stones well'],
                ['14K', '58.5%', '14K585', 'Harder and more affordable'],
              ],
            } },
          ],
        },
        {
          id: 'colors',
          heading: 'Yellow, white and rose gold',
          blocks: [
            { list: [
              '**Yellow gold** is gold mixed with silver and copper. Warm, classic, and kind to I and J colors.',
              '**White gold** is gold mixed with white metals, then usually rhodium plated for a bright white finish. The plating can wear over the years and can be renewed.',
              '**Rose gold** has more copper, for a soft pink tone.',
            ] },
          ],
        },
        {
          id: 'hallmark',
          heading: 'The BIS hallmark and HUID',
          blocks: [
            'In India, gold jewelry must be hallmarked by the Bureau of Indian Standards (BIS). A hallmark has three parts:',
            { list: [
              '**The BIS mark**, a triangle logo.',
              '**The purity grade**, for example 18K750.',
              '**The HUID**, a 6-character code unique to that piece (Hallmark Unique Identification).',
            ] },
            'Our gold jewelry carries the BIS hallmark with its HUID, and the HUID is on your invoice. Gold watch cases are hallmarked too; India’s hallmarking order exempts watches, so a watch’s marks are confirmed with its quote.',
          ],
        },
        {
          id: 'check',
          heading: 'How to check an HUID',
          blocks: [
            { steps: [
              'Install the free **BIS CARE** app from the Bureau of Indian Standards.',
              'Choose “Verify HUID” and enter the 6-character code from the piece or the invoice.',
              'The app shows the jeweler, the article type, the purity and the hallmarking center on record. They must match your piece.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Is 18K or 14K better?', '18K has more gold and a richer color; 14K is harder and costs less. Both hold laboratory-grown diamonds securely.'],
        ['Will white gold turn yellow?', 'Over years the rhodium plating can wear and show a faint warm tone. Replating restores the bright white.'],
      ],
      shop: [
        ['Gold jewelry', stockPath('gold'), 'Every design in 18K and 14K gold.'],
        ['Custom design', '/custom-design/', 'Choose the karat and gold color for your piece.'],
      ],
      related: ['silver-jewelry-with-laboratory-grown-diamonds', 'engagement-ring-guide', 'mangalsutra-guide'],
    },

    {
      slug: 'silver-jewelry-with-laboratory-grown-diamonds',
      title: 'Silver jewelry with laboratory-grown diamonds',
      description: '925 sterling silver set with laboratory-grown diamonds: what 925 means, plating, hallmarks, tarnish and care, and why silver is a smart everyday choice.',
      short: 'Silver jewelry',
      eyebrow: '925 sterling silver',
      intro: 'Silver lets you wear laboratory-grown diamonds every day at a gentler price. Here is what 925 silver is, how it is finished and marked, and how to keep it bright.',
      updated: WRITTEN,
      sections: [
        {
          id: 'what',
          heading: 'What 925 sterling silver is',
          blocks: [
            '925 sterling silver is 92.5% silver, with 7.5% other metals, usually copper, to make it strong enough to wear and to hold stones. The “925” stamp tells you the silver content.',
          ],
        },
        {
          id: 'finish',
          heading: 'Plating and finish',
          blocks: [
            'Silver can darken (tarnish) when it meets air, moisture, sweat and chemicals. Many silver pieces are rhodium plated: a thin, bright layer that slows tarnish and gives a white shine that suits laboratory-grown diamonds. Each design page states its plating.',
          ],
        },
        {
          id: 'hallmark',
          heading: 'Hallmarks on silver',
          blocks: [
            'In India, hallmarking of silver is voluntary for now, but since 1 September 2025 any hallmarked silver must carry an HUID, like gold. Our silver jewelry carries the BIS hallmark. See [gold karats, the BIS hallmark and HUID](/learn/gold-karats-hallmark-huid/) for how to check one.',
          ],
        },
        {
          id: 'care',
          heading: 'Care',
          blocks: [
            { list: [
              'Put it on last: after perfume, lotion and hair spray.',
              'Take it off for swimming, cleaning and exercise.',
              'Store it dry, in its pouch or a closed box.',
              'Wipe it with a soft cloth. For a deeper clean, mild soap and warm water, then dry well.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Is silver strong enough for laboratory-grown diamonds?', 'Yes, for everyday pieces such as pendants, earrings and fashion rings. For a ring worn every day for years, gold holds stones more firmly.'],
        ['Can plating be renewed?', 'Yes. A jeweler can replate rhodium when it wears.'],
      ],
      shop: [
        ['Silver jewelry', stockPath('silver'), 'Every design in 925 sterling silver.'],
        ['All jewelry', '/jewelry/', 'Gold and silver, set with laboratory-grown diamonds.'],
      ],
      related: ['gold-karats-hallmark-huid', 'the-4cs', 'mangalsutra-guide'],
    },

    {
      slug: 'engagement-ring-guide',
      title: 'How to choose an engagement ring',
      description: 'How to choose an engagement ring with a laboratory-grown diamond: setting the budget, choosing the stone, the setting and metal, and getting the size right.',
      short: 'Engagement rings',
      eyebrow: 'Engagement rings',
      intro: 'An engagement ring is two choices: the stone and the setting. Here is a simple order to make them in, and how to get the size right the first time.',
      updated: WRITTEN,
      sections: [
        {
          id: 'budget',
          heading: '1. Set the budget',
          blocks: [
            'Decide the total first, then split it between the stone and the setting. A laboratory-grown diamond lets the same budget buy a larger stone or better grades. Our [1-carat price guide](/learn/one-carat-laboratory-grown-diamond-price/) shows what our stock costs today.',
          ],
        },
        {
          id: 'stone',
          heading: '2. Choose the stone',
          blocks: [
            { list: [
              '**Shape first**: it sets the look of the ring. See [choosing a shape](/learn/choosing-a-shape/).',
              '**Cut next**: the biggest effect on sparkle.',
              '**Then color and clarity**: G to H and VS are clean and white to the eye for most people.',
              '**Check the report** and its treatment line. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
            ] },
          ],
        },
        {
          id: 'setting',
          heading: '3. Choose the setting',
          blocks: [
            { table: {
              caption: 'Common engagement ring settings',
              head: ['Setting', 'Look', 'Good to know'],
              rows: [
                ['Solitaire', 'One stone, nothing to distract', 'Four prongs show more stone; six hold it more securely'],
                ['Halo', 'A ring of small stones around the center', 'Makes the center stone look larger'],
                ['Three-stone', 'A center stone with one on each side', 'Side stones can be a different shape'],
                ['Pavé band', 'Small stones set along the band', 'Adds sparkle; harder to resize'],
              ],
            } },
            'Choose the metal to suit the stone and the wearer: 18K for a richer color, 14K for extra hardness. See [gold karats, the BIS hallmark and HUID](/learn/gold-karats-hallmark-huid/).',
          ],
        },
        {
          id: 'size',
          heading: '4. Get the size right',
          blocks: [
            'Measure a ring that fits the wearer’s ring finger well, at the end of the day when fingers are largest. Our [ring size guide](/learn/ring-size-guide/) shows how to measure at home and converts US, UK, European and Indian sizes, with a sizer you can print.',
          ],
        },
        {
          id: 'order',
          heading: 'How ordering works with us',
          blocks: [
            { steps: [
              'Choose a stone from our stock and press “Set in jewelry”, or pick a ring design.',
              'Tell us the metal, the size and any changes in the design brief.',
              `We confirm every detail in writing. Made-to-order rings take ${site.makingTime}.`,
              'You pay in full, and we ship by insured courier.',
            ] },
          ],
        },
      ],
      faqs: [
        ['How big should the stone be?', 'There is no rule. Many buyers choose between 0.70 and 1.50 ct. Compare sizes in millimeters, and remember long shapes look larger.'],
        ['Can I design my own ring?', 'Yes. Send a sketch or a photo through our custom design brief, and our manufacturing partners make it in gold or silver.'],
      ],
      shop: [
        ['Engagement rings', `/jewelry/category/engagement-rings/`, `Our ${CATEGORIES['engagement-rings'].toLowerCase()}, with a ring size guide.`],
        ['Design your own', '/custom-design/', 'Choose a stone and describe your ring.'],
      ],
      related: ['choosing-a-shape', 'the-4cs', 'gold-karats-hallmark-huid'],
    },

    {
      slug: 'mangalsutra-guide',
      title: 'Choosing a mangalsutra with laboratory-grown diamonds',
      description: 'How to choose a mangalsutra set with laboratory-grown diamonds: traditional and everyday styles, chain length, black beads, gold and hallmark, and care.',
      short: 'Mangalsutras',
      eyebrow: 'Mangalsutras',
      intro: 'A mangalsutra is a necklace that many married women in India wear every day. Today’s designs range from traditional long strands to light pieces for work. Here is how to choose one set with laboratory-grown diamonds.',
      updated: WRITTEN,
      sections: [
        {
          id: 'styles',
          heading: 'Traditional and everyday styles',
          blocks: [
            'A mangalsutra traditionally pairs black beads with gold, often with a pendant, and styles differ from region to region. Everyday designs keep the black beads and the meaning, but use a finer chain and a small pendant that sits well with office and casual clothes.',
          ],
        },
        {
          id: 'length',
          heading: 'Chain length',
          blocks: [
            { list: [
              '**About 40 to 45 cm (16 to 18 inches)**: sits near the collarbone. A popular length for daily wear.',
              '**About 50 to 60 cm (20 to 24 inches)**: falls lower, for necklines and festive wear.',
              '**Longer traditional strands** hang further, closer to classic designs.',
            ] },
            'Tell us the length you want in your message; it is part of the quote.',
          ],
        },
        {
          id: 'pendant',
          heading: 'The pendant and stones',
          blocks: [
            'For a pendant worn every day, choose secure settings such as bezel or claw settings with a low profile, so it does not catch on clothes. Small laboratory-grown diamonds in G to H color and VS clarity look bright and white in gold.',
          ],
        },
        {
          id: 'gold',
          heading: 'Gold and hallmark',
          blocks: [
            'The gold parts of a mangalsutra are hallmarked like any gold jewelry, with the BIS mark, the purity grade and an HUID. See [gold karats, the BIS hallmark and HUID](/learn/gold-karats-hallmark-huid/).',
          ],
        },
        {
          id: 'care',
          heading: 'Care for a piece you wear every day',
          blocks: [
            { list: [
              'Black beads are strung on thread or wire. Have the strand checked every year or two, and restrung if it stretches.',
              'Take it off for swimming and heavy work.',
              'Clean the pendant with mild soap and warm water and a soft brush; dry the beads well.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Can I wear a laboratory-grown diamond mangalsutra every day?', 'Yes. Laboratory-grown diamonds are as hard as natural diamonds. Choose a secure setting and have the bead strand checked from time to time.'],
        ['Can you make a mangalsutra to my design?', 'Yes. Send a photo or sketch through our custom design brief, with the length and the gold you want.'],
      ],
      shop: [
        ['Mangalsutras', '/jewelry/category/mangalsutras/', 'Our mangalsutras set with laboratory-grown diamonds.'],
        ['Custom design', '/custom-design/', 'Your own mangalsutra, made to your design.'],
      ],
      related: ['gold-karats-hallmark-huid', 'silver-jewelry-with-laboratory-grown-diamonds', 'the-4cs'],
    },

    {
      slug: 'post-growth-treatment-explained',
      title: 'Post-growth treatment, explained',
      description: 'What “as grown” and “post-growth treatment” mean on a laboratory-grown diamond report, why some CVD stones are treated, and how treatment is disclosed.',
      short: 'Post-growth treatment',
      eyebrow: 'Treatment and disclosure',
      intro: 'Some laboratory-grown diamonds are treated after they are grown, usually to improve their color. Treatment is not a flaw, but it must always be disclosed. Here is how to read it.',
      updated: WRITTEN,
      sections: [
        {
          id: 'why',
          heading: 'Why some stones are treated',
          blocks: [
            'CVD crystals can grow with a slight brownish tint. A short treatment at high pressure and high temperature (HPHT) after growth can reduce it and improve the color grade. Other treatments exist, mainly to create fancy colors.',
            'HPHT treatment of a laboratory-grown diamond is generally permanent: it does not wear off in normal use.',
          ],
        },
        {
          id: 'report',
          heading: 'How it shows on the report',
          blocks: [
            { table: {
              caption: 'Treatment statements on an IGI report',
              head: ['The report says', 'What it means'],
              rows: [
                [`“${IGI_AS_GROWN}”`, 'The lab found no sign of treatment after growth.'],
                ['“Indications of post-growth treatment”', 'The stone was treated after growth, usually to improve color.'],
              ],
            } },
            'If a report says neither, do not assume the stone is as grown: ask the seller to confirm in writing.',
          ],
        },
        {
          id: 'disclosure',
          heading: 'Disclosure is the rule',
          blocks: [
            'India’s BIS standard IS 19469:2025 requires any treatment of a laboratory-grown diamond to be disclosed. On our site, every stone in our stock shows its treatment on its card and in the table. With an IGI report, its page quotes IGI’s own words; without one, the page states our own disclosure and says so. You can filter for as-grown or treated stones.',
          ],
        },
        {
          id: 'choosing',
          heading: 'As grown or treated?',
          blocks: [
            'Both are laboratory-grown diamonds, graded on the same 4Cs. Some buyers prefer as-grown stones and pay a little more; others choose a treated stone for a higher color at the same budget. What matters is that you know, and that the price reflects it.',
          ],
        },
      ],
      faqs: [
        ['Is a treated stone less durable?', 'No. Treatment changes color, not hardness. A treated laboratory-grown diamond wears the same way.'],
        ['How do I find as-grown stones?', 'Use the Treatment filter under “All filters” on our search, or open the as-grown link on this page.'],
      ],
      shop: [
        ['As-grown stones', stockPath('as-grown'), 'No post-growth treatment, as their IGI report or we state it.'],
        ['Treated stones', '/laboratory-grown-diamonds/?treat=post-growth', 'Treated after growth, disclosed in IGI’s words.'],
      ],
      related: ['cvd-vs-hpht', 'how-to-read-an-igi-report', 'the-4cs'],
    },
    {
      slug: 'ring-size-guide',
      title: 'Ring size guide: US, UK, European and Indian sizes',
      description: 'Find your ring size at home: measure a ring or your finger, convert US, UK, European and Indian sizes, and print our ring sizer. We confirm it before making.',
      short: 'Ring sizes',
      eyebrow: 'Ring sizes',
      intro: 'A ring that fits is comfortable all day and safe on the finger. Here is how to find your size at home in a few minutes, a chart that converts every common size, and a sizer you can print.',
      updated: '2026-12-04',
      sections: [
        {
          id: 'existing-ring',
          heading: 'The easiest way: measure a ring that fits',
          blocks: [
            'If you already own a ring that fits the right finger well, measure it. This is more accurate than measuring the finger itself.',
            { steps: [
              'Lay the ring flat on a ruler with millimeters.',
              'Measure straight across the inside, from inner edge to inner edge. This is the inside diameter.',
              'Find the nearest diameter in the chart below. If you fall between two sizes, choose the larger one.',
            ] },
            `Or print our [ring sizer](${RING_SIZER_PATH}) and lay the ring on its circles: the circle that sits just inside the ring is your size.`,
          ],
        },
        {
          id: 'finger',
          heading: 'Measure your finger',
          blocks: [
            { steps: [
              'Cut a thin strip of paper, about 10 cm long and 5 mm wide (a strip from our printable sizer works too).',
              'Wrap it around the base of the finger, snug but not tight. It must slide over the knuckle.',
              'Mark where the end overlaps, then lay the strip flat and measure from the end to the mark in millimeters. This is the circumference.',
              'Find the nearest circumference in the chart. Between two sizes, choose the larger one.',
            ] },
            { note: 'Measure at the end of the day, when fingers are at their largest, and not when your hands are cold. Measure two or three times: the same number each time means you have it.' },
          ],
        },
        {
          id: 'chart',
          heading: 'Ring size chart',
          blocks: [
            { table: {
              caption: 'Ring size conversions (approximate)',
              head: ['US / Canada', 'UK / Australia', 'Europe', 'India', 'Inside diameter', 'Inside circumference'],
              rows: RING_SIZES.map((r) => [r.us, r.uk, r.eu, r.india, `${r.diameterMm.toFixed(1)} mm`, `${r.circumferenceMm.toFixed(1)} mm`]),
            } },
            'Sizes vary slightly from maker to maker, so treat the chart as a guide. Tell us the size in whichever system you know, and the measurement if you have one: we confirm the size with you before your ring is made.',
          ],
        },
        {
          id: 'tips',
          heading: 'Getting it right',
          blocks: [
            { list: [
              '**Wide bands fit tighter.** For a band 6 mm or wider, choose half a size up.',
              '**Knuckles matter.** If your knuckle is much wider than the base of your finger, size for the knuckle so the ring goes on, and ask us about sizing beads inside the band.',
              '**Buying as a surprise?** Borrow a ring the wearer uses on the same finger, or ask a friend or family member. The right and left hands often differ by half a size.',
              '**Pavé and eternity bands** with stones all the way around are hard to resize afterwards, so it is worth measuring carefully.',
            ] },
          ],
        },
        {
          id: 'order',
          heading: 'How sizing works when you order',
          blocks: [
            { steps: [
              'Choose your ring size on the design page, or choose “Not sure yet”.',
              'In your message, add your size in any system, or the diameter or circumference you measured.',
              `We confirm the size with you in writing before the ring is made. Made-to-order rings take ${site.makingTime}.`,
            ] },
          ],
        },
      ],
      faqs: [
        ['What is the most common ring size?', 'There is no single answer, but many women choose between US 5 and 7 (Indian 9 to 14), and many men between US 8 and 11 (Indian 17 to 25).'],
        ['Can a ring be resized later?', 'Plain gold and silver bands usually can, by a size or so. Rings with stones set all the way around usually cannot, so please measure carefully. Ask us before you order.'],
        ['I only know my Indian ring size. Is that enough?', 'Yes. Tell us your Indian size in your message, and we confirm the matching size with you before making the ring.'],
        ['Does the printable sizer work on any printer?', 'Yes, if you print at 100% scale (“Actual size”), not “Fit to page”. Check the 5 cm line on the sheet with a ruler before you use it.'],
      ],
      shop: [
        ['Engagement rings', '/jewelry/category/engagement-rings/', 'Choose your size on each ring page.'],
        ['Wedding bands', '/jewelry/category/wedding-bands/', 'Plain and stone-set bands in gold and silver.'],
        ['Printable ring sizer', RING_SIZER_PATH, 'A strip and circles to print at home.'],
      ],
      related: ['engagement-ring-guide', 'gold-karats-hallmark-huid', 'silver-jewelry-with-laboratory-grown-diamonds'],
    },
    {
      slug: 'buying-laboratory-grown-diamonds-wholesale',
      title: 'How to buy laboratory-grown diamonds wholesale from Surat',
      description: 'A practical guide for jewelers and traders: certified stones and small sizes by sieve, trade prices, checks before you pay, payment, shipping and duties.',
      short: 'Buying wholesale from Surat',
      eyebrow: 'For jewelers and traders',
      intro: 'Most jewelers who buy laboratory-grown diamonds in volume buy them from Surat. Here is how the trade works: how stones are sold, what to ask for, how prices are set, what to check before you pay, and how an order reaches you.',
      updated: '2026-12-22',
      sections: [
        {
          id: 'why-surat',
          heading: 'Why Surat',
          blocks: [
            'Surat, in Gujarat, is the world’s largest center for cutting and polishing. Most stones in the trade pass through its workshops at some point, and the skills, tools and suppliers are all in one city.',
            'Our families have cut and polished in Surat for 40 years. We buy CVD rough and cut, polish and grade every stone in our own workshop, so we can tell you exactly what each stone is and where it has been.',
          ],
        },
        {
          id: 'two-ways',
          heading: 'Two ways stones are sold',
          blocks: [
            { table: {
              caption: 'Certified stones and small sizes by sieve',
              head: ['', 'Certified stones', 'Small sizes by sieve'],
              rows: [
                ['Sizes', 'Larger stones, listed one by one', '0.002 to 0.17 ct'],
                ['Sold by', 'The stone, priced per carat', 'Total carat weight, in parcels'],
                ['Grading report', 'An IGI report, or one on request at no extra cost', 'None for each stone; growth method and treatment stated for the parcel'],
                ['Typical use', 'Center stones, pairs, solitaires', 'Pavé, halos, eternity bands, accents'],
              ],
            } },
            'A certified stone has its report number laser-inscribed on its girdle, so the report and the stone can be matched. Small sizes are sorted through sieves, plates with holes of a set size, so every stone in a parcel falls within the same size range.',
          ],
        },
        {
          id: 'what-to-ask',
          heading: 'What to tell a supplier',
          blocks: [
            'The clearer the request, the faster and closer the quote. Send:',
            { list: [
              '**Shape and size:** carat weight or millimeters for larger stones, the sieve range for small sizes.',
              '**Color and clarity range:** for example G to H, VS1 to VS2.',
              '**Treatment:** as grown only, or post-growth treated accepted. See [post-growth treatment, explained](/learn/post-growth-treatment-explained/).',
              '**Cut, polish and symmetry** for round stones, if you have a minimum.',
              '**Quantity:** number of stones or total carats, and whether you need pairs for earrings.',
              '**Reports:** which stones need an IGI report.',
              '**Delivery country**, so the quote can include shipping.',
            ] },
          ],
        },
        {
          id: 'prices',
          heading: 'How trade prices work',
          blocks: [
            'Stones are priced in US$ per carat. The price per carat rises with size, color and clarity, and as-grown stones usually cost a little more than treated stones of the same grade. Prices of laboratory-grown diamonds also move more often than those of natural diamonds, so a quote is valid for a short time and is best compared with others for the same specification.',
            'Our trade price list is on our [For jewelers](/for-jewelers/) page, in US$ per carat by size, and you can download it as a spreadsheet. It applies to orders of US$5,000 or more; for smaller orders, ask us for a quote.',
          ],
        },
        {
          id: 'checks',
          heading: 'Checking stones before you pay',
          blocks: [
            { list: [
              `**Verify the report.** Enter the report number on IGI’s website and check that the grades and measurements match. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).`,
              '**Check the inscription.** Under a loupe, the number on the girdle should match the report.',
              `**See the stone.** We show any stone on a live WhatsApp video call on request, and hold it for ${site.holdTime} while you decide.`,
              '**For parcels by sieve,** get the total weight, sieve range, color and clarity range, growth method and treatment in writing.',
              '**Check the name on the invoice.** It should say “laboratory-grown diamond” with the growth method, as India’s BIS standard IS 19469:2025 requires.',
            ] },
          ],
        },
        {
          id: 'ordering',
          heading: 'Ordering, payment and shipping',
          blocks: [
            { steps: [
              'Send a trade inquiry with your request, by the form on our [For jewelers](/for-jewelers/) page, WhatsApp or email.',
              'We confirm the stones, prices and total in writing, on WhatsApp and email.',
              `You pay in full by ${site.paymentMethods.international.join(' or ')} (${site.paymentMethods.india.join(' or ')} for buyers in India).`,
              `We dispatch in ${site.dispatchTime} after payment is confirmed, by insured courier, using the service you prefer.`,
              'Import duties and taxes are paid by the buyer. Check your country’s rules before you order. See [international orders](/international-orders/).',
            ] },
          ],
        },
        {
          id: 'jewelry',
          heading: 'Jewelry for your brand',
          blocks: [
            'With our trusted manufacturing partners, we also make pieces to your design in gold or sterling silver, set with our laboratory-grown diamonds. Tell us your volumes and we will confirm terms. See [custom design](/custom-design/).',
          ],
        },
      ],
      faqs: [
        ['Is there a minimum order?', 'Our trade price list applies to orders of US$5,000 or more. For smaller orders, ask us for a quote.'],
        ['Do small sizes come with certificates?', 'No. Small sizes bought by sieve, from 0.002 to 0.17 ct, are sold by size without individual certificates. Their growth method and treatment are stated for the parcel.'],
        ['Can I see a stone before I pay?', `Yes. We show any stone on a live WhatsApp video call on request and hold it for ${site.holdTime} while you decide.`],
        ['Who pays import duties?', 'The buyer pays import duties and taxes in their country. We ship by insured courier, using the service you prefer.'],
      ],
      shop: [
        ['Trade prices and stock', '/for-jewelers/', 'Our trade price list in US$ per carat, and the full stock table.'],
        ['Search our stock', '/laboratory-grown-diamonds/', 'Every stone with its grades, and its IGI report number if it has one.'],
        ['International orders', '/international-orders/', 'Payment, shipping and duties for buyers outside India.'],
      ],
      related: ['how-to-read-an-igi-report', 'post-growth-treatment-explained', 'cvd-vs-hpht'],
    },
    {
      slug: 'will-a-laboratory-grown-diamond-pass-a-tester',
      title: 'Will a laboratory-grown diamond pass a tester?',
      description: 'Why a laboratory-grown diamond passes the thermal and electrical testers jewelers use, what those testers cannot tell, and how its origin is confirmed.',
      short: 'Will it pass a tester?',
      eyebrow: 'Testing',
      intro: 'Yes. A laboratory-grown diamond is the same carbon crystal as a natural diamond, so the handheld testers in most jewelry stores read it as a pass. Here is what those testers measure, what they cannot tell you, and how origin is actually confirmed.',
      updated: '2026-12-22',
      sections: [
        {
          id: 'thermal',
          heading: 'What a thermal tester measures',
          blocks: [
            'The most common handheld tester has a heated metal tip. Touched to a stone, it measures how fast heat flows away. Natural and laboratory-grown diamonds move heat away faster than almost any other material, so both read as a pass.',
            'Glass, cubic zirconia and white sapphire hold heat far longer, and fail. That is what a thermal tester is for: separating natural and laboratory-grown diamonds from the common look-alikes.',
          ],
        },
        {
          id: 'electrical',
          heading: 'Electrical testers and moissanite',
          blocks: [
            'Moissanite also moves heat quickly, so it can pass a thermal tester. To catch it, “multi-testers” add an electrical test: moissanite conducts a little electricity, while most natural and laboratory-grown diamonds do not. See [moissanite compared](/learn/moissanite-vs-laboratory-grown-diamond/).',
            { note: 'A few laboratory-grown diamonds, mostly HPHT-grown stones that contain boron and often look slightly blue, do conduct electricity and can read as moissanite on a multi-tester. CVD stones like ours are usually non-conductive and read as a pass. A reading of “moissanite” is a reason to ask a gem lab, not proof.' },
          ],
        },
        {
          id: 'cannot-tell',
          heading: 'What a tester cannot tell you',
          blocks: [
            { table: {
              caption: 'What each test shows (typical results)',
              head: ['Test', 'Natural diamond', 'Laboratory-grown diamond', 'Moissanite', 'Cubic zirconia'],
              rows: [
                ['Thermal tester', 'Passes', 'Passes', 'Passes', 'Fails'],
                ['Electrical multi-tester', 'Passes', 'Passes (a few boron-containing stones read as moissanite)', 'Flagged as moissanite', 'Fails'],
                ['Laboratory instruments', 'Identified as natural', 'Identified as laboratory-grown, with growth method', 'Identified', 'Identified'],
              ],
            } },
            'A handheld tester cannot tell a laboratory-grown diamond from a natural one, and it says nothing about grade, treatment or value. A stone that passes is not graded or valued by the test.',
          ],
        },
        {
          id: 'confirmed',
          heading: 'How origin is confirmed',
          blocks: [
            'Gem labs use spectroscopy and ultraviolet imaging. Natural and laboratory-grown diamonds grow in different patterns: CVD crystals grow in flat layers, HPHT crystals in a many-sided shape, and these patterns, along with traces of nitrogen and other elements, show up under the right light. Screening instruments in the trade use the same science to flag stones for full testing.',
            'An IGI report states that the stone is laboratory-grown, its growth method, and any post-growth treatment, and its number is inscribed on the girdle. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
          ],
        },
        {
          id: 'buying',
          heading: 'What this means when you buy',
          blocks: [
            { list: [
              'Do not rely on a store tester to tell you the origin. It cannot.',
              'Ask for the grading report, verify the number on the lab’s website, and check the inscription under a loupe.',
              'Check that the invoice names the stone in full, “laboratory-grown diamond”, with its growth method and treatment.',
              'If a multi-tester flags your stone as moissanite, take it to a gem lab rather than trusting the reading.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Will a jeweler know my stone is laboratory-grown?', 'Not with a standard thermal or electrical tester. Telling the two apart needs laboratory screening instruments, or the grading report and the inscription on the girdle.'],
        ['Can a laboratory-grown diamond fail a tester?', 'Almost never on a thermal tester. On an electrical multi-tester, a few stones that contain boron, mostly HPHT-grown, can read as moissanite. That says nothing bad about the stone; a gem lab will confirm what it is.'],
        ['Does a laboratory-grown diamond have to be disclosed?', 'Yes. In India, the BIS standard IS 19469:2025 requires the full name, “laboratory-grown diamond” or “laboratory-created diamond”, and any treatment to be disclosed. Many other countries have similar rules.'],
        ['Do your stones pass a tester?', 'Yes. Every stone we sell is a CVD laboratory-grown diamond and passes the thermal testers used in jewelry stores. Each comes with an IGI report, or one on request, that confirms what it is.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'Every stone with its grades, and its IGI report number if it has one.'],
        ['IGI-certified stones', stockPath('igi-certified'), 'Stones that already have their IGI report.'],
      ],
      related: ['how-to-read-an-igi-report', 'laboratory-grown-vs-natural-diamonds', 'what-is-a-cvd-laboratory-grown-diamond'],
    },
    {
      slug: 'how-ordering-works',
      title: 'How ordering works, from inquiry to delivery',
      description: 'How to order a laboratory-grown diamond or jewelry from us: send the reference, confirm every detail in writing, pay in full, and receive it by insured courier.',
      short: 'How ordering works',
      eyebrow: 'Ordering',
      intro: 'There is no online checkout. The website starts the conversation, and our team in Surat confirms every detail with you in writing before you pay. Here is each step, how long it takes, and what happens after.',
      updated: '2026-12-22',
      sections: [
        {
          id: 'steps',
          heading: 'Four steps',
          blocks: [
            { steps: [
              '**Send the reference.** Message the stock number of a stone or the design code of a piece, with your country and the date you need it, by WhatsApp, email or the form on the page.',
              '**We confirm the details.** Availability, treatment, options, the final price, shipping and duties, in writing on WhatsApp and email.',
              `**Pay in full.** After you confirm, you pay by ${paymentText()}.`,
              '**Insured shipping.** We ship by insured courier, using the service you prefer.',
            ] },
          ],
        },
        {
          id: 'timing',
          heading: 'How long it takes',
          blocks: [
            { table: {
              caption: 'Typical times',
              head: ['Item', 'Time'],
              rows: [
                ['Loose stones and ready-to-ship pieces', `Dispatch in ${site.dispatchTime} after payment is confirmed`],
                ['Made-to-order jewelry', site.makingTime.charAt(0).toUpperCase() + site.makingTime.slice(1)],
                ['Holding a stone while you decide', `${site.holdTime}, on request`],
                ['Our reply to a message', site.replyTime.charAt(0).toUpperCase() + site.replyTime.slice(1)],
              ],
            } },
          ],
        },
        {
          id: 'see-first',
          heading: 'Seeing it before you pay',
          blocks: [
            'We show any stone or piece on a live WhatsApp video call, on request. For a stone with an IGI report, check the report on IGI’s own website before you pay. See [how to read an IGI report](/learn/how-to-read-an-igi-report/).',
            'A stone without an IGI report yet is [graded in our workshop](/learn/how-we-grade/), and we get an IGI report for you on request, included in the price.',
          ],
        },
        {
          id: 'after',
          heading: 'Duties, taxes and returns',
          blocks: [
            { list: [
              'Buyers outside India pay import duties and taxes in their country. See [international orders](/international-orders/).',
              gstSentence(),
              `Refund or exchange within ${site.returnWindow}, for any reason. See our [returns policy](/policies/returns/).`,
            ] },
          ],
        },
      ],
      faqs: [
        ['Can I pay on the website?', `No. There is no online checkout. We confirm the order with you first, then you pay by ${paymentText()}.`],
        ['Can I see the stone before I pay?', `Yes. We show it on a live WhatsApp video call on request, and hold it for ${site.holdTime} while you decide.`],
        ['Do you ship outside India?', 'Yes, worldwide by insured courier. The buyer pays import duties and taxes in their country.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'Every stone with its stock number, grades and price.'],
        ['Jewelry', '/jewelry/', 'Designs in gold and silver, with a design code on each page.'],
        ['International orders', '/international-orders/', 'Payment, shipping and duties outside India.'],
      ],
      related: ['engagement-ring-guide', 'how-to-read-an-igi-report', 'jewelry-and-watch-care'],
    },
    {
      slug: 'jewelry-and-watch-care',
      title: 'How to care for laboratory-grown diamond jewelry',
      description: 'How to clean, store and check jewelry set with laboratory-grown diamonds, and how to choose and look after a watch. Simple care from our Surat workshop.',
      short: 'Jewelry and watch care',
      eyebrow: 'After you buy',
      intro: 'A laboratory-grown diamond is as hard as a natural diamond, but the metal around it needs care. A few simple habits keep a piece bright and its stones secure for years.',
      updated: '2026-12-22',
      sections: [
        {
          id: 'cleaning',
          heading: 'Cleaning at home',
          blocks: [
            { steps: [
              'Soak the piece for a few minutes in lukewarm water with a little mild soap.',
              'Brush gently with a soft toothbrush, especially behind the stone, where lotion and dust collect.',
              'Rinse in clean water and dry with a soft, lint-free cloth.',
            ] },
            { note: 'Ask us before ultrasonic or steam cleaning. Some settings, finishes and older repairs need a gentler method.' },
          ],
        },
        {
          id: 'wearing',
          heading: 'When to take it off',
          blocks: [
            { list: [
              '**Swimming:** chlorine and salt water are hard on gold and silver.',
              '**Cleaning:** household chemicals can dull metal and plating.',
              '**Sport and heavy work:** a hard knock can bend a prong.',
              '**Cosmetics and perfume:** put jewelry on last, after them.',
            ] },
          ],
        },
        {
          id: 'storing',
          heading: 'Storing',
          blocks: [
            'Keep each piece in its own soft pouch or compartment. Laboratory-grown diamonds can scratch metal and each other. Store silver in a closed bag to slow tarnish.',
          ],
        },
        {
          id: 'checks',
          heading: 'Checking the setting',
          blocks: [
            { list: [
              'Stop wearing a piece if a prong feels loose or a stone moves, and have it checked.',
              'Ask a jeweler to inspect rings and bracelets you wear every day about once a year.',
              'White gold is usually rhodium plated; the plating can wear over the years and can be renewed. See [gold karats and the hallmark](/learn/gold-karats-hallmark-huid/).',
            ] },
          ],
        },
        {
          id: 'watches',
          heading: 'Choosing and caring for a watch',
          blocks: [
            'Our watches are set with laboratory-grown diamonds on the bezel, dial or bracelet. Each watch page lists the case size, movement, crystal, strap or bracelet, and where the stones are set.',
            { list: [
              '**Quartz or automatic:** a quartz watch runs on a battery and keeps very accurate time; an automatic watch winds itself as you wear it.',
              '**Fit:** measure around your wrist bone with a soft tape and tell us the size. We fit the strap or bracelet before shipping.',
              '**Keep it dry:** until a watch’s water resistance is confirmed on its page, take it off before washing your hands, swimming or showering.',
              '**Battery and servicing:** have a watchmaker replace a quartz battery, so the seals are checked. An automatic watch needs regular servicing; ask us how often for your model.',
              '**The stones:** wipe the case and bracelet with a soft, dry cloth, avoid knocks to the bezel, and stop wearing it if a stone feels loose.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Can a laboratory-grown diamond get scratched?', 'Only by a stone as hard as itself, which is why pieces are stored apart. The metal around it scratches far more easily.'],
        ['Why does my stone look dull?', 'Usually a film of lotion, soap and dust on the stone. Clean it as described above and the sparkle comes back.'],
        ['How often should I clean a ring I wear every day?', 'A quick clean every week or two keeps it bright.'],
      ],
      shop: [
        ['Watches', '/jewelry/category/watches/', 'Set with laboratory-grown diamonds on the bezel, dial or bracelet.'],
        ['Jewelry', '/jewelry/', 'Gold and silver designs, made to order or ready to ship.'],
      ],
      related: ['silver-jewelry-with-laboratory-grown-diamonds', 'gold-karats-hallmark-huid', 'ring-size-guide'],
    },
    {
      slug: 'two-and-three-carat-laboratory-grown-diamond-prices',
      title: '2-carat and 3-carat laboratory-grown diamond prices',
      description: 'What 2-carat and 3-carat laboratory-grown diamonds (CVD) cost in our stock, in US$ and rupees, how they compare with 1 carat, and how large each one looks.',
      short: '2- and 3-carat prices',
      eyebrow: 'Prices from our stock',
      intro: 'What does a larger laboratory-grown diamond cost, and what do you gain for the money? These prices come straight from the stones in our stock and change whenever our stock list does. Prices are in US$.',
      updated: today,
      sections: [
        {
          id: 'prices',
          heading: 'Prices by size',
          blocks: [
            ...(big.bySize.length
              ? [{ table: { caption: 'Prices of 1-carat, 2-carat, 3-carat and larger stones in our stock', head: ['Size', ...head.slice(1)], rows: big.bySize } } as Block]
              : ['We have too few stones of these sizes in stock right now to show a range. Ask us and we will check our stock and rough.']),
            '“Middle” is the median: half the stones cost less, half cost more. Sizes with fewer than three priced stones are left out, and stones marked “price on request” are not counted.',
          ],
        },
        {
          id: 'rupees',
          heading: 'In rupees, for buyers in India',
          blocks: [
            ...(big.rupees.length
              ? [{ table: { caption: 'Approximate middle prices in rupees, before and with GST', head: ['Size', 'Middle, before GST', `Middle, with ${site.gstRates.stones} GST`], rows: big.rupees } } as Block]
              : []),
            `Rupee amounts are approximate and move with the daily exchange rate. ${gstSentence('on top of the price', 'stones')} Your written quote confirms the final amount.`,
          ],
        },
        {
          id: 'grades',
          heading: '2-carat prices by color and clarity',
          blocks: big.grades.length
            ? [{ table: { caption: 'Prices of 2.00 to 2.49 ct stones by color and clarity', head, rows: big.grades } }, 'Groups with fewer than three stones are left out. With only a few stones in a group, weight and shape also move the numbers, so compare single stones before you decide.']
            : ['Too few stones to compare right now.'],
        },
        {
          id: 'size',
          heading: 'How much larger they look',
          blocks: [
            { table: {
              caption: 'Approximate width of a well-cut round stone by weight',
              head: ['Weight', 'Width of a round', 'Compared with 1 carat'],
              rows: [
                ['1.00 ct', 'About 6.5 mm', '—'],
                ['2.00 ct', 'About 8.1 mm', 'About 25% wider'],
                ['3.00 ct', 'About 9.3 mm', 'About 43% wider'],
              ],
            } },
            'Weight grows faster than width, so a 2-carat stone does not look twice as wide as a 1-carat stone. If size on the hand is what you want, compare the millimeters, and look at long shapes such as oval, pear and marquise. See [choosing a shape](/learn/choosing-a-shape/).',
          ],
        },
        {
          id: 'choose',
          heading: 'Choosing well at 2 carats and over',
          blocks: [
            { list: [
              '**Look at color more closely.** Larger stones show color more. F to H suits most settings; for white metal, consider going higher.',
              '**Raise the clarity a little.** Inclusions are easier to see. VS usually looks clean to the eye; for emerald and asscher cuts, consider VVS.',
              '**Look just under the round weights.** A stone of 1.90 ct or 2.90 ct can look the same as the next size up.',
              '**Ask for a video call.** Seeing how the stone returns light tells you more than the grades alone.',
              '**Check the setting.** A large stone needs strong prongs or a bezel.',
            ] },
          ],
        },
      ],
      faqs: [
        ['How much is a 2-carat laboratory-grown diamond?', big.two],
        ['How much is a 3-carat laboratory-grown diamond?', big.three],
        ['Is a 2-carat stone twice the price of a 1-carat stone?', 'Usually more than twice, because the price per carat often rises with size. The table on this page shows the middle prices in our stock today.'],
        ['Does the price include an IGI report?', 'Yes. It is the stone’s own report or, for a stone without one, a report we get on request before dispatch, included in the price.'],
      ],
      shop: [
        ['2-carat stones', stockPath('2-carat'), 'Stones from 2.00 to 2.49 ct, with prices.'],
        ['3 carats and over', stockPath('3-carat'), 'Our largest stones.'],
      ],
      related: ['one-carat-laboratory-grown-diamond-price', 'the-4cs', 'choosing-a-shape'],
    },

    {
      slug: 'laboratory-grown-diamond-resale-value',
      title: 'Do laboratory-grown diamonds hold their value?',
      description: 'An honest answer on laboratory-grown diamond resale value: why resale prices are low, what to expect if you sell, and how to buy well with that in mind.',
      short: 'Resale value',
      eyebrow: 'Before you buy',
      intro: 'No, not as money. If you sell a laboratory-grown diamond later, expect to get back much less than you paid. We sell them, and we would rather you know this before you buy. Here is why, and how to choose with it in mind.',
      updated: IMPROVED,
      sections: [
        {
          id: 'why',
          heading: 'Why resale prices are low',
          blocks: [
            { list: [
              '**Supply can grow.** More stones can be grown when more are wanted, so they do not become scarce.',
              '**New stones have become cheaper.** As growing has improved, prices have fallen. A buyer compares your stone with the price of a new one today, not with what you paid.',
              '**Few businesses buy them back.** Many jewelers do not, and those that do pay a trade price.',
            ] },
          ],
        },
        {
          id: 'natural',
          heading: 'Do natural diamonds do better?',
          blocks: [
            'They usually keep more of their price, because supply is limited by what is mined. But most natural diamonds also sell for less than their store price, because a store price includes the seller’s costs and margin. Neither is a safe way to save money. See [laboratory-grown vs natural diamonds](/learn/laboratory-grown-vs-natural-diamonds/).',
          ],
        },
        {
          id: 'our-terms',
          heading: 'What we do, and do not do',
          blocks: [
            { list: [
              '**We do not buy back** stones or jewelry, whenever they were bought.',
              `**You can return or exchange** within ${site.returnWindow} of delivery, for any reason. An exchange credits 100% of the value on your invoice. After that time, there is no exchange credit.`,
              '**Custom, resized and engraved pieces** can be returned only if they are faulty or not as described.',
            ] },
            'The full terms are in our [returns policy](/policies/returns/) and [exchange policy](/policies/exchange/).',
          ],
        },
        {
          id: 'buy-well',
          heading: 'How to buy with this in mind',
          blocks: [
            { list: [
              '**Set a budget you are happy to spend**, as you would for anything you buy to wear.',
              '**Pay for what you can see:** cut first, then size and shape. Top color and clarity grades cost more and rarely show.',
              '**Compare prices on the day.** Our [1-carat](/learn/one-carat-laboratory-grown-diamond-price/) and [2- and 3-carat](/learn/two-and-three-carat-laboratory-grown-diamond-prices/) price guides use the stones we have for sale.',
              '**Keep the report and invoice.** You need them to return, exchange, insure or sell the piece.',
            ] },
          ],
        },
        {
          id: 'selling',
          heading: 'If you want to sell one later',
          blocks: [
            { steps: [
              'Find the grading report and the invoice.',
              'Check what a new stone of the same size and grades costs today. Expect offers well below that.',
              'Ask more than one jeweler, or sell to a private buyer through a service that protects both sides.',
              'Describe it in full as a laboratory-grown diamond, with its growth method and any treatment.',
              'For jewelry, ask for the gold value too. Gold is paid by weight and purity, and can be the larger part.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Do laboratory-grown diamonds have any resale value?', 'Usually some, but little compared with the price paid. It depends on the stone, its report, and what a new one costs at the time.'],
        ['Will prices keep falling?', 'Nobody can promise either way. Prices have fallen as growing has improved, so do not buy expecting a rise.'],
        ['Do you buy stones back?', `No. You can return or exchange within ${site.returnWindow} of delivery, on the conditions in our policies, but we do not buy back stones or jewelry.`],
        ['Is a laboratory-grown diamond a bad buy, then?', 'Not if you buy it to wear. You get the same hardness and sparkle as a natural diamond for much less. It is a poor choice only if you need the money back later.'],
        ['Does it lose its sparkle with time?', 'No. The stone does not fade or cloud. A dull stone usually needs cleaning.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'Every stone with its grades and price.'],
        ['Exchange policy', '/policies/exchange/', 'Our terms, before you buy.'],
      ],
      related: ['laboratory-grown-vs-natural-diamonds', 'one-carat-laboratory-grown-diamond-price', 'the-4cs'],
    },

    {
      slug: 'moissanite-vs-laboratory-grown-diamond',
      title: 'Moissanite vs laboratory-grown diamond',
      description: 'Is moissanite a laboratory-grown diamond? No. How the two differ in material, sparkle, hardness, price and testing, and how to choose between them.',
      short: 'Moissanite compared',
      eyebrow: 'Know the difference',
      intro: 'Moissanite is not a laboratory-grown diamond. Both can be grown in a laboratory, and both are clear and hard, but they are different materials. Here is how they compare. We sell only laboratory-grown diamonds, so we also say when moissanite may suit you better.',
      updated: IMPROVED,
      sections: [
        {
          id: 'difference',
          heading: 'The difference in one table',
          blocks: [
            { table: {
              caption: 'Moissanite and laboratory-grown diamond compared',
              head: ['', 'Laboratory-grown diamond', 'Moissanite'],
              rows: [
                ['Material', 'Carbon', 'Silicon carbide'],
                ['Hardness (Mohs)', '10', 'About 9.25'],
                ['Refractive index', '2.42', 'About 2.65 to 2.69'],
                ['Fire (dispersion)', '0.044', 'About 0.104'],
                ['Weight for the same size', 'Heavier', 'About 10% lighter'],
                ['Price', 'Higher', 'Lower'],
              ],
            } },
            'Moissanite is a simulant: a different material that looks similar. A laboratory-grown diamond has the same carbon crystal structure as a natural diamond.',
          ],
        },
        {
          id: 'sparkle',
          heading: 'How the sparkle differs',
          blocks: [
            'Moissanite splits light into more color, so it shows stronger rainbow flashes, most of all in sunlight and in larger stones. A laboratory-grown diamond gives a balance of white light and color. Some people love the extra color; others find it too much. Look at both in daylight if you can.',
            'Moissanite is also doubly refractive: seen through a loupe at an angle, its facet edges can look doubled. That is one way a jeweler tells it apart.',
          ],
        },
        {
          id: 'wear',
          heading: 'Wearing it every day',
          blocks: [
            'Both are hard enough for a ring worn every day. A laboratory-grown diamond is the harder of the two and resists scratches best. Both collect film from lotion and soap, and both come back with a simple clean. See [jewelry care](/learn/jewelry-and-watch-care/).',
          ],
        },
        {
          id: 'sizes',
          heading: 'Comparing sizes and prices',
          blocks: [
            'Moissanite is lighter, so a stone of the same width weighs less. Sellers often list it by millimeters, or by the weight a natural or laboratory-grown diamond of that width would have. Compare millimeters, not carats.',
            'Moissanite usually costs less, and the gap widens in larger sizes. For what our stones cost, see our [1-carat](/learn/one-carat-laboratory-grown-diamond-price/) and [2- and 3-carat](/learn/two-and-three-carat-laboratory-grown-diamond-prices/) price guides.',
          ],
        },
        {
          id: 'testing',
          heading: 'Testing and reports',
          blocks: [
            'Moissanite can pass a simple thermal tester, so that test alone proves nothing. An electrical multi-tester usually flags it. The surest proof is a grading report that names the stone. See [will it pass a tester?](/learn/will-a-laboratory-grown-diamond-pass-a-tester/)',
          ],
        },
        {
          id: 'choose',
          heading: 'Which should you choose?',
          blocks: [
            { list: [
              '**Choose a laboratory-grown diamond** if you want the same material as a natural diamond, the highest hardness, a balanced sparkle, and a report with the 4Cs.',
              '**Choose moissanite** if the lowest price matters most, or if you love strong rainbow flashes.',
              '**Whichever you choose,** make sure the invoice names the material in full.',
            ] },
          ],
        },
      ],
      faqs: [
        ['Is moissanite a laboratory-grown diamond?', 'No. Moissanite is silicon carbide; a laboratory-grown diamond is carbon. Almost all moissanite in jewelry is also grown in a laboratory, which is why the two are confused.'],
        ['Can you tell them apart by eye?', 'Sometimes. Moissanite shows more rainbow color, and a jeweler can often see doubled facet edges with a loupe. A gem lab can confirm it.'],
        ['Does moissanite turn cloudy?', 'The stone itself does not. A film of oil or soap can make it look dull, and cleaning removes it.'],
        ['Do you sell moissanite?', 'No. Every stone we sell is a CVD laboratory-grown diamond, with an IGI report or one on request, included in the price.'],
      ],
      shop: [
        ['Search our stock', '/laboratory-grown-diamonds/', 'With an IGI report, or one on request at no extra cost.'],
        ['Engagement rings', '/jewelry/category/engagement-rings/', 'Designs in gold, set with laboratory-grown diamonds.'],
      ],
      related: ['will-a-laboratory-grown-diamond-pass-a-tester', 'laboratory-grown-vs-natural-diamonds', 'engagement-ring-guide'],
    },
  ];

  return drafts.map((draft) => {
    const meta = GUIDE_META[draft.slug];
    if (!meta) throw new Error(`Guide "${draft.slug}" has no topic and summary in GUIDE_META`);
    return { ...draft, ...meta };
  });
}

export type TopicId = 'basics' | 'stone' | 'jewelry' | 'care' | 'trade';

/** Learn topics, in the order the hub shows them. */
export const TOPICS: Array<{ id: TopicId; label: string; title: string; blurb: string }> = [
  { id: 'basics', label: 'The basics', title: 'Laboratory-grown diamond basics', blurb: 'What a laboratory-grown diamond is, how it is grown and treated, and how it compares with a natural diamond.' },
  { id: 'stone', label: 'Choosing a stone', title: 'Choosing a stone', blurb: 'The 4Cs, shapes, prices and grading reports: what to weigh before you choose a stone.' },
  { id: 'jewelry', label: 'Choosing jewelry', title: 'Choosing jewelry', blurb: 'Engagement rings, mangalsutras, gold and silver, and getting the size right.' },
  { id: 'care', label: 'Ordering and care', title: 'Ordering and care', blurb: 'How an order works with us, and how to look after what you buy.' },
  { id: 'trade', label: 'For the trade', title: 'For jewelers and traders', blurb: 'Buying laboratory-grown diamonds in volume from Surat.' },
];

/** The reading path for a first visit, in order. */
export const START_HERE = ['what-is-a-cvd-laboratory-grown-diamond', 'the-4cs', 'how-to-read-an-igi-report'];

/** Topic and "In short" lines for each guide. Within a topic, guides show in this order. */
const GUIDE_META: Record<string, Pick<Guide, 'topic' | 'takeaways' | 'figure'>> = {
  'what-is-a-cvd-laboratory-grown-diamond': {
    topic: 'basics',
    figure: { after: 'growing', kind: 'cvd' },
    takeaways: [
      'CVD grows a laboratory-grown diamond on a seed from carbon-rich gas, layer by layer, over a few weeks.',
      'The crystal is then cut, polished and graded the same way as a natural diamond.',
      'In India it must be sold as “laboratory-grown diamond”, written in full.',
    ],
  },
  'cvd-vs-hpht': {
    topic: 'basics',
    takeaways: [
      'CVD grows the crystal from a gas; HPHT grows it in a press, at high pressure and heat.',
      'HPHT is also used after CVD growth, as a treatment to improve color.',
      'The grading report tells you more about a stone than its growth method does.',
    ],
  },
  'laboratory-grown-vs-natural-diamonds': {
    topic: 'basics',
    takeaways: [
      'The same carbon crystal: the same hardness, sparkle and 4Cs grading.',
      'A different origin and price: grown in weeks, and much lower in price for the same grades.',
      'They cannot be told apart by eye, so the origin must always be disclosed.',
    ],
  },
  'laboratory-grown-diamond-resale-value': {
    topic: 'basics',
    takeaways: [
      'Expect to get back much less than you paid: buy to wear, not to resell.',
      'Resale is low because supply can grow and new stones have become cheaper.',
      'We do not buy back; returns and exchanges are only within the time in our policies.',
    ],
  },
  'moissanite-vs-laboratory-grown-diamond': {
    topic: 'basics',
    takeaways: [
      'Moissanite is silicon carbide, not carbon: it is not a laboratory-grown diamond.',
      'It shows more rainbow color, is slightly less hard, and costs less.',
      'Compare the two by millimeters, because moissanite is lighter for its size.',
    ],
  },
  'post-growth-treatment-explained': {
    topic: 'basics',
    takeaways: [
      'Some CVD stones are treated after growth, usually to improve their color.',
      'Treatment is permanent and is not a flaw, but it must always be disclosed.',
      'The IGI report says “As Grown” or notes post-growth treatment. If it says neither, ask.',
    ],
  },
  'will-a-laboratory-grown-diamond-pass-a-tester': {
    topic: 'basics',
    takeaways: [
      'A laboratory-grown diamond passes the thermal testers used in jewelry stores.',
      'A few stones that contain boron can read as moissanite on an electrical multi-tester.',
      'Only laboratory instruments, or the grading report, confirm the origin.',
    ],
  },
  'the-4cs': {
    topic: 'stone',
    takeaways: [
      'Carat is weight, color runs from D down the alphabet, and clarity describes features under magnification.',
      'Put cut first: a well-cut stone looks brighter and larger than a poorly cut one.',
      'For value, start around G to H color and VS2 to SI1 clarity, with an Excellent cut.',
    ],
  },
  'choosing-a-shape': {
    topic: 'stone',
    takeaways: [
      'We cut ten shapes: brilliant cuts that sparkle, and step cuts that flash.',
      'Long shapes such as oval, pear and marquise look larger for their weight.',
      'Step cuts show inclusions more, so choose a higher clarity for them.',
    ],
  },
  'how-to-read-an-igi-report': {
    topic: 'stone',
    figure: { after: 'parts', kind: 'report' },
    takeaways: [
      'Every IGI report has a number, also laser-inscribed on the stone’s girdle.',
      'The comments state the growth method and any post-growth treatment.',
      'Check the number on IGI’s own website, not only from a PDF or screenshot.',
    ],
  },
  'how-we-grade': {
    topic: 'stone',
    takeaways: [
      'Stones without an IGI report are graded in our Surat workshop, on the same scales IGI uses.',
      'An IGI report for any stone is available on request, included in the price.',
      'If IGI grades color or clarity more than one grade lower than we did, you can cancel for a full refund.',
    ],
  },
  'one-carat-laboratory-grown-diamond-price': {
    topic: 'stone',
    takeaways: [
      'The ranges come straight from the 0.90 to 1.19 ct stones in our stock, in US$.',
      'Color, clarity, shape and treatment move the price most.',
      'Price per carat grows with size; the tables show by how much.',
    ],
  },
  'two-and-three-carat-laboratory-grown-diamond-prices': {
    topic: 'stone',
    takeaways: [
      'The prices come straight from the stones in our stock, in US$.',
      'A 2-carat round is only about 25% wider than a 1-carat round.',
      'Color and inclusions show more in large stones, so choose those grades with care.',
    ],
  },
  'engagement-ring-guide': {
    topic: 'jewelry',
    takeaways: [
      'Decide in this order: the budget, the stone, the setting, then the size.',
      'Choose the stone first, then a setting that suits it and the hand that wears it.',
      'We confirm every detail in writing before a made-to-order ring is made.',
    ],
  },
  'ring-size-guide': {
    topic: 'jewelry',
    takeaways: [
      'Measuring a ring that already fits is the most accurate way.',
      'Between two sizes, choose the larger one; for wide bands, go half a size up.',
      'Tell us your size in any system: we confirm it before the ring is made.',
    ],
  },
  'gold-karats-hallmark-huid': {
    topic: 'jewelry',
    takeaways: [
      '18K gold is 75% gold; 14K is 58.5%, harder and more affordable.',
      'In India, gold jewelry carries the BIS hallmark: the BIS mark, the purity grade and a 6-character HUID.',
      'You can check an HUID yourself, and ours is on your invoice.',
    ],
  },
  'mangalsutra-guide': {
    topic: 'jewelry',
    takeaways: [
      'Styles range from long traditional strands to light pieces for every day.',
      'Choose the chain length for the neckline and for how often it will be worn.',
      'Our gold mangalsutras carry the BIS hallmark with HUID.',
    ],
  },
  'silver-jewelry-with-laboratory-grown-diamonds': {
    topic: 'jewelry',
    takeaways: [
      '925 sterling silver is 92.5% silver: laboratory-grown diamonds to wear every day, at a gentler price.',
      'Its finish and plating are stated on the product page and invoice.',
      'Our silver jewelry carries the BIS hallmark.',
    ],
  },
  'how-ordering-works': {
    topic: 'care',
    takeaways: [
      'There is no online checkout: send the stock number or design code, and we confirm every detail in writing.',
      `You pay in full after you confirm; stones and ready pieces dispatch in ${site.dispatchTime}.`,
      'We ship worldwide by insured courier; the buyer pays import duties.',
    ],
  },
  'jewelry-and-watch-care': {
    topic: 'care',
    takeaways: [
      'Clean with lukewarm water, mild soap and a soft brush, then dry with a soft cloth.',
      'Store pieces apart, and stop wearing one if a stone moves.',
      'Keep a watch dry until its water resistance is confirmed on its page.',
    ],
  },
  'buying-laboratory-grown-diamonds-wholesale': {
    topic: 'trade',
    takeaways: [
      'Larger stones are sold one by one, with an IGI report or one on request; small sizes by sieve, in parcels.',
      'Our trade price list is in US$ per carat and applies to orders of US$5,000 or more.',
      'Verify the report and inscription, and see the stone on a video call, before you pay.',
    ],
  },
};

/** Guides filed under a topic, in GUIDE_META order. */
export function guidesInTopic(guides: Guide[], topic: TopicId): Guide[] {
  const order = Object.keys(GUIDE_META);
  return guides.filter((g) => g.topic === topic).sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}

export const topicOf = (id: TopicId) => TOPICS.find((t) => t.id === id)!;

export const guidePath = (slug: string): string => `/learn/${slug}/`;

/** Rough reading time: about 200 words a minute. */
export function readMinutes(g: Guide): number {
  const text = [g.intro, ...g.sections.flatMap((s) => s.blocks.map((b) => JSON.stringify(b))), ...g.faqs.flat()].join(' ');
  return Math.max(2, Math.round(text.split(/\s+/).length / 200));
}
