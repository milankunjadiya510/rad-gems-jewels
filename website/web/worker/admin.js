// Private inquiry dashboard. Locked by Cloudflare Access plus a token check here (access.js).
// ADMIN_DEV_BYPASS=1 is for .dev.vars only, never wrangler.jsonc: it skips Access.
import { accessUser } from './access.js';

const FORM_NAMES = { contact: 'Contact', trade: 'For jewelers', custom: 'Custom design', selection: 'Private selection' };

const secureHeaders = (type, extra = {}) => ({
  'content-type': type,
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  ...extra,
});
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: secureHeaders('application/json; charset=utf-8') });

function notice(status, title, text) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f3ec;color:#0e1116;font:16px/1.6 system-ui,sans-serif">
<main style="max-width:30rem;padding:2rem;text-align:center"><p style="letter-spacing:.2em;text-transform:uppercase;font-size:.72rem;color:#7a5a24">RAD Gems &amp; Jewels</p>
<h1 style="font:300 2rem Georgia,serif;margin:.5rem 0">${title}</h1><p style="color:#5b616b">${text}</p></main></body></html>`;
  return new Response(html, { status, headers: secureHeaders('text/html; charset=utf-8') });
}

export async function admin(request, env, url) {
  let user = null;
  if (env.ADMIN_DEV_BYPASS === '1') {
    user = 'local preview';
  } else {
    try {
      user = await accessUser(request, env);
    } catch (err) {
      if (String(err).includes('not-configured')) {
        return notice(503, 'Not set up yet', 'The inquiry dashboard opens once Cloudflare Access protects it. Until then it stays closed to everyone.');
      }
      console.error('access check failed', String(err));
      return notice(503, 'Please try again', 'The sign-in check could not be completed. Reload the page in a minute.');
    }
  }
  if (!user) return notice(403, 'Private page', 'This page is for the RAD Gems &amp; Jewels team only.');
  if (!env.DB) return notice(503, 'No database', 'The inquiry database is not connected to this Worker.');

  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin') {
    if (!url.pathname.endsWith('/')) return Response.redirect(`${url.origin}/admin/`, 301);
    return page(user);
  }
  if (path === '/admin/api/inquiries' && request.method === 'GET') return list(env, url);
  if (path === '/admin/api/export.csv' && request.method === 'GET') return exportCsv(env, url);
  const one = path.match(/^\/admin\/api\/inquiries\/(\d+)$/);
  if (one && request.method === 'POST') {
    if (request.headers.get('origin') !== url.origin) return json(403, { ok: false });
    return update(env, Number(one[1]), request);
  }
  return notice(404, 'Not found', 'There is nothing at this address.');
}

function filters(url) {
  const where = [];
  const args = [];
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100);
  if (q) {
    where.push("(name LIKE ?1 ESCAPE '\\' OR email LIKE ?1 ESCAPE '\\' OR subject LIKE ?1 ESCAPE '\\' OR message LIKE ?1 ESCAPE '\\' OR interest LIKE ?1 ESCAPE '\\' OR phone LIKE ?1 ESCAPE '\\')");
    args.push(`%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
  }
  const form = url.searchParams.get('form');
  if (form && FORM_NAMES[form]) {
    args.push(form);
    where.push(`form = ?${args.length}`);
  }
  const status = url.searchParams.get('status');
  where.push(status === 'filtered' ? "filtered != ''" : "filtered = ''");
  if (status === 'open') where.push('done = 0');
  if (status === 'done') where.push('done = 1');
  if (status === 'failed') where.push("mail_status = 'failed'");
  const days = Number(url.searchParams.get('days'));
  if (days > 0 && days <= 400) {
    args.push(new Date(Date.now() - days * 864e5).toISOString());
    where.push(`created_at >= ?${args.length}`);
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', args };
}

