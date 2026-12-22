/* TradeWise Backtest engine. Pure logic, no DOM. Works in the browser (window.TWBT) and in Node (module.exports).
   Fill rules (documented on the page under "How fills work"):
   - Market orders fill at the close of the last visible bar, plus slippage against you.
   - Pending orders and SL/TP are checked from the next bar on. Each bar is walked along a path:
     bullish bar  open -> low -> high -> close, bearish bar open -> high -> low -> close.
   - A gap through a level fills at the open (limit orders get the better open, stops the worse open).
   - Stops (stop entries and stop-loss exits) get slippage; limits and take-profits do not.
   - "conservative" mode: if stop-loss and take-profit are both inside the same bar, the stop-loss wins.
     "path" mode: whichever comes first along the bar path wins.
   - Commission is charged on entry and on exit. P&L is in USD. */
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m; else root.TWBT = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const fin = x => typeof x === 'number' && Number.isFinite(x);
  const r8 = x => Math.round(x * 1e8) / 1e8;

  function Engine(cfg) {
    cfg = cfg || {};
    this.cfg = {
      balance: fin(cfg.balance) && cfg.balance > 0 ? cfg.balance : 10000,
      mult: fin(cfg.mult) && cfg.mult > 0 ? cfg.mult : 1,          // USD (or quote) value of a 1.0 price move for qty 1
      conv: cfg.conv === 'inv' ? 'inv' : 'usd',                     // 'inv' = USD is the base currency (USDJPY): divide by price
      commType: ['perUnit', 'pct'].includes(cfg.commType) ? cfg.commType : 'none',
      comm: fin(cfg.comm) && cfg.comm >= 0 ? cfg.comm : 0,           // perUnit: USD per unit per side; pct: percent of notional per side
      slip: fin(cfg.slip) && cfg.slip >= 0 ? cfg.slip : 0,           // price units, against you, on market and stop fills
      sameBar: cfg.sameBar === 'path' ? 'path' : 'conservative',
      lotStep: fin(cfg.lotStep) && cfg.lotStep > 0 ? cfg.lotStep : 0.01
    };
    this.balance = this.cfg.balance;
    this.pos = []; this.orders = []; this.trades = [];
    this.seq = 1; this.last = null; this.nBar = 0;
  }
  const P = Engine.prototype;

  P.vpu = function (price) { return this.cfg.mult * (this.cfg.conv === 'inv' ? 1 / price : 1); }; // USD per 1.0 move per unit
  P.commFor = function (price, qty) {
    const c = this.cfg;
    if (c.commType === 'perUnit') return c.comm * qty;
    if (c.commType === 'pct') return c.comm / 100 * price * qty * this.vpu(price);
    return 0;
  };
  P.floorQty = function (q) { const s = this.cfg.lotStep; return r8(Math.floor(q / s + 1e-9) * s); };
  /* Units to trade so that hitting the stop loses riskUsd (before commission). Returns 0 if below the minimum size. */
  P.sizeForRisk = function (entry, sl, riskUsd) {
    if (!fin(entry) || !fin(sl) || !(riskUsd > 0) || entry === sl) return 0;
    const q = riskUsd / (Math.abs(entry - sl) * this.vpu(entry));
    return this.floorQty(q);
  };
  P.equity = function (price) {
    let e = this.balance;
    for (const p of this.pos) e += this.unreal(p, price);
    return e;
  };
  P.unreal = function (p, price) {
    if (!fin(price)) price = this.last ? this.last.c : p.entry;
    const dir = p.side === 'long' ? 1 : -1;
    return (price - p.entry) * dir * p.qty * this.vpu(price) - p.commIn - this.commFor(price, p.qty);   // net of the exit commission too, so the open P&L matches what closing now would book
  };

  function checkLevels(side, ref, sl, tp) {
    if (sl != null && (!fin(sl) || sl <= 0)) return 'Stop loss must be a positive price.';
    if (tp != null && (!fin(tp) || tp <= 0)) return 'Take profit must be a positive price.';
    if (side === 'long') {
      if (sl != null && sl >= ref) return 'For a buy, the stop loss must be below the entry price.';
      if (tp != null && tp <= ref) return 'For a buy, the take profit must be above the entry price.';
    } else {
      if (sl != null && sl <= ref) return 'For a sell, the stop loss must be above the entry price.';
      if (tp != null && tp >= ref) return 'For a sell, the take profit must be below the entry price.';
    }
    return '';
  }
  const nz = v => (v === undefined || v === null || v === '' ? null : +v);

  /* o: {side:'long'|'short', type:'market'|'limit'|'stop', qty, price, sl, tp, note} */
  P.place = function (o) {
    if (!this.last) return { err: 'No bar loaded yet.' };
    if (this.equity() <= 0) return { err: 'Account equity is zero or below. Reset the session to trade again.' };
    const side = o.side === 'short' ? 'short' : 'long', type = ['limit', 'stop'].includes(o.type) ? o.type : 'market';
    const qty = this.floorQty(+o.qty);
    if (!(qty > 0)) return { err: 'Size is below the minimum (' + this.cfg.lotStep + ').' };
    const sl = nz(o.sl), tp = nz(o.tp), c = this.last.c;
    if (type === 'market') {
      const px = side === 'long' ? c + this.cfg.slip : c - this.cfg.slip;
      const e = checkLevels(side, px, sl, tp); if (e) return { err: e };
      const p = this.open(side, qty, px, sl, tp, this.last.t, o.note);
      return { ok: true, pos: p };
    }
    const price = +o.price;
    if (!fin(price) || price <= 0) return { err: 'Enter an order price.' };
    if (type === 'limit' && (side === 'long' ? price >= c : price <= c)) return { err: side === 'long' ? 'A buy limit must be below the current price. Use a buy stop or a market order.' : 'A sell limit must be above the current price. Use a sell stop or a market order.' };
    if (type === 'stop' && (side === 'long' ? price <= c : price >= c)) return { err: side === 'long' ? 'A buy stop must be above the current price. Use a buy limit or a market order.' : 'A sell stop must be below the current price. Use a sell limit or a market order.' };
    const e = checkLevels(side, price, sl, tp); if (e) return { err: e };
    const ord = { id: this.seq++, side, type, qty, price, sl, tp, t: this.last.t, note: o.note || '' };
    this.orders.push(ord);
    return { ok: true, order: ord };
  };

  P.open = function (side, qty, px, sl, tp, t, note) {
    const p = { id: this.seq++, side, qty, entry: r8(px), sl, tp, sl0: sl, tp0: tp, tIn: t, bIn: this.nBar,
      commIn: this.commFor(px, qty), mae: 0, mfe: 0, note: note || '' };
    p.risk0 = sl != null ? Math.abs(px - sl) * qty * this.vpu(px) : 0;
    this.pos.push(p);
    return p;
  };

  P.close = function (p, px, t, reason, qty) {
    qty = qty == null || qty >= p.qty - 1e-12 ? p.qty : this.floorQty(qty);
    if (!(qty > 0)) return null;
    const part = qty / p.qty, dir = p.side === 'long' ? 1 : -1;
    const gross = (px - p.entry) * dir * qty * this.vpu(px);
    const cIn = p.commIn * part, cOut = this.commFor(px, qty);
    const pnl = gross - cIn - cOut, risk = p.risk0 * part;
    const tr = { id: p.id, side: p.side, qty, entry: p.entry, exit: r8(px), tIn: p.tIn, tOut: t, sl: p.sl0, tp: p.tp0,
      reason, gross: r8(gross), comm: r8(cIn + cOut), pnl: r8(pnl), risk: r8(risk), R: risk > 0 ? r8(pnl / risk) : null,
      mae: r8(p.mae), mfe: r8(p.mfe), bars: this.nBar - p.bIn, note: p.note };
    this.trades.push(tr);
    this.balance = r8(this.balance + pnl);
    if (qty === p.qty) this.pos = this.pos.filter(x => x !== p);
    else { p.qty = r8(p.qty - qty); p.commIn -= cIn; p.risk0 -= risk; }
    return tr;
  };

  P.track = function (p, price) {
    const d = (price - p.entry) * (p.side === 'long' ? 1 : -1);
    if (d > p.mfe) p.mfe = d;
    if (-d > p.mae) p.mae = -d;
  };

  /* Process one new bar {t,o,h,l,c}. Returns {fills:[positions opened], exits:[trades closed]}. */
  P.onBar = function (bar) {
    const out = { fills: [], exits: [] };
    if (!bar || ![bar.o, bar.h, bar.l, bar.c].every(fin)) return out;
    if (!this.last) { this.last = bar; return out; }
    this.nBar++;
    const slip = this.cfg.slip, cons = this.cfg.sameBar === 'conservative';
    const pts = bar.c >= bar.o ? [bar.o, bar.l, bar.h, bar.c] : [bar.o, bar.h, bar.l, bar.c];
    const range = new Map();                       // position -> [low, high] reachable after its entry on this bar
    for (const p of this.pos) range.set(p, [bar.l, bar.h]);
    const fill = (o, px) => {
      this.orders = this.orders.filter(x => x !== o);
      const p = this.open(o.side, o.qty, px, o.sl, o.tp, bar.t, o.note);
      out.fills.push(p); return p;
    };
    const exit = (p, px, why) => { const tr = this.close(p, px, bar.t, why); if (tr) out.exits.push(tr); };
    const restRange = (k, lvl) => { let lo = lvl, hi = lvl; for (let j = k + 1; j < 4; j++) { lo = Math.min(lo, pts[j]); hi = Math.max(hi, pts[j]); } return [lo, hi]; };
    const takeProfit = (p, lvl) => {          // conservative: if the stop was also reachable in this bar, the stop wins
      const rg = range.get(p);
      if (cons && p.sl != null && rg && (p.side === 'long' ? rg[0] <= p.sl : rg[1] >= p.sl)) exit(p, p.side === 'long' ? p.sl - slip : p.sl + slip, 'sl');
      else exit(p, lvl, 'tp');
    };
    // 1) the open: gaps
    const o = bar.o;
    for (const ord of this.orders.slice()) {
      const L = ord.price, long = ord.side === 'long';
      if (ord.type === 'limit' && (long ? o <= L : o >= L)) { const p = fill(ord, o); range.set(p, restRange(0, o)); }
      else if (ord.type === 'stop' && (long ? o >= L : o <= L)) { const p = fill(ord, long ? o + slip : o - slip); range.set(p, restRange(0, o)); }
    }
    for (const p of this.pos.slice()) {
      const long = p.side === 'long';
      if (p.sl != null && (long ? o <= p.sl : o >= p.sl)) exit(p, long ? o - slip : o + slip, 'sl');
      else if (p.tp != null && (long ? o >= p.tp : o <= p.tp)) exit(p, o, 'tp');
    }
    for (const p of this.pos) this.track(p, o);
    // 2) walk the three segments of the bar path
    for (let k = 0; k < 3; k++) {
      const a = pts[k], b = pts[k + 1];
      if (a === b) continue;
      const up = b > a;
      let cur = a;
      for (let guard = 0; guard < 1000; guard++) {
        let best = null, bd = Infinity;
        const consider = (lvl, kind, ref) => {
          if (lvl == null) return;
          if (up ? (lvl < cur || lvl > b) : (lvl > cur || lvl < b)) return;
          const d = Math.abs(lvl - cur);
          if (d < bd) { bd = d; best = { lvl, kind, ref }; }
        };
        for (const ord of this.orders) {
          const long = ord.side === 'long';
          if (ord.type === 'limit' && (long ? !up : up)) consider(ord.price, 'fill', ord);
          if (ord.type === 'stop' && (long ? up : !up)) consider(ord.price, 'fill', ord);
        }
        for (const p of this.pos) {
          const long = p.side === 'long';
          if (long ? !up : up) consider(p.sl, 'sl', p); else consider(p.tp, 'tp', p);
        }
        if (!best) break;
        cur = best.lvl;
        for (const p of this.pos) this.track(p, cur);
        if (best.kind === 'fill') {
          const ord = best.ref, stop = ord.type === 'stop';
          const px = stop ? (ord.side === 'long' ? cur + slip : cur - slip) : cur;
          const p = fill(ord, px); range.set(p, restRange(k, cur));
        } else if (best.kind === 'sl') exit(best.ref, best.ref.side === 'long' ? cur - slip : cur + slip, 'sl');
        else takeProfit(best.ref, cur);
      }
      for (const p of this.pos) this.track(p, b);
    }
    this.last = bar;
    return out;
  };

  P.closePos = function (id, qty, reason) {
    const p = this.pos.find(x => x.id === id); if (!p || !this.last) return null;
    const px = p.side === 'long' ? this.last.c - this.cfg.slip : this.last.c + this.cfg.slip;
    return this.close(p, px, this.last.t, reason || 'manual', qty);
  };
  P.closeAll = function (reason) { const r = []; for (const p of this.pos.slice()) r.push(this.closePos(p.id, null, reason)); return r; };
  P.cancel = function (id) { const n = this.orders.length; this.orders = this.orders.filter(o => o.id !== id); return this.orders.length < n; };
  P.modify = function (id, sl, tp) {
    const p = this.pos.find(x => x.id === id), o = this.orders.find(x => x.id === id);
    sl = nz(sl); tp = nz(tp);
    if (p) {
      const c = this.last.c, e = checkLevels(p.side, c, sl, tp);
      if (e) return { err: e.replace('entry price', 'current price') };
      p.sl = sl; p.tp = tp; return { ok: true };
    }
    if (o) { const e = checkLevels(o.side, o.price, sl, tp); if (e) return { err: e }; o.sl = sl; o.tp = tp; return { ok: true }; }
    return { err: 'Not found.' };
  };
  P.breakeven = function (id) {
    const p = this.pos.find(x => x.id === id); if (!p) return { err: 'Not found.' };
    return this.modify(id, p.entry, p.tp);
  };

  P.toJSON = function () {
    return { cfg: this.cfg, balance: this.balance, pos: this.pos, orders: this.orders, trades: this.trades, seq: this.seq, last: this.last, nBar: this.nBar };
  };
  Engine.from = function (j) {
    const e = new Engine(j.cfg);
    e.balance = j.balance; e.pos = j.pos || []; e.orders = j.orders || []; e.trades = j.trades || [];
    e.seq = j.seq || 1; e.last = j.last || null; e.nBar = j.nBar || 0;
    return e;
  };

  /* ---------- statistics ---------- */
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)); };
  /* Session by UTC hour of entry. Asia 00-07, London 07-13, New York 13-21, Late 21-24 (UTC). */
  const sessionOf = t => { const h = new Date(t * 1000).getUTCHours(); return h < 7 ? 'Asia' : h < 13 ? 'London' : h < 21 ? 'New York' : 'Late'; };
  function group(trs, key) {
    const m = new Map();
    for (const t of trs) { const k = key(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); }
    return m;
  }
  function basic(trs) {
    const n = trs.length, w = trs.filter(t => t.pnl > 0), l = trs.filter(t => t.pnl < 0);
    const gp = w.reduce((s, t) => s + t.pnl, 0), gl = -l.reduce((s, t) => s + t.pnl, 0), net = gp - gl;
    return { n, wins: w.length, losses: l.length, winRate: n ? w.length / n : 0, net: r8(net), gp: r8(gp), gl: r8(gl),
      pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : null), avg: n ? net / n : 0 };
  }
  /* trades: closed trades; start: starting balance; tzMin: minutes to add to UTC for weekday/hour buckets (VN = 420). */
  function stats(trades, start, tzMin) {
    tzMin = fin(tzMin) ? tzMin : 0;
    const trs = trades.slice().sort((a, b) => a.tOut - b.tOut || a.id - b.id);
    const b = basic(trs), n = b.n;
    const w = trs.filter(t => t.pnl > 0), l = trs.filter(t => t.pnl < 0);
    const avgWin = w.length ? b.gp / w.length : 0, avgLoss = l.length ? b.gl / l.length : 0;
    let eq = start, peak = start, mdd = 0, mddPct = 0, cw = 0, cl = 0, mcw = 0, mcl = 0;
    const curve = [{ t: trs.length ? trs[0].tIn : 0, v: start }];
    for (const t of trs) {
      eq += t.pnl; curve.push({ t: t.tOut, v: r8(eq) });
      if (eq > peak) peak = eq;
      const dd = peak - eq; if (dd > mdd) mdd = dd;
      if (peak > 0 && dd / peak > mddPct) mddPct = dd / peak;
      if (t.pnl > 0) { cw++; cl = 0; } else if (t.pnl < 0) { cl++; cw = 0; } else { cw = 0; cl = 0; }
      if (cw > mcw) mcw = cw; if (cl > mcl) mcl = cl;
    }
    const pnls = trs.map(t => t.pnl), Rs = trs.filter(t => t.R != null).map(t => t.R);
    const s = sd(pnls), sR = sd(Rs), mR = mean(Rs);
    const loc = t => new Date((t + tzMin * 60) * 1000);
    const byDow = [0, 1, 2, 3, 4, 5, 6].map(d => basic(trs.filter(t => loc(t.tIn).getUTCDay() === d)));
    const byHour = Array.from({ length: 24 }, (_, h) => basic(trs.filter(t => loc(t.tIn).getUTCHours() === h)));
    const sess = ['Asia', 'London', 'New York', 'Late'].map(k => Object.assign({ k }, basic(trs.filter(t => sessionOf(t.tIn) === k))));
    const reasons = {}; for (const [k, v] of group(trs, t => t.reason)) reasons[k] = basic(v);
    return Object.assign(b, {
      start, end: r8(start + b.net), ret: start ? b.net / start : 0,
      avgWin, avgLoss, payoff: avgLoss > 0 ? avgWin / avgLoss : null,
      best: n ? Math.max(...pnls) : 0, worst: n ? Math.min(...pnls) : 0,
      maxConsWins: mcw, maxConsLosses: mcl, mdd: r8(mdd), mddPct, recovery: mdd > 0 ? b.net / mdd : null,
      sd: s, ci90: n >= 2 ? [b.avg - 1.645 * s / Math.sqrt(n), b.avg + 1.645 * s / Math.sqrt(n)] : null,
      nR: Rs.length, avgR: mR, sumR: Rs.reduce((x, y) => x + y, 0), sqn: Rs.length >= 2 && sR > 0 ? Math.sqrt(Rs.length) * mR / sR : null,
      comm: r8(trs.reduce((x, t) => x + t.comm, 0)),
      avgBars: n ? mean(trs.map(t => t.bars)) : 0, avgHoldSec: n ? mean(trs.map(t => t.tOut - t.tIn)) : 0,
      long: basic(trs.filter(t => t.side === 'long')), short: basic(trs.filter(t => t.side === 'short')),
      byDow, byHour, sess, reasons, curve, Rs
    });
  }

  return { Engine, stats, sessionOf, checkLevels, version: '1.0.0' };
});
