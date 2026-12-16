/* PQ Backtest — data layer: instruments, timezones, CSV parsing, Binance loader, aggregation */
(function () {
  'use strict';
  const BT = (window.BT = window.BT || {});

  // ---------------------------------------------------------------- instruments
  // pointValue = $ per 1.0 price move per 1 contract/lot/unit.
  const INSTRUMENTS = {
    ES:  { name: 'E-mini S&P 500',        tick: 0.25,    pointValue: 50,     qtyStep: 1,    dec: 2, kind: 'future' },
    MES: { name: 'Micro E-mini S&P 500',  tick: 0.25,    pointValue: 5,      qtyStep: 1,    dec: 2, kind: 'future' },
    NQ:  { name: 'E-mini Nasdaq-100',     tick: 0.25,    pointValue: 20,     qtyStep: 1,    dec: 2, kind: 'future' },
    MNQ: { name: 'Micro E-mini Nasdaq',   tick: 0.25,    pointValue: 2,      qtyStep: 1,    dec: 2, kind: 'future' },
    YM:  { name: 'E-mini Dow',            tick: 1,       pointValue: 5,      qtyStep: 1,    dec: 0, kind: 'future' },
    MYM: { name: 'Micro E-mini Dow',      tick: 1,       pointValue: 0.5,    qtyStep: 1,    dec: 0, kind: 'future' },
    RTY: { name: 'E-mini Russell 2000',   tick: 0.1,     pointValue: 50,     qtyStep: 1,    dec: 1, kind: 'future' },
    M2K: { name: 'Micro Russell 2000',    tick: 0.1,     pointValue: 5,      qtyStep: 1,    dec: 1, kind: 'future' },
    GC:  { name: 'Gold',                  tick: 0.1,     pointValue: 100,    qtyStep: 1,    dec: 1, kind: 'future' },
    MGC: { name: 'Micro Gold',            tick: 0.1,     pointValue: 10,     qtyStep: 1,    dec: 1, kind: 'future' },
    SI:  { name: 'Silver',                tick: 0.005,   pointValue: 5000,   qtyStep: 1,    dec: 3, kind: 'future' },
    CL:  { name: 'Crude Oil',             tick: 0.01,    pointValue: 1000,   qtyStep: 1,    dec: 2, kind: 'future' },
    MCL: { name: 'Micro Crude Oil',       tick: 0.01,    pointValue: 100,    qtyStep: 1,    dec: 2, kind: 'future' },
    NG:  { name: 'Natural Gas',           tick: 0.001,   pointValue: 10000,  qtyStep: 1,    dec: 3, kind: 'future' },
    '6E': { name: 'Euro FX',              tick: 0.00005, pointValue: 125000, qtyStep: 1,    dec: 5, kind: 'future' },
    EURUSD: { name: 'EUR/USD (lot 100k)', tick: 0.00001, pointValue: 100000, qtyStep: 0.01, dec: 5, kind: 'forex' },
    GBPUSD: { name: 'GBP/USD (lot 100k)', tick: 0.00001, pointValue: 100000, qtyStep: 0.01, dec: 5, kind: 'forex' },
    USDJPY: { name: 'USD/JPY (lot 100k)', tick: 0.001,   pointValue: 100000, qtyStep: 0.01, dec: 3, kind: 'forex', pnlDivByPrice: true },
    XAUUSD: { name: 'Gold spot (lot 100oz)', tick: 0.01, pointValue: 100,    qtyStep: 0.01, dec: 2, kind: 'forex' },
    BTCUSDT: { name: 'Bitcoin / USDT',    tick: 0.01,    pointValue: 1,      qtyStep: 0.001, dec: 2, kind: 'crypto' },
    ETHUSDT: { name: 'Ethereum / USDT',   tick: 0.01,    pointValue: 1,      qtyStep: 0.01,  dec: 2, kind: 'crypto' },
    SOLUSDT: { name: 'Solana / USDT',     tick: 0.01,    pointValue: 1,      qtyStep: 0.1,   dec: 2, kind: 'crypto' },
    BNBUSDT: { name: 'BNB / USDT',        tick: 0.01,    pointValue: 1,      qtyStep: 0.01,  dec: 2, kind: 'crypto' },
    XRPUSDT: { name: 'XRP / USDT',        tick: 0.0001,  pointValue: 1,      qtyStep: 1,     dec: 4, kind: 'crypto' },
    DOGEUSDT: { name: 'Dogecoin / USDT',  tick: 0.00001, pointValue: 1,      qtyStep: 1,     dec: 5, kind: 'crypto' },
    PAXGUSDT: { name: 'PAX Gold / USDT (≈ giá vàng)', tick: 0.01, pointValue: 1, qtyStep: 0.001, dec: 2, kind: 'crypto' },
  };
  BT.INSTRUMENTS = INSTRUMENTS;
  BT.BINANCE_SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT', 'PAXGUSDT'];

  BT.instrumentSpec = function (sym, custom) {
    if (custom) return Object.assign({ name: sym, kind: 'custom' }, custom);
    return Object.assign({ sym }, INSTRUMENTS[sym] || { name: sym, tick: 0.01, pointValue: 1, qtyStep: 1, dec: 2, kind: 'custom' });
  };

  // ---------------------------------------------------------------- timeframes
  BT.TF = { '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '2h': 7200, '4h': 14400, '1D': 86400 };
  BT.tfLabel = function (sec) {
    for (const k in BT.TF) if (BT.TF[k] === sec) return k;
    if (sec < 60) return sec + 's';
    if (sec % 86400 === 0) return sec / 86400 + 'D';
    if (sec % 3600 === 0) return sec / 3600 + 'h';
    return Math.round(sec / 60) + 'm';
  };

  // ---------------------------------------------------------------- timezones
  BT.TIMEZONES = [
    ['UTC', 'UTC'],
    ['America/New_York', 'New York (ET)'],
    ['America/Chicago', 'Chicago (CT)'],
    ['Europe/London', 'London'],
    ['Asia/Ho_Chi_Minh', 'Việt Nam (GMT+7)'],
    ['Asia/Tokyo', 'Tokyo'],
  ];
  const fmtCache = {};
  function partsFormatter(tz) {
    if (!fmtCache[tz]) {
      fmtCache[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      });
    }
    return fmtCache[tz];
  }
  const offCache = new Map();
  /** offset (ms) of tz at utcMs: local = utc + offset */
  BT.tzOffsetMs = function (utcMs, tz) {
    if (!tz || tz === 'UTC') return 0;
    const hourKey = tz + '|' + Math.floor(utcMs / 3600000);
    const c = offCache.get(hourKey);
    if (c !== undefined) return c;
    const p = {};
    for (const x of partsFormatter(tz).formatToParts(new Date(utcMs))) p[x.type] = x.value;
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    const off = asUtc - Math.floor(utcMs / 1000) * 1000;
    if (offCache.size > 200000) offCache.clear();
    offCache.set(hourKey, off);
    return off;
  };
  /** wall-clock components in tz -> utc ms */
  BT.wallToUtc = function (Y, M, D, h, m, s, ms, tz) {
    const guess = Date.UTC(Y, M - 1, D, h, m, s, ms || 0);
    if (!tz || tz === 'UTC') return guess;
    let utc = guess - BT.tzOffsetMs(guess, tz);
    const off2 = BT.tzOffsetMs(utc, tz);
    utc = guess - off2;
    return utc;
  };
  BT.fmtTime = function (utcSec, tz, withSec) {
    const d = new Date(utcSec * 1000 + BT.tzOffsetMs(utcSec * 1000, tz));
    const pad = (n) => String(n).padStart(2, '0');
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' +
      pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + (withSec ? ':' + pad(d.getUTCSeconds()) : '');
  };
  /** yyyy-mm-dd string of the local day in tz */
  BT.dayKey = function (utcSec, tz) {
    const d = new Date(utcSec * 1000 + BT.tzOffsetMs(utcSec * 1000, tz));
    return d.toISOString().slice(0, 10);
  };

  // ---------------------------------------------------------------- CSV parsing
  function detectDelimiter(lines) {
    const cands = [',', ';', '\t', '|'];
    let best = ',', bestScore = -1;
    for (const d of cands) {
      const counts = lines.slice(0, 10).map((l) => l.split(d).length);
      const min = Math.min(...counts);
      if (min > 1 && min > bestScore) { bestScore = min; best = d; }
    }
    return best;
  }
  const isNum = (s) => s !== '' && !isNaN(+s);

  /**
   * Parse a date/time string to components. dateOrder: 'auto'|'MDY'|'DMY'
   * Returns {Y,M,D,h,m,s,ms,tz?} or {epochMs}
   */
  function parseDateTime(str, dateOrder) {
    str = String(str).trim().replace(/^"|"$/g, '');
    if (/^\d{9,13}(\.\d+)?$/.test(str)) {
      const n = +str;
      return { epochMs: n >= 1e12 ? n : n * 1000 };
    }
    let m;
    // NinjaTrader: 20240102 093000
    if ((m = str.match(/^(\d{4})(\d{2})(\d{2})[ T]?(\d{2})(\d{2})(\d{2})?$/))) {
      return { Y: +m[1], M: +m[2], D: +m[3], h: +m[4], m: +m[5], s: +(m[6] || 0) };
    }
    if ((m = str.match(/^(\d{4})(\d{2})(\d{2})$/))) return { Y: +m[1], M: +m[2], D: +m[3], h: 0, m: 0, s: 0 };
    // ISO-ish / MT: 2024-01-02 09:30:00(.000)(Z|+07:00) or 2024.01.02 09:30
    if ((m = str.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2}|GMT[+-]\d{4}|UTC)?$/i))) {
      const r = { Y: +m[1], M: +m[2], D: +m[3], h: +(m[4] || 0), m: +(m[5] || 0), s: +(m[6] || 0), ms: +((m[7] || '0').padEnd(3, '0')) };
      if (m[8]) r.offsetMin = parseOffset(m[8]);
      return r;
    }
    // 01/02/2024 09:30(:00) or 02.01.2024 00:00:00.000 GMT+0000 (Dukascopy)
    if ((m = str.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2}|GMT[+-]\d{4}|UTC)?$/i))) {
      let a = +m[1], b = +m[2];
      let order = dateOrder;
      if (order === 'auto') order = str.includes('.') ? 'DMY' : 'MDY';
      const r = order === 'DMY'
        ? { Y: +m[3], M: b, D: a }
        : { Y: +m[3], M: a, D: b };
      Object.assign(r, { h: +(m[4] || 0), m: +(m[5] || 0), s: +(m[6] || 0), ms: +((m[7] || '0').padEnd(3, '0')) });
      if (m[8]) r.offsetMin = parseOffset(m[8]);
      return r;
    }
    const t = Date.parse(str);
    if (!isNaN(t)) return { epochMs: t };
    return null;
  }
  function parseOffset(s) {
    s = s.toUpperCase().replace('GMT', '').replace('UTC', '');
    if (s === 'Z' || s === '') return 0;
    const m = s.match(/([+-])(\d{2}):?(\d{2})/);
    if (!m) return 0;
    return (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]);
  }

  /**
   * Parse OHLCV CSV text.
   * opts: { tz: source timezone, dateOrder: 'auto'|'MDY'|'DMY' }
   * returns { bars:[{time,open,high,low,close,volume}], baseSec, warnings:[] }
   */
  BT.parseCSV = function (text, opts) {
    opts = Object.assign({ tz: 'UTC', dateOrder: 'auto' }, opts);
    const warnings = [];
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
    if (lines.length < 3) throw new Error('File quá ít dòng dữ liệu.');
    const delim = detectDelimiter(lines);
    const rows = lines.map((l) => l.split(delim).map((c) => c.trim().replace(/^"|"$/g, '')));

    // header?
    let header = null;
    const first = rows[0];
    const numericCount = first.filter(isNum).length;
    if (numericCount < 3) { header = first.map((h) => h.toLowerCase()); rows.shift(); }

    let idx = {};
    if (header) {
      const find = (...names) => header.findIndex((h) => names.some((n) => h === n || h.replace(/[<>\s_]/g, '') === n));
      idx.dt = find('datetime', 'timestamp', 'time', 'date time', 'gmttime', 'localtime', 'opentime', 'open time');
      idx.date = find('date', 'day');
      idx.time = find('time');
      idx.o = find('open', 'o', 'first');
      idx.h = find('high', 'h', 'max');
      idx.l = find('low', 'l', 'min');
      idx.c = find('close', 'c', 'last', 'price');
      idx.v = find('volume', 'vol', 'v', 'tickvol', 'tickvolume', 'totalvolume');
      if (idx.date >= 0 && idx.time >= 0 && idx.date !== idx.time) { idx.dt = -1; }
      else if (idx.dt < 0 && idx.date >= 0) { idx.dt = idx.date; idx.date = -1; idx.time = -1; }
      else { idx.date = -1; idx.time = -1; }
      if ([idx.o, idx.h, idx.l, idx.c].some((x) => x < 0)) throw new Error('Không tìm thấy đủ cột Open/High/Low/Close trong tiêu đề: ' + header.join(', '));
    } else {
      // no header: [dt, o,h,l,c,(v)] or [date, time, o,h,l,c,(v)]
      const r = rows[0];
      if (!isNum(r[1]) || /^\d{1,2}:\d{2}/.test(r[1])) idx = { date: 0, time: 1, dt: -1, o: 2, h: 3, l: 4, c: 5, v: r.length > 6 ? 6 : -1 };
      else idx = { dt: 0, date: -1, time: -1, o: 1, h: 2, l: 3, c: 4, v: r.length > 5 ? 5 : -1 };
    }

    // auto date order: scan for first component > 12
    let dateOrder = opts.dateOrder;
    if (dateOrder === 'auto') {
      for (let i = 0; i < Math.min(rows.length, 3000); i++) {
        const s = idx.dt >= 0 ? rows[i][idx.dt] : rows[i][idx.date];
        const m = s && s.match(/^(\d{1,2})[-./](\d{1,2})[-./]\d{4}/);
        if (m) {
          if (+m[1] > 12) { dateOrder = 'DMY'; break; }
          if (+m[2] > 12) { dateOrder = 'MDY'; break; }
        }
      }
    }

    const bars = [];
    let bad = 0, fixed = 0;
    for (const r of rows) {
      const s = idx.dt >= 0 ? r[idx.dt] : (r[idx.date] + ' ' + r[idx.time]);
      const p = parseDateTime(s, dateOrder);
      const o = +r[idx.o], h = +r[idx.h], l = +r[idx.l], c = +r[idx.c];
      if (!p || [o, h, l, c].some((x) => !isFinite(x))) { bad++; continue; }
      let ms;
      if (p.epochMs !== undefined) ms = p.epochMs;
      else if (p.offsetMin !== undefined) ms = Date.UTC(p.Y, p.M - 1, p.D, p.h, p.m, p.s, p.ms || 0) - p.offsetMin * 60000;
      else ms = BT.wallToUtc(p.Y, p.M, p.D, p.h, p.m, p.s, p.ms, opts.tz);
      let hi = h, lo = l;
      const mx = Math.max(o, c), mn = Math.min(o, c);
      if (hi < mx || lo > mn) { hi = Math.max(hi, mx); lo = Math.min(lo, mn); fixed++; }
      bars.push({ time: Math.floor(ms / 1000), open: o, high: hi, low: lo, close: c, volume: idx.v >= 0 ? (+r[idx.v] || 0) : 0 });
    }
    if (!bars.length) throw new Error('Không đọc được dòng dữ liệu nào. Kiểm tra định dạng ngày giờ.');
    bars.sort((a, b) => a.time - b.time);
    const out = [];
    let dup = 0;
    for (const b of bars) {
      if (out.length && out[out.length - 1].time === b.time) { out[out.length - 1] = b; dup++; } else out.push(b);
    }
    if (bad) warnings.push(bad + ' dòng không đọc được đã bị bỏ qua.');
    if (fixed) warnings.push(fixed + ' nến có High/Low sai đã được chỉnh lại theo Open/Close.');
    if (dup) warnings.push(dup + ' nến trùng thời gian đã được gộp (giữ dòng sau).');
    const baseSec = BT.detectBaseSec(out);
    return { bars: out, baseSec, warnings, dateOrder, delimiter: delim };
  };

  BT.detectBaseSec = function (bars) {
    const diffs = [];
    for (let i = 1; i < Math.min(bars.length, 5000); i++) diffs.push(bars[i].time - bars[i - 1].time);
    if (!diffs.length) return 60;
    diffs.sort((a, b) => a - b);
    return Math.max(1, diffs[0] > 0 ? diffs[0] : diffs[Math.floor(diffs.length / 2)]);
  };

  // ---------------------------------------------------------------- Binance (real market data, public, no key)
  const BINANCE_HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com', 'https://api.binance.us'];
  BT.loadBinance = async function (symbol, interval, startMs, endMs, onProgress, signal) {
    const ivSec = BT.TF[interval === '1d' ? '1D' : interval];
    const total = Math.ceil((endMs - startMs) / (ivSec * 1000));
    if (total > 120000) throw new Error('Khoảng thời gian quá dài (' + total + ' nến). Hãy chọn tối đa ~120.000 nến.');
    let lastErr;
    for (const host of BINANCE_HOSTS) {
      try {
        const bars = [];
        let t = startMs;
        while (t < endMs) {
          if (signal && signal.aborted) throw new Error('Đã huỷ.');
          const url = host + '/api/v3/klines?symbol=' + symbol + '&interval=' + interval + '&startTime=' + t + '&endTime=' + endMs + '&limit=1000';
          const res = await fetch(url, { signal });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const rows = await res.json();
          if (!Array.isArray(rows) || !rows.length) break;
          for (const k of rows) {
            bars.push({ time: Math.floor(k[0] / 1000), open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5] });
          }
          t = rows[rows.length - 1][0] + ivSec * 1000;
          if (onProgress) onProgress(Math.min(1, bars.length / Math.max(1, total)));
          if (rows.length < 1000) break;
        }
        if (!bars.length) throw new Error('Không có dữ liệu trong khoảng thời gian này.');
        return { bars, baseSec: ivSec, source: 'Binance (' + host.replace('https://', '') + ')' };
      } catch (e) {
        if (e.name === 'AbortError' || (signal && signal.aborted)) throw new Error('Đã huỷ.');
        lastErr = e;
      }
    }
    throw new Error('Không tải được dữ liệu Binance: ' + (lastErr && lastErr.message));
  };

  // ---------------------------------------------------------------- aggregation
  /** bucket start (utc sec) for a bar at utc sec t, timeframe tf (sec), aligned in display tz */
  BT.bucketStart = function (t, tf, tz) {
    if (tf <= 3600 && 3600 % tf === 0) return t - (t % tf);
    const off = Math.round(BT.tzOffsetMs(t * 1000, tz) / 1000);
    const local = t + off;
    const b = local - (((local % tf) + tf) % tf);
    return b - off;
  };

  /** Incremental aggregator: feed base bars in order; keeps array of display bars */
  class Aggregator {
    constructor(tf, baseSec, tz) { this.tf = tf; this.baseSec = baseSec; this.tz = tz; this.bars = []; }
    reset() { this.bars = []; }
    /** returns 'new' | 'update' */
    push(b) {
      if (this.tf <= this.baseSec) { this.bars.push(Object.assign({}, b)); return 'new'; }
      const bs = BT.bucketStart(b.time, this.tf, this.tz);
      const last = this.bars[this.bars.length - 1];
      if (last && last.time === bs) {
        if (b.high > last.high) last.high = b.high;
        if (b.low < last.low) last.low = b.low;
        last.close = b.close;
        last.volume += b.volume || 0;
        return 'update';
      }
      this.bars.push({ time: bs, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume || 0 });
      return 'new';
    }
  }
  BT.Aggregator = Aggregator;

  // ---------------------------------------------------------------- formatting helpers
  BT.fmtMoney = function (v, sign) {
    if (!isFinite(v)) return '—';
    const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (sign) return (v > 0 ? '+$' : v < 0 ? '-$' : '$') + s;
    return (v < 0 ? '-$' : '$') + s;
  };
  BT.roundToTick = function (p, tick) {
    const r = Math.round(p / tick) * tick;
    return +r.toFixed(10);
  };
})();
