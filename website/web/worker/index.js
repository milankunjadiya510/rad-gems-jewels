// Serves dist/, plus form inquiries (saved in D1, then emailed via Zoho SMTP) and /admin/.
// Secret SMTP_PASSWORD (Zoho app password) is set with wrangler, never in this repository.
import { connect } from 'cloudflare:sockets';
import { admin } from './admin.js';

const LIMITS = { name: 120, email: 200, phone: 40, subject: 200, message: 8000, page: 300, interest: 80 };
const FORMS = { contact: 'Contact page', trade: 'For jewelers page', custom: 'Custom design page', selection: '“Private selection” card' };
/** The Private selection card's choices (components/SelectionCard.astro). */
const INTERESTS = new Set(['Loose stones', 'Engagement rings', 'Fine jewelry', 'Custom design', 'Wholesale and trade']);
const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/;
/** Robots post at once; a person needs a few seconds. */
const MIN_FILL_MS = 3000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/enquiry') return enquiry(request, env, url);
    if (url.pathname === '/api/event') return countEvent(request, env, url);
    if (url.pathname === '/api/rates') return rates(request, env);
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return admin(request, env, url);
    return env.ASSETS.fetch(request);
  },
  // Nightly: delete inquiries after 12 months (privacy policy) and filtered ones after 30 days;
  // fetch the day's exchange rates.
  async scheduled(_event, env) {
    if (!env.DB) return;
    const ago = (days) => new Date(Date.now() - days * 864e5).toISOString();
    const results = await Promise.allSettled([
      env.DB.batch([
        env.DB.prepare('DELETE FROM inquiries WHERE created_at < ?1').bind(ago(365)),
        env.DB.prepare("DELETE FROM inquiries WHERE filtered != '' AND created_at < ?1").bind(ago(30)),
      ]),
      updateRates(env),
    ]);
    for (const r of results) if (r.status === 'rejected') console.error(r.reason);
  },
};

const reply = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  });

// Exchange rates. AED is pegged to the US$, so the site keeps it fixed.
const FX_CODES = ['INR', 'GBP', 'EUR', 'AUD', 'JPY', 'HKD'];
const FX_URL = `https://api.frankfurter.dev/v1/latest?base=USD&symbols=${FX_CODES.join(',')}`;
/** A day's move above this is treated as bad data, and the last good rates are kept. */
const FX_MAX_MOVE = 0.2;

async function storedRates(env) {
  const row = await env.DB.prepare('SELECT date, rates, fetched_at FROM fx_rates WHERE id = 1').first();
  return row ? { date: row.date, rates: JSON.parse(row.rates), fetchedAt: row.fetched_at } : null;
}

