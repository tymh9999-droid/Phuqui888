// TradeWise Reader Reviews API — Cloudflare Worker + KV (free tier)
// Bindings: KV namespace -> REVIEWS ; Secret -> ADMIN_KEY
// Public:  GET  /reviews            -> approved reviews (JSON)
//          POST /reviews            -> new review (goes to moderation queue)
// Admin:   GET  /admin?key=...      -> moderation page
//          POST /admin/act          -> approve / delete (form: key, id, action)
//
// Change from the previous version: "TradeWise Notebook App" is accepted as a product, so the
// in-app "Rate TradeWise" form can send feedback into the same moderation queue.

const ORIGINS = ['https://jointradewise.com', 'https://www.jointradewise.com', 'https://app.jointradewise.com'];
const PRODUCTS = ['TradeWise Notebook App', 'Full Context Trading Guide', 'Trading Journal Pro', 'Complete Bundle', 'Free articles & tools'];
const MAX_APPROVED = 300;

const cors = (req) => {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
};
const json = (req, data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req), ...extra } });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, max) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}
function safeEq(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const getApproved = async (env, cached) =>
  (await env.REVIEWS.get('approved', cached ? { type: 'json', cacheTtl: 120 } : { type: 'json' })) || [];

async function submit(req, env) {
  let b;
  try { b = await req.json(); } catch { return json(req, { ok: false, error: 'Invalid request.' }, 400); }
  if (b.website) return json(req, { ok: true }); // honeypot: bots get a fake success
  const name = clean(b.name, 40), text = clean(b.text, 800), product = clean(b.product, 60);
  const rating = Number(b.rating);
  if (name.length < 2) return json(req, { ok: false, error: 'Please enter your name (2+ characters).' }, 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json(req, { ok: false, error: 'Please choose a star rating.' }, 400);
  if (!PRODUCTS.includes(product)) return json(req, { ok: false, error: 'Please choose what you are reviewing.' }, 400);
  if (text.length < 20) return json(req, { ok: false, error: 'Please write at least 20 characters.' }, 400);
  if (/(https?:\/\/|www\.|\.com\b|\.net\b|t\.me|@\w+\.\w+)/i.test(text + ' ' + name))
    return json(req, { ok: false, error: 'Links and contact details are not allowed in reviews.' }, 400);
  if (b.consent !== true) return json(req, { ok: false, error: 'Please confirm this is your honest experience.' }, 400);

  const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const ipKey = 'ip:' + (await sha(ip + (env.ADMIN_KEY || 'tw')));
  if (await env.REVIEWS.get(ipKey)) return json(req, { ok: false, error: 'You just posted a review. Please wait 10 minutes.' }, 429);

  const id = Date.now().toString(36) + '-' + crypto.randomUUID().slice(0, 8);
  const r = { id, name, rating, product, text, ts: new Date().toISOString(), country: req.cf?.country || '' };
  await env.REVIEWS.put('p:' + id, JSON.stringify(r), { expirationTtl: 60 * 60 * 24 * 60 });
  await env.REVIEWS.put(ipKey, '1', { expirationTtl: 600 });
  return json(req, { ok: true });
}

async function adminPage(req, env, key, msg = '') {
  const list = await env.REVIEWS.list({ prefix: 'p:' });
  const pending = (await Promise.all(list.keys.map((k) => env.REVIEWS.get(k.name, { type: 'json' })))).filter(Boolean);
  const approved = await getApproved(env, false);
  const row = (r, isPending) => `<div class="r"><b>${esc(r.name)}</b> · ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} · ${esc(r.product)} · ${esc(r.ts.slice(0, 10))} ${esc(r.country || '')}
<p>${esc(r.text)}</p><form method="post" action="/admin/act"><input type="hidden" name="key" value="${esc(key)}"><input type="hidden" name="id" value="${esc(r.id)}">
${isPending ? '<button name="action" value="approve" class="ok">Approve</button>' : ''}<button name="action" value="${isPending ? 'reject' : 'remove'}" class="no">${isPending ? 'Reject' : 'Remove'}</button></form></div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>TradeWise reviews — moderation</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:820px;margin:24px auto;padding:0 16px;color:#111}h2{margin-top:32px}.r{border:1px solid #ddd;border-radius:10px;padding:12px 14px;margin:10px 0}.r p{margin:6px 0 10px}button{border:0;border-radius:6px;padding:7px 14px;margin-right:6px;cursor:pointer;font-weight:600}.ok{background:#089981;color:#fff}.no{background:#F23645;color:#fff}.m{background:#eef;padding:8px 12px;border-radius:8px}</style></head><body>
<h1>Reader reviews — moderation</h1>${msg ? `<p class="m">${esc(msg)}</p>` : ''}
<p>Approve only genuine experiences. Reject profit claims ("made $X"), promotions or anything you can't stand behind.</p>
<h2>Pending (${pending.length})</h2>${pending.sort((a, b) => b.ts.localeCompare(a.ts)).map((r) => row(r, true)).join('') || '<p>Nothing to review.</p>'}
<h2>Published (${approved.length})</h2>${approved.map((r) => row(r, false)).join('') || '<p>None yet.</p>'}
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' } });
}

async function adminAct(req, env) {
  const f = await req.formData();
  const key = String(f.get('key') || ''), id = String(f.get('id') || ''), action = String(f.get('action') || '');
  if (!env.ADMIN_KEY || !safeEq(key, env.ADMIN_KEY)) return new Response('Forbidden', { status: 403 });
  let msg = '';
  if (action === 'approve') {
    const r = await env.REVIEWS.get('p:' + id, { type: 'json' });
    if (r) {
      const list = await getApproved(env, false);
      if (!list.some((x) => x.id === id)) list.unshift(r);
      await env.REVIEWS.put('approved', JSON.stringify(list.slice(0, MAX_APPROVED)));
      await env.REVIEWS.delete('p:' + id);
      msg = 'Approved and published.';
    }
  } else if (action === 'reject') {
    await env.REVIEWS.delete('p:' + id); msg = 'Rejected.';
  } else if (action === 'remove') {
    const list = (await getApproved(env, false)).filter((x) => x.id !== id);
    await env.REVIEWS.put('approved', JSON.stringify(list)); msg = 'Removed from the website.';
  }
  return adminPage(req, env, key, msg);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (url.pathname === '/reviews' && req.method === 'GET') {
        const list = await getApproved(env, true);
        return json(req, { ok: true, reviews: list.map(({ country, ...r }) => r) }, 200, { 'Cache-Control': 'public, max-age=60' });
      }
      if (url.pathname === '/reviews' && req.method === 'POST') return submit(req, env);
      if (url.pathname === '/admin' && req.method === 'GET') {
        const key = url.searchParams.get('key') || '';
        if (!env.ADMIN_KEY) return new Response('Set the ADMIN_KEY secret first.', { status: 503 });
        if (!safeEq(key, env.ADMIN_KEY)) return new Response('Forbidden', { status: 403 });
        return adminPage(req, env, key);
      }
      if (url.pathname === '/admin/act' && req.method === 'POST') return adminAct(req, env);
      return new Response('TradeWise reviews API', { status: 200 });
    } catch (e) {
      return json(req, { ok: false, error: 'Server error, please try again.' }, 500);
    }
  },
};