async function list(env, url) {
  const { sql, args } = filters(url);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 50, 1), 200);
  const offset = Math.max(Number(url.searchParams.get('offset')) || 0, 0);
  const iso = (days) => new Date(Date.now() - days * 864e5).toISOString();
  const startOfToday = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) + 'T00:00:00+05:30').toISOString();

  const [rows, total, stats, byForm, byInterest, filtered] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM inquiries ${sql} ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`).bind(...args),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM inquiries ${sql}`).bind(...args),
    env.DB.prepare(
      `SELECT
         SUM(created_at >= ?1) AS today,
         SUM(created_at >= ?2) AS week,
         SUM(created_at >= ?3) AS month,
         COUNT(*) AS total,
         SUM(done = 0) AS open,
         SUM(mail_status = 'failed') AS failed
       FROM inquiries WHERE filtered = ''`,
    ).bind(startOfToday, iso(7), iso(30)),
    env.DB.prepare("SELECT form, COUNT(*) AS n FROM inquiries WHERE filtered = '' AND created_at >= ?1 GROUP BY form ORDER BY n DESC").bind(iso(30)),
    env.DB.prepare("SELECT interest, COUNT(*) AS n FROM inquiries WHERE filtered = '' AND interest != '' AND created_at >= ?1 GROUP BY interest ORDER BY n DESC").bind(iso(30)),
    env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE filtered != ''"),
  ]);
  return json(200, {
    rows: rows.results,
    total: total.results[0].n,
    stats: stats.results[0],
    byForm: byForm.results,
    byInterest: byInterest.results,
    filtered: filtered.results[0].n,
    forms: FORM_NAMES,
  });
}

async function update(env, id, request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false });
  }
  if (body.delete === true) {
    await env.DB.prepare('DELETE FROM inquiries WHERE id = ?1').bind(id).run();
    return json(200, { ok: true });
  }
  if (typeof body.done === 'boolean') {
    await env.DB.prepare('UPDATE inquiries SET done = ?1 WHERE id = ?2').bind(body.done ? 1 : 0, id).run();
    return json(200, { ok: true });
  }
  return json(400, { ok: false });
}

