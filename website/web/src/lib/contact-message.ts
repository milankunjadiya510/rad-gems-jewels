export interface ContactInquiry {
  buyer: string;
  topic: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  reference?: string;
  question?: string;
}

/** Build the plain-text inquiry shared by WhatsApp, email and the on-page preview. */
export function contactMessage(input: ContactInquiry): string {
  const buyer = input.buyer.trim();
  const topic = input.topic.trim();
  const country = input.country?.trim();
  const reference = input.reference?.trim();
  const question = input.question?.trim();
  const name = input.name?.trim();
  const email = input.email?.trim();
  const phone = input.phone?.trim();
  const lines = [
    `Hello, I'm ${name ? `${name}, ` : ''}a ${buyer}${country ? ` in ${country}` : ''}. I'm contacting you about ${topic}.`,
  ];
  if (reference) lines.push(`Reference: ${reference}`);
  lines.push(question ? `Question: ${question}` : 'Please send me more information.');
  if (email) lines.push(`My email: ${email}`);
  if (phone) lines.push(`My phone or WhatsApp: ${phone}`);
  return lines.join('\n');
}

export function contactSubject(input: ContactInquiry): string {
  const reference = input.reference?.trim();
  return reference ? `Website inquiry: ${reference}` : `Website inquiry: ${input.topic.trim()}`;
}

export function contactLinks(input: ContactInquiry, whatsappDigits: string, emailAddress: string) {
  const message = contactMessage(input);
  const subject = contactSubject(input);
  return {
    message,
    whatsapp: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`,
    email: `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
  };
}
