// Policy pages. No buyback. Legal review before launch.
// Wording rule: every "diamond" needs "laboratory-grown" directly before it.
import { site } from '../config/site';
import { gstSentence, orList } from './format';
import { withBase } from './url';

export type Block = string | { list: string[] };

export interface PolicySection {
  id: string;
  heading: string;
  body: Block[];
}

export interface Policy {
  slug: string;
  title: string;
  /** Search title when the page title is too short; keep it within 60 characters. */
  searchTitle?: string;
  /** One line for cards and the meta description. */
  summary: string;
  /** "In brief" points; same terms as the sections. */
  keyPoints: string[];
  sections: PolicySection[];
}

export const POLICIES_UPDATED = '22 December 2026';

const intl = orList(site.paymentMethods.international);
const india = orList(site.paymentMethods.india);

export const POLICIES: Policy[] = [
  {
    slug: 'shipping',
    title: 'Shipping policy',
    summary: 'Free, fully insured worldwide shipping with the courier you prefer. Dispatch times, tracking, duties and delivery issues.',
    keyPoints: ['Free, fully insured shipping worldwide, with the courier you prefer', `Ready-to-ship orders dispatched within ${site.dispatchTime} of payment`, 'Report any damage within 48 hours of delivery, with photos'],
    sections: [
      {
        id: 'where',
        heading: 'Where we ship',
        body: [
          `We ship worldwide from ${site.address}. Every order is confirmed with you in writing, on WhatsApp and email, before you pay.`,
        ],
      },
      {
        id: 'dispatch',
        heading: 'When your order ships',
        body: [
          {
            list: [
              `Ready-to-ship pieces and loose laboratory-grown diamonds: dispatched within ${site.dispatchTime} after your payment is confirmed.`,
              `Made-to-order and custom pieces: dispatched after the making time, ${site.makingTime}. Your quote confirms it.`,
              'We tell you the expected delivery date in your quote, before you pay.',
            ],
          },
        ],
      },
      {
        id: 'courier',
        heading: 'Couriers, insurance and tracking',
        body: [
          'You choose the courier service. We pack every order securely and discreetly, insure it for its full value until it is delivered, and send you the tracking details when it ships.',
          'The courier may ask for a signature or identification on delivery.',
          'Shipping is free, worldwide, and fully insured. You pay only the import duties and taxes in your country.',
        ],
      },
      {
        id: 'duties',
        heading: 'Import duties and taxes',
        body: [
          'The buyer pays import duties, taxes and customs fees in the destination country. We include an estimate in your quote, but the final amount is set by your country’s customs.',
          gstSentence(),
          'Customs checks can delay a delivery. We are not responsible for delays caused by customs.',
        ],
      },
      {
        id: 'problems',
        heading: 'Delivery problems',
        body: [
          {
            list: [
              'Please check that your delivery address and phone number are correct. Changes after dispatch may not be possible.',
              'If a parcel arrives damaged, contact us within 48 hours of delivery with photos of the parcel and the product. If you can, refuse a visibly damaged parcel at the door.',
              'If a parcel is lost in transit, we file the insurance claim and replace or refund the order once the claim is settled.',
              'If a parcel is refused or cannot be delivered, return shipping and any duties are paid by the buyer.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'returns',
    title: 'Returns and refunds',
    searchTitle: 'Returns and refunds on stones and jewelry',
    summary: 'How to cancel or return an order, what can be returned, and how refunds are paid.',
    keyPoints: ['Cancel at no cost before you pay', `Refund or exchange of laboratory-grown diamonds and jewelry within ${site.returnWindow} of delivery, for any reason`, 'We arrange and pay for insured return shipping'],
    sections: [
      {
        id: 'cancel',
        heading: 'Canceling an order',
        body: [
          'You can cancel at no cost before you pay.',
          'After payment, ready-to-ship orders can be canceled before dispatch for a full refund, less any payment processing fees.',
          'Made-to-order and custom pieces cannot be canceled once making has started, because they are made for you.',
        ],
      },
      {
        id: 'returns',
        heading: 'Returns',
        body: [
          `Loose laboratory-grown diamonds and jewelry can be returned for a refund, or exchanged, within ${site.returnWindow} of delivery, for any reason. You do not need to explain why. The item must be:`,
          {
            list: [
              'unworn, unaltered and undamaged',
              'returned with the invoice and packaging, and the original IGI report if it came with one',
              'the item we sent: for a stone with an IGI report, we check the laser inscription when it arrives',
            ],
          },
          'Custom, resized and engraved pieces are made for you, so they can be returned only if they are faulty or not as described.',
        ],
      },
      {
        id: 'how',
        heading: 'How to return an item',
        body: [
          {
            list: [
              `Contact us on WhatsApp (${site.phone}) or email (${site.email}) with your order reference.`,
              'We confirm the return and send you the return address and instructions.',
              'We arrange and pay for insured return shipping.',
            ],
          },
        ],
      },
      {
        id: 'refunds',
        heading: 'Refunds',
        body: [
          `We inspect returned items within 3 business days of arrival. Approved refunds are paid by the same method you used (${intl} for international orders, ${india} in India), within 5 business days.`,
          'Shipping is free, so there are no shipping charges to refund. Import duties and taxes paid in your country are not refundable, unless the item was faulty or not as described.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your legal rights',
        body: [
          'This policy does not affect your statutory rights. Buyers in India are protected by the Consumer Protection Act, 2019. If you live in the UK or the EU, you may have a legal right to cancel a distance purchase within 14 days of delivery; made-to-order and personalized pieces are usually exempt.',
        ],
      },
    ],
  },
  {
    slug: 'exchange',
    title: 'Exchange',
    searchTitle: 'Exchange of laboratory-grown diamonds and jewelry',
    summary: 'Exchange a laboratory-grown diamond or piece of jewelry bought from us for another from our stock, and the conditions that apply.',
    keyPoints: [
      `Exchange within ${site.returnWindow} of delivery, for any reason`,
      'We do not buy back stones or jewelry',
      'Send the original invoice and IGI report',
    ],
    sections: [
      {
        id: 'exchange',
        heading: 'Exchange',
        body: [
          `You can exchange a laboratory-grown diamond or piece of jewelry bought from us for another stone or piece from our stock, within ${site.returnWindow} of delivery, for any reason, on the conditions in our returns policy. We credit 100% of the value shown on your invoice.`,
        ],
      },
      {
        id: 'no-buyback',
        heading: 'No buyback',
        body: [
          'We do not buy back laboratory-grown diamonds or jewelry, whenever they were bought. If something is not right, you can exchange it as above or return it under our returns policy.',
        ],
      },
      {
        id: 'conditions',
        heading: 'Conditions',
        body: [
          {
            list: [
              'The original invoice and IGI report are provided.',
              'The stone matches its IGI report, including the laser inscription.',
              'The stone or piece is not damaged. Damage may reduce the exchange value.',
              'We arrange and pay for insured shipping to us, as for returns.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'warranty',
    title: 'Warranty',
    summary: 'What our warranty covers on jewelry, settings and watches, and how to make a claim.',
    keyPoints: ['12 months of cover against manufacturing defects', 'We repair the piece, or replace it if a repair is not possible', 'Normal wear, accidents and repairs by others are not covered'],
    sections: [
      {
        id: 'cover',
        heading: 'What is covered',
        body: [
          'Every piece is covered for 12 months from delivery against manufacturing defects, including:',
          { list: ['faulty settings or loose stones caused by the making', 'broken clasps, links or catches', 'defects in workmanship'] },
          'Watch movements are covered for 12 months. The battery is not covered.',
        ],
      },
      {
        id: 'not-covered',
        heading: 'What is not covered',
        body: [
          {
            list: [
              'normal wear and tear, scratches and dents',
              'accidental damage, loss or theft',
              'rhodium or gold plating on silver, which wears with use and can be renewed',
              'damage from water, chemicals or ultrasonic cleaning where it is not suitable',
              'repairs, resizing or changes made by anyone else',
            ],
          },
        ],
      },
      {
        id: 'claim',
        heading: 'How to make a claim',
        body: [
          'Send us photos of the issue and your order reference on WhatsApp or email. If the claim is approved, we repair the piece or, if a repair is not possible, replace it. Shipping costs for warranty repairs are paid by us.',
        ],
      },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    summary: 'What information we collect, why we use it, who we share it with, and your rights.',
    keyPoints: ['No account needed; messages sent with our forms are kept for 12 months to follow up, then deleted', 'Your shortlist, comparison, recently viewed items and currency stay in your own browser', site.googleTagId ? 'Analytics cookies only if you accept them; otherwise visits and inquiry clicks are counted without cookies' : site.analyticsOn || site.analyticsToken ? 'No cookies: visits and inquiry clicks are counted without identifying you' : 'No advertising or analytics cookies at present'],
    sections: [
      {
        id: 'who',
        heading: 'Who we are',
        body: [
          `This website is run by ${site.legalName} (trading as ${site.brand}), ${site.address}. Contact us at ${site.email}.`,
        ],
      },
      {
        id: 'website',
        heading: 'What this website collects',
        body: [
          `You do not need an account to use this website. When you press Send on an inquiry form, the details you typed are emailed to our inbox at ${site.email} and saved in a private list that only our team can open, to follow up your inquiry. Entries in that list are deleted automatically after 12 months, or sooner if you ask. The message passes through Cloudflare, which hosts this website, and Zoho, which runs our email. The WhatsApp and email buttons open the same message in your own app instead, and we receive it only when you send it. The “Private selection” card asks only for your name, your email and what you are looking for: we reply once with a few options by email and do not add you to a mailing list.`,
          'Your currency choice, your shortlist, the stones you compare and the items you recently viewed are saved in your own browser, on your device only. We cannot see them. You can clear them at any time in your browser settings.',
          site.analyticsOn || site.analyticsToken
            ? 'We count visits with Cloudflare Web Analytics, and we count how often the WhatsApp, email, phone and Send buttons are used, with the page and country. Neither uses cookies, identifies you or follows you across other websites, and we see only totals.'
            : 'This website does not use advertising or analytics cookies at present. If we add analytics, we will update this policy and ask for your consent where the law requires it.',
          ...(site.googleTagId
            ? [
                'If you press Accept in the cookie banner, we also use Google Analytics, provided by Google, which processes this data for us. It sets cookies named _ga and _ga_… that last up to two years, and records the pages you view, the site you came from, your browser, device and approximate location, and the inquiry buttons you use. We do not use it for advertising or to identify you. If you press Decline, or make no choice, no Google Analytics script loads. You can change your choice at any time with Cookie settings at the bottom of every page; declining removes these cookies.',
              ]
            : []),
          'Our hosting provider may process technical data, such as your IP address, to deliver and protect the website.',
        ],
      },
      {
        id: 'messages',
        heading: 'When you contact us or order',
        body: [
          'When you message or email us, we receive your name, contact details and anything you include. We use this to answer your inquiry, prepare your quote and fulfill your order.',
          `Payments are handled by ${intl} (international orders) or ${india} (India). We do not receive or store your card details.`,
          'We share your name, address and phone number with the courier that delivers your order, and information needed for customs and tax records.',
          'We keep order records for 8 years, as required for tax and accounting.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your rights',
        body: [
          'You can ask us to show, correct or delete the personal information we hold about you, subject to the records we must keep by law. Buyers in India have rights under the Digital Personal Data Protection Act, 2023; buyers in the UK and EU have rights under the GDPR.',
          `To make a request or a complaint, contact our grievance officer, ${site.grievanceOfficer}, at ${site.email}.`,
        ],
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of use and sale',
    searchTitle: 'Terms of use and sale for this website and orders',
    summary: 'The terms that apply when you use this website and buy laboratory-grown diamonds or jewelry from us: written order confirmation, US$ prices and import duties.',
    keyPoints: ['An inquiry is not an order: everything is confirmed in writing first', 'Prices are set in US$; other currencies are approximate', 'Prices do not include import duties and taxes in your country'],
    sections: [
      {
        id: 'about',
        heading: 'About these terms',
        body: [
          `These terms apply to your use of this website and to every order placed with ${site.legalName} (trading as ${site.brand}). By using the website or placing an order, you accept them.`,
        ],
      },
      {
        id: 'products',
        heading: 'Our products',
        body: [
          'Every stone we sell is a laboratory-grown diamond grown by CVD (chemical vapor deposition). A stone in our stock either has its own IGI report or is graded in our workshop, with an IGI report available on request, included in the price. Its growth method and any post-growth treatment are stated on its page, and on its IGI report when it has one. Small sizes sold to jewelers by sieve (0.002 to 0.17 ct) come without individual certificates; their growth method and treatment are stated in our trade price list.',
          'Pictures on the website show the style of our stones and jewelry. The IGI report and your confirmed quote describe the exact item you buy.',
          'Our jewelry is crafted by trusted manufacturing partners. Weights and measurements can vary slightly from the figures shown; your quote confirms them.',
        ],
      },
      {
        id: 'prices',
        heading: 'Prices',
        body: [
          'Prices are set in US$. Prices shown in other currencies are approximate, converted at daily exchange rates, and for reference only.',
          'Prices do not include import duties and taxes in your country. ' + gstSentence('on top'),
          'If a price is shown in error, we will tell you before you pay, and you can cancel.',
        ],
      },
      {
        id: 'orders',
        heading: 'How a contract is made',
        body: [
          'An inquiry is not an order. A contract is made only when we have confirmed the item, price and delivery with you in writing and you have paid in full.',
          `International buyers pay by ${intl}. Buyers in India pay by ${india}.`,
          'Stock is sold on its own. If an item sells before you pay, we will tell you and offer alternatives.',
        ],
      },
      {
        id: 'policies',
        heading: 'Shipping, returns and warranty',
        body: ['Our shipping policy, returns policy, exchange policy and warranty form part of these terms.'],
      },
      {
        id: 'website',
        heading: 'Using this website',
        body: [
          'The content, design, images and logo on this website belong to us. You may not copy them for commercial use without our permission.',
          'We aim to keep the website accurate and available, but we do not guarantee that it is free of errors or interruptions.',
        ],
      },
      {
        id: 'law',
        heading: 'Liability, law and complaints',
        body: [
          'Nothing in these terms limits liability that cannot be limited by law, or your statutory rights as a consumer.',
          'These terms are governed by the laws of India. Disputes are subject to the courts of Surat, Gujarat.',
          `Grievance officer: ${site.grievanceOfficer}, ${site.email}, ${site.phone}. We acknowledge complaints within 48 hours and resolve them within one month of receipt.`,
        ],
      },
    ],
  },
];

/** Top of the Policies page. Confirmed facts only. */
export const KEY_FACTS = [
  'Free, fully insured shipping worldwide',
  `Ready-to-ship orders dispatched within ${site.dispatchTime}`,
  'Any damage reported within 48 hours of delivery, with photos',
  'Every order confirmed with you in writing before you pay',
];

export const policyPath = (slug: string): string => withBase(`/policies/${slug}/`);