async function updateRates(env) {
  const res = await fetch(FX_URL, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Exchange rates: HTTP ${res.status}`);
  const data = await res.json();
  if (!/^\d{4}-\d\d-\d\d$/.test(String(data?.date))) throw new Error('Exchange rates: no date');
  const previous = await storedRates(env);
  const next = {};
  for (const code of FX_CODES) {
    const rate = Number(data.rates?.[code]);
    if (!Number.isFinite(rate) || rate <= 0) throw new Error(`Exchange rates: no ${code}`);
    const old = previous?.rates[code];
    if (old && Math.abs(rate / old - 1) > FX_MAX_MOVE) throw new Error(`Exchange rates: ${code} ${old} to ${rate}`);
    next[code] = rate;
  }
  const fetchedAt = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO fx_rates (id, date, rates, fetched_at) VALUES (1, ?1, ?2, ?3) ' +
      'ON CONFLICT(id) DO UPDATE SET date = excluded.date, rates = excluded.rates, fetched_at = excluded.fetched_at',
  )
    .bind(data.date, JSON.stringify(next), fetchedAt)
    .run();
  return { date: data.date, rates: next, fetchedAt };
}

async function rates(request, env) {
  if (request.method !== 'GET') return reply(405, { ok: false });
  if (!env.DB) return reply(503, { ok: false });
  let current = await storedRates(env).catch(() => null);
  // The nightly run missed (or the table is new): fetch now, else serve the last good rates.
  if (!current || Date.now() - Date.parse(current.fetchedAt) > 2 * 864e5) {
    current = (await updateRates(env).catch((e) => (console.error(e), null))) ?? current;
  }
  if (!current) return reply(503, { ok: false });
  return new Response(JSON.stringify({ ok: true, date: current.date, rates: current.rates }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' },
  });
}

async function enquiry(request, env, url) {
  if (request.method !== 'POST') return reply(405, { ok: false, error: 'method' });
  // Only this site's own pages may send.
  if (request.headers.get('origin') !== url.origin) return reply(403, { ok: false, error: 'origin' });
  if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) return reply(415, { ok: false, error: 'type' });

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (env.ENQUIRY_LIMIT) {
    const { success } = await env.ENQUIRY_LIMIT.limit({ key: ip });
    if (!success) return reply(429, { ok: false, error: 'busy' });
  }

  const raw = await request.text();
  if (raw.length > 20000) return reply(413, { ok: false, error: 'size' });
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: 'json' });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, { ok: false, error: 'json' });
  const text = (key) => (typeof data[key] === 'string' ? data[key].trim().slice(0, LIMITS[key]) : '');
  const form = Object.hasOwn(FORMS, data.form) ? data.form : '';
  const interest = form === 'selection' && INTERESTS.has(text('interest')) ? text('interest') : '';
  const fields = { name: text('name'), email: text('email'), phone: text('phone'), subject: text('subject'), message: text('message'), page: text('page'), interest };

  const country = request.cf?.country ?? '';

  // Filtered sends are kept under "Filtered" (max 200 a day) in case it was a real person.
  // A filled robot trap gets a fake success; a too-fast send is asked to press Send again.
  const trap = typeof data.website === 'string' ? data.website.trim() : '';
  const tooLong = typeof data.message === 'string' && data.message.trim().length > LIMITS.message;
  if (trap === '' && tooLong) return reply(422, { ok: false, error: 'too_long' });
  const elapsed = Number(data.elapsed);
  if (trap !== '' || !(elapsed >= MIN_FILL_MS)) {
    const reason = trap !== ''
      ? `The hidden robot-trap field was filled in with "${trap.slice(0, 60)}"`
      : Number.isFinite(elapsed)
        ? `Sent ${(Math.max(elapsed, 0) / 1000).toFixed(1)} seconds after the page opened (a person needs at least 3)`
        : 'The page did not say how long the form was open';
    if (env.DB && form && (fields.email || fields.message)) {
      try {
        const since = new Date(Date.now() - 864e5).toISOString();
        const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE filtered != '' AND created_at >= ?1").bind(since).first('n');
        if (recent < 200) {
          await env.DB.prepare(
            "INSERT INTO inquiries (created_at, form, name, email, phone, subject, interest, message, page, country, mail_status, filtered) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'filtered', ?11)",
          )
            .bind(new Date().toISOString(), form, fields.name, fields.email, fields.phone, fields.subject, fields.interest, fields.message, fields.page, country, reason)
            .run();
        }
      } catch (err) {
        console.error('filtered save failed', String(err));
      }
    }
    return trap !== '' ? reply(200, { ok: true }) : reply(409, { ok: false, error: 'retry' });
  }
  if (!form || !EMAIL.test(fields.email) || !fields.message) return reply(422, { ok: false, error: 'fields' });

  // Saved before emailing, so an inquiry is never lost if the email fails.
  let saved = null;
  if (env.DB) {
    try {
      saved = await env.DB.prepare(
        'INSERT INTO inquiries (created_at, form, name, email, phone, subject, interest, message, page, country) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10) RETURNING id',
      )
        .bind(new Date().toISOString(), form, fields.name, fields.email, fields.phone, fields.subject, fields.interest, fields.message, fields.page, country)
        .first('id');
    } catch (err) {
      console.error('inquiry save failed', String(err));
    }
  }
  const mark = (status) =>
    saved && env.DB.prepare('UPDATE inquiries SET mail_status = ?1 WHERE id = ?2').bind(status, saved).run().catch(() => {});

  // Local preview only (.dev.vars, never wrangler.jsonc): skip the email.
  if (env.DRY_RUN === '1') return reply(200, { ok: true });
  if (!env.SMTP_PASSWORD) {
    await mark('failed');
    return saved ? reply(200, { ok: true }) : reply(503, { ok: false, error: 'setup' });
  }

  const name = fields.name || 'Website visitor';
  const when = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const body = [
    fields.message,
    '',
    '---',
    `Sent with the form on the ${FORMS[form]}, ${when} (India time).`,
    `Name: ${fields.name || '(not given)'}`,
    `Email: ${fields.email}`,
    fields.phone ? `Phone: ${fields.phone}` : null,
    fields.interest ? `Interest: ${fields.interest}` : null,
    fields.page ? `Page: ${fields.page}` : null,
    country ? `Sent from (by network): ${country}` : null,
    'Press Reply to answer the customer directly.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    await sendMail(env, {
      fromName: 'RAD Gems & Jewels website',
      replyTo: { name, email: fields.email },
      subject: `${fields.subject || 'Website inquiry'} · ${name}`,
      body,
    });
  } catch (err) {
    console.error('enquiry mail failed', String(err));
    await mark('failed');
    return saved ? reply(200, { ok: true }) : reply(502, { ok: false, error: 'mail' });
  }
  await mark('sent');
  return reply(200, { ok: true });
}

// Inquiry click counts from scripts/track.ts. No IP address, cookie or personal data is kept.
const EVENTS = new Set(['whatsapp_click', 'email_click', 'phone_click', 'copy_contact', 'form_sent']);

async function countEvent(request, env, url) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (request.headers.get('origin') !== url.origin) return new Response(null, { status: 403 });
  let data;
  try {
    data = JSON.parse((await request.text()).slice(0, 2000));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!data || !EVENTS.has(data.event)) return new Response(null, { status: 400 });
  const clip = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  env.EVENTS?.writeDataPoint({
    blobs: [data.event, clip(data.path, 200), clip(data.label, 80), request.cf?.country ?? ''],
    doubles: [1],
    indexes: [data.event],
  });
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
}

const utf8Base64 = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
/** RFC 2047 header value; line breaks removed to prevent header injection. */
const encodeWord = (s) => `=?UTF-8?B?${utf8Base64(s.replace(/[\r\n]+/g, ' '))}?=`;
const wrap76 = (s) => s.replace(/.{1,76}/g, '$&\r\n');

function buildMessage(env, mail) {
  const to = env.MAIL_TO;
  const from = env.SMTP_USER;
  const domain = from.split('@')[1];
  const headers = [
    `From: ${encodeWord(mail.fromName)} <${from}>`,
    `To: <${to}>`,
    `Reply-To: ${encodeWord(mail.replyTo.name)} <${mail.replyTo.email}>`,
    `Subject: ${encodeWord(mail.subject)}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];
  // Base64 lines never start with a dot, so the message needs no dot-stuffing.
  return `${headers.join('\r\n')}\r\n\r\n${wrap76(utf8Base64(mail.body.replace(/\r?\n/g, '\r\n')))}`;
}

