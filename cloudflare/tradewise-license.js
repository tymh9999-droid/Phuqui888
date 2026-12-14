// TradeWise Pro license check — Cloudflare Worker (free tier)
// Worker name: tradewise-license  ->  https://tradewise-license.educationtradewise.workers.dev
//
// Secrets (Settings -> Variables and Secrets -> type "Secret"):
//   PAYHIP_SECRETS       product secret key(s) from Payhip, comma-separated (one per product that includes Pro)
//   GUMROAD_PRODUCT_IDS  Gumroad product_id(s), comma-separated
// Pro is a 1-year license: keys of the Payhip App Pro product (YEARLY_PAYHIP) and every non-subscription
// Gumroad key expire 365 days after purchase. Bundle keys stay lifetime.
//
// KV binding (Settings -> Bindings -> KV namespace), variable name LIC  — strongly recommended:
//   - limits key checks to 10 per IP per 10 minutes (stops key guessing)
//   - limits one key to MAX_DEVICES devices (stops key sharing)
//   Without LIC both protections are off and the worker still answers.
//
// Public:  POST /license  {"key":"XXXXX-...","dev":"<device id>"}
//          POST /course   {"key":"XXXXX-...","dev":"<device id>"}  -> {"ok":true,"rev":"...","course":{...}}
//          The NOTE TRADING course JSON is stored in the LIC namespace under the key COURSE_KEY
//          (upload course/note-trading.json as that value). Only valid, unexpired keys receive it.
//   -> {"ok":true,"src":"payhip"|"gumroad","exp":"2027-12-10T..."|null}
//   -> {"ok":false,"error":"expired"|"device_limit"|"rate_limited"} or {"ok":false}
//
// Changes from the previous version: device limit, "exp" in the answer, and only failed
// checks count toward the rate limit, so honest users re-checking their key are never blocked.

const ORIGINS = ['https://jointradewise.com', 'https://www.jointradewise.com', 'https://app.jointradewise.com'];
const MAX_TRIES = 10;
const MAX_DEVICES = 3;
const YEAR_MS = 365 * 864e5;
const YEARLY_PAYHIP = ['v9Ark'];
const COURSE_KEY = 'course:note-trading';
const expAt = (d) => { const t = Date.parse(d || ''); return Number.isFinite(t) ? t + YEAR_MS : null; };
const expired = (d) => { const e = expAt(d); return e !== null && Date.now() > e; };

const cors = (req) => {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
};
const json = (req, data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cors(req) },
  });
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}

// returns {ok:true, exp} | 'expired' | false
async function checkPayhip(key, secret) {
  const r = await fetch('https://payhip.com/api/v2/license/verify?license_key=' + encodeURIComponent(key), {
    headers: { 'product-secret-key': secret },
  });
  if (!r.ok) return false;
  const j = await r.json().catch(() => null);
  const d = j && j.data;
  if (!d || d.enabled !== true) return false;
  if (YEARLY_PAYHIP.includes(d.product_link)) {
    if (expired(d.date)) return 'expired';
    const e = expAt(d.date);
    return { ok: true, exp: e ? new Date(e).toISOString() : null };
  }
  return { ok: true, exp: null };
}

async function checkGumroad(key, productId) {
  const r = await fetch('https://api.gumroad.com/v2/licenses/verify', {
    method: 'POST',
    body: new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: 'false' }),
  });
  const j = await r.json().catch(() => null);
  if (!j || j.success !== true) return false;
  const p = j.purchase || {};
  if (p.refunded || p.chargebacked || p.disputed || p.subscription_ended_at || p.subscription_failed_at) return false;
  if (!p.subscription_id) {
    if (expired(p.sale_timestamp)) return 'expired';
    const e = expAt(p.sale_timestamp);
    return { ok: true, exp: e ? new Date(e).toISOString() : null };
  }
  return { ok: true, exp: null };
}

const ipKey = async (req) => 'rl:' + (await sha(req.headers.get('CF-Connecting-IP') || 'unknown'));
async function rateLimited(req, env) {
  if (!env.LIC) return false;
  const n = parseInt((await env.LIC.get(await ipKey(req))) || '0', 10);
  return n >= MAX_TRIES;
}
async function countFail(req, env) {
  if (!env.LIC) return;
  const k = await ipKey(req);
  const n = parseInt((await env.LIC.get(k)) || '0', 10);
  await env.LIC.put(k, String(n + 1), { expirationTtl: 600 });
}

// true when this device may use the key (adds it if there is room)
async function deviceOk(env, key, dev) {
  if (!env.LIC || !dev) return true;
  const k = 'dv:' + (await sha('k:' + key));
  const d = await sha('d:' + dev);
  const devs = (await env.LIC.get(k, { type: 'json' })) || [];
  if (devs.includes(d)) return true;
  if (devs.length >= MAX_DEVICES) return false;
  devs.push(d);
  await env.LIC.put(k, JSON.stringify(devs), { expirationTtl: 60 * 60 * 24 * 400 });
  return true;
}

// returns {src, exp} for a valid key, or a Response to send back
async function verify(req, env, b) {
  const key = String((b && b.key) || '').trim();
  const dev = /^[A-Za-z0-9-]{8,64}$/.test(String((b && b.dev) || '')) ? String(b.dev) : '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) { await countFail(req, env); return json(req, { ok: false }); }
  let exp = false, hit = null;
  for (const s of list(env.PAYHIP_SECRETS)) {
    const r = await checkPayhip(key, s);
    if (r && r.ok) { hit = { src: 'payhip', exp: r.exp }; break; }
    if (r === 'expired') exp = true;
  }
  if (!hit) for (const id of list(env.GUMROAD_PRODUCT_IDS)) {
    const r = await checkGumroad(key, id);
    if (r && r.ok) { hit = { src: 'gumroad', exp: r.exp }; break; }
    if (r === 'expired') exp = true;
  }
  if (!hit) { await countFail(req, env); return json(req, exp ? { ok: false, error: 'expired' } : { ok: false }); }
  if (!(await deviceOk(env, key, dev))) return json(req, { ok: false, error: 'device_limit' });
  return hit;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    const path = url.pathname;
    if ((path !== '/license' && path !== '/course') || req.method !== 'POST') return new Response('TradeWise license API', { status: 200 });
    try {
      if (await rateLimited(req, env)) return json(req, { ok: false, error: 'rate_limited' }, 429);
      let b;
      try { b = await req.json(); } catch { return json(req, { ok: false, error: 'bad_request' }, 400); }
      const hit = await verify(req, env, b);
      if (hit instanceof Response) return hit;
      if (path === '/license') return json(req, { ok: true, src: hit.src, exp: hit.exp });
      const raw = env.LIC ? await env.LIC.get(COURSE_KEY) : null;
      if (!raw) return json(req, { ok: false, error: 'course_unavailable' }, 503);
      let course;
      try { course = JSON.parse(raw); } catch { return json(req, { ok: false, error: 'course_unavailable' }, 503); }
      return json(req, { ok: true, exp: hit.exp, rev: course.revised || '', course });
    } catch (e) {
      return json(req, { ok: false, error: 'server_error' }, 500);
    }
  },
};
