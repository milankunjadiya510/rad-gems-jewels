// Small regression test for the Contact page's WhatsApp/email message builder.
import assert from 'node:assert/strict';
import { contactLinks, contactMessage, contactSubject } from '../src/lib/contact-message.ts';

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
console.log('✓ Contact inquiry message checks passed.');