/** Sends one message over SMTP with TLS from the start (port 465), with AUTH LOGIN. */
async function sendMail(env, mail) {
  const socket = connect({ hostname: env.SMTP_HOST, port: 465 }, { secureTransport: 'on', allowHalfOpen: false });
  const writer = socket.writable.getWriter();
  const reader = socket.readable.getReader();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let buffer = '';

  const expect = async (code) => {
    for (;;) {
      const lines = buffer.split('\r\n');
      // The last reply line has a space after the code, not a dash.
      const end = lines.findIndex((l) => /^\d{3}(?: |$)/.test(l));
      if (end !== -1 && end < lines.length - 1) {
        const last = lines[end];
        buffer = lines.slice(end + 1).join('\r\n');
        if (!last.startsWith(String(code))) throw new Error(`SMTP expected ${code}, got: ${last}`);
        return last;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('SMTP connection closed');
      buffer += decoder.decode(value, { stream: true });
    }
  };
  const send = (line) => writer.write(encoder.encode(`${line}\r\n`));

  const timeout = setTimeout(() => socket.close(), 20000);
  try {
    await expect(220);
    await send(`EHLO ${env.SMTP_USER.split('@')[1]}`);
    await expect(250);
    await send('AUTH LOGIN');
    await expect(334);
    await send(btoa(env.SMTP_USER));
    await expect(334);
    // A copied app password may carry spaces or a line break.
    await send(utf8Base64(env.SMTP_PASSWORD.replace(/\s+/g, '')));
    await expect(235);
    await send(`MAIL FROM:<${env.SMTP_USER}>`);
    await expect(250);
    await send(`RCPT TO:<${env.MAIL_TO}>`);
    await expect(250);
    await send('DATA');
    await expect(354);
    await writer.write(encoder.encode(`${buildMessage(env, mail)}\r\n.\r\n`));
    await expect(250);
    await send('QUIT');
  } finally {
    clearTimeout(timeout);
    await socket.close().catch(() => {});
  }
}