async function exportCsv(env, url) {
  const { sql, args } = filters(url);
  const { results } = await env.DB.prepare(`SELECT * FROM inquiries ${sql} ORDER BY created_at DESC, id DESC LIMIT 10000`).bind(...args).all();
  const cols = ['created_at', 'form', 'name', 'email', 'phone', 'interest', 'subject', 'message', 'page', 'country', 'mail_status', 'done', 'filtered'];
  const head = ['Date (India time)', 'Form', 'Name', 'Email', 'Phone', 'Interest', 'Subject', 'Message', 'Page', 'Country', 'Email to inbox', 'Done', 'Filtered by the robot check'];
  // Prefix = + - @ with ' so Excel never runs a cell as a formula.
  const cell = (v) => {
    let s = String(v ?? '');
    // Phone numbers like +49 151 2345678 are left as they are.
    if (/^[=+\-@\t\r]/.test(s) && !/^\+[\d\s()-]+$/.test(s)) s = `'${s}`;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const when = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const lines = [head.map(cell).join(',')];
  for (const r of results) {
    lines.push(
      cols
        .map((c) => (c === 'created_at' ? when(r[c]) : c === 'form' ? FORM_NAMES[r[c]] || r[c] : c === 'done' ? (r[c] ? 'Yes' : 'No') : r[c]))
        .map(cell)
        .join(','),
    );
  }
  const date = new Date().toISOString().slice(0, 10);
  // BOM, so Excel reads non-Latin names correctly.
  return new Response(`\uFEFF${lines.join('\r\n')}\r\n`, {
    headers: secureHeaders('text/csv; charset=utf-8', { 'content-disposition': `attachment; filename="rad-inquiries-${date}.csv"` }),
  });
}

function page(user) {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Inquiries · RAD Gems &amp; Jewels</title>
<style nonce="${nonce}">
:root{--ink:#0e1116;--ivory:#f6f3ec;--gold:#a57a2f;--gold-text:#7a5a24;--light-gold:#d9b877;--slate:#5b616b;--line:#dedad2;--white:#fff;--red:#b3261e;--green:#2f6b3a}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--ivory);color:var(--slate);font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:inherit}
button,input,select{font:inherit;color:inherit}
.wrap{max-width:84rem;margin:0 auto;padding:0 clamp(1rem,3vw,2rem)}
header{background:var(--ink);color:#d7d3cb}
header .wrap{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between;padding-block:1.1rem}
.brand{display:flex;gap:.8rem;align-items:baseline}
.brand b{font:300 1.35rem Georgia,serif;color:var(--ivory);letter-spacing:.02em}
.brand span{font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--light-gold)}
.who{display:flex;gap:1rem;align-items:center;font-size:.85rem}
.who a{color:var(--light-gold);text-decoration:none}
h1{font:300 clamp(1.9rem,4vw,2.6rem)/1.1 Georgia,serif;color:var(--ink);margin:2rem 0 .3rem}
.sub{margin:0 0 1.5rem}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.75rem}
.tile{background:var(--white);border:1px solid var(--line);padding:1rem 1.1rem}
.tile .n{display:block;font:300 2.1rem/1 system-ui,"Segoe UI",Roboto,sans-serif;font-variant-numeric:lining-nums tabular-nums;color:var(--ink)}
.tile .l{display:block;margin-top:.45rem;font-size:.68rem;letter-spacing:.16em;text-transform:uppercase}
.tile.warn .n{color:var(--red)}
.split{display:grid;gap:.75rem;margin-top:.75rem}
@media(min-width:800px){.split{grid-template-columns:1fr 1fr}}
.bars{background:var(--white);border:1px solid var(--line);padding:1rem 1.1rem}
.bars h2{margin:0 0 .75rem;font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;font-weight:400}
.bar{display:grid;grid-template-columns:9rem 1fr 2.5rem;gap:.6rem;align-items:center;font-size:.85rem;color:var(--ink);margin-top:.4rem}
.bar i{display:block;height:.5rem;background:var(--light-gold);border-radius:999px;min-width:2px}
.bar em{font-style:normal;text-align:right;color:var(--slate)}
.empty-note{font-size:.85rem;margin:0}
.tools{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin:2rem 0 1rem}
.tools input,.tools select{height:2.6rem;padding:0 .8rem;border:1px solid var(--line);background:var(--white);border-radius:0}
.tools input{flex:1 1 16rem}
.btn{display:inline-flex;align-items:center;gap:.4rem;height:2.6rem;padding:0 1rem;border:1px solid var(--ink);background:var(--ink);color:var(--ivory);text-decoration:none;font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.btn.ghost{background:transparent;color:var(--ink)}
.count{font-size:.85rem;margin-left:auto}
table{width:100%;border-collapse:collapse;background:var(--white);border:1px solid var(--line)}
th{position:sticky;top:0;background:var(--white);text-align:left;font-weight:400;font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;padding:.75rem .8rem;border-bottom:1px solid var(--line);z-index:1}
td{padding:.75rem .8rem;border-bottom:1px solid var(--line);vertical-align:top;color:var(--ink)}
tr.row{cursor:pointer}
tr.row:hover td{background:#faf8f3}
tr.row.is-done td{color:var(--slate)}
tr.row.is-done .name{text-decoration:line-through;text-decoration-color:var(--line)}
.when{white-space:nowrap;font-size:.85rem;color:var(--slate)}
.pill{display:inline-block;padding:.15rem .55rem;border:1px solid var(--line);border-radius:999px;font-size:.75rem;white-space:nowrap}
.pill.selection{border-color:var(--light-gold);background:#fbf5e8}
.pill.failed{border-color:var(--red);color:var(--red)}
.pill.filtered{border-style:dashed;color:var(--muted)}
.count button{all:unset;cursor:pointer;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.msg{max-width:28rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--slate)}
.detail td{background:#fcfbf8;cursor:default}
.detail pre{margin:0;white-space:pre-wrap;font:inherit;color:var(--ink)}
.detail dl{display:grid;grid-template-columns:auto 1fr;gap:.3rem 1rem;margin:0 0 1rem;font-size:.85rem}
.detail dt{color:var(--slate)}
.detail dd{margin:0;word-break:break-word}
.actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1rem}
.danger{background:transparent;border-color:var(--red);color:var(--red)}
.check{width:1.15rem;height:1.15rem;accent-color:var(--ink);cursor:pointer}
.more{display:flex;justify-content:center;margin:1.25rem 0 3rem}
.blank{padding:3rem 1rem;text-align:center;background:var(--white);border:1px solid var(--line)}
.blank b{display:block;font:300 1.5rem Georgia,serif;color:var(--ink)}
.toast{position:fixed;left:50%;bottom:1.25rem;transform:translateX(-50%);background:var(--ink);color:var(--ivory);padding:.7rem 1.1rem;font-size:.85rem;opacity:0;transition:opacity .3s;pointer-events:none}
.toast.on{opacity:1}
@media(max-width:860px){
  table,thead,tbody,tr,td{display:block}
  thead{display:none}
  table{border:0;background:none}
  tr.row{background:var(--white);border:1px solid var(--line);margin-top:.6rem;padding:.4rem 0;position:relative}
  tr.row td{border:0;padding:.25rem .9rem}
  td.c-done{position:absolute;top:.6rem;right:.4rem}
  .msg{white-space:normal;max-width:none}
  tr.detail{border:1px solid var(--line);border-top:0}
  tr.detail td{padding:1rem .9rem}
  .hide-sm{display:none}
}
</style>
</head>
<body>
<header><div class="wrap">
  <div class="brand"><b>RAD Gems &amp; Jewels</b><span>Inquiries</span></div>
  <div class="who"><span>${esc(user)}</span><a href="/cdn-cgi/access/logout">Sign out</a><a href="/" target="_blank" rel="noopener">Website ↗</a></div>
</div></header>
<main class="wrap">
  <h1>Inquiries</h1>
  <p class="sub">Every form fill from the website: Contact, For jewelers, Custom design and the Private selection card. Times are India time. Entries are deleted after 12 months.</p>

  <section class="tiles" aria-label="Totals">
    <div class="tile"><span class="n" id="s-today">–</span><span class="l">Today</span></div>
    <div class="tile"><span class="n" id="s-week">–</span><span class="l">Last 7 days</span></div>
    <div class="tile"><span class="n" id="s-month">–</span><span class="l">Last 30 days</span></div>
    <div class="tile"><span class="n" id="s-open">–</span><span class="l">Not done yet</span></div>
    <div class="tile" id="t-failed"><span class="n" id="s-failed">–</span><span class="l">Email to inbox failed</span></div>
  </section>
  <div class="split">
    <section class="bars" aria-labelledby="by-form"><h2 id="by-form">By form, last 30 days</h2><div id="b-form"></div></section>
    <section class="bars" aria-labelledby="by-interest"><h2 id="by-interest">Private selection interests, last 30 days</h2><div id="b-interest"></div></section>
  </div>

  <form class="tools" id="filters" role="search">
    <input type="search" name="q" placeholder="Search name, email, message…" aria-label="Search">
    <select name="form" aria-label="Form"><option value="">All forms</option></select>
    <select name="status" aria-label="Status">
      <option value="">Any status</option><option value="open">Not done</option><option value="done">Done</option><option value="failed">Email failed</option><option value="filtered">Filtered (robot check)</option>
    </select>
    <select name="days" aria-label="Period">
      <option value="">All time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option>
    </select>
    <a class="btn ghost" id="csv" href="/admin/api/export.csv">Download CSV</a>
    <span class="count" id="count" aria-live="polite"></span>
  </form>

  <div id="list"></div>
  <div class="more"><button class="btn ghost" id="more" hidden>Show more</button></div>
</main>
<div class="toast" id="toast" role="status"></div>

<script nonce="${nonce}">
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids) if (kid != null) n.append(kid);
    return n;
  };
  const form = $('#filters');
  let forms = {};
  let rows = [];
  let total = 0;
  let filteredCount = 0;
  let filled = false;

  const when = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const fullWhen = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' });
  const params = () => {
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (v) p.set(k, String(v));
    return p;
  };
  const toast = (t) => { const n = $('#toast'); n.textContent = t; n.classList.add('on'); setTimeout(() => n.classList.remove('on'), 2200); };

  function bars(target, items, label) {
    const box = $(target);
    box.replaceChildren();
    if (!items.length) { box.append(el('p', { class: 'empty-note', text: 'Nothing yet.' })); return; }
    const max = Math.max(...items.map((i) => i.n));
    for (const i of items) {
      const fill = el('i');
      fill.style.width = (i.n / max) * 100 + '%';
      box.append(el('div', { class: 'bar' }, el('span', { text: label(i) }), el('span', {}, fill), el('em', { text: String(i.n) })));
    }
  }

  async function post(id, body) {
    const res = await fetch('/admin/api/inquiries/' + id, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(String(res.status));
  }

  function render() {
    const box = $('#list');
    box.replaceChildren();
    const countBox = $('#count');
    countBox.textContent = total === 1 ? '1 inquiry' : total + ' inquiries';
    const statusSel = form.elements.namedItem('status');
    if (filteredCount > 0 && statusSel.value !== 'filtered') {
      countBox.append(' · ', el('button', { type: 'button', text: filteredCount + ' filtered', title: 'Messages the robot check stopped', onclick: () => { statusSel.value = 'filtered'; load(); } }));
    }
    $('#more').hidden = rows.length >= total;
    if (!rows.length) {
      box.append(el('div', { class: 'blank' }, el('b', { text: 'No inquiries here yet' }), el('span', { text: 'New form fills appear the moment they are sent.' })));
      return;
    }
    const tbody = el('tbody');
    const table = el('table', {},
      el('thead', {}, el('tr', {}, ...['Done', 'When', 'Form', 'Name', 'Email', 'Interest or subject', 'Message', 'Country'].map((h, i) => el('th', { class: i === 6 || i === 7 ? 'hide-sm' : '', scope: 'col', text: h })))),
      tbody);
    for (const r of rows) {
      const detail = el('tr', { class: 'detail', hidden: true });
      const check = el('input', { type: 'checkbox', class: 'check', 'aria-label': 'Done', onclick: (e) => e.stopPropagation(), onchange: async (e) => {
        try { await post(r.id, { done: e.target.checked }); r.done = e.target.checked ? 1 : 0; row.classList.toggle('is-done', !!r.done); load(false, true); }
        catch { e.target.checked = !e.target.checked; toast('Could not save. Please try again.'); }
      } });
      check.checked = !!r.done;
      const formPill = el('span', { class: 'pill ' + r.form, text: forms[r.form] || r.form });
      const mailPill = r.filtered ? el('span', { class: 'pill filtered', text: 'Filtered' })
        : r.mail_status === 'failed' ? el('span', { class: 'pill failed', text: 'Email failed' }) : null;
      const row = el('tr', { class: 'row' + (r.done ? ' is-done' : ''), tabindex: '0', 'aria-expanded': 'false' },
        el('td', { class: 'c-done' }, check),
        el('td', { class: 'when', text: when(r.created_at) }),
        el('td', {}, formPill, mailPill ? ' ' : null, mailPill),
        el('td', { class: 'name', text: r.name || '—' }),
        el('td', {}, el('a', { href: 'mailto:' + r.email, onclick: (e) => e.stopPropagation(), text: r.email })),
        el('td', { text: r.interest || r.subject || '—' }),
        el('td', { class: 'hide-sm' }, el('div', { class: 'msg', text: r.message.split('\\n')[0] })),
        el('td', { class: 'hide-sm', text: r.country || '' }));
      const toggle = () => { detail.hidden = !detail.hidden; row.setAttribute('aria-expanded', String(!detail.hidden)); };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

      const facts = el('dl');
      const fact = (k, v) => { if (v) facts.append(el('dt', { text: k }), el('dd', { text: v })); };
      fact('Received', fullWhen(r.created_at));
      fact('Form', forms[r.form] || r.form);
      fact('Name', r.name);
      fact('Email', r.email);
      fact('Phone', r.phone);
      fact('Interest', r.interest);
      fact('Subject', r.subject);
      fact('Sent from page', r.page);
      fact('Country (by network)', r.country);
      fact('Robot check', r.filtered ? r.filtered + '. Not emailed; reply from here if this is a real person. Deleted after 30 days.' : '');
      fact('Email to inbox', r.filtered ? 'Not sent' : r.mail_status === 'sent' ? 'Sent' : r.mail_status === 'failed' ? 'Failed: reply from here' : 'Pending');
      const subject = 'Re: ' + (r.subject || 'your inquiry');
      const reply = el('a', { class: 'btn', href: 'mailto:' + encodeURIComponent(r.email) + '?subject=' + encodeURIComponent(subject) }, 'Reply by email');
      const wa = r.phone ? el('a', { class: 'btn ghost', href: 'https://wa.me/' + r.phone.replace(/\\D/g, ''), target: '_blank', rel: 'noopener' }, 'WhatsApp') : null;
      const del = el('button', { class: 'btn danger', type: 'button', onclick: async () => {
        if (!confirm('Delete this inquiry from ' + (r.name || r.email) + ' for good? The email in your inbox stays.')) return;
        try { await post(r.id, { delete: true }); toast('Deleted.'); load(false, true); } catch { toast('Could not delete. Please try again.'); }
      } }, 'Delete');
      detail.append(el('td', { colspan: '8' }, facts, el('pre', { text: r.message }), el('div', { class: 'actions' }, reply, wa, del)));
      tbody.append(row, detail);
    }
    box.append(table);
  }

  async function load(append = false, keepRows = false) {
    const p = params();
    p.set('limit', '50');
    p.set('offset', append ? String(rows.length) : '0');
    $('#csv').href = '/admin/api/export.csv?' + params().toString();
    let data;
    try {
      const res = await fetch('/admin/api/inquiries?' + p.toString(), { headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      data = await res.json();
    } catch {
      toast('Could not load. Reload the page, or sign in again.');
      return;
    }
    forms = data.forms;
    if (!filled) {
      const sel = form.elements.namedItem('form');
      for (const [k, v] of Object.entries(forms)) sel.append(el('option', { value: k, text: v }));
      filled = true;
    }
    filteredCount = data.filtered || 0;
    const s = data.stats;
    for (const k of ['today', 'week', 'month', 'open', 'failed']) $('#s-' + k).textContent = String(s[k] || 0);
    $('#t-failed').classList.toggle('warn', (s.failed || 0) > 0);
    bars('#b-form', data.byForm, (i) => forms[i.form] || i.form);
    bars('#b-interest', data.byInterest, (i) => i.interest);
    total = data.total;
    rows = append ? rows.concat(data.rows) : data.rows;
    if (!keepRows || !append) render();
  }

  let timer;
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => load(), 250); });
  form.addEventListener('submit', (e) => { e.preventDefault(); load(); });
  $('#more').addEventListener('click', () => load(true));
  load();
  // New inquiries appear without a reload.
  setInterval(() => { if (document.visibilityState === 'visible' && !document.querySelector('tr.detail:not([hidden])')) load(); }, 60000);
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: secureHeaders('text/html; charset=utf-8', { 'content-security-policy': csp }) });
}
