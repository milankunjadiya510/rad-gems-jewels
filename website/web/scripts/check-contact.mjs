// Small regression test for the Contact page's WhatsApp/email message builder.
import assert from 'node:assert/strict';
import { contactLinks, contactMessage, contactSubject } from '../src/lib/contact-message.ts';
import { customMessage, customSubject } from '../src/lib/custom-message.ts';
import { tradeMessage, tradeSubject } from '../src/lib/trade-message.ts';

const complete = {
  buyer: 'jeweler or trader',
  topic: 'a custom jewelry order',
  country: ' United States ',
  reference: ' R-0102 ',
  question: ' Please quote this in 18K white gold, US size 6. ',
};
assert.equal(
  contactMessage(complete),
  "Hello, I'm a jeweler or trader in United States. I'm contacting you about a custom jewelry order.\nReference: R-0102\nQuestion: Please quote this in 18K white gold, US size 6.",
);
assert.equal(contactSubject(complete), 'Website inquiry: R-0102');
const links = contactLinks(complete, '918758150553', 'milankunjadiya4301@gmail.com');
assert.equal(links.message, contactMessage(complete));
const whatsappUrl = new URL(links.whatsapp);
assert.equal(whatsappUrl.origin, 'https://wa.me');
assert.equal(whatsappUrl.pathname, '/918758150553');
assert.equal(whatsappUrl.searchParams.get('text'), links.message);
const emailUrl = new URL(links.email);
assert.equal(emailUrl.protocol, 'mailto:');
assert.equal(emailUrl.pathname, 'milankunjadiya4301@gmail.com');
assert.equal(emailUrl.searchParams.get('subject'), 'Website inquiry: R-0102');
assert.equal(emailUrl.searchParams.get('body'), links.message);

const minimal = { buyer: 'private buyer', topic: 'a loose laboratory-grown diamond' };
assert.equal(
  contactMessage(minimal),
  "Hello, I'm a private buyer. I'm contacting you about a loose laboratory-grown diamond.\nPlease send me more information.",
);
assert.equal(contactSubject(minimal), 'Website inquiry: a loose laboratory-grown diamond');
const withContact = { ...minimal, name: ' Anna ', email: ' anna@example.com ', phone: ' +44 20 7946 0000 ' };
assert.equal(
  contactMessage(withContact),
  "Hello, I'm Anna, a private buyer. I'm contacting you about a loose laboratory-grown diamond.\nPlease send me more information.\nMy email: anna@example.com\nMy phone or WhatsApp: +44 20 7946 0000",
);
// Custom design brief
const brief = {
  piece: 'engagement ring',
  metal: '18K white gold',
  name: ' Anna ',
  country: 'Italy',
  stone: ' D-10234 ',
  size: 'US 6',
  budget: 'US$2,500',
  email: 'anna@example.com',
};
assert.equal(
  customMessage(brief),
  "Hello, I'm Anna from Italy. I'd like a custom engagement ring in 18K white gold.\nCenter stone: laboratory-grown diamond D-10234 from your stock.\nSize: US 6\nBudget: US$2,500\nI will send reference images in this chat.\nMy email: anna@example.com",
);
assert.equal(customSubject(brief), 'Custom design: engagement ring, stone D-10234');
assert.equal(
  customMessage({ piece: 'pendant', metal: '925 sterling silver', stoneSize: '0.5 ct round', idea: 'A simple solitaire.' }),
  "Hello. I'd like a custom pendant in 925 sterling silver.\nCenter stone: 0.5 ct round.\nMy idea: A simple solitaire.",
);
// A pre-filled stock stone must not drop the stone the buyer typed.
assert.equal(
  customMessage({ piece: 'ring', metal: '18K rose gold', stone: 'D-10234', stoneSize: '1.5 ct oval, F, VS1' }),
  "Hello. I'd like a custom ring in 18K rose gold.\nCenter stone: laboratory-grown diamond D-10234 from your stock.\nOr a stone like: 1.5 ct oval, F, VS1.\nI will send reference images in this chat.",
);
// Trade inquiry
const trade = {
  interest: 'loose laboratory-grown diamonds',
  businessType: 'retail jeweler',
  name: 'Anna',
  business: ' Gemco ',
  country: 'Italy',
  shapes: 'oval, round',
  email: 'anna@gemco.example',
};
assert.equal(
  tradeMessage(trade),
  "Hello, I'm Anna from Gemco, a retail jeweler in Italy. I'm interested in loose laboratory-grown diamonds.\nShapes: oval, round\nPlease send your trade prices and current stock list.\nMy email: anna@gemco.example",
);
assert.equal(tradeSubject(trade), 'Trade inquiry: Gemco (loose laboratory-grown diamonds)');
assert.equal(
  tradeMessage({ interest: 'jewelry made to my design', businessType: 'jewelry designer' }),
  "Hello, I'm a jewelry designer. I'm interested in jewelry made to my design.\nPlease send your trade prices and current stock list.",
);
console.log('✓ Contact inquiry message checks passed.');
