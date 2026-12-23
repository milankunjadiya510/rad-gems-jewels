// "Send message": posts the form's inquiry to /api/enquiry, which emails it to our inbox.
import { site } from '../config/site';
import { ENQUIRY_PATH } from '../lib/direct-send';
import { withBase } from '../lib/url';
import { track } from './track';

export interface DirectSendPayload {
  name?: string;
  email?: string;
  phone?: string;
  /** Private selection card choice, its own dashboard column. */
  interest?: string;
  subject: string;
  message: string;
}

export interface DirectSendOptions {
  kind: 'contact' | 'trade' | 'custom' | 'selection';
  payload: () => DirectSendPayload;
  check: () => boolean;
  onSent?: (data: DirectSendPayload) => void;
}

/** Below this many characters left, a textarea with maxlength shows a count. */
const COUNT_FROM = 500;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Contact and For jewelers check: a reply email and any question; returns the first bad field. */
export function basicCheck(form: HTMLFormElement, status: HTMLElement, questionField?: string): boolean {
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
  const email = field('email');
  const question = questionField ? field(questionField) : null;
  const problems: Array<[HTMLInputElement | HTMLTextAreaElement, string]> = [];
  if (email && !EMAIL.test(email.value.trim())) problems.push([email, 'your email address, so we can reply']);
  if (question && !question.value.trim()) problems.push([question, 'your question']);
  for (const el of [email, question]) el?.setAttribute('aria-invalid', String(problems.some(([p]) => p === el)));
  if (!problems.length) return true;
  status.textContent = `Please add ${problems.map(([, what]) => what).join(' and ')}.`;
  status.dataset.tone = 'error';
  status.hidden = false;
  problems[0][0].focus();
  return false;
}

export function directSend(form: HTMLFormElement, options: DirectSendOptions): void {
  const area = form.querySelector<HTMLElement>('[data-direct-send]');
  if (!area) return;
  const button = area.querySelector<HTMLButtonElement>('[data-send-button]')!;
  const label = area.querySelector<HTMLElement>('[data-send-label]')!;
  const status = area.querySelector<HTMLElement>('[data-send-status]')!;
  const honeypot = area.querySelector<HTMLInputElement>('input[name="hp_url"]')!;
  const idleLabel = label.textContent ?? 'Send message';
  let sending = false;

  const show = (text: string, tone: 'ok' | 'error' | 'info') => {
    status.textContent = text;
    status.dataset.tone = tone;
    status.hidden = false;
  };

  const wake = () => {
    if (sending || !button.disabled) return;
    button.disabled = false;
    label.textContent = idleLabel;
  };
  form.addEventListener('input', wake);
  form.addEventListener('change', wake);

  form.querySelectorAll<HTMLTextAreaElement>('textarea[maxlength]').forEach((box) => {
    const left = document.createElement('p');
    left.className = 'mt-1 text-xs';
    left.setAttribute('aria-live', 'polite');
    left.hidden = true;
    box.after(left);
    const update = () => {
      const n = box.maxLength - box.value.length;
      left.hidden = n >= COUNT_FROM;
      left.textContent = `${Math.max(n, 0).toLocaleString('en-US')} ${n === 1 ? 'character' : 'characters'} left`;
    };
    box.addEventListener('input', update);
    update();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    status.hidden = true;
    if (!options.check()) return;
    sending = true;
    button.disabled = true;
    label.textContent = 'Sending…';
    const data = options.payload();
    try {
      const response = await fetch(withBase(ENQUIRY_PATH), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...data,
          form: options.kind,
          page: location.href,
          website: honeypot.value,
          // Time since the page opened, so waiting before typing counts too.
          elapsed: Math.round(performance.now()),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (response.ok && result.ok) {
        label.textContent = 'Message sent';
        track('form_sent', options.kind);
        if (options.onSent) {
          options.onSent(data);
          return;
        }
        const who = (data.name ?? '').trim().split(/\s+/)[0];
        show(
          `Thank you${who ? `, ${who}` : ''}. Your message is in our inbox, and we reply ${site.replyTime}, from ${site.email}.`,
          'ok',
        );
        return;
      }
      const reason =
        response.status === 429 ? 'busy'
        : response.status === 413 || result.error === 'too_long' ? 'too_long'
        : result.error === 'retry' ? 'retry'
        : String(response.status);
      throw new Error(reason);
    } catch (error) {
      button.disabled = false;
      label.textContent = idleLabel;
      const reason = error instanceof Error ? error.message : '';
      show(
        reason === 'busy'
          ? 'Several messages were sent in the last minute. Please wait a moment, then send again.'
          : reason === 'too_long'
            ? 'Your message is too long. Please shorten it to under 6,000 characters, or send it by email.'
            : reason === 'retry'
              ? 'Please check your details and press Send again.'
              : 'Sorry, the message didn’t go through. Please send it on WhatsApp or by email below: it’s ready there.',
        'error',
      );
    } finally {
      sending = false;
    }
  });
}
