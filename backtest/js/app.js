/* PQ Backtest — application controller */
(function () {
  'use strict';
  const BT = window.BT;
  const LW = window.LightweightCharts;
  const $ = (id) => document.getElementById(id);
  const qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const DEFAULT_SETTINGS = {
    balance: 100000, commission: 0, slippageTicks: 0, intrabar: 'pessimistic', tz: 'America/New_York',
    prop: { enabled: false, target: 3000, dailyLoss: 1000, maxLoss: 2000, mode: 'eod' },
  };
  const SPEEDS = [1, 2, 5, 10, 25, 50, 100, 250, 500];
  const TAGS = ['Breakout', 'Pullback', 'Reversal', 'Liquidity sweep', 'FVG', 'Order block', 'BOS/CHoCH', 'Silver Bullet', 'Opening range', 'VWAP', 'Tin tức', 'Trend'];
  const MISTAKES = ['FOMO', 'Vào sớm', 'Vào muộn', 'Dời SL', 'Chốt non', 'Không theo plan', 'Over-size', 'Revenge trade', 'Bỏ lỡ setup'];
  const EMA_COLORS = ['#f5c542', '#4c8dff', '#c678dd', '#e5e5e5'];

  const ICONS = {
    cursor: '<path d="M5 3l13 8-6 1.5L9 19z"/>',
    trend: '<path d="M5 18L19 6"/><circle cx="5" cy="18" r="1.6"/><circle cx="19" cy="6" r="1.6"/>',
    ray: '<path d="M5 18L21 5"/><circle cx="5" cy="18" r="1.6"/><circle cx="12" cy="12.3" r="1.6"/>',
    hline: '<path d="M3 12h18"/><circle cx="12" cy="12" r="1.6"/>',
    vline: '<path d="M12 3v18"/><circle cx="12" cy="12" r="1.6"/>',
    rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
    fib: '<path d="M3 5h18M3 10h18M3 14h18M3 19h18"/>',
    long: '<path d="M5 4h14v8H5z"/><path d="M5 12h14v7H5z" stroke-dasharray="2 2"/>',
    short: '<path d="M5 5h14v7H5z" stroke-dasharray="2 2"/><path d="M5 12h14v8H5z"/>',
    measure: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    text: '<path d="M5 6h14M12 6v13"/>',
    magnet: '<path d="M6 4v8a6 6 0 0012 0V4"/><path d="M6 8h4M14 8h4"/>',
    stay: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  };
  const TOOLS = [
    ['cursor', 'Con trỏ (Esc)'], ['trend', 'Trendline (T)'], ['ray', 'Ray (Y)'], ['hline', 'Đường ngang (H)'], ['vline', 'Đường dọc (V)'],
    ['rect', 'Hộp / vùng (R)'], ['fib', 'Fibonacci (F)'], ['long', 'Vị thế Long (L)'], ['short', 'Vị thế Short (K)'],
    ['measure', 'Đo (M)'], ['text', 'Ghi chú (N)'],
  ];

  // ------------------------------------------------------------------ IndexedDB
  const DB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((res, rej) => {
        const r = indexedDB.open('pq-replay', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('sessions', { keyPath: 'id' });
        r.onsuccess = () => { this.db = r.result; res(this.db); };
        r.onerror = () => rej(r.error);
      });
    },
    async tx(mode, fn) {
      const db = await this.open();
      return new Promise((res, rej) => {
        const t = db.transaction('sessions', mode), st = t.objectStore('sessions');
        const req = fn(st);
        t.oncomplete = () => res(req && req.result);
        t.onerror = () => rej(t.error);
      });
    },
    put(v) { return this.tx('readwrite', (s) => s.put(v)); },
    get(id) { return this.tx('readonly', (s) => s.get(id)); },
    del(id) { return this.tx('readwrite', (s) => s.delete(id)); },
    all() { return this.tx('readonly', (s) => s.getAll()); },
  };

  // ------------------------------------------------------------------ App
  const App = {
    spec: BT.instrumentSpec('BTCUSDT'), base: [], baseSec: 60, source: '', fileName: '',
    cursor: -1, startIndex: 0, tf: 60, settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    engine: null, agg: null, ctimes: [], history: [], playing: false, speed: 10,
    ind: { ema: [{ on: true, p: 9 }, { on: true, p: 21 }, { on: false, p: 50 }, { on: false, p: 200 }], vwap: false, volume: true },
    indVals: null, journal: {}, ticket: { side: 1, type: 'MKT', unit: 'ticks' },
    pick: null, magnet: false, lines: new Map(), lineDrag: null, blockMouse: false,
    lastFillCount: -1, lastTradeCount: -1, dirty: false, sessionId: 'autosave', sessionName: 'Tự lưu',
    selectedTrade: null, pending: null,

    // ---------------------------------------------------------------- init
    init() {
      if (!LW) { document.body.innerHTML = '<p style="padding:20px">Không tải được thư viện biểu đồ.</p>'; return; }
      try { Object.assign(this.settings, JSON.parse(localStorage.getItem('pq-settings') || '{}')); } catch (e) { /* ignore */ }
      this.buildChart();
      this.buildToolbar();
      this.buildTopbar();
      this.buildTicket();
      this.buildReplayBar();
      this.buildModals();
      this.bindKeys();
      this.bindChartPointer();
      document.body.classList.toggle('prop-on', !!this.settings.prop.enabled);
      this.restoreAutosave();
      setInterval(() => { if (this.dirty && this.base.length) this.saveSession(true); }, 20000);
      window.addEventListener('beforeunload', () => { if (this.dirty && this.base.length) this.saveSession(true); });
    },

    buildChart() {
      const el = $('chart');
      this.chart = LW.createChart(el, {
        autoSize: true,
        layout: { background: { type: 'solid', color: '#0b0f14' }, textColor: '#b8c2cf', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 11 },
        grid: { vertLines: { color: '#131a23' }, horzLines: { color: '#131a23' } },
        crosshair: { mode: 0, vertLine: { color: '#5b6573', labelBackgroundColor: '#2a3442' }, horzLine: { color: '#5b6573', labelBackgroundColor: '#2a3442' } },
        rightPriceScale: { borderColor: '#222a35', scaleMargins: { top: 0.08, bottom: 0.12 } },
        timeScale: { borderColor: '#222a35', timeVisible: true, secondsVisible: false, rightOffset: 15, barSpacing: 8 },
        localization: { priceFormatter: (p) => p.toFixed(this.spec.dec) },
      });
      this.candle = this.chart.addSeries(LW.CandlestickSeries, {
        upColor: '#1fae8c', downColor: '#e5484d', wickUpColor: '#1fae8c', wickDownColor: '#e5484d', borderVisible: false,
      });
      this.volume = this.chart.addSeries(LW.HistogramSeries, { priceScaleId: 'vol', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false });
      this.chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      this.emaSeries = this.ind.ema.map((e, i) => this.chart.addSeries(LW.LineSeries, { color: EMA_COLORS[i], lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }));
      this.vwapSeries = this.chart.addSeries(LW.LineSeries, { color: '#ff9f43', lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
      this.markers = LW.createSeriesMarkers(this.candle, []);

      this.draw = new BT.DrawingLayer($('chartWrap'), {
        toX: (t) => { const l = this.timeToLogical(t); return l == null ? null : this.chart.timeScale().logicalToCoordinate(l); },
        toY: (p) => this.candle.priceToCoordinate(p),
        fromX: (x) => { const l = this.chart.timeScale().coordinateToLogical(x); return l == null ? null : this.logicalToTime(l); },
        fromY: (y) => this.candle.coordinateToPrice(y),
        snap: (t, p, x, y) => this.snap(t, p, x, y),
        spec: () => this.spec,
        tf: () => Math.max(this.tf, this.baseSec),
        rrInfo: (side, e, s, t) => {
          const risk1 = Math.abs(e - s) * this.spec.pointValue, rew1 = Math.abs(t - e) * this.spec.pointValue;
          const qty = this.sizeFor(Math.abs(e - s)) || 1;
          return { risk: risk1 * qty, reward: rew1 * qty, rr: Math.abs(e - s) > 0 ? Math.abs(t - e) / Math.abs(e - s) : 0, qty,
            slTicks: Math.round(Math.abs(e - s) / this.spec.tick), tpTicks: Math.round(Math.abs(t - e) / this.spec.tick) };
        },
      });
      this.draw.onChange = () => { this.dirty = true; };
      this.draw.onToolChange = (t) => qsa('#toolbar [data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
      const cv = this.draw.canvas;
      cv.addEventListener('pointerdown', (e) => { if (this.draw.tool !== 'cursor') { e.preventDefault(); this.draw.drawDown(e); } });
      cv.addEventListener('pointermove', (e) => { if (this.draw.tool !== 'cursor') this.draw.drawMove(e); });
      cv.addEventListener('wheel', (e) => { /* let zoom work while a tool is armed */ cv.style.pointerEvents = 'none'; setTimeout(() => { if (this.draw.tool !== 'cursor') cv.style.pointerEvents = 'auto'; }, 120); }, { passive: true });

      const rerender = () => this.draw.render();
      this.chart.timeScale().subscribeVisibleLogicalRangeChange(rerender);
      this.chart.subscribeCrosshairMove((param) => { rerender(); this.updateLegend(param); });
    },

    // ---------------------------------------------------------------- coordinate helpers
    timeToLogical(t) {
      const b = this.agg ? this.agg.bars : [], n = b.length, tf = Math.max(this.tf, this.baseSec);
      if (!n || t == null) return null;
      if (t <= b[0].time) return (t - b[0].time) / tf;
      if (t >= b[n - 1].time) return n - 1 + (t - b[n - 1].time) / tf;
      let lo = 0, hi = n - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b[m].time <= t) lo = m; else hi = m; }
      return lo + (t - b[lo].time) / (b[hi].time - b[lo].time);
    },
    logicalToTime(l) {
      const b = this.agg ? this.agg.bars : [], n = b.length, tf = Math.max(this.tf, this.baseSec);
      if (!n) return null;
      if (l <= 0) return b[0].time + l * tf;
      if (l >= n - 1) return b[n - 1].time + (l - (n - 1)) * tf;
      const i = Math.floor(l), f = l - i;
      return b[i].time + f * (b[i + 1].time - b[i].time);
    },
    displayIndexOf(t) {
      const b = this.agg ? this.agg.bars : [];
      let lo = 0, hi = b.length - 1;
      if (hi < 0 || t < b[0].time) return -1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (b[m].time <= t) lo = m; else hi = m - 1; }
      return lo;
    },
    snap(t, p) {
      if (!this.magnet) return { t, p: BT.roundToTick(p, this.spec.tick) };
      const l = Math.round(this.timeToLogical(t));
      const bar = this.agg && this.agg.bars[Math.max(0, Math.min(this.agg.bars.length - 1, l))];
      if (!bar) return { t, p };
      const yP = this.candle.priceToCoordinate(p);
      let best = bar.close, bd = Infinity;
      for (const v of [bar.open, bar.high, bar.low, bar.close]) {
        const d = Math.abs(this.candle.priceToCoordinate(v) - yP);
        if (d < bd) { bd = d; best = v; }
      }
      return { t: bar.time, p: best };
    },
    shift(t) { return t + Math.round(BT.tzOffsetMs(t * 1000, this.settings.tz) / 1000); },

    // ---------------------------------------------------------------- toolbar / topbar
    buildToolbar() {
      const tb = $('toolbar');
      const svg = (k) => '<svg viewBox="0 0 24 24">' + ICONS[k] + '</svg>';
      let html = '';
      for (const [k, title] of TOOLS) html += '<button data-tool="' + k + '" title="' + title + '"' + (k === 'cursor' ? ' class="active"' : '') + '>' + svg(k) + '</button>';
      html += '<div class="sep"></div>';
      html += '<button id="tbMagnet" title="Nam châm: bám O/H/L/C">' + svg('magnet') + '</button>';
      html += '<button id="tbStay" title="Giữ công cụ sau khi vẽ">' + svg('stay') + '</button>';
      html += '<button id="tbTrash" title="Xoá tất cả hình vẽ">' + svg('trash') + '</button>';
      html += '<div class="sep"></div>';
      html += '<button id="tbFit" title="Về nến mới nhất">' + svg('fit') + '</button>';
      html += '<button id="tbShot" title="Chụp chart (tải ảnh PNG)">' + svg('camera') + '</button>';
      tb.innerHTML = html;
      qsa('[data-tool]', tb).forEach((b) => b.addEventListener('click', () => this.draw.setTool(b.dataset.tool)));
      $('tbMagnet').onclick = (e) => { this.magnet = !this.magnet; e.currentTarget.classList.toggle('active', this.magnet); };
      $('tbStay').onclick = (e) => { this.draw.stayInTool = !this.draw.stayInTool; e.currentTarget.classList.toggle('active', this.draw.stayInTool); };
      $('tbTrash').onclick = () => { if (this.draw.items.length && confirm('Xoá tất cả hình vẽ?')) this.draw.clear(); };
      $('tbFit').onclick = () => this.chart.timeScale().scrollToRealTime();
      $('tbShot').onclick = () => { const url = this.captureChart('image/png', 1); const a = document.createElement('a'); a.href = url; a.download = 'pq-replay-' + this.spec.sym + '.png'; a.click(); };
    },

    buildTopbar() {
      this.renderTfButtons();
      const menu = $('indMenu');
      let h = '';
      this.ind.ema.forEach((e, i) => {
        h += '<label><input type="checkbox" data-ema="' + i + '"' + (e.on ? ' checked' : '') + '> <span style="color:' + EMA_COLORS[i] + '">EMA</span> <input type="number" data-emap="' + i + '" value="' + e.p + '" min="1"></label>';
      });
      h += '<label><input type="checkbox" id="indVwap"> <span style="color:#ff9f43">VWAP</span> (reset theo ngày)</label>';
      h += '<label><input type="checkbox" id="indVol" checked> Volume</label>';
      menu.innerHTML = h;
      menu.addEventListener('change', (e) => {
        const t = e.target;
        if (t.dataset.ema != null) this.ind.ema[+t.dataset.ema].on = t.checked;
        if (t.dataset.emap != null) this.ind.ema[+t.dataset.emap].p = Math.max(1, +t.value || 1);
        if (t.id === 'indVwap') this.ind.vwap = t.checked;
        if (t.id === 'indVol') this.ind.volume = t.checked;
        this.dirty = true;
        this.refreshIndicators();
      });
      $('btnInd').onclick = (e) => { e.stopPropagation(); $('indDrop').classList.toggle('open'); };
      document.addEventListener('click', (e) => { if (!$('indDrop').contains(e.target)) $('indDrop').classList.remove('open'); });
      $('btnData').onclick = () => this.openData();
      $('btnEmptyLoad').onclick = () => this.openData();
      $('btnSettings').onclick = () => this.openSettings();
      $('btnSessions').onclick = () => this.openSessions();
      $('btnHelp').onclick = () => this.openModal('mHelp');
    },

    renderTfButtons() {
      const g = $('tfGroup');
      g.innerHTML = Object.entries(BT.TF).map(([k, s]) => {
        const ok = s >= this.baseSec && s % this.baseSec === 0;
        return '<button data-tf="' + s + '"' + (ok ? '' : ' disabled') + (s === this.tf ? ' class="active"' : '') + '>' + k + '</button>';
      }).join('');
      qsa('button', g).forEach((b) => b.addEventListener('click', () => this.setTF(+b.dataset.tf)));
    },

    setTF(sec) {
      if (sec < this.baseSec || sec % this.baseSec) return;
      this.tf = sec;
      qsa('#tfGroup button').forEach((b) => b.classList.toggle('active', +b.dataset.tf === sec));
      this.dirty = true;
      if (this.base.length) this.rebuildDisplay(true);
    },

    // ---------------------------------------------------------------- replay control
    buildReplayBar() {
      $('rbSpeed').innerHTML = SPEEDS.map((s) => '<option value="' + s + '"' + (s === this.speed ? ' selected' : '') + '>' + s + 'x</option>').join('');
      $('rbSpeed').onchange = (e) => { this.speed = +e.target.value; };
      $('rbPlay').onclick = () => this.togglePlay();
      $('rbFwd').onclick = () => { this.pause(); this.stepForward(true); this.scheduleUI(); };
      $('rbBack').onclick = () => { this.pause(); this.stepBack(); };
      $('rbJump').onclick = () => {
        const v = $('rbJumpTime').value;
        if (!v) return;
        const t = this.localInputToUtc(v);
        this.jumpToTime(t);
      };
      $('rbNextDay').onclick = () => {
        if (!this.base.length) return;
        const curDay = BT.dayKey(this.base[this.cursor].time, this.settings.tz);
        let i = this.cursor + 1;
        while (i < this.base.length && BT.dayKey(this.base[i].time, this.settings.tz) === curDay) i++;
        if (i >= this.base.length) return this.toast('Không còn ngày tiếp theo trong dữ liệu.', 'warn');
        this.jumpTo(i);
      };
      const pr = $('rbProgress');
      pr.addEventListener('change', () => {
        const i = +pr.value;
        if (i > this.cursor) this.jumpTo(i);
        else if (i < this.cursor) {
          if (!this.engine.s.trades.length && !this.engine.s.positions.length && !this.engine.s.orders.length) this.startReplay(i);
          else if (confirm('Kéo lùi sẽ RESET tài khoản và toàn bộ lệnh của phiên này. Tiếp tục?')) this.startReplay(i);
          else pr.value = this.cursor;
        }
      });
    },

    togglePlay() { this.playing ? this.pause() : this.play(); },
    play() {
      if (!this.base.length) return this.openData();
      if (this.cursor >= this.base.length - 1) return this.toast('Đã hết dữ liệu.', 'warn');
      this.playing = true; $('rbPlay').textContent = '❚❚';
      let acc = 0, last = performance.now();
      const loop = (now) => {
        if (!this.playing) return;
        acc += (now - last) / 1000 * this.speed; last = now;
        let steps = Math.min(Math.floor(acc), 200);
        acc -= steps;
        if (acc > 5) acc = 0;
        let changed = false;
        while (steps-- > 0) {
          if (!this.stepForward(true)) { this.pause(); break; }
          changed = true;
          if (!this.playing) break;
        }
        if (changed) this.scheduleUI();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },
    pause() { this.playing = false; $('rbPlay').textContent = '▶'; cancelAnimationFrame(this.raf); },

    pushHistory() {
      this.history.push({ c: this.cursor, e: this.engine.snapshot() });
      if (this.history.length > 600) this.history.shift();
    },

    stepForward(render) {
      if (!this.base.length || this.cursor >= this.base.length - 1) {
        if (this.base.length) this.toast('Đã tới nến cuối cùng của dữ liệu.', 'warn');
        return false;
      }
      if (render) this.pushHistory();
      this.cursor++;
      const bar = this.base[this.cursor];
      this.engine.onBar(bar, this.settings.tz);
      const kind = this.agg.push(bar);
      if (render) this.applyBar(kind);
      this.dirty = true;
      return true;
    },

    stepBack() {
      const h = this.history.pop();
      if (!h) return this.toast('Không thể lùi thêm (đã tới điểm bắt đầu hoặc giới hạn lịch sử).', 'warn');
      this.engine.restore(h.e);
      this.cursor = h.c;
      this.rebuildDisplay(true);
    },

    jumpTo(i) {
      i = Math.max(0, Math.min(this.base.length - 1, i));
      if (i <= this.cursor) {
        if (i < this.cursor) {
          if (this.engine.s.trades.length || this.engine.s.positions.length) { if (!confirm('Nhảy lùi sẽ RESET tài khoản và lệnh. Tiếp tục?')) return; }
          this.startReplay(i);
        }
        return;
      }
      this.pause();
      this.pushHistory();
      const t0 = performance.now();
      while (this.cursor < i) {
        this.stepForward(false);
        if (this.engine.s.locked && this.settings.prop.enabled) break;
      }
      this.rebuildDisplay(false);
      if (performance.now() - t0 > 400) this.toast('Đã tua tới ' + BT.fmtTime(this.base[this.cursor].time, this.settings.tz), 'ok');
    },
    jumpToTime(t) {
      let lo = 0, hi = this.base.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (this.base[m].time < t) lo = m + 1; else hi = m; }
      this.jumpTo(lo);
    },

    engineSettings() {
      const s = this.settings;
      return { balance: +s.balance, commission: +s.commission, slippageTicks: +s.slippageTicks, intrabar: s.intrabar, prop: Object.assign({}, s.prop) };
    },

    startReplay(startIdx) {
      this.pause();
      this.startIndex = Math.max(0, Math.min(this.base.length - 1, startIdx));
      this.engine = new BT.Engine(this.spec, this.engineSettings());
      this.engine.onEvent = (type, p) => this.onEngineEvent(type, p);
      this.history = [];
      this.cursor = this.startIndex;
      // prime engine with the start bar (sets last price / trading day)
      this.engine.onBar(this.base[this.cursor], this.settings.tz);
      this.lastTradeCount = -1; this.lastFillCount = -1;
      $('emptyState').classList.add('hidden');
      $('banner').classList.add('hidden');
      this.rebuildDisplay(true);
      this.chart.timeScale().scrollToRealTime();
      this.dirty = true;
    },

    rebuildDisplay(reaggregate) {
      if (reaggregate || !this.agg) {
        this.agg = new BT.Aggregator(this.tf, this.baseSec, this.settings.tz);
        for (let i = 0; i <= this.cursor; i++) this.agg.push(this.base[i]);
      }
      const bars = this.agg.bars;
      this.ctimes = [];
      let lastCt = -Infinity;
      for (const b of bars) {
        let ct = this.shift(b.time);
        if (ct <= lastCt) ct = lastCt + 1;
        this.ctimes.push(ct); lastCt = ct;
      }
      this.candle.applyOptions({ priceFormat: { type: 'price', precision: this.spec.dec, minMove: this.spec.tick } });
      this.candle.setData(bars.map((b, i) => ({ time: this.ctimes[i], open: b.open, high: b.high, low: b.low, close: b.close })));
      this.computeIndicators();
      this.pushIndicatorData();
      this.lastFillCount = -1;
      this.syncMarkers();
      this.draw.render();
      this.scheduleUI(true);
    },

    applyBar(kind) {
      const bars = this.agg.bars, i = bars.length - 1, b = bars[i];
      if (kind === 'new') {
        let ct = this.shift(b.time);
        const prev = this.ctimes[this.ctimes.length - 1];
        if (prev != null && ct <= prev) ct = prev + 1;
        this.ctimes.push(ct);
      }
      const ct = this.ctimes[i];
      this.candle.update({ time: ct, open: b.open, high: b.high, low: b.low, close: b.close });
      this.updateIndicatorsLast(kind);
      if (this.engine.s.fills.length !== this.lastFillCount) this.syncMarkers();
      this.draw.render();
    },

    // ---------------------------------------------------------------- indicators
    computeIndicators() {
      const bars = this.agg.bars, n = bars.length;
      const v = { ema: this.ind.ema.map(() => new Array(n)), vwap: new Array(n), cumPV: new Array(n), cumV: new Array(n), day: new Array(n) };
      for (let i = 0; i < n; i++) this.indAt(v, i);
      this.indVals = v;
    },
    indAt(v, i) {
      const b = this.agg.bars[i];
      this.ind.ema.forEach((e, k) => {
        const a = 2 / (e.p + 1);
        v.ema[k][i] = i === 0 ? b.close : a * b.close + (1 - a) * v.ema[k][i - 1];
      });
      const day = BT.dayKey(b.time, this.settings.tz);
      const tp = (b.high + b.low + b.close) / 3, vol = b.volume || 0;
      const same = i > 0 && v.day[i - 1] === day;
      v.day[i] = day;
      v.cumPV[i] = (same ? v.cumPV[i - 1] : 0) + tp * vol;
      v.cumV[i] = (same ? v.cumV[i - 1] : 0) + vol;
      v.vwap[i] = v.cumV[i] > 0 ? v.cumPV[i] / v.cumV[i] : tp;
    },
    updateIndicatorsLast() {
      const v = this.indVals, i = this.agg.bars.length - 1, b = this.agg.bars[i], ct = this.ctimes[i];
      if (!v) return;
      this.indAt(v, i);
      this.ind.ema.forEach((e, k) => { if (e.on) this.emaSeries[k].update({ time: ct, value: v.ema[k][i] }); });
      if (this.ind.vwap) this.vwapSeries.update({ time: ct, value: v.vwap[i] });
      if (this.ind.volume) this.volume.update({ time: ct, value: b.volume || 0, color: b.close >= b.open ? 'rgba(31,174,140,.45)' : 'rgba(229,72,77,.45)' });
    },
    pushIndicatorData() {
      const v = this.indVals, bars = this.agg.bars, ct = this.ctimes;
      this.ind.ema.forEach((e, k) => this.emaSeries[k].setData(e.on ? bars.map((b, i) => ({ time: ct[i], value: v.ema[k][i] })) : []));
      this.vwapSeries.setData(this.ind.vwap ? bars.map((b, i) => ({ time: ct[i], value: v.vwap[i] })) : []);
      this.volume.setData(this.ind.volume ? bars.map((b, i) => ({ time: ct[i], value: b.volume || 0, color: b.close >= b.open ? 'rgba(31,174,140,.45)' : 'rgba(229,72,77,.45)' })) : []);
    },
    refreshIndicators() {
      if (!this.agg) return;
      this.computeIndicators();
      this.pushIndicatorData();
    },

    syncMarkers() {
      if (!this.engine) { this.markers.setMarkers([]); return; }
      const fills = this.engine.s.fills;
      this.lastFillCount = fills.length;
      const ms = [];
      for (const f of fills) {
        const i = this.displayIndexOf(f.time);
        if (i < 0) continue;
        const buy = f.side > 0;
        ms.push({
          time: this.ctimes[i], position: buy ? 'belowBar' : 'aboveBar', shape: buy ? 'arrowUp' : 'arrowDown',
          color: f.kind === 'in' ? (buy ? '#1fae8c' : '#e5484d') : '#c9d1d9',
          text: f.kind === 'in' ? (buy ? 'B ' : 'S ') + f.price.toFixed(this.spec.dec) : (f.reason === 'Take Profit' ? 'TP' : f.reason === 'Stop Loss' ? 'SL' : f.reason === 'Breakeven' ? 'BE' : 'X') + ' ' + f.price.toFixed(this.spec.dec),
        });
      }
      ms.sort((a, b) => a.time - b.time);
      this.markers.setMarkers(ms);
    },

    updateLegend(param) {
      const el = $('legend');
      if (!this.agg || !this.agg.bars.length) { el.innerHTML = ''; return; }
      let b = null;
      if (param && param.time != null && param.seriesData) {
        const d = param.seriesData.get(this.candle);
        if (d) b = d;
      }
      if (!b) b = this.agg.bars[this.agg.bars.length - 1];
      const f = (x) => x.toFixed(this.spec.dec);
      const chg = b.close - b.open, cls = chg >= 0 ? 'pos' : 'neg';
      el.innerHTML = '<div class="l1"><span>' + esc(this.spec.sym) + ' · ' + BT.tfLabel(this.tf) + '</span>' +
        '<span>O <b class="' + cls + '">' + f(b.open) + '</b></span><span>H <b class="' + cls + '">' + f(b.high) + '</b></span>' +
        '<span>L <b class="' + cls + '">' + f(b.low) + '</b></span><span>C <b class="' + cls + '">' + f(b.close) + '</b></span>' +
        '<span class="' + cls + '">' + (chg >= 0 ? '+' : '') + f(chg) + '</span></div>';
    },

    // ---------------------------------------------------------------- engine events
    onEngineEvent(type, p) {
      if (type === 'fill') {
        if (p.kind === 'in') this.toast((p.pos.side > 0 ? 'Khớp BUY ' : 'Khớp SELL ') + p.pos.qty + ' @ ' + p.price.toFixed(this.spec.dec) + ' (' + p.via + ')', 'ok');
        else this.toast(p.reason + ': ' + (p.trade.side > 0 ? 'Long ' : 'Short ') + p.trade.qty + ' @ ' + p.price.toFixed(this.spec.dec) + '  ' + BT.fmtMoney(p.trade.pnl, true), p.trade.pnl >= 0 ? 'ok' : 'err');
      } else if (type === 'warn') this.toast(p, 'warn');
      else if (type === 'prop') {
        const ok = /Target/.test(p);
        const bn = $('banner');
        bn.textContent = p; bn.classList.remove('hidden'); bn.classList.toggle('ok', ok);
        if (!ok) this.pause();
        this.toast(p, ok ? 'ok' : 'err');
      }
    },

    // ---------------------------------------------------------------- ticket
    buildTicket() {
      qsa('.seg.side button').forEach((b) => b.onclick = () => { this.ticket.side = +b.dataset.side; qsa('.seg.side button').forEach((x) => x.classList.toggle('active', x === b)); this.updateTicket(); });
      qsa('.seg.type button').forEach((b) => b.onclick = () => {
        this.ticket.type = b.dataset.type;
        qsa('.seg.type button').forEach((x) => x.classList.toggle('active', x === b));
        const mkt = this.ticket.type === 'MKT';
        $('tkEntry').disabled = mkt;
        $('tkEntry').placeholder = mkt ? 'Market' : 'Nhập giá hoặc chọn trên chart';
        if (!mkt && !$('tkEntry').value && this.engine && this.engine.s.lastPrice != null) $('tkEntry').value = this.engine.s.lastPrice;
        this.updateTicket();
      });
      qsa('#tkUnit button').forEach((b) => b.onclick = () => this.setUnit(b.dataset.unit, true));
      $('tkQtyMinus').onclick = () => { $('tkQty').value = Math.max(this.spec.qtyStep, +(+$('tkQty').value - this.spec.qtyStep).toFixed(6)); this.updateTicket(); };
      $('tkQtyPlus').onclick = () => { $('tkQty').value = +(+$('tkQty').value + this.spec.qtyStep).toFixed(6); this.updateTicket(); };
      ['tkQty', 'tkEntry', 'tkSL', 'tkTP'].forEach((id) => $(id).addEventListener('input', () => this.updateTicket()));
      qsa('.pick').forEach((b) => b.onclick = () => this.startPick(b.dataset.pick));
      $('tkPlace').onclick = () => this.placeFromTicket();
      $('tkSize').onclick = () => this.applySizer();
      $('qtBuy').onclick = () => this.quickTrade(1);
      $('qtSell').onclick = () => this.quickTrade(-1);
    },

    setUnit(unit, convert) {
      const old = this.ticket.unit;
      if (convert && old !== unit && this.engine) {
        const sl = this.ticketSL(), tp = this.ticketTP();
        this.ticket.unit = unit;
        $('tkSL').value = sl == null ? '' : this.priceToUnit(sl, true);
        $('tkTP').value = tp == null ? '' : this.priceToUnit(tp, false);
      } else this.ticket.unit = unit;
      qsa('#tkUnit button').forEach((x) => x.classList.toggle('active', x.dataset.unit === unit));
      this.updateTicket();
    },

    refPrice() {
      if (!this.engine || this.engine.s.lastPrice == null) return null;
      if (this.ticket.type === 'MKT') return this.engine.s.lastPrice;
      const v = parseFloat($('tkEntry').value);
      return isFinite(v) ? v : null;
    },
    unitToPrice(v, isSL) {
      const ref = this.refPrice(), side = this.ticket.side, qty = +$('tkQty').value || 1;
      if (!isFinite(v) || ref == null) return null;
      const dir = isSL ? -side : side;
      switch (this.ticket.unit) {
        case 'ticks': return BT.roundToTick(ref + dir * v * this.spec.tick, this.spec.tick);
        case 'points': return BT.roundToTick(ref + dir * v, this.spec.tick);
        case 'usd': return BT.roundToTick(ref + dir * v / (this.spec.pointValue * qty), this.spec.tick);
        default: return BT.roundToTick(v, this.spec.tick);
      }
    },
    priceToUnit(p, isSL) {
      const ref = this.refPrice(), qty = +$('tkQty').value || 1;
      const d = Math.abs(p - ref);
      switch (this.ticket.unit) {
        case 'ticks': return Math.round(d / this.spec.tick);
        case 'points': return +d.toFixed(this.spec.dec);
        case 'usd': return +(d * this.spec.pointValue * qty).toFixed(2);
        default: return +p.toFixed(this.spec.dec);
      }
    },
    ticketSL() { const v = parseFloat($('tkSL').value); return isFinite(v) && $('tkSL').value !== '' ? this.unitToPrice(v, true) : null; },
    ticketTP() { const v = parseFloat($('tkTP').value); return isFinite(v) && $('tkTP').value !== '' ? this.unitToPrice(v, false) : null; },

    updateTicket() {
      const side = this.ticket.side, qty = +$('tkQty').value || 0, ref = this.refPrice();
      const sl = this.ticketSL(), tp = this.ticketTP(), pv = this.spec.pointValue, comm = 2 * (+this.settings.commission || 0) * qty;
      const loss = sl != null && ref != null ? Math.abs(ref - sl) * pv * qty + comm : null;
      const gain = tp != null && ref != null ? Math.abs(tp - ref) * pv * qty - comm : null;
      $('tkLoss').textContent = loss == null ? '—' : BT.fmtMoney(-loss, true);
      $('tkGain').textContent = gain == null ? '—' : BT.fmtMoney(gain, true);
      $('tkRR').textContent = loss && gain != null && sl != null ? '1:' + (Math.abs(tp - ref) / Math.abs(ref - sl)).toFixed(2) : '—';
      const t = this.ticket.type, lbl = (side > 0 ? 'BUY ' : 'SELL ') + qty + (t === 'MKT' ? ' @ Market' : ' ' + (t === 'LMT' ? 'Limit' : 'Stop') + ' @ ' + (ref != null ? ref.toFixed(this.spec.dec) : '—'));
      const btn = $('tkPlace');
      btn.textContent = lbl; btn.classList.toggle('buy', side > 0); btn.classList.toggle('sell', side < 0);
      this.scheduleUI();
    },

    sizeFor(riskPts) {
      if (!this.engine || !(riskPts > 0)) return null;
      const v = +$('tkRiskVal').value || 0;
      const riskUsd = $('tkRiskUnit').value === 'pct' ? this.engine.equity() * v / 100 : v;
      const per = riskPts * this.spec.pointValue + 2 * (+this.settings.commission || 0);
      const step = this.spec.qtyStep;
      const q = Math.floor(riskUsd / per / step + 1e-9) * step;
      return +q.toFixed(6);
    },
    applySizer() {
      const ref = this.refPrice(), sl = this.ticketSL();
      if (ref == null || sl == null) { $('tkSizeInfo').textContent = 'Cần nhập Stop Loss (và giá vào với lệnh Limit/Stop) trước.'; return; }
      // usd-unit SL depends on qty; convert to price unit first to keep SL fixed
      if (this.ticket.unit === 'usd') this.setUnit('price', true);
      const q = this.sizeFor(Math.abs(ref - sl));
      if (!q) { $('tkSizeInfo').textContent = 'Mức rủi ro quá nhỏ cho 1 hợp đồng với SL này.'; return; }
      $('tkQty').value = q;
      $('tkSizeInfo').textContent = 'Khối lượng = ' + q + ' (rủi ro ≈ ' + BT.fmtMoney(Math.abs(ref - sl) * this.spec.pointValue * q) + ' chưa gồm phí)';
      this.updateTicket();
    },

    bracketFor(isSL) {
      const raw = parseFloat($(isSL ? 'tkSL' : 'tkTP').value);
      if (!isFinite(raw) || $(isSL ? 'tkSL' : 'tkTP').value === '') return null;
      if (this.ticket.unit === 'price') return { mode: 'abs', v: raw };
      const ref = this.refPrice(), p = this.unitToPrice(raw, isSL);
      return { mode: 'dist', v: Math.abs(p - ref) };
    },

    placeFromTicket(sideOverride, qtyOverride, typeOverride) {
      if (!this.engine) return this.toast('Hãy tải dữ liệu trước.', 'warn');
      const type = typeOverride || this.ticket.type;
      const savedSide = this.ticket.side;
      if (sideOverride) this.ticket.side = sideOverride;
      const o = {
        side: this.ticket.side, type, qty: qtyOverride || +$('tkQty').value,
        price: type === 'MKT' ? null : parseFloat($('tkEntry').value),
        sl: this.bracketFor(true), tp: this.bracketFor(false),
      };
      this.ticket.side = savedSide;
      const r = this.engine.placeOrder(o);
      $('tkMsg').textContent = r.msg || '';
      $('tkMsg').className = 'muted small ' + (r.ok ? 'pos' : 'neg');
      if (!r.ok) this.toast(r.msg, 'err');
      this.dirty = true;
      this.syncMarkers();
      this.scheduleUI(true);
    },
    quickTrade(side) {
      const q = +$('qtQty').value || this.spec.qtyStep;
      this.placeFromTicket(side, q, 'MKT');
    },

    startPick(what) {
      if (!this.engine) return;
      if (what === 'entry' && this.ticket.type === 'MKT') { qsa('.seg.type button')[1].click(); }
      this.pick = this.pick === what ? null : what;
      qsa('.pick').forEach((b) => b.classList.toggle('active', b.dataset.pick === this.pick));
      const hint = $('pickHint');
      hint.textContent = { entry: 'Click lên chart để chọn GIÁ VÀO', sl: 'Click lên chart để chọn STOP LOSS', tp: 'Click lên chart để chọn TAKE PROFIT' }[this.pick] || '';
      hint.classList.toggle('hidden', !this.pick);
    },
    finishPick(price) {
      price = BT.roundToTick(price, this.spec.tick);
      const what = this.pick;
      this.pick = null;
      qsa('.pick').forEach((b) => b.classList.remove('active'));
      $('pickHint').classList.add('hidden');
      if (what === 'entry') {
        $('tkEntry').value = price.toFixed(this.spec.dec);
        const last = this.engine.s.lastPrice, side = this.ticket.side;
        // choose Limit vs Stop automatically from where the price is
        const wantLimit = side > 0 ? price < last : price > last;
        qsa('.seg.type button')[wantLimit ? 1 : 2].click();
        $('tkEntry').value = price.toFixed(this.spec.dec);
      } else {
        if (this.ticket.unit !== 'price') {
          $(what === 'sl' ? 'tkSL' : 'tkTP').value = this.priceToUnitWithRef(price);
        } else $(what === 'sl' ? 'tkSL' : 'tkTP').value = price.toFixed(this.spec.dec);
      }
      this.updateTicket();
    },
    priceToUnitWithRef(p) { return this.priceToUnit(p); },

    // ---------------------------------------------------------------- price lines (positions / orders / ticket preview)
    desiredLines() {
      const out = [];
      if (!this.engine) return out;
      const s = this.engine.s, f = (x) => x.toFixed(this.spec.dec), last = s.lastPrice;
      for (const p of s.positions) {
        const u = this.engine.pnlOf(p.side, p.qty, p.entry, last);
        out.push({ key: 'pe' + p.id, price: p.entry, color: '#9aa4b2', style: 0, title: (p.side > 0 ? 'LONG ' : 'SHORT ') + p.qty + '  ' + BT.fmtMoney(u, true) });
        if (p.sl != null) out.push({ key: 'ps' + p.id, price: p.sl, color: '#e5484d', style: 2, title: 'SL ' + BT.fmtMoney(this.engine.pnlOf(p.side, p.qty, p.entry, p.sl), true), drag: { kind: 'sl', id: p.id } });
        if (p.tp != null) out.push({ key: 'pt' + p.id, price: p.tp, color: '#1fae8c', style: 2, title: 'TP ' + BT.fmtMoney(this.engine.pnlOf(p.side, p.qty, p.entry, p.tp), true), drag: { kind: 'tp', id: p.id } });
      }
      for (const o of s.orders) {
        out.push({ key: 'o' + o.id, price: o.price, color: o.side > 0 ? '#4c8dff' : '#ff8a3d', style: 1, title: (o.side > 0 ? 'BUY ' : 'SELL ') + o.type + ' ' + o.qty, drag: { kind: 'order', id: o.id } });
      }
      // ticket preview
      const ref = this.refPrice();
      if (ref != null && this.ticket.type !== 'MKT') out.push({ key: 'te', price: ref, color: '#8fb3ff', style: 3, title: 'Phiếu: vào', drag: { kind: 'tentry' } });
      const sl = this.ticketSL(), tp = this.ticketTP();
      if (sl != null) out.push({ key: 'ts', price: sl, color: '#ff9a9d', style: 3, title: 'Phiếu: SL', drag: { kind: 'tsl' } });
      if (tp != null) out.push({ key: 'tt', price: tp, color: '#8fe3cf', style: 3, title: 'Phiếu: TP', drag: { kind: 'ttp' } });
      void f;
      return out;
    },
    syncLines() {
      const want = this.desiredLines(), keep = new Set();
      for (const d of want) {
        if (this.lineDrag && this.lineDrag.key === d.key) { keep.add(d.key); continue; }
        keep.add(d.key);
        const ex = this.lines.get(d.key);
        if (ex) {
          if (ex.price !== d.price || ex.title !== d.title) { ex.line.applyOptions({ price: d.price, title: d.title }); ex.price = d.price; ex.title = d.title; }
          ex.drag = d.drag;
        } else {
          const line = this.candle.createPriceLine({ price: d.price, color: d.color, lineWidth: 1, lineStyle: d.style, axisLabelVisible: true, title: d.title });
          this.lines.set(d.key, { line, price: d.price, title: d.title, drag: d.drag, key: d.key });
        }
      }
      for (const [k, v] of this.lines) if (!keep.has(k)) { this.candle.removePriceLine(v.line); this.lines.delete(k); }
    },
    lineAt(y) {
      let best = null, bd = 6;
      for (const v of this.lines.values()) {
        if (!v.drag) continue;
        const ly = this.candle.priceToCoordinate(v.price);
        if (ly == null) continue;
        // real orders/positions win over the ticket's preview lines
        const d = Math.abs(ly - y) + (v.key[0] === 't' ? 4 : 0);
        if (d < bd) { bd = d; best = v; }
      }
      return best;
    },

    bindChartPointer() {
      const wrap = $('chartWrap');
      const local = (e) => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      wrap.addEventListener('pointerdown', (e) => {
        this.blockMouse = false;
        if (e.button !== 0 || !this.agg) return;
        if (e.target.closest('.quick-trade, .legend, .banner, .empty-state')) return;
        if (this.draw.tool !== 'cursor') return; // drawing canvas handles it
        const { x, y } = local(e);
        if (x > wrap.clientWidth - 70) return; // price scale
        if (this.pick) {
          const p = this.candle.coordinateToPrice(y);
          if (p != null) this.finishPick(p);
          this.blockMouse = true; e.stopPropagation(); e.preventDefault();
          return;
        }
        const ln = this.lineAt(y);
        if (ln) {
          this.lineDrag = { key: ln.key, drag: ln.drag, orig: ln.price, price: ln.price };
          wrap.setPointerCapture(e.pointerId);
          this.blockMouse = true; e.stopPropagation(); e.preventDefault();
          return;
        }
        if (this.draw.cursorDown(e)) {
          this.drawDragging = true;
          wrap.setPointerCapture(e.pointerId);
          this.blockMouse = true; e.stopPropagation(); e.preventDefault();
        }
      }, true);
      ['mousedown', 'touchstart'].forEach((ev) => wrap.addEventListener(ev, (e) => { if (this.blockMouse) { e.stopPropagation(); } }, true));
      wrap.addEventListener('pointermove', (e) => {
        if (!this.agg) return;
        const { y } = local(e);
        if (this.lineDrag) {
          const p = this.candle.coordinateToPrice(y);
          if (p == null) return;
          const pr = BT.roundToTick(p, this.spec.tick);
          const v = this.lines.get(this.lineDrag.key);
          if (v) { v.line.applyOptions({ price: pr }); v.price = pr; }
          this.lineDrag.price = pr;
          e.stopPropagation();
          return;
        }
        if (this.drawDragging) { this.draw.cursorMove(e); e.stopPropagation(); return; }
        if (this.draw.tool === 'cursor' && !e.buttons) {
          const overLine = this.lineAt(y);
          const overDraw = this.draw.cursorMove(e);
          wrap.style.cursor = this.pick ? 'crosshair' : overLine ? 'ns-resize' : overDraw ? 'move' : '';
        }
      }, true);
      const up = (e) => {
        if (this.lineDrag) {
          const d = this.lineDrag; this.lineDrag = null;
          this.commitLineDrag(d);
          e.stopPropagation();
        }
        if (this.drawDragging) { this.drawDragging = false; this.draw.cursorUp(); e.stopPropagation(); }
        setTimeout(() => { this.blockMouse = false; }, 0);
      };
      wrap.addEventListener('pointerup', up, true);
      wrap.addEventListener('pointercancel', up, true);
    },

    commitLineDrag(d) {
      const e = this.engine, k = d.drag.kind, p = d.price;
      let r = { ok: true };
      if (k === 'sl') r = e.setStop(d.drag.id, p);
      else if (k === 'tp') r = e.setTarget(d.drag.id, p);
      else if (k === 'order') r = e.modifyOrder(d.drag.id, p);
      else if (k === 'tentry') { $('tkEntry').value = p.toFixed(this.spec.dec); }
      else if (k === 'tsl' || k === 'ttp') {
        const id = k === 'tsl' ? 'tkSL' : 'tkTP';
        $(id).value = this.ticket.unit === 'price' ? p.toFixed(this.spec.dec) : this.priceToUnit(p);
      }
      if (r && r.ok === false) {
        if (r.msg) this.toast(r.msg, 'err');
        const v = this.lines.get(d.key);
        if (v) { v.line.applyOptions({ price: d.orig }); v.price = d.orig; }
      }
      this.dirty = true;
      this.updateTicket();
      this.scheduleUI(true);
    },

    // ---------------------------------------------------------------- UI rendering
    scheduleUI(full) {
      if (full) this.uiFull = true;
      if (this.uiRaf) return;
      this.uiRaf = requestAnimationFrame(() => { this.uiRaf = 0; const f = this.uiFull; this.uiFull = false; this.renderUI(f); });
    },

    renderUI(full) {
      const e = this.engine;
      if (!e) return;
      const s = e.s, money = BT.fmtMoney, last = s.lastPrice;
      const set = (id, v, cls) => { const el = $(id); el.textContent = v; el.className = cls || ''; };
      const realized = e.realized(), unr = e.unrealized(), eq = e.equity(), day = eq - s.dayStartEquity;
      set('aBal', money(s.cash)); set('aEq', money(eq));
      set('aReal', money(realized, true), realized > 0 ? 'pos' : realized < 0 ? 'neg' : '');
      set('aUnr', money(unr, true), unr > 0 ? 'pos' : unr < 0 ? 'neg' : '');
      set('aDay', money(day, true), day > 0 ? 'pos' : day < 0 ? 'neg' : '');
      if (this.settings.prop.enabled) {
        const fl = e.propFloor();
        set('aFloor', isFinite(fl) ? money(eq - fl) : '—', eq - fl < (this.settings.prop.maxLoss || 0) * 0.25 ? 'neg' : '');
      }
      $('tkPrice').textContent = last != null ? last.toFixed(this.spec.dec) : '—';
      const bar = this.base[this.cursor];
      $('rbTime').textContent = bar ? BT.fmtTime(bar.time, this.settings.tz) : '—';
      $('rbPct').textContent = this.base.length ? ((this.cursor + 1) / this.base.length * 100).toFixed(1) + '% · ' + (this.base.length - this.cursor - 1) + ' nến còn lại' : '';
      const pr = $('rbProgress'); pr.max = Math.max(0, this.base.length - 1); pr.value = this.cursor;
      $('cPos').textContent = s.positions.length; $('cOrd').textContent = s.orders.length; $('cHist').textContent = s.trades.length;
      this.renderPositions(); this.renderOrders();
      if (full || s.trades.length !== this.lastTradeCount) {
        this.lastTradeCount = s.trades.length;
        this.renderHistory();
        if (!$('tab-stats').classList.contains('hidden')) this.renderStats();
        if (!$('tab-journal').classList.contains('hidden')) this.renderJournal();
      }
      this.syncLines();
      this.updateLegend();
      if (this.ticket.type === 'MKT') {
        const loss = $('tkLoss'); void loss; // risk preview depends on last price for market orders
        this.updateTicketNumbersOnly();
      }
    },
    updateTicketNumbersOnly() {
      const side = this.ticket.side; void side;
      const qty = +$('tkQty').value || 0, ref = this.refPrice(), sl = this.ticketSL(), tp = this.ticketTP(), pv = this.spec.pointValue, comm = 2 * (+this.settings.commission || 0) * qty;
      $('tkLoss').textContent = sl != null && ref != null ? BT.fmtMoney(-(Math.abs(ref - sl) * pv * qty + comm), true) : '—';
      $('tkGain').textContent = tp != null && ref != null ? BT.fmtMoney(Math.abs(tp - ref) * pv * qty - comm, true) : '—';
    },

    renderPositions() {
      const e = this.engine, s = e.s, el = $('tab-positions'), f = (x) => x == null ? '—' : x.toFixed(this.spec.dec);
      if (!s.positions.length) { el.innerHTML = '<div class="empty">Chưa có vị thế mở. Dùng phiếu lệnh bên phải hoặc nút BUY/SELL trên chart.</div>'; return; }
      let h = '<table class="grid"><tr><th>#</th><th>Chiều</th><th>KL</th><th>Giá vào</th><th>Thời gian vào</th><th>SL</th><th>TP</th><th>Lãi/lỗ</th><th>R hiện tại</th><th></th></tr>';
      for (const p of s.positions) {
        const u = e.pnlOf(p.side, p.qty, p.entry, s.lastPrice);
        const r = p.initialSL != null ? ((s.lastPrice - p.entry) * p.side / Math.abs(p.entry - p.initialSL)) : null;
        h += '<tr><td>' + p.id + '</td><td><span class="pill ' + (p.side > 0 ? 'long">LONG' : 'short">SHORT') + '</span></td><td>' + p.qty + '</td><td>' + f(p.entry) + '</td><td>' + BT.fmtTime(p.entryTime, this.settings.tz) +
          '</td><td class="neg">' + f(p.sl) + '</td><td class="pos">' + f(p.tp) + '</td><td class="' + (u >= 0 ? 'pos' : 'neg') + '"><b>' + BT.fmtMoney(u, true) + '</b></td><td>' + (r == null ? '—' : r.toFixed(2) + 'R') +
          '</td><td><button class="mini" data-be="' + p.id + '">Hoà vốn</button><button class="mini" data-rev="' + p.id + '">Đảo</button><button class="mini danger" data-close="' + p.id + '">Đóng</button></td></tr>';
      }
      el.innerHTML = h + '</table>';
      qsa('[data-be]', el).forEach((b) => b.onclick = () => { const r = e.breakeven(+b.dataset.be); if (r && r.msg) this.toast(r.msg, 'err'); this.dirty = true; this.scheduleUI(); });
      qsa('[data-rev]', el).forEach((b) => b.onclick = () => { e.reversePosition(+b.dataset.rev); this.dirty = true; this.syncMarkers(); this.scheduleUI(true); });
      qsa('[data-close]', el).forEach((b) => b.onclick = () => { e.closePosition(+b.dataset.close); this.dirty = true; this.syncMarkers(); this.scheduleUI(true); });
    },
    renderOrders() {
      const e = this.engine, s = e.s, el = $('tab-orders'), f = (x) => x.toFixed(this.spec.dec);
      if (!s.orders.length) { el.innerHTML = '<div class="empty">Không có lệnh chờ.</div>'; return; }
      const br = (b, isSL) => !b ? '—' : b.mode === 'abs' ? f(+b.v) : (isSL ? '−' : '+') + (+b.v).toFixed(this.spec.dec) + ' điểm';
      let h = '<table class="grid"><tr><th>#</th><th>Chiều</th><th>Loại</th><th>KL</th><th>Giá</th><th>SL</th><th>TP</th><th>Đặt lúc</th><th></th></tr>';
      for (const o of s.orders) {
        h += '<tr><td>' + o.id + '</td><td><span class="pill ' + (o.side > 0 ? 'long">BUY' : 'short">SELL') + '</span></td><td>' + o.type + '</td><td>' + o.qty + '</td><td>' + f(o.price) + '</td><td>' + br(o.sl, true) + '</td><td>' + br(o.tp, false) + '</td><td>' + BT.fmtTime(o.time, this.settings.tz) + '</td><td><button class="mini danger" data-cancel="' + o.id + '">Huỷ</button></td></tr>';
      }
      el.innerHTML = h + '</table>';
      qsa('[data-cancel]', el).forEach((b) => b.onclick = () => { e.cancelOrder(+b.dataset.cancel); this.dirty = true; this.scheduleUI(); });
    },
    renderHistory() {
      const s = this.engine.s, el = $('tab-history'), f = (x) => x == null ? '—' : x.toFixed(this.spec.dec);
      if (!s.trades.length) { el.innerHTML = '<div class="empty">Chưa có lệnh nào đóng.</div>'; return; }
      let h = '<table class="grid"><tr><th>#</th><th>Chiều</th><th>KL</th><th>Vào lúc</th><th>Giá vào</th><th>Ra lúc</th><th>Giá ra</th><th>Lý do</th><th>Phí</th><th>Lãi/lỗ</th><th>R</th><th>MAE/MFE (điểm)</th></tr>';
      for (const t of s.trades.slice().reverse()) {
        h += '<tr class="clickable" data-goto="' + t.id + '"><td>' + t.id + '</td><td><span class="pill ' + (t.side > 0 ? 'long">LONG' : 'short">SHORT') + '</span></td><td>' + t.qty + '</td><td>' + BT.fmtTime(t.entryTime, this.settings.tz) + '</td><td>' + f(t.entry) + '</td><td>' + BT.fmtTime(t.exitTime, this.settings.tz) + '</td><td>' + f(t.exit) + '</td><td>' + esc(t.reason) +
          '</td><td>' + BT.fmtMoney(t.comm) + '</td><td class="' + (t.pnl >= 0 ? 'pos' : 'neg') + '"><b>' + BT.fmtMoney(t.pnl, true) + '</b></td><td>' + (t.r == null ? '—' : t.r.toFixed(2) + 'R') + '</td><td>' + f(t.maePts) + ' / ' + f(t.mfePts) + '</td></tr>';
      }
      el.innerHTML = h + '</table>';
      qsa('[data-goto]', el).forEach((r) => r.onclick = () => this.gotoTrade(+r.dataset.goto));
    },
    gotoTrade(id) {
      const t = this.engine.s.trades.find((x) => x.id === id);
      if (!t) return;
      const a = this.timeToLogical(t.entryTime), b = this.timeToLogical(t.exitTime);
      this.chart.timeScale().setVisibleLogicalRange({ from: a - 40, to: Math.max(b, a) + 25 });
    },

    tradesWithJournal() {
      return this.engine.s.trades.map((t) => Object.assign({}, t, this.journal[t.id] ? { tags: this.journal[t.id].tags || [], rating: this.journal[t.id].rating || 0, mistakes: this.journal[t.id].mistakes || [], note: this.journal[t.id].note || t.note } : {}));
    },

    renderStats() {
      const el = $('tab-stats'), tz = this.settings.tz;
      const trades = this.tradesWithJournal();
      const st = BT.computeStats(trades, +this.settings.balance, tz);
      if (!st.n) { el.innerHTML = '<div class="empty">Thống kê sẽ hiện sau khi có lệnh đóng.</div>'; if (this.eqChart) { this.eqChart.remove(); this.eqChart = null; } return; }
      const m = BT.fmtMoney, pct = (x) => (x * 100).toFixed(1) + '%', cls = (v) => v > 0 ? 'pos' : v < 0 ? 'neg' : '';
      const k = (label, val, c) => '<div class="kpi"><label>' + label + '</label><b class="' + (c || '') + '">' + val + '</b></div>';
      const hold = st.avgHoldSec < 3600 ? Math.round(st.avgHoldSec / 60) + ' phút' : (st.avgHoldSec / 3600).toFixed(1) + ' giờ';
      let h = '<div class="stats-wrap"><div><div class="kpis">' +
        k('Lãi/lỗ ròng', m(st.net, true), cls(st.net)) + k('Số lệnh', st.n + ' (' + st.wins + 'W/' + st.losses + 'L)') + k('Tỉ lệ thắng', pct(st.winRate)) + k('Profit factor', isFinite(st.profitFactor) ? st.profitFactor.toFixed(2) : '∞') +
        k('Kỳ vọng / lệnh', m(st.expectancy, true), cls(st.expectancy)) + k('R trung bình', st.avgR != null ? st.avgR.toFixed(2) + 'R' : '—', cls(st.avgR)) + k('Tổng R', st.totalR != null ? st.totalR.toFixed(1) + 'R' : '—', cls(st.totalR)) + k('SQN', st.sqn != null ? st.sqn.toFixed(2) : '—') +
        k('TB lệnh thắng', m(st.avgWin), 'pos') + k('TB lệnh thua', m(-st.avgLoss, true), 'neg') + k('Payoff', st.payoff.toFixed(2)) + k('Max drawdown', m(-st.maxDD, true) + ' (' + pct(st.maxDDPct) + ')', 'neg') +
        k('Thắng lớn nhất', m(st.largestWin, true), 'pos') + k('Thua lớn nhất', m(st.largestLoss, true), 'neg') + k('Chuỗi thắng / thua', st.maxConsWin + ' / ' + st.maxConsLoss) + k('Giữ lệnh TB', hold) +
        k('Long', st.long.n + ' lệnh · ' + m(st.long.net, true) + ' · ' + pct(st.long.winRate), cls(st.long.net)) + k('Short', st.short.n + ' lệnh · ' + m(st.short.net, true) + ' · ' + pct(st.short.winRate), cls(st.short.net)) +
        k('Ngày giao dịch', st.tradingDays + ' (' + st.greenDays + ' ngày xanh)') + k('Ngày tốt / xấu nhất', m(st.bestDay, true) + ' / ' + m(st.worstDay, true)) +
        k('MAE TB', st.avgMaeR != null ? st.avgMaeR.toFixed(2) + 'R' : '—') + k('MFE TB', st.avgMfeR != null ? st.avgMfeR.toFixed(2) + 'R' : '—') + k('Tổng phí', m(st.comm)) + k('Recovery factor', st.recovery.toFixed(2)) +
        '</div>';
      const tags = Object.entries(st.byTag);
      if (tags.length) {
        h += '<table class="grid" style="margin-top:8px"><tr><th>Setup / tag</th><th>Lệnh</th><th>Thắng</th><th>Lãi/lỗ</th></tr>' +
          tags.sort((a, b) => b[1].net - a[1].net).map(([t, v]) => '<tr><td>' + esc(t) + '</td><td>' + v.n + '</td><td>' + pct(v.wins / v.n) + '</td><td class="' + cls(v.net) + '">' + m(v.net, true) + '</td></tr>').join('') + '</table>';
      }
      h += '</div><div class="charts-col"><div class="eq-chart" id="eqChart"></div><div class="bars-row">' +
        this.hbars('Lãi/lỗ theo giờ vào lệnh', st.byHour.map((v, i) => [String(i).padStart(2, '0') + 'h', v]).filter((x) => x[1].n)) +
        this.hbars('Theo thứ', ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((d, i) => [d, st.byDow[i]]).filter((x) => x[1].n)) +
        '</div><div class="barbox"><h5>Lịch lãi/lỗ theo ngày</h5><div class="cal">' +
        Object.entries(st.byDay).sort().map(([d, v]) => '<div style="background:' + (v >= 0 ? 'rgba(31,174,140,' : 'rgba(229,72,77,') + Math.min(0.75, 0.15 + Math.abs(v) / (Math.max(Math.abs(st.bestDay), Math.abs(st.worstDay)) || 1) * 0.6) + ')">' + d.slice(5) + '<br><b>' + m(v, true) + '</b></div>').join('') +
        '</div></div></div></div>';
      el.innerHTML = h;
      // equity curve
      if (this.eqChart) { this.eqChart.remove(); this.eqChart = null; }
      const host = $('eqChart');
      this.eqChart = LW.createChart(host, {
        autoSize: true,
        grid: { vertLines: { visible: false }, horzLines: { color: '#1f2731' } }, rightPriceScale: { borderVisible: false }, timeScale: { borderVisible: false, timeVisible: true },
        handleScroll: false, handleScale: false,
        layout: { background: { type: 'solid', color: '#161c25' }, textColor: '#8b96a5', fontSize: 10, attributionLogo: false },
      });
      const ser = this.eqChart.addSeries(LW.BaselineSeries, { baseValue: { type: 'price', price: +this.settings.balance }, topLineColor: '#1fae8c', bottomLineColor: '#e5484d', topFillColor1: 'rgba(31,174,140,.25)', topFillColor2: 'rgba(31,174,140,.02)', bottomFillColor1: 'rgba(229,72,77,.02)', bottomFillColor2: 'rgba(229,72,77,.25)', lineWidth: 2 });
      let lt = -Infinity;
      const first = trades[0].entryTime;
      const pts = [{ time: this.shift(first) - 1, value: +this.settings.balance }].concat(st.curve.map((c) => ({ time: this.shift(c.time), value: c.equity })));
      for (const p of pts) { if (p.time <= lt) p.time = lt + 1; lt = p.time; }
      ser.setData(pts);
      this.eqChart.timeScale().fitContent();
    },
    hbars(title, rows) {
      const max = Math.max(1, ...rows.map((r) => Math.abs(r[1].net)));
      return '<div class="barbox"><h5>' + title + '</h5>' + rows.map(([l, v]) => {
        const w = Math.abs(v.net) / max * 50;
        return '<div class="hbar"><span class="lbl">' + l + '</span><span class="track"><i style="left:' + (v.net >= 0 ? 50 : 50 - w) + '%;width:' + w + '%;background:' + (v.net >= 0 ? '#1fae8c' : '#e5484d') + '"></i></span><span class="val ' + (v.net >= 0 ? 'pos' : 'neg') + '">' + BT.fmtMoney(v.net, true) + ' (' + v.n + ')</span></div>';
      }).join('') + '</div>';
    },

    renderJournal() {
      const el = $('tab-journal'), trades = this.engine.s.trades.slice().reverse();
      if (!trades.length) { el.innerHTML = '<div class="empty">Nhật ký sẽ có khi có lệnh đóng. Gắn setup, chấm điểm, ghi lỗi và chụp chart cho từng lệnh.</div>'; return; }
      if (this.selectedTrade == null || !trades.find((t) => t.id === this.selectedTrade)) this.selectedTrade = trades[0].id;
      const t = trades.find((x) => x.id === this.selectedTrade);
      const j = this.journal[t.id] = this.journal[t.id] || { tags: [], mistakes: [], rating: 0, note: '', shots: [] };
      let h = '<div class="journal"><div class="j-list">' + trades.map((x) => {
        const jj = this.journal[x.id];
        return '<div class="j-item' + (x.id === t.id ? ' active' : '') + '" data-jt="' + x.id + '"><span>#' + x.id + ' <span class="pill ' + (x.side > 0 ? 'long">L' : 'short">S') + '</span> ' + BT.fmtTime(x.entryTime, this.settings.tz).slice(5) + (jj && (jj.note || (jj.tags || []).length) ? ' ✎' : '') + '</span><b class="' + (x.pnl >= 0 ? 'pos' : 'neg') + '">' + BT.fmtMoney(x.pnl, true) + '</b></div>';
      }).join('') + '</div><div class="j-edit">';
      h += '<div class="row" style="justify-content:space-between"><b>Lệnh #' + t.id + ' · ' + (t.side > 0 ? 'Long' : 'Short') + ' ' + t.qty + ' · ' + t.entry.toFixed(this.spec.dec) + ' → ' + t.exit.toFixed(this.spec.dec) + ' · ' + esc(t.reason) + ' · ' + (t.r == null ? '' : t.r.toFixed(2) + 'R · ') + BT.fmtMoney(t.pnl, true) + '</b><button class="mini" data-jgoto>Xem trên chart</button></div>';
      h += '<div class="muted small" style="margin-top:8px">Setup</div><div class="chips">' + TAGS.concat((j.tags || []).filter((x) => !TAGS.includes(x))).map((x) => '<button class="chip' + (j.tags.includes(x) ? ' on' : '') + '" data-tag="' + esc(x) + '">' + esc(x) + '</button>').join('') + '<button class="chip" data-newtag>+ tag</button></div>';
      h += '<div class="muted small">Lỗi mắc phải</div><div class="chips">' + MISTAKES.map((x) => '<button class="chip bad' + (j.mistakes.includes(x) ? ' on' : '') + '" data-mis="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>';
      h += '<div class="row"><span class="muted small">Chấm điểm thực thi</span><span class="stars">' + [1, 2, 3, 4, 5].map((n) => '<button data-star="' + n + '" class="' + (j.rating >= n ? 'on' : '') + '">★</button>').join('') + '</span></div>';
      h += '<textarea id="jNote" placeholder="Lý do vào lệnh, bối cảnh thị trường, cảm xúc, bài học…">' + esc(j.note) + '</textarea>';
      h += '<div class="row" style="margin-top:6px"><button class="mini" data-shot>📷 Chụp chart hiện tại vào lệnh này</button></div><div class="shots">' + (j.shots || []).map((s, i) => '<img src="' + s + '" data-shotview="' + i + '" title="Bấm để mở, chuột phải để lưu">').join('') + '</div>';
      h += '</div></div>';
      el.innerHTML = h;
      const rerender = () => { this.dirty = true; this.renderJournal(); };
      qsa('[data-jt]', el).forEach((b) => b.onclick = () => { this.selectedTrade = +b.dataset.jt; this.renderJournal(); });
      qsa('[data-tag]', el).forEach((b) => b.onclick = () => { const x = b.dataset.tag; j.tags = j.tags.includes(x) ? j.tags.filter((y) => y !== x) : j.tags.concat(x); rerender(); });
      qsa('[data-mis]', el).forEach((b) => b.onclick = () => { const x = b.dataset.mis; j.mistakes = j.mistakes.includes(x) ? j.mistakes.filter((y) => y !== x) : j.mistakes.concat(x); rerender(); });
      qsa('[data-star]', el).forEach((b) => b.onclick = () => { j.rating = +b.dataset.star === j.rating ? 0 : +b.dataset.star; rerender(); });
      const nt = el.querySelector('[data-newtag]'); if (nt) nt.onclick = () => { const x = (prompt('Tên setup / tag mới:') || '').trim(); if (x && !j.tags.includes(x)) { j.tags.push(x); rerender(); } };
      $('jNote').oninput = (e) => { j.note = e.target.value; this.dirty = true; };
      el.querySelector('[data-jgoto]').onclick = () => this.gotoTrade(t.id);
      el.querySelector('[data-shot]').onclick = () => { j.shots = (j.shots || []).concat(this.captureChart('image/jpeg', 0.8, 1280)); rerender(); };
      qsa('[data-shotview]', el).forEach((img) => img.onclick = () => { const w = window.open(); if (w) w.document.write('<img src="' + img.src + '" style="max-width:100%">'); });
    },

    captureChart(mime, quality, maxW) {
      const shot = this.chart.takeScreenshot();
      const c = document.createElement('canvas');
      const scale = maxW && shot.width > maxW ? maxW / shot.width : 1;
      c.width = Math.round(shot.width * scale); c.height = Math.round(shot.height * scale);
      const g = c.getContext('2d');
      g.drawImage(shot, 0, 0, c.width, c.height);
      g.drawImage(this.draw.canvas, 0, 0, c.width, c.height);
      return c.toDataURL(mime || 'image/png', quality || 0.9);
    },

    // ---------------------------------------------------------------- tabs
    bindTabs() {
      qsa('#tabs [data-tab]').forEach((b) => b.onclick = () => {
        qsa('#tabs [data-tab]').forEach((x) => x.classList.toggle('active', x === b));
        qsa('.tab-body').forEach((x) => x.classList.toggle('hidden', x.id !== 'tab-' + b.dataset.tab));
        $('bottomPanel').classList.remove('collapsed');
        if (this.engine) {
          if (b.dataset.tab === 'stats') this.renderStats();
          if (b.dataset.tab === 'journal') this.renderJournal();
        }
      });
      $('btnTogglePanel').onclick = () => { $('bottomPanel').classList.toggle('collapsed'); };
      $('btnExportCSV').onclick = () => {
        if (!this.engine || !this.engine.s.trades.length) return this.toast('Chưa có lệnh để xuất.', 'warn');
        const csv = BT.tradesToCSV(this.tradesWithJournal(), this.spec, this.settings.tz);
        this.download(csv, 'trades-' + this.spec.sym + '.csv', 'text/csv');
      };
    },

    // ---------------------------------------------------------------- modals
    openModal(id) { $(id).classList.remove('hidden'); },
    closeModal(id) { $(id).classList.add('hidden'); },
    buildModals() {
      this.bindTabs();
      qsa('.modal').forEach((m) => {
        m.addEventListener('mousedown', (e) => { if (e.target === m) this.closeModal(m.id); });
        qsa('[data-close]', m).forEach((b) => b.onclick = () => this.closeModal(m.id));
      });
      // data modal
      $('bSym').innerHTML = BT.BINANCE_SYMBOLS.map((s) => '<option value="' + s + '">' + s + ' — ' + BT.INSTRUMENTS[s].name + '</option>').join('');
      const today = new Date(); const from = new Date(Date.now() - 14 * 86400000);
      $('bTo').value = today.toISOString().slice(0, 10); $('bFrom').value = from.toISOString().slice(0, 10);
      $('cSym').innerHTML = Object.entries(BT.INSTRUMENTS).filter(([, v]) => v.kind !== 'crypto').map(([k, v]) => '<option value="' + k + '">' + k + ' — ' + v.name + '</option>').join('') +
        Object.entries(BT.INSTRUMENTS).filter(([, v]) => v.kind === 'crypto').map(([k, v]) => '<option value="' + k + '">' + k + ' — ' + v.name + '</option>').join('') + '<option value="__custom">Tuỳ chỉnh…</option>';
      const tzOpts = BT.TIMEZONES.map(([v, l]) => '<option value="' + v + '">' + l + '</option>').join('');
      $('cTz').innerHTML = tzOpts; $('sTz').innerHTML = tzOpts;
      $('cTz').value = 'America/New_York';
      qsa('#dTabs button').forEach((b) => b.onclick = () => {
        qsa('#dTabs button').forEach((x) => x.classList.toggle('active', x === b));
        $('dp-binance').classList.toggle('hidden', b.dataset.dtab !== 'binance');
        $('dp-csv').classList.toggle('hidden', b.dataset.dtab !== 'csv');
        this.dataTab = b.dataset.dtab;
        this.resetDataModal();
      });
      this.dataTab = 'binance';
      $('cSym').onchange = () => { $('cCustom').classList.toggle('hidden', $('cSym').value !== '__custom'); if (this.csvText) this.parseCsvPreview(); };
      ['cTz', 'cOrder'].forEach((id) => $(id).onchange = () => { if (this.csvText) this.parseCsvPreview(); });
      const drop = $('csvDrop');
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add('over')));
      ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
      $('csvFile').onchange = (e) => { const f = e.target.files[0]; if (f) this.readCsvFile(f); };
      $('dLoad').onclick = () => this.loadData();
      $('dStart').onclick = () => this.confirmStart();

      // settings
      $('sSave').onclick = () => this.saveSettings(false);
      $('sReset').onclick = () => { if (confirm('Reset tài khoản và toàn bộ lệnh, quay lại điểm bắt đầu? (giữ dữ liệu & hình vẽ)')) { this.saveSettings(true); } };
      qsa('[data-preset]').forEach((b) => b.onclick = () => {
        const k = +b.dataset.preset, presets = { 50: [3000, 1000, 2000], 100: [6000, 2000, 3000], 150: [9000, 3000, 4500] };
        const [t, d, mx] = presets[k];
        $('sBal').value = k * 1000; $('pTarget').value = t; $('pDaily').value = d; $('pMax').value = mx; $('pMode').value = 'eod'; $('pOn').checked = true;
      });
      // sessions
      $('sesSave').onclick = async () => { const n = $('sesName').value.trim() || (this.spec.sym + ' ' + new Date().toLocaleString()); this.sessionId = 's' + Date.now(); this.sessionName = n; await this.saveSession(false); this.renderSessions(); this.toast('Đã lưu phiên "' + n + '"', 'ok'); };
      $('sesExport').onclick = () => { if (!this.base.length) return; this.download(JSON.stringify(this.serialize()), (this.sessionName || 'session').replace(/[^\w\-]+/g, '_') + '.pqreplay.json', 'application/json'); };
      $('sesImport').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { const s = JSON.parse(await f.text()); s.id = 's' + Date.now(); await DB.put(s); this.loadSession(s); this.closeModal('mSessions'); this.toast('Đã nhập phiên', 'ok'); }
        catch (err) { this.toast('File không hợp lệ: ' + err.message, 'err'); }
      };
    },

    openData() { this.pause(); this.resetDataModal(); this.openModal('mData'); },
    resetDataModal() {
      this.pending = null;
      $('startRow').classList.add('hidden'); $('dStart').classList.add('hidden'); $('dLoad').classList.remove('hidden');
      $('dErr').textContent = ''; $('dProg').classList.add('hidden');
      $('dLoad').textContent = this.dataTab === 'csv' ? 'Dùng file này' : 'Tải dữ liệu';
    },
    readCsvFile(f) {
      this.fileName = f.name;
      const r = new FileReader();
      r.onload = () => { this.csvText = r.result; this.parseCsvPreview(); };
      r.onerror = () => { $('dErr').textContent = 'Không đọc được file.'; };
      r.readAsText(f);
    },
    csvSpec() {
      const v = $('cSym').value;
      if (v !== '__custom') return BT.instrumentSpec(v);
      return { sym: $('cuName').value || 'CUSTOM', name: 'Tuỳ chỉnh', tick: +$('cuTick').value || 0.01, pointValue: +$('cuPV').value || 1, qtyStep: +$('cuStep').value || 1, dec: Math.max(0, Math.min(8, +$('cuDec').value || 2)), kind: 'custom' };
    },
    parseCsvPreview() {
      $('dErr').textContent = '';
      try {
        const r = BT.parseCSV(this.csvText, { tz: $('cTz').value, dateOrder: $('cOrder').value });
        this.csvParsed = r;
        const b = r.bars, show = b.slice(0, 4).concat(b.length > 8 ? [null] : [], b.slice(-3));
        $('csvPreview').innerHTML = '<p><b>' + esc(this.fileName) + '</b>: ' + b.length.toLocaleString() + ' nến · khung cơ sở ' + BT.tfLabel(r.baseSec) + ' · ' + BT.fmtTime(b[0].time, 'UTC') + ' → ' + BT.fmtTime(b[b.length - 1].time, 'UTC') + ' (UTC)' +
          (r.warnings.length ? '<br><span class="neg">' + r.warnings.map(esc).join('<br>') + '</span>' : '') + '</p>' +
          '<table class="grid"><tr><th>Thời gian (UTC)</th><th>Open</th><th>High</th><th>Low</th><th>Close</th><th>Volume</th></tr>' +
          show.map((x) => x ? '<tr><td>' + BT.fmtTime(x.time, 'UTC', true) + '</td><td>' + x.open + '</td><td>' + x.high + '</td><td>' + x.low + '</td><td>' + x.close + '</td><td>' + x.volume + '</td></tr>' : '<tr><td colspan="6" class="muted">…</td></tr>').join('') + '</table>';
      } catch (e) { this.csvParsed = null; $('csvPreview').innerHTML = ''; $('dErr').textContent = e.message; }
    },

    async loadData() {
      $('dErr').textContent = '';
      if (this.dataTab === 'csv') {
        if (!this.csvParsed) { $('dErr').textContent = 'Chưa có file CSV hợp lệ.'; return; }
        const spec = this.csvSpec();
        this.pending = { bars: this.csvParsed.bars, baseSec: this.csvParsed.baseSec, spec, source: 'CSV · ' + this.fileName };
        return this.showStartRow();
      }
      const sym = $('bSym').value, iv = $('bIv').value;
      const from = Date.parse($('bFrom').value + 'T00:00:00Z'), to = Date.parse($('bTo').value + 'T23:59:59Z');
      if (!(to > from)) { $('dErr').textContent = 'Khoảng ngày không hợp lệ.'; return; }
      $('dProg').classList.remove('hidden'); $('dProgBar').style.width = '0';
      $('dLoad').disabled = true; $('dLoad').textContent = 'Đang tải…';
      try {
        const r = await BT.loadBinance(sym, iv, from, Math.min(to, Date.now()), (p) => { $('dProgBar').style.width = (p * 100).toFixed(0) + '%'; });
        this.pending = { bars: r.bars, baseSec: r.baseSec, spec: BT.instrumentSpec(sym), source: r.source };
        this.showStartRow();
      } catch (e) {
        $('dErr').textContent = e.message + '\nNếu mạng chặn Binance, hãy tải file CSV và dùng tab "File CSV".';
      } finally { $('dLoad').disabled = false; $('dLoad').textContent = 'Tải lại'; }
    },
    showStartRow() {
      const p = this.pending, b = p.bars;
      if (b.length < 50) { $('dErr').textContent = 'Dữ liệu quá ít (' + b.length + ' nến).'; return; }
      const idx = Math.min(b.length - 2, Math.max(Math.min(300, Math.floor(b.length / 3)), Math.floor(b.length * 0.25)));
      $('startAt').value = this.utcToLocalInput(b[idx].time);
      $('dataInfo').textContent = b.length.toLocaleString() + ' nến ' + BT.tfLabel(p.baseSec) + ' · ' + BT.fmtTime(b[0].time, this.settings.tz) + ' → ' + BT.fmtTime(b[b.length - 1].time, this.settings.tz) + ' · ' + p.source + '. Chart sẽ hiện các nến trước thời điểm bắt đầu; phần sau bị ẩn cho tới khi BOSS replay.';
      $('startRow').classList.remove('hidden'); $('dStart').classList.remove('hidden');
    },
    confirmStart() {
      const p = this.pending;
      if (!p) return;
      if (this.engine && this.engine.s.trades.length && !confirm('Mở dữ liệu mới sẽ thay phiên hiện tại (phiên cũ vẫn ở mục Tự lưu nếu đã lưu). Tiếp tục?')) return;
      if (this.dirty && this.base.length) this.saveSession(true);
      this.spec = p.spec; this.base = p.bars; this.baseSec = p.baseSec; this.source = p.source;
      this.journal = {}; this.draw.load([]);
      this.sessionId = 'autosave'; this.sessionName = 'Tự lưu';
      if (this.tf < this.baseSec || this.tf % this.baseSec) this.tf = this.baseSec >= 300 ? this.baseSec : 300 % this.baseSec === 0 ? 300 : this.baseSec;
      this.renderTfButtons(); this.applySpecUI();
      const t = this.localInputToUtc($('startAt').value);
      let i = this.base.findIndex((x) => x.time >= t); if (i < 0) i = Math.floor(this.base.length / 3);
      this.closeModal('mData');
      this.startReplay(Math.max(1, i));
      this.toast('Đã tải ' + this.base.length.toLocaleString() + ' nến thật từ ' + this.source + '. Nhấn Space để chạy.', 'ok');
    },
    applySpecUI() {
      $('symLabel').textContent = this.spec.sym + ' · ' + BT.tfLabel(this.baseSec) + ' cơ sở';
      $('srcLabel').textContent = this.source;
      $('tkSym').textContent = this.spec.sym;
      $('tkSpec').textContent = 'tick ' + this.spec.tick + ' = ' + BT.fmtMoney(this.spec.tick * this.spec.pointValue) + ' · 1 điểm = ' + BT.fmtMoney(this.spec.pointValue);
      const step = this.spec.qtyStep;
      ['tkQty', 'qtQty'].forEach((id) => { $(id).step = step; $(id).min = step; if (+$(id).value < step || (+$(id).value / step) % 1) $(id).value = step; });
      this.updateTicket();
    },

    utcToLocalInput(t) { return BT.fmtTime(t, this.settings.tz).replace(' ', 'T'); },
    localInputToUtc(v) {
      const m = v.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
      if (!m) return NaN;
      return Math.floor(BT.wallToUtc(+m[1], +m[2], +m[3], +m[4], +m[5], 0, 0, this.settings.tz) / 1000);
    },

    openSettings() {
      const s = this.settings;
      $('sBal').value = s.balance; $('sComm').value = s.commission; $('sSlip').value = s.slippageTicks; $('sIntrabar').value = s.intrabar; $('sTz').value = s.tz;
      $('pOn').checked = s.prop.enabled; $('pTarget').value = s.prop.target; $('pDaily').value = s.prop.dailyLoss; $('pMax').value = s.prop.maxLoss; $('pMode').value = s.prop.mode;
      this.openModal('mSettings');
    },
    saveSettings(reset) {
      const s = this.settings, oldTz = s.tz;
      s.balance = +$('sBal').value || 100000; s.commission = +$('sComm').value || 0; s.slippageTicks = Math.max(0, +$('sSlip').value || 0);
      s.intrabar = $('sIntrabar').value; s.tz = $('sTz').value;
      s.prop = { enabled: $('pOn').checked, target: +$('pTarget').value || 0, dailyLoss: +$('pDaily').value || 0, maxLoss: +$('pMax').value || 0, mode: $('pMode').value };
      localStorage.setItem('pq-settings', JSON.stringify(s));
      document.body.classList.toggle('prop-on', s.prop.enabled);
      if (this.engine) {
        // commission/slippage/intrabar/prop limits apply immediately; balance needs reset
        Object.assign(this.engine.settings, { commission: s.commission, slippageTicks: s.slippageTicks, intrabar: s.intrabar, prop: Object.assign({}, s.prop) });
        if (reset) { this.startReplay(this.startIndex); this.journal = {}; }
        else if (oldTz !== s.tz) this.rebuildDisplay(true);
      }
      this.dirty = true;
      this.closeModal('mSettings');
      this.updateTicket();
      this.scheduleUI(true);
    },

    // ---------------------------------------------------------------- sessions
    serialize() {
      return {
        v: 1, id: this.sessionId, name: this.sessionName, savedAt: Date.now(), spec: this.spec, source: this.source, baseSec: this.baseSec,
        bars: this.base, cursor: this.cursor, startIndex: this.startIndex, tf: this.tf, settings: this.settings,
        engine: this.engine ? this.engine.snapshot() : null, drawings: this.draw.items, ind: this.ind, journal: this.journal,
        summary: this.engine ? { trades: this.engine.s.trades.length, net: this.engine.realized() } : null,
      };
    },
    async saveSession(silent) {
      try {
        await DB.put(this.serialize());
        if (this.sessionId !== 'autosave') { const a = this.serialize(); a.id = 'autosave'; a.name = 'Tự lưu'; await DB.put(a); }
        this.dirty = false;
      } catch (e) { if (!silent) this.toast('Lưu thất bại: ' + e.message, 'err'); }
    },
    async restoreAutosave() {
      try {
        const s = await DB.get('autosave');
        if (s && s.bars && s.bars.length) { this.loadSession(s); this.toast('Đã mở lại phiên tự lưu gần nhất.', 'ok'); }
      } catch (e) { /* first run */ }
    },
    loadSession(s) {
      this.pause();
      this.spec = s.spec; this.base = s.bars; this.baseSec = s.baseSec; this.source = s.source; this.tf = s.tf;
      this.settings = Object.assign(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), s.settings || {});
      document.body.classList.toggle('prop-on', !!this.settings.prop.enabled);
      this.ind = s.ind || this.ind; this.journal = s.journal || {};
      this.sessionId = s.id; this.sessionName = s.name;
      this.startIndex = s.startIndex; this.cursor = s.cursor;
      this.engine = new BT.Engine(this.spec, this.engineSettings());
      this.engine.onEvent = (type, p) => this.onEngineEvent(type, p);
      if (s.engine) this.engine.restore(s.engine);
      this.history = [];
      this.renderTfButtons(); this.applySpecUI(); this.buildTopbarIndicatorsState();
      $('emptyState').classList.add('hidden');
      this.draw.load(s.drawings || []);
      this.rebuildDisplay(true);
      this.chart.timeScale().scrollToRealTime();
      if (this.engine.s.locked) { $('banner').textContent = this.engine.s.lockReason; $('banner').classList.remove('hidden'); }
      this.dirty = false;
    },
    buildTopbarIndicatorsState() {
      qsa('#indMenu [data-ema]').forEach((c) => { c.checked = this.ind.ema[+c.dataset.ema].on; });
      qsa('#indMenu [data-emap]').forEach((c) => { c.value = this.ind.ema[+c.dataset.emap].p; });
      $('indVwap').checked = this.ind.vwap; $('indVol').checked = this.ind.volume;
    },
    async openSessions() { this.openModal('mSessions'); $('sesName').value = this.sessionId !== 'autosave' ? this.sessionName : ''; this.renderSessions(); },
    async renderSessions() {
      const list = (await DB.all()).sort((a, b) => b.savedAt - a.savedAt);
      $('sesList').innerHTML = list.length ? list.map((s) => '<div class="ses"><div><b>' + esc(s.name) + '</b> <span class="muted small">' + esc(s.spec.sym) + ' · ' + new Date(s.savedAt).toLocaleString() + ' · ' + (s.summary ? s.summary.trades + ' lệnh · ' + BT.fmtMoney(s.summary.net, true) : '') + '</span></div><div><button class="mini" data-sopen="' + s.id + '">Mở</button><button class="mini danger" data-sdel="' + s.id + '">Xoá</button></div></div>').join('') : '<div class="empty">Chưa có phiên nào được lưu.</div>';
      qsa('[data-sopen]').forEach((b) => b.onclick = async () => { if (this.dirty && this.base.length) await this.saveSession(true); const s = await DB.get(b.dataset.sopen); this.loadSession(s); this.closeModal('mSessions'); });
      qsa('[data-sdel]').forEach((b) => b.onclick = async () => { if (confirm('Xoá phiên này?')) { await DB.del(b.dataset.sdel); this.renderSessions(); } });
    },

    // ---------------------------------------------------------------- keys
    bindKeys() {
      document.addEventListener('keydown', (e) => {
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') { if (e.key === 'Escape') e.target.blur(); return; }
        if (qsa('.modal:not(.hidden)').length) { if (e.key === 'Escape') qsa('.modal:not(.hidden)').forEach((m) => this.closeModal(m.id)); return; }
        const k = e.key;
        if (k === ' ') { e.preventDefault(); this.togglePlay(); return; }
        if (k === 'ArrowRight') { e.preventDefault(); this.pause(); this.stepForward(true); this.scheduleUI(); return; }
        if (k === 'ArrowLeft') { e.preventDefault(); this.pause(); this.stepBack(); return; }
        if (e.shiftKey && (k === 'B' || k === 'b')) { this.placeFromTicket(1, null, 'MKT'); return; }
        if (e.shiftKey && (k === 'S' || k === 's')) { this.placeFromTicket(-1, null, 'MKT'); return; }
        if (e.shiftKey && (k === 'C' || k === 'c')) { if (this.engine) { this.engine.closeAll(); this.dirty = true; this.syncMarkers(); this.scheduleUI(true); } return; }
        if (e.shiftKey && (k === 'X' || k === 'x')) { if (this.engine) { this.engine.cancelAll(); this.dirty = true; this.scheduleUI(); } return; }
        if (k === 'Escape') { this.draw.setTool('cursor'); if (this.pick) this.startPick(this.pick); this.draw.selected = null; this.draw.render(); return; }
        if (k === 'Delete' || k === 'Backspace') { if (this.draw.removeSelected()) e.preventDefault(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        const map = { t: 'trend', y: 'ray', h: 'hline', v: 'vline', r: 'rect', f: 'fib', l: 'long', k: 'short', m: 'measure', n: 'text' };
        if (map[k.toLowerCase()]) this.draw.setTool(map[k.toLowerCase()]);
      });
    },

    // ---------------------------------------------------------------- misc
    toast(msg, kind) {
      const el = document.createElement('div');
      el.className = 'toast ' + (kind || '');
      el.textContent = msg;
      const box = $('toasts');
      box.appendChild(el);
      while (box.children.length > 5) box.firstChild.remove();
      setTimeout(() => el.remove(), kind === 'err' ? 5000 : 3000);
    },
    download(text, name, mime) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: mime }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
  };

  window.PQApp = App;
  App.init();
})();
