/* PQ Backtest — simulated execution engine
 * - Each entry is its own trade with its own SL/TP bracket (journal-friendly).
 * - Fills are evaluated along an intrabar price path built from each base bar:
 *     gap segment  prevClose -> Open   (fills at Open: gaps are honoured)
 *     then Open -> first extreme -> second extreme -> Close
 *   "pessimistic" mode visits the extreme that hurts the open exposure first;
 *   "ohlc" mode uses O-L-H-C for up bars and O-H-L-C for down bars.
 * - Market & stop-type fills get adverse slippage (ticks). Limits/TP fill at price.
 */
(function () {
  'use strict';
  const BT = (window.BT = window.BT || {});
  const EPS = 1e-9;

  class Engine {
    constructor(spec, settings) {
      this.spec = spec;
      this.settings = Object.assign({
        balance: 100000, commission: 0, slippageTicks: 0, intrabar: 'pessimistic',
        prop: { enabled: false, target: 0, dailyLoss: 0, maxLoss: 0, mode: 'eod' },
      }, settings || {});
      this.onEvent = null; // (type, payload)
      this.reset();
    }

    reset() {
      const b = +this.settings.balance || 0;
      this.s = {
        cash: b, positions: [], orders: [], trades: [], fills: [], nextId: 1,
        lastPrice: null, lastTime: null, lastBarTime: null,
        day: null, dayStartEquity: b, eodHigh: b, intradayHigh: b,
        locked: false, lockReason: '', lockDay: null, failed: false, targetHit: false,
        equityCurve: [{ time: null, equity: b }],
      };
    }

    snapshot() { return JSON.stringify(this.s); }
    restore(json) { this.s = JSON.parse(json); }

    // ------------------------------------------------------------ helpers
    pnlOf(side, qty, entry, exit) {
      let v = (exit - entry) * side * qty * this.spec.pointValue;
      if (this.spec.pnlDivByPrice) v /= exit;
      return v;
    }
    commission(qty) { return (+this.settings.commission || 0) * qty; }
    slip(sideOfAction) { return sideOfAction * (+this.settings.slippageTicks || 0) * this.spec.tick; }
    rt(p) { return BT.roundToTick(p, this.spec.tick); }
    emit(type, payload) { if (this.onEvent) this.onEvent(type, payload); }

    unrealized(price) {
      const p = price === undefined ? this.s.lastPrice : price;
      if (p == null) return 0;
      let u = 0;
      for (const pos of this.s.positions) u += this.pnlOf(pos.side, pos.qty, pos.entry, p);
      return u;
    }
    equity(price) { return this.s.cash + this.unrealized(price); }
    realized() { return this.s.cash - (+this.settings.balance || 0); }

    canTrade() {
      if (this.s.failed) return { ok: false, msg: 'Tài khoản đã vi phạm Max Loss. Reset phiên để giao dịch lại.' };
      if (this.s.locked) return { ok: false, msg: 'Đã chạm Daily Loss Limit — khoá giao dịch tới hết ngày.' };
      if (this.s.lastPrice == null) return { ok: false, msg: 'Chưa có dữ liệu giá. Hãy tải dữ liệu và chạy replay.' };
      return { ok: true };
    }

    // ------------------------------------------------------------ orders
    /**
     * o = { side: 1|-1, type: 'MKT'|'LMT'|'STP', qty, price?, sl?: {mode:'abs'|'dist', v}, tp?: {...}, note? }
     */
    placeOrder(o) {
      const c = this.canTrade();
      if (!c.ok) return c;
      const qty = +o.qty;
      if (!(qty > 0)) return { ok: false, msg: 'Khối lượng không hợp lệ.' };
      const last = this.s.lastPrice;
      if (o.type === 'MKT') {
        const fill = this.rt(last + this.slip(o.side));
        this._open(o, fill, this.s.lastTime, 'MKT');
        return { ok: true, msg: (o.side > 0 ? 'BUY ' : 'SELL ') + qty + ' @ ' + fill.toFixed(this.spec.dec) };
      }
      const price = this.rt(+o.price);
      if (!(price > 0)) return { ok: false, msg: 'Giá đặt lệnh không hợp lệ.' };
      if (o.type === 'LMT') {
        const marketable = o.side > 0 ? last <= price : last >= price;
        if (marketable) {
          this._open(o, last, this.s.lastTime, 'LMT');
          return { ok: true, msg: 'Lệnh Limit khớp ngay @ ' + last.toFixed(this.spec.dec) + ' (giá hiện tại tốt hơn)' };
        }
      }
      if (o.type === 'STP') {
        const bad = o.side > 0 ? price <= last : price >= last;
        if (bad) return { ok: false, msg: o.side > 0 ? 'Giá Buy Stop phải CAO hơn giá hiện tại.' : 'Giá Sell Stop phải THẤP hơn giá hiện tại.' };
      }
      const ord = {
        id: this.s.nextId++, side: o.side, type: o.type, qty, price,
        sl: o.sl || null, tp: o.tp || null, time: this.s.lastTime, note: o.note || '',
      };
      this.s.orders.push(ord);
      this.emit('order', ord);
      return { ok: true, msg: 'Đã đặt ' + (o.side > 0 ? 'BUY ' : 'SELL ') + o.type + ' ' + qty + ' @ ' + price.toFixed(this.spec.dec) };
    }

    cancelOrder(id) {
      const i = this.s.orders.findIndex((o) => o.id === id);
      if (i >= 0) this.s.orders.splice(i, 1);
    }
    cancelAll() { this.s.orders = []; }

    modifyOrder(id, price) {
      const o = this.s.orders.find((x) => x.id === id);
      if (!o) return { ok: false };
      price = this.rt(price);
      const last = this.s.lastPrice;
      if (o.type === 'STP' && (o.side > 0 ? price <= last : price >= last)) return { ok: false, msg: 'Giá Stop không hợp lệ so với giá hiện tại.' };
      if (o.type === 'LMT' && (o.side > 0 ? price >= last : price <= last)) return { ok: false, msg: 'Giá Limit không hợp lệ (sẽ khớp ngay).' };
      if (o.sl && o.sl.mode === 'abs') { /* keep absolute */ }
      o.price = price;
      return { ok: true };
    }

    _resolveBracket(b, side, fill, isSL) {
      if (!b || b.v === '' || b.v == null || !isFinite(+b.v)) return null;
      const p = this.rt(b.mode === 'abs' ? +b.v : (isSL ? fill - side * +b.v : fill + side * +b.v));
      const valid = isSL ? (side > 0 ? p < fill : p > fill) : (side > 0 ? p > fill : p < fill);
      if (!valid) {
        this.emit('warn', (isSL ? 'SL' : 'TP') + ' ' + p.toFixed(this.spec.dec) + ' không hợp lệ so với giá khớp ' + fill.toFixed(this.spec.dec) + ' — đã bỏ.');
        return null;
      }
      return p;
    }

    _open(o, fill, time, via) {
      fill = this.rt(fill);
      const comm = this.commission(o.qty);
      this.s.cash -= comm;
      const sl = this._resolveBracket(o.sl, o.side, fill, true);
      const tp = this._resolveBracket(o.tp, o.side, fill, false);
      const pos = {
        id: this.s.nextId++, side: o.side, qty: +o.qty, entry: fill, entryTime: time,
        sl, tp, initialSL: sl, initialTP: tp, comm, mae: 0, mfe: 0, bars: 0, via, note: o.note || '',
      };
      this.s.positions.push(pos);
      this.s.fills.push({ time, price: fill, side: o.side, kind: 'in', id: pos.id });
      this.emit('fill', { kind: 'in', pos, price: fill, via });
      return pos;
    }

    _close(pos, price, time, reason) {
      price = this.rt(price);
      const i = this.s.positions.indexOf(pos);
      if (i < 0) return;
      this.s.positions.splice(i, 1);
      const comm = this.commission(pos.qty);
      const gross = this.pnlOf(pos.side, pos.qty, pos.entry, price);
      this.s.cash += gross - comm;
      const riskPts = pos.initialSL != null ? Math.abs(pos.entry - pos.initialSL) : null;
      const movePts = (price - pos.entry) * pos.side;
      const trade = {
        id: pos.id, side: pos.side, qty: pos.qty, entry: pos.entry, exit: price,
        entryTime: pos.entryTime, exitTime: time, sl: pos.initialSL, tp: pos.initialTP,
        reason, gross, comm: pos.comm + comm, pnl: gross - pos.comm - comm,
        r: riskPts ? movePts / riskPts : null,
        maePts: pos.mae, mfePts: pos.mfe, bars: pos.bars, via: pos.via,
        note: pos.note || '', tags: [], rating: 0, mistakes: [], shots: [],
      };
      this.s.trades.push(trade);
      this.s.fills.push({ time, price, side: -pos.side, kind: 'out', id: pos.id, reason });
      this.s.equityCurve.push({ time, equity: this.s.cash });
      this.emit('fill', { kind: 'out', trade, price, reason });
      return trade;
    }

    closePosition(id, reason) {
      const pos = this.s.positions.find((p) => p.id === id);
      if (!pos || this.s.lastPrice == null) return;
      this._close(pos, this.s.lastPrice + this.slip(-pos.side), this.s.lastTime, reason || 'Manual');
    }
    closeAll(reason) {
      for (const p of this.s.positions.slice()) this.closePosition(p.id, reason || 'Close all');
    }
    reversePosition(id) {
      const pos = this.s.positions.find((p) => p.id === id);
      if (!pos) return;
      const side = -pos.side, qty = pos.qty;
      this.closePosition(id, 'Reverse');
      this.placeOrder({ side, type: 'MKT', qty });
    }

    setStop(id, price) {
      const pos = this.s.positions.find((p) => p.id === id);
      if (!pos) return { ok: false };
      if (price == null) { pos.sl = null; return { ok: true }; }
      price = this.rt(price);
      const last = this.s.lastPrice;
      if (pos.side > 0 ? price >= last : price <= last) return { ok: false, msg: 'SL sẽ bị chạm ngay ở giá hiện tại — dùng nút Đóng nếu muốn thoát.' };
      pos.sl = price;
      if (pos.initialSL == null) pos.initialSL = price;
      return { ok: true };
    }
    setTarget(id, price) {
      const pos = this.s.positions.find((p) => p.id === id);
      if (!pos) return { ok: false };
      if (price == null) { pos.tp = null; return { ok: true }; }
      price = this.rt(price);
      const last = this.s.lastPrice;
      if (pos.side > 0 ? price <= last : price >= last) return { ok: false, msg: 'TP đã nằm phía sau giá hiện tại — dùng nút Đóng để chốt lời.' };
      pos.tp = price;
      return { ok: true };
    }
    breakeven(id) {
      const pos = this.s.positions.find((p) => p.id === id);
      if (!pos) return { ok: false };
      return this.setStop(id, pos.entry);
    }

    // ------------------------------------------------------------ bar processing
    _triggers() {
      const t = [];
      for (const o of this.s.orders) {
        const dir = o.type === 'LMT' ? -o.side : o.side; // buy limit fills on the way down
        t.push({ key: 'o' + o.id, dir, level: o.price, stopType: o.type === 'STP', ref: o, kind: 'order' });
      }
      for (const p of this.s.positions) {
        if (p.sl != null) t.push({ key: 's' + p.id, dir: -p.side, level: p.sl, stopType: true, ref: p, kind: 'sl' });
        if (p.tp != null) t.push({ key: 't' + p.id, dir: p.side, level: p.tp, stopType: false, ref: p, kind: 'tp' });
      }
      return t;
    }

    _segment(a, b, gap, time) {
      const dir = Math.sign(b - a);
      if (!dir) return;
      const done = new Set();
      let p = a;
      for (let guard = 0; guard < 500; guard++) {
        const cands = this._triggers().filter((t) => !done.has(t.key) && t.dir === dir &&
          (dir > 0 ? t.level >= p - EPS && t.level <= b + EPS : t.level <= p + EPS && t.level >= b - EPS));
        if (!cands.length) return;
        cands.sort((x, y) => dir > 0 ? x.level - y.level : y.level - x.level);
        const t = cands[0];
        done.add(t.key);
        let px = gap ? b : t.level;
        if (t.kind === 'order') {
          if (t.stopType) px += this.slip(t.ref.side);
          const i = this.s.orders.indexOf(t.ref);
          if (i >= 0) this.s.orders.splice(i, 1);
          this._open(t.ref, px, time, t.ref.type);
        } else {
          if (t.stopType) px += this.slip(-t.ref.side);
          const reason = t.kind === 'sl'
            ? (Math.abs(t.ref.sl - t.ref.entry) < EPS ? 'Breakeven' : (t.ref.initialSL != null && t.ref.sl !== t.ref.initialSL ? 'Trailing SL' : 'Stop Loss'))
            : 'Take Profit';
          this._close(t.ref, px, time, reason);
        }
        if (!gap) p = t.level;
      }
    }

    netExposure() { let n = 0; for (const p of this.s.positions) n += p.side * p.qty; return n; }

    /** process one revealed base bar. tz = timezone used for trading days */
    onBar(bar, tz) {
      const s = this.s;
      // new trading day
      const day = BT.dayKey(bar.time, tz);
      if (s.day !== day) {
        if (s.day !== null) {
          const eq = this.equity();
          s.eodHigh = Math.max(s.eodHigh, eq);
          if (s.locked && !s.failed) { s.locked = false; s.lockReason = ''; }
        }
        s.day = day;
        s.dayStartEquity = this.equity();
      }

      const prev = s.lastPrice;
      if (s.orders.length || s.positions.length) {
        const pts = [];
        const up = bar.close >= bar.open;
        let lowFirst;
        if (this.settings.intrabar === 'pessimistic' && (s.positions.length || s.orders.length)) {
          const net = this.netExposure();
          lowFirst = net > 0 ? true : net < 0 ? false : up;
        } else lowFirst = up;
        pts.push(bar.open, lowFirst ? bar.low : bar.high, lowFirst ? bar.high : bar.low, bar.close);
        if (prev != null && Math.abs(prev - bar.open) > EPS) this._segment(prev, bar.open, true, bar.time);
        for (let i = 0; i < pts.length - 1; i++) this._segment(pts[i], pts[i + 1], false, bar.time);
      }

      // excursions
      for (const p of s.positions) {
        if (p.entryTime === bar.time) {
          const ex = (bar.close - p.entry) * p.side;
          p.mfe = Math.max(p.mfe, ex); p.mae = Math.max(p.mae, -ex);
        } else {
          const fav = p.side > 0 ? bar.high - p.entry : p.entry - bar.low;
          const adv = p.side > 0 ? p.entry - bar.low : bar.high - p.entry;
          p.mfe = Math.max(p.mfe, fav); p.mae = Math.max(p.mae, adv);
          p.bars++;
        }
      }
      s.lastPrice = bar.close;
      s.lastTime = bar.time;
      if (this.settings.prop && this.settings.prop.enabled) this._propCheck(bar);
    }

    // ------------------------------------------------------------ prop-firm rules
    propFloor() {
      const pr = this.settings.prop, b0 = +this.settings.balance;
      if (!pr.maxLoss) return -Infinity;
      if (pr.mode === 'static') return b0 - pr.maxLoss;
      const hi = pr.mode === 'intraday' ? this.s.intradayHigh : this.s.eodHigh;
      return Math.min(b0, hi - pr.maxLoss);
    }

    _liquidationPrice(floor, bar) {
      // equity(price) = cash + sum(side*qty*pv*(price-entry)) ; solve equity == floor
      let E = 0, K = 0;
      for (const p of this.s.positions) { E += p.side * p.qty * this.spec.pointValue; K += p.side * p.qty * this.spec.pointValue * p.entry; }
      if (!E || this.spec.pnlDivByPrice) return bar.close;
      const px = (floor - this.s.cash + K) / E;
      return Math.min(bar.high, Math.max(bar.low, px));
    }

    _propCheck(bar) {
      const s = this.s, pr = this.settings.prop;
      if (s.failed) return;
      // worst equity within the bar
      const eqLow = Math.min(this.equity(bar.low), this.equity(bar.high));
      s.intradayHigh = Math.max(s.intradayHigh, Math.max(this.equity(bar.low), this.equity(bar.high)));
      const floor = this.propFloor();
      if (pr.maxLoss && eqLow <= floor + EPS) {
        const px = this._liquidationPrice(floor, bar);
        for (const p of s.positions.slice()) this._close(p, px, bar.time, 'Max Loss');
        s.orders = [];
        s.failed = true; s.locked = true; s.lockReason = 'Vi phạm Max Loss (' + BT.fmtMoney(floor) + ')';
        this.emit('prop', s.lockReason);
        return;
      }
      if (pr.dailyLoss && !s.locked && eqLow - s.dayStartEquity <= -pr.dailyLoss + EPS) {
        const px = this._liquidationPrice(s.dayStartEquity - pr.dailyLoss, bar);
        for (const p of s.positions.slice()) this._close(p, px, bar.time, 'Daily Loss');
        s.orders = [];
        s.locked = true; s.lockReason = 'Chạm Daily Loss Limit ngày ' + s.day;
        this.emit('prop', s.lockReason);
        return;
      }
      if (pr.target && !s.targetHit && s.cash - (+this.settings.balance) >= pr.target) {
        s.targetHit = true;
        this.emit('prop', 'Đã đạt Profit Target ' + BT.fmtMoney(pr.target) + ' 🎯');
      }
    }
  }

  BT.Engine = Engine;
})();
