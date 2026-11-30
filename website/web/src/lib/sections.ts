/** Placeholder pages until Milestone 3: [title, introduction]. */
export const SECTIONS = {
  'custom-design': ['Custom design', 'Send us your idea, sketch or CAD file, and choose a laboratory-grown diamond from our stock.'],
  'for-jewelers': [
    'For jewelers',
    'Wholesale laboratory-grown diamonds and jewelry manufacturing, direct from our Surat cutting unit.',
  ],
  'international-orders': [
    'International orders',
    'How we confirm your order on WhatsApp and email, payment by PayPal, Razorpay or bank transfer, shipping, import duties and currencies.',
  ],
} as const;

export type SectionKey = keyof typeof SECTIONS;
