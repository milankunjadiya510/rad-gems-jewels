// Counts inquiry actions without cookies or personal data (npm run inquiry-report).
// Google Analytics gets them too only after cookie consent (window.gtag exists only then).
import { DIRECT_SEND_HOST } from '../lib/direct-send';
import { withBase } from '../lib/url';

export type TrackEvent = 'whatsapp_click' | 'email_click' | 'phone_click' | 'copy_contact' | 'form_sent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: TrackEvent, label = ''): void {
  if (window.gtag) {
    window.gtag('event', event, { placement: label });
    if (event !== 'copy_contact') window.gtag('event', 'generate_lead', { lead_source: event, placement: label });
  }
  if (location.hostname !== DIRECT_SEND_HOST || !navigator.sendBeacon) return;
  const body = JSON.stringify({ event, path: location.pathname, label: label.slice(0, 80) });
  navigator.sendBeacon(withBase('/api/event'), new Blob([body], { type: 'application/json' }));
}

/** Nearest form, section heading or "page", for the report. */
function placeOf(el: Element): string {
  const form = el.closest('form[id]');
  if (form) return form.id;
  if (el.closest('.sticky-cta')) return 'sticky-bar';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  return 'page';
}

let wired = false;
export function trackInquiryClicks(): void {
  if (wired) return;
  wired = true;
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (link) {
        const href = link.getAttribute('href') ?? '';
        if (href.startsWith('https://wa.me/')) track('whatsapp_click', placeOf(link));
        else if (href.startsWith('mailto:')) track('email_click', placeOf(link));
        else if (href.startsWith('tel:')) track('phone_click', placeOf(link));
        return;
      }
      const copy = target?.closest?.('.js-copy');
      if (copy) track('copy_contact', placeOf(copy));
    },
    { capture: true },
  );
}
