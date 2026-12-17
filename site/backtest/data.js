/* TradeWise Backtest data layer: candles from Binance (crypto, no key), the tradewise-data Worker (other markets),
   or a CSV file. Bars are {t (unix seconds, UTC open time), o, h, l, c, v}. */
(function (root) {
  'use strict';
  const TF = { '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800, '45m': 2700, '1h': 3600, '2h': 7200, '3h': 10800, '4h': 14400, '6h': 21600, '8h': 28800, '12h': 43200, '1D': 86400, '3D': 259200, '1W': 604800 };
  const BINANCE_IV = { '1m': '1m', '3m': '3m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '2h': '2h', '4h': '4h', '6h': '6h', '8h': '8h', '12h': '12h', '1D': '1d', '3D': '3d', '1W': '1w' };
  const BINANCE_HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com'];
  const fin = x => typeof x === 'number' && Number.isFinite(x);

  /* Start of the bucket that contains t, for a timeframe in seconds. Weeks start Monday 00:00 UTC. */
  function bucket(t, sec) {
    if (sec === 604800) { const off = 4 * 86400; return Math.floor((t - off) / sec) * sec + off; }
    return Math.floor(t / sec) * sec;
  }
  /* Combine base bars into a larger timeframe. Returns new array; the last bar may be partial. */
  function resample(bars, sec) {
    const out = [];
    for (const b of bars) {
      const k = bucket(b.t, sec), last = out[out.length - 1];
      if (last && last.t === k) { if (b.h > last.h) last.h = b.h; if (b.l < last.l) last.l = b.l; last.c = b.c; last.v += b.v || 0; }
      else out.push({ t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 });
    }
    return out;
  }
  function clean(bars) {
    const m = new Map();
    for (const b of bars) {
      if (!b || !fin(b.t) || ![b.o, b.h, b.l, b.c].every(fin) || b.o <= 0 || b.c <= 0) continue;
      const h = Math.max(b.h, b.o, b.c), l = Math.min(b.l, b.o, b.c);
      if (l <= 0) continue;
      m.set(b.t, { t: b.t, o: b.o, h, l, c: b.c, v: fin(b.v) ? b.v : 0 });
    }
    return [...m.values()].sort((a, b) => a.t - b.t);
  }

  async function getJSON(url, ms) {
    const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), ms || 15000);
    try {
      const r = await fetch(url, { signal: ctl.signal, credentials: 'omit' });
      let j = null; try { j = await r.json(); } catch (e) { /* not json */ }
      if (!r.ok) { const err = new Error((j && (j.error || j.msg || j.message)) || ('HTTP ' + r.status)); err.status = r.status; throw err; }
      return j;
    } finally { clearTimeout(id); }
  }

  let binHost = 0;
  async function binance(sym, tf, params) {
    const q = new URLSearchParams(Object.assign({ symbol: sym, interval: BINANCE_IV[tf], limit: '1000' }, params));
    let lastErr;
    for (let i = 0; i < BINANCE_HOSTS.length; i++) {
      const h = BINANCE_HOSTS[(binHost + i) % BINANCE_HOSTS.length];
      try {
        const j = await getJSON(h + '/api/v3/klines?' + q.toString());
        binHost = (binHost + i) % BINANCE_HOSTS.length;
        if (!Array.isArray(j)) throw new Error('Unexpected reply');
        return clean(j.map(k => ({ t: Math.floor(k[0] / 1000), o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] })));
      } catch (e) { lastErr = e; if (e.status === 400) break; }
    }
    throw lastErr || new Error('Binance unavailable');
  }

  async function worker(api, sym, tf, from, to) {
    if (!api) { const e = new Error('NO_API'); e.code = 'NO_API'; throw e; }
    const q = new URLSearchParams({ s: sym, tf, from: String(from), to: String(to) });
    const j = await getJSON(api.replace(/\/+$/, '') + '/bars?' + q.toString(), 25000);
    if (!j || !Array.isArray(j.bars)) throw new Error('Unexpected reply from data server');
    return clean(j.bars.map(a => ({ t: a[0], o: a[1], h: a[2], l: a[3], c: a[4], v: a[5] })));
  }

  /* Source wraps one instrument + base timeframe with history() and forward() paging. */
  function Source(sym, tf, opt) {
    this.sym = sym; this.tf = tf; this.sec = TF[tf]; this.api = (opt && opt.api) || ''; this.done = false;
  }
  /* n bars that open before `before` (exclusive). */
  Source.prototype.history = async function (before, n) {
    if (this.sym.src === 'binance') {
      const out = await binance(this.sym.q, this.tf, { endTime: String(before * 1000 - 1), limit: String(Math.min(1000, n)) });
      return out.filter(b => b.t < before);
    }
    // markets close at night / weekends, so ask for a wider window than n bars
    const span = this.sec * n * (this.sec >= 86400 ? 1.6 : 3.5);
    const out = await worker(this.api, this.sym.s, this.tf, Math.floor(before - span), before - 1);
    return out.filter(b => b.t < before).slice(-n);
  };
  /* Up to ~1000 bars that open at or after `after`. Empty array = no more data yet. */
  Source.prototype.forward = async function (after) {
    const now = Math.floor(Date.now() / 1000);
    if (after > now) return [];
    if (this.sym.src === 'binance') return binance(this.sym.q, this.tf, { startTime: String(after * 1000) });
    let from = after;
    for (let i = 0; i < 6 && from < now; i++) {      // skip over holidays and weekends with no bars
      const to = Math.min(now, from + this.sec * 1500);
      const out = (await worker(this.api, this.sym.s, this.tf, from, to)).filter(b => b.t >= after);
      if (out.length) return out;
      from = to + 1;
    }
    return [];
  };

  /* ---------- CSV ---------- */
  function splitLines(txt) { return String(txt).replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim()); }
  function delim(line) { return [',', ';', '\t'].map(d => [d, line.split(d).length]).sort((a, b) => b[1] - a[1])[0][0]; }
  function num(v) { v = String(v == null ? '' : v).trim().replace(/^"|"$/g, ''); if (!v) return NaN; if (/^-?\d+,\d+$/.test(v)) v = v.replace(',', '.'); return parseFloat(v.replace(/[^\d.eE+-]/g, '')); }
  function time(a, b) {
    a = String(a == null ? '' : a).trim().replace(/^"|"$/g, ''); b = b == null ? '' : String(b).trim().replace(/^"|"$/g, '');
    if (/^\d{12,13}$/.test(a)) return Math.floor(+a / 1000);
    if (/^\d{9,10}(\.\d+)?$/.test(a)) return Math.floor(+a);
    let m = a.match(/^(\d{4})(\d{2})(\d{2})\s+(\d{2})(\d{2})(\d{2})?$/);              // NinjaTrader 20240102 103000
    if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) / 1000;
    const s = b ? a + ' ' + b : a;
    m = s.match(/^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?(Z|[+-]\d{2}:?\d{2})?/);
    if (m) {
      let t = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) / 1000;
      if (m[7] && m[7] !== 'Z') { const z = m[7].replace(':', ''), sg = z[0] === '-' ? -1 : 1; t -= sg * (+z.slice(1, 3) * 3600 + +z.slice(3, 5) * 60); }
      return t;
    }
    m = s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) { let d = +m[1], mo = +m[2]; if (mo > 12) { const x = d; d = mo; mo = x; } return Date.UTC(+m[3], mo - 1, d, +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) / 1000; }
    return NaN;
  }
  /* Reads TradingView chart exports, MetaTrader history (with or without header), NinjaTrader and most OHLC CSV files.
     Times are read as UTC unless the file carries an offset. */
  function parseCSV(txt) {
    const lines = splitLines(txt);
    if (lines.length < 3) return { err: 'The file has fewer than 3 rows.' };
    const d = delim(lines[0]);
    const head = lines[0].split(d).map(x => x.trim().toLowerCase().replace(/^"|"$/g, '').replace(/[<>]/g, ''));
    const idx = names => head.findIndex(h => names.includes(h));
    let col = { t: idx(['time', 'date', 'datetime', 'timestamp', 'date/time', 'open time', 'opentime', 'gmt time', 'local time']),
      t2: -1, o: idx(['open', 'o']), h: idx(['high', 'h']), l: idx(['low', 'l']), c: idx(['close', 'c', 'last', 'price']), v: idx(['volume', 'vol', 'tickvol', 'tick volume', 'v']) };
    let start = 1;
    if (col.o < 0 || col.h < 0 || col.l < 0 || col.c < 0) {
      const n = lines[0].split(d).length;          // no header: MetaTrader date,time,o,h,l,c,v or NinjaTrader time;o;h;l;c;v
      start = 0;
      if (n >= 6 && /^\d{4}[.\/-]\d{2}[.\/-]\d{2}$/.test(lines[0].split(d)[0].trim()) && /^\d{1,2}:\d{2}/.test(lines[0].split(d)[1].trim())) col = { t: 0, t2: 1, o: 2, h: 3, l: 4, c: 5, v: 6 };
      else if (n >= 5) col = { t: 0, t2: -1, o: 1, h: 2, l: 3, c: 4, v: 5 };
      else return { err: 'No open, high, low and close columns found.' };
    } else {
      if (col.t < 0) col.t = 0;
      const tcol = head.indexOf('time');
      if (head[col.t] === 'date' && tcol >= 0 && tcol !== col.t) col.t2 = tcol;
    }
    const bars = []; let bad = 0;
    for (let i = start; i < lines.length; i++) {
      const r = lines[i].split(d);
      const t = time(r[col.t], col.t2 >= 0 ? r[col.t2] : null);
      const b = { t, o: num(r[col.o]), h: num(r[col.h]), l: num(r[col.l]), c: num(r[col.c]), v: col.v >= 0 ? num(r[col.v]) : 0 };
      if (!fin(t) || ![b.o, b.h, b.l, b.c].every(fin)) { bad++; continue; }
      bars.push(b);
    }
    const out = clean(bars);
    if (out.length < 20) return { err: 'Fewer than 20 valid candles were found. Check that the file has time, open, high, low and close columns.' };
    const diffs = []; for (let i = 1; i < Math.min(out.length, 400); i++) diffs.push(out[i].t - out[i - 1].t);
    diffs.sort((a, b) => a - b);
    const step = diffs[Math.floor(diffs.length / 2)];
    const tf = Object.keys(TF).find(k => TF[k] === step) || null;
    return { bars: out, skipped: bad, step, tf };
  }

  const api = { TF, bucket, resample, clean, Source, parseCSV, time };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TWD = api;
})(typeof self !== 'undefined' ? self : this);
