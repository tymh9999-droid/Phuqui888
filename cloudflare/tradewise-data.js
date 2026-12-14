// TradeWise market data for the Backtest page — Cloudflare Worker (free tier is enough).
// Secret: TWELVEDATA_KEY (from https://twelvedata.com, the key never reaches the browser).
//
// GET /bars?s=EURUSD&tf=1h&from=1700000000&to=1700360000
//     -> { bars: [[t, o, h, l, c, v], ...] }   t = unix seconds (UTC open time), ascending
// GET /health -> { ok: true, key: true|false }
//
// Only the symbols below can be requested, so the key cannot be used for anything else.
// Finished history is cached at the edge for 7 days, recent data for 2 minutes,
// which keeps usage far below the Twelve Data limits for normal traffic.
// Crypto is NOT served here: the page loads it directly from Binance's free public API.

const ORIGINS = ['https://jointradewise.com', 'https://www.jointradewise.com', 'https://app.jointradewise.com'];

// Page symbol -> Twelve Data symbol. Futures and index CFDs use the cash index as a price proxy.
const MAP = {
  EURUSD: 'EUR/USD', GBPUSD: 'GBP/USD', AUDUSD: 'AUD/USD', NZDUSD: 'NZD/USD', USDJPY: 'USD/JPY', USDCHF: 'USD/CHF', USDCAD: 'USD/CAD',
  XAUUSD: 'XAU/USD', XAGUSD: 'XAG/USD', GC: 'XAU/USD', MGC: 'XAU/USD', SI: 'XAG/USD', SIL: 'XAG/USD',
  NQ: 'NDX', MNQ: 'NDX', US100: 'NDX', ES: 'SPX', MES: 'SPX', US500: 'SPX', YM: 'DJI', MYM: 'DJI', US30: 'DJI', RTY: 'RUT', M2K: 'RUT', US2000: 'RUT',
  CL: 'WTI/USD', MCL: 'WTI/USD', WTI: 'WTI/USD'
};
const STOCKS = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'META', 'GOOGL', 'AMD', 'NFLX', 'AVGO', 'JPM', 'V', 'COIN', 'MSTR', 'PLTR', 'INTC', 'BA', 'DIS', 'KO', 'WMT',
  'SPY', 'QQQ', 'IWM', 'DIA', 'GLD', 'SLV', 'TLT', 'USO'];
for (const s of STOCKS) MAP[s] = s;

const TF = { '1m': ['1min', 60], '5m': ['5min', 300], '15m': ['15min', 900], '30m': ['30min', 1800], '1h': ['1h', 3600], '4h': ['4h', 14400], '1D': ['1day', 86400] };

const cors = (req) => {
  const o = req.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Vary': 'Origin' };
};
const json = (req, data, status = 200, maxAge = 0) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store', 'X-Content-Type-Options': 'nosniff', ...cors(req) }
});
const fmt = (t) => new Date(t * 1000).toISOString().slice(0, 19).replace('T', ' ');
function parseTime(s) {                       // "2024-01-02 10:00:00" or "2024-01-02", in UTC (we ask for timezone=UTC)
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) / 1000 : NaN;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req), 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'GET') return json(req, { error: 'Method not allowed' }, 405);
    const origin = req.headers.get('Origin');
    if (origin && !ORIGINS.includes(origin)) return json(req, { error: 'Origin not allowed' }, 403);
    if (url.pathname === '/health') return json(req, { ok: true, key: !!env.TWELVEDATA_KEY });
    if (url.pathname !== '/bars') return json(req, { error: 'Not found' }, 404);

    const s = (url.searchParams.get('s') || '').toUpperCase(), tf = url.searchParams.get('tf') || '';
    let from = parseInt(url.searchParams.get('from'), 10), to = parseInt(url.searchParams.get('to'), 10);
    if (!MAP[s]) return json(req, { error: 'Symbol not available' }, 400);
    if (!TF[tf]) return json(req, { error: 'Timeframe not available' }, 400);
    const now = Math.floor(Date.now() / 1000), sec = TF[tf][1];
    if (!Number.isFinite(from) || !Number.isFinite(to) || from < 946684800 || to <= from) return json(req, { error: 'Bad time range' }, 400);
    to = Math.min(to, now);
    if (to <= from) return json(req, { bars: [] }, 200, 60);
    if (to - from > sec * 5000 * 2) from = to - sec * 5000 * 2;          // keep each call small
    if (!env.TWELVEDATA_KEY) return json(req, { error: 'Data key not set on the server' }, 503);

    // round the window so identical requests share one cache entry
    from = Math.floor(from / sec) * sec; to = Math.ceil(to / sec) * sec;
    const done = to < now - 2 * 86400;
    const cacheKey = new Request(`https://tradewise-data.cache/bars?s=${s}&tf=${tf}&from=${from}&to=${to}`);
    const cache = caches.default;
    const hit = await cache.match(cacheKey);
    if (hit) { const r = new Response(hit.body, hit); for (const [k, v] of Object.entries(cors(req))) r.headers.set(k, v); return r; }

    const q = new URLSearchParams({ symbol: MAP[s], interval: TF[tf][0], start_date: fmt(from), end_date: fmt(to), timezone: 'UTC', order: 'ASC', outputsize: '5000', apikey: env.TWELVEDATA_KEY });
    let j;
    try {
      const r = await fetch('https://api.twelvedata.com/time_series?' + q.toString(), { cf: { cacheTtl: 0 } });
      j = await r.json();
    } catch (e) { return json(req, { error: 'Data provider unreachable' }, 502); }
    if (j && j.status === 'error') {
      if (/no data/i.test(j.message || '')) {
        const res = json(req, { bars: [] }, 200, done ? 86400 : 300);
        ctx.waitUntil(cache.put(cacheKey, res.clone()));
        return res;
      }
      const code = j.code === 429 ? 429 : 502;
      return json(req, { error: j.code === 429 ? 'Too many requests, try again in a minute' : 'Symbol not available on the current data plan' }, code);
    }
    const bars = [];
    for (const v of (j && j.values) || []) {
      const t = parseTime(v.datetime), o = +v.open, h = +v.high, l = +v.low, c = +v.close, vol = +(v.volume || 0);
      if (Number.isFinite(t) && t >= from && t < to && [o, h, l, c].every(Number.isFinite)) bars.push([t, o, h, l, c, Number.isFinite(vol) ? vol : 0]);
    }
    bars.sort((a, b) => a[0] - b[0]);
    const res = json(req, { bars }, 200, done ? 7 * 86400 : 120);
    ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  }
};
