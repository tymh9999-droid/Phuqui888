/* TradeWise Backtest: drawing tools.
   A canvas layer attached to the main price series (Lightweight Charts series primitive).
   Drawings are stored as plain data in the session: { id, type, pts: [{ t, p }], c, w, s, lock, text, fs }.
   t is a real unix time (seconds, UTC) of a display bar, p a price, so drawings stay put when the timeframe changes. */
(function () {
  'use strict';

  const TOOLS = {
    trend: { n: 2, g: 'lines', en: 'Trend line', vi: 'Đường xu hướng', key: 'T' },
    ray: { n: 2, g: 'lines', en: 'Ray', vi: 'Tia' },
    ext: { n: 2, g: 'lines', en: 'Extended line', vi: 'Đường kéo dài' },
    arrow: { n: 2, g: 'lines', en: 'Arrow', vi: 'Mũi tên' },
    hline: { n: 1, g: 'lines', en: 'Horizontal line', vi: 'Đường ngang', key: 'H' },
    hray: { n: 1, g: 'lines', en: 'Horizontal ray', vi: 'Tia ngang', key: 'J' },
    vline: { n: 1, g: 'lines', en: 'Vertical line', vi: 'Đường dọc', key: 'V' },
    cross: { n: 1, g: 'lines', en: 'Cross line', vi: 'Đường chữ thập', key: 'C' },
    channel: { n: 3, g: 'lines', en: 'Parallel channel', vi: 'Kênh song song' },
    fib: { n: 2, g: 'fib', en: 'Fib retracement', vi: 'Fibonacci thoái lui', key: 'F' },
    fibext: { n: 3, g: 'fib', en: 'Trend-based Fib extension', vi: 'Fibonacci mở rộng theo xu hướng' },
    rect: { n: 2, g: 'shapes', en: 'Rectangle', vi: 'Hình chữ nhật' },
    ellipse: { n: 2, g: 'shapes', en: 'Ellipse', vi: 'Hình elip' },
    brush: { n: 0, g: 'shapes', en: 'Brush', vi: 'Bút vẽ' },
    text: { n: 1, g: 'text', en: 'Text', vi: 'Chữ' },
    note: { n: 1, g: 'text', en: 'Price note', vi: 'Ghi chú giá' },
    long: { n: 1, g: 'pos', en: 'Long position', vi: 'Vị thế mua (Long)', key: 'B' },
    short: { n: 1, g: 'pos', en: 'Short position', vi: 'Vị thế bán (Short)', key: 'S' },
    prange: { n: 2, g: 'measure', en: 'Price range', vi: 'Khoảng giá' },
    drange: { n: 2, g: 'measure', en: 'Date range', vi: 'Khoảng thời gian' },
    measure: { n: 2, g: 'measure', en: 'Date and price range', vi: 'Đo giá và thời gian', key: 'M' }
  };
  const GROUPS = [
    ['lines', ['trend', 'ray', 'ext', 'arrow', 'hline', 'hray', 'vline', 'cross', 'channel']],
    ['fib', ['fib', 'fibext']],
    ['shapes', ['rect', 'ellipse', 'brush']],
    ['text', ['text', 'note']],
    ['pos', ['long', 'short']],
    ['measure', ['measure', 'prange', 'drange']]
  ];
  const ICON = {
    cursor: '<path d="M6 3l9 6.5-4 1 2.2 4.6-1.8.9-2.2-4.6L6 14z"/>',
    trend: '<path d="M4 16L16 4"/><circle cx="4" cy="16" r="1.7"/><circle cx="16" cy="4" r="1.7"/>',
    ray: '<path d="M4 16L18 2"/><circle cx="4" cy="16" r="1.7"/><circle cx="10" cy="10" r="1.7"/>',
    ext: '<path d="M1 19L19 1"/><circle cx="7" cy="13" r="1.7"/><circle cx="13" cy="7" r="1.7"/>',
    arrow: '<path d="M4 16L15 5M9 5h6v6"/>',
    hline: '<path d="M1 10h18"/><circle cx="10" cy="10" r="1.7"/>',
    hray: '<path d="M6 10h13"/><circle cx="5" cy="10" r="1.7"/>',
    vline: '<path d="M10 1v18"/><circle cx="10" cy="10" r="1.7"/>',
    cross: '<path d="M10 1v18M1 10h18"/>',
    channel: '<path d="M2 13L14 3M6 17L18 7"/><path d="M4 15L16 5" stroke-dasharray="2 2"/>',
    fib: '<path d="M2 4h16M2 8h16M2 11h16M2 16h16"/><path d="M4 16L16 4" stroke-dasharray="2 2"/>',
    fibext: '<path d="M2 4h16M2 9h16M2 15h16"/><path d="M3 15l5-9 4 5" stroke-dasharray="2 2"/>',
    rect: '<rect x="3" y="5" width="14" height="10" rx="1"/>',
    ellipse: '<ellipse cx="10" cy="10" rx="8" ry="5.5"/>',
    brush: '<path d="M3 15c2-6 4 2 7-4s5 1 7-5"/>',
    text: '<path d="M4 5h12M10 5v11M7 16h6"/>',
    note: '<path d="M3 4h14v9h-7l-4 3v-3H3z"/>',
    long: '<rect x="3" y="3" width="14" height="7" fill="rgba(8,153,129,.35)" stroke="none"/><rect x="3" y="10" width="14" height="6" fill="rgba(242,54,69,.35)" stroke="none"/><path d="M3 10h14"/>',
    short: '<rect x="3" y="3" width="14" height="6" fill="rgba(242,54,69,.35)" stroke="none"/><rect x="3" y="9" width="14" height="7" fill="rgba(8,153,129,.35)" stroke="none"/><path d="M3 9h14"/>',
    measure: '<path d="M3 17V3M3 17h14"/><path d="M7 13l8-8M11 5h4v4"/>',
    prange: '<path d="M3 4h14M3 16h14M10 6v8M8 8l2-2 2 2M8 12l2 2 2-2"/>',
    drange: '<path d="M4 3v14M16 3v14M6 10h8M8 8l-2 2 2 2M12 8l2 2-2 2"/>',
    magnet: '<path d="M5 3v7a5 5 0 0 0 10 0V3h-3v7a2 2 0 0 1-4 0V3z"/>',
    stay: '<path d="M5 15l3-8 3 5 2-3 2 6"/><path d="M14 3l3 3-6 6H8V9z"/>',
    lock: '<rect x="4" y="9" width="12" height="8" rx="1.5"/><path d="M7 9V6a3 3 0 0 1 6 0v3"/>',
    unlock: '<rect x="4" y="9" width="12" height="8" rx="1.5"/><path d="M7 9V6a3 3 0 0 1 6 0"/>',
    eye: '<path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="10" cy="10" r="2.5"/>',
    eyeoff: '<path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M3 17L17 3"/>',
    trash: '<path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"/>',
    clone: '<rect x="6" y="6" width="10" height="10" rx="1"/><path d="M4 13V4h9"/>',
    ticket: '<path d="M3 5h14v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M8 8h4M8 12h4"/>',
    edit: '<path d="M4 16l1-4 8-8 3 3-8 8zM12 5l3 3"/>'
  };
  const svg = k => `<svg viewBox="0 0 20 20" aria-hidden="true">${ICON[k] || ''}</svg>`;
  const PAL = ['', '#2962ff', '#089981', '#f23645', '#f0a020', '#ab47bc', '#00bcd4', '#ec407a', '#8d6e63', '#9e9e9e'];
  const FIB = [[0, '#9e9e9e'], [0.236, '#f23645'], [0.382, '#f0a020'], [0.5, '#4caf50'], [0.618, '#089981'], [0.786, '#00bcd4'], [1, '#9e9e9e'], [1.618, '#2962ff'], [2.618, '#ab47bc']];
  const FIBX = [[0, '#9e9e9e'], [0.382, '#f0a020'], [0.618, '#089981'], [1, '#9e9e9e'], [1.272, '#00bcd4'], [1.618, '#2962ff'], [2, '#ab47bc'], [2.618, '#ec407a']];
  const DASH = [[], [6, 4], [2, 3]];
  const UI = {
    'Drawing tools': 'Công cụ vẽ', Cursor: 'Con trỏ', 'Magnet mode': 'Chế độ nam châm (bám giá O/H/L/C)', 'Stay in drawing mode': 'Giữ chế độ vẽ',
    'Lock all drawings': 'Khóa tất cả hình vẽ', 'Hide all drawings': 'Ẩn tất cả hình vẽ', 'Remove all drawings': 'Xóa tất cả hình vẽ', 'Remove all drawings?': 'Xóa tất cả hình vẽ?',
    Delete: 'Xóa', Clone: 'Nhân bản', Lock: 'Khóa', Unlock: 'Mở khóa', Color: 'Màu', Width: 'Độ dày', Style: 'Kiểu nét', 'Edit text': 'Sửa chữ',
    'Use in order ticket': 'Đưa vào phiếu lệnh', Target: 'Chốt lời', Stop: 'Cắt lỗ', 'Risk/reward': 'Tỷ lệ R:R', bars: 'nến', Text: 'Chữ',
    'Click to place the first point': 'Bấm để đặt điểm đầu', 'Click to place the next point': 'Bấm để đặt điểm tiếp theo', 'Click to place it': 'Bấm vào biểu đồ để đặt',
    'Press and drag to draw': 'Nhấn giữ và kéo để vẽ', 'Type your text, then press Enter': 'Gõ chữ rồi nhấn Enter', Lines: 'Đường', Fibonacci: 'Fibonacci', Shapes: 'Hình',
    Annotation: 'Ghi chú', Positions: 'Vị thế', Measure: 'Đo', Theme: 'Theo giao diện', Solid: 'Liền', Dashed: 'Gạch', Dotted: 'Chấm'
  };
  const GNAME = { lines: 'Lines', fib: 'Fibonacci', shapes: 'Shapes', text: 'Annotation', pos: 'Positions', measure: 'Measure' };
  const XX = window.TWDrawX;                                   // extra tools (draw-x.js)
  if (XX) { Object.assign(TOOLS, XX.TOOLS); Object.assign(ICON, XX.ICON); Object.assign(UI, XX.UI); Object.assign(GNAME, XX.GNAME); GROUPS.length = 0; for (const g of XX.GROUPS) GROUPS.push(g); }
  const isTxt = k => k === 'text' || k === 'note' || !!(TOOLS[k] && TOOLS[k].txt);
  const free = k => TOOLS[k] && TOOLS[k].n === 0;
  const CUR = { cross: 'crosshair', dot: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12'%3E%3Ccircle cx='6' cy='6' r='2.5' fill='%23888'/%3E%3C/svg%3E") 6 6, crosshair`, arrow: 'default' };

  function create(o) {
    const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full */ } } };
    const vi = () => o.lang() === 'vi';
    const L = s => (vi() && UI[s]) || s;
    const tName = k => vi() ? TOOLS[k].vi : TOOLS[k].en;
    const st = Object.assign({ magnet: false, stay: false, lock: false, hide: false, cur: 'cross' }, LS.get('twbt1.drawopt', {}));
    const last = LS.get('twbt1.drawlast', {});                    // last tool used in each group
    const style = LS.get('twbt1.drawstyle', {});                  // last colour/width per tool type
    let tool = '', draft = null, sel = null, drag = null, hover = null, series = null, req = () => {}, size = { width: 0, height: 0 }, block = false, undo = [], redo = [], ed = null;
    const draws = () => o.draws() || [];
    const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
    const uid = () => Math.random().toString(36).slice(2, 9);

    /* ---------- time <-> logical index ---------- */
    function lOf(t) {
      const b = o.bars(), n = b.length, sec = o.sec(); if (!n) return null;
      if (t <= b[0].t) return (t - b[0].t) / sec;
      if (t >= b[n - 1].t) return n - 1 + (t - b[n - 1].t) / sec;
      let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b[m].t <= t) lo = m; else hi = m; }
      return lo + (t - b[lo].t) / (b[hi].t - b[lo].t);
    }
    function tOf(l) {
      const b = o.bars(), n = b.length, sec = o.sec(); if (!n) return 0;
      if (l <= 0) return Math.round(b[0].t + l * sec);
      if (l >= n - 1) return Math.round(b[n - 1].t + (l - n + 1) * sec);
      const i = Math.floor(l), f = l - i; return Math.round(b[i].t + f * (b[i + 1].t - b[i].t));
    }
    const ts = () => o.chart().timeScale();
    const X = t => { const l = lOf(t); if (l == null) return null; const x = ts().logicalToCoordinate(l); return x == null ? null : x; };
    const Y = p => { const y = series && series.priceToCoordinate(p); return y == null ? null : y; };
    function ptAt(x, y, noMag) {
      let l = ts().coordinateToLogical(x); if (l == null) return null;
      l = Math.round(l);
      let p = series.coordinateToPrice(y); if (p == null || !isFinite(p)) return null;
      const b = o.bars()[l];
      if (st.magnet && !noMag && b) { let best = p, bd = Infinity; for (const v of [b.o, b.h, b.l, b.c]) { const d = Math.abs(Y(v) - y); if (d < bd) { bd = d; best = v; } } p = best; }
      return { t: tOf(l), p: o.round(p) };
    }

    /* ---------- geometry ---------- */
    const col = d => d.c || css('--ac') || '#2962ff';
    function lineTo(x1, y1, x2, y2, mode) {          // mode: 0 segment, 1 ray (past point 2), 2 both ways
      if (!mode) return [x1, y1, x2, y2];
      const dx = x2 - x1, dy = y2 - y1, W = size.width, H = size.height, big = 4 * Math.max(W, H, 1000) / (Math.hypot(dx, dy) || 1);
      const a = mode === 2 ? [x1 - dx * big, y1 - dy * big] : [x1, y1];
      return [a[0], a[1], x2 + dx * big, y2 + dy * big];
    }
    function posGeo(d) {                                     // long/short: pts[0]=entry (t0,entry) pts[1]=(t1, target) pts[2]=(t0, stop)
      const x0 = X(d.pts[0].t), x1 = X(d.pts[1].t), yE = Y(d.pts[0].p), yT = Y(d.pts[1].p), yS = Y(d.pts[2].p);
      if ([x0, x1, yE, yT, yS].some(v => v == null)) return null;
      return { x0, x1, yE, yT, yS };
    }
    function handles(d) {
      if (TOOLS[d.type].g === 'pos') { const g = posGeo(d); if (!g) return []; return [{ x: g.x0, y: g.yE, r: 'move' }, { x: g.x0, y: g.yT, i: 1, r: 'tp' }, { x: g.x0, y: g.yS, i: 2, r: 'sl' }, { x: g.x1, y: g.yE, i: 1, r: 'end' }]; }
      if (free(d.type)) return [];
      const W = size.width;
      return d.pts.map((p, i) => {
        if (d.type === 'hline') return { x: W / 2, y: Y(p.p), i };
        if (d.type === 'vline') return { x: X(p.t), y: size.height / 2, i };
        return { x: X(p.t), y: Y(p.p), i };
      }).filter(h => h.x != null && h.y != null);
    }
    function segDist(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let u = L2 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy)); }
    function hit(d, x, y) {
      if (TOOLS[d.type] && TOOLS[d.type].x) return XX.hit(d, x, y, 6);
      const P = d.pts.map(p => [X(p.t), Y(p.p)]), tol = 6, k = d.type;
      if (P.some(q => (k !== 'hline' && q[0] == null) || (k !== 'vline' && q[1] == null))) return false;
      const near = (a, b, m) => { const s = lineTo(a[0], a[1], b[0], b[1], m); return segDist(x, y, s[0], s[1], s[2], s[3]) <= tol; };
      const inBox = (a, b, pad) => x >= Math.min(a[0], b[0]) - pad && x <= Math.max(a[0], b[0]) + pad && y >= Math.min(a[1], b[1]) - pad && y <= Math.max(a[1], b[1]) + pad;
      switch (k) {
        case 'trend': case 'arrow': return near(P[0], P[1], 0);
        case 'ray': return near(P[0], P[1], 1);
        case 'ext': return near(P[0], P[1], 2);
        case 'hline': return Math.abs(y - P[0][1]) <= tol;
        case 'hray': return x >= P[0][0] - tol && Math.abs(y - P[0][1]) <= tol;
        case 'vline': return Math.abs(x - P[0][0]) <= tol;
        case 'cross': return Math.abs(x - P[0][0]) <= tol || Math.abs(y - P[0][1]) <= tol;
        case 'channel': { if (P.length < 3) return near(P[0], P[1], 0); const off = P[2][1] - (P[0][1] + (P[1][1] - P[0][1]) * ((P[2][0] - P[0][0]) / ((P[1][0] - P[0][0]) || 1)));
          const a = P[0], b = P[1], a2 = [a[0], a[1] + off], b2 = [b[0], b[1] + off];
          if (near(a, b, 0) || near(a2, b2, 0)) return true;
          if (x < Math.min(a[0], b[0]) || x > Math.max(a[0], b[0])) return false;
          const yy = a[1] + (b[1] - a[1]) * ((x - a[0]) / ((b[0] - a[0]) || 1)); return (y - yy) * (y - yy - off) <= 0; }
        case 'fib': case 'fibext': { const lv = fibLevels(d); if (!lv) return false; const x1 = Math.min(...lv.xs), x2 = Math.max(...lv.xs) + (d.ext ? size.width : 0);
          if (near(P[0], P[1], 0) || (P[2] && near(P[1], P[2], 0))) return true;
          return x >= x1 - tol && x <= x2 + tol && lv.ys.some(v => Math.abs(y - v[0]) <= tol); }
        case 'rect': case 'prange': case 'drange': case 'measure': {
          if (k === 'prange') return inBox([P[0][0], P[0][1]], [P[1][0], P[1][1]], 3);
          return inBox(P[0], P[1], 3); }
        case 'ellipse': { const cx = (P[0][0] + P[1][0]) / 2, cy = (P[0][1] + P[1][1]) / 2, rx = Math.abs(P[1][0] - P[0][0]) / 2 + tol, ry = Math.abs(P[1][1] - P[0][1]) / 2 + tol; return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1; }
        case 'brush': for (let i = 1; i < P.length; i++) if (segDist(x, y, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]) <= tol) return true; return false;
        case 'text': case 'note': { const b = d._box; return !!b && x >= b[0] - 3 && x <= b[2] + 3 && y >= b[1] - 3 && y <= b[3] + 3; }
        case 'long': case 'short': { const g = posGeo(d); if (!g) return false; return x >= Math.min(g.x0, g.x1) - tol && x <= Math.max(g.x0, g.x1) + tol && y >= Math.min(g.yT, g.yS) - tol && y <= Math.max(g.yT, g.yS) + tol; }
      }
      return false;
    }
    function fibLevels(d) {
      const P = d.pts; if (P.length < 2) return null;
      const xs = P.map(p => X(p.t)); if (xs.some(v => v == null)) return null;
      const out = [];
      if (d.type === 'fib') { const a = P[0].p, b = P[1].p; for (const [k, c] of FIB) { const p = b + (a - b) * k; out.push([Y(p), k, p, c]); } }
      else { if (P.length < 3) return { xs, ys: [] }; const a = P[0].p, b = P[1].p, c3 = P[2].p; for (const [k, c] of FIBX) { const p = c3 + (b - a) * k; out.push([Y(p), k, p, c]); } }
      return { xs: d.type === 'fibext' && P.length > 2 ? [xs[2], xs[2] + Math.max(40, Math.abs(xs[1] - xs[0]))] : xs, ys: out.filter(v => v[0] != null) };
    }

    /* ---------- painting ---------- */
    const alpha = (c, a) => { if (c[0] === '#' && c.length === 7) { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; } return c; };
    function label(ctx, txt, x, y, bg, fg, align) {
      ctx.font = '12px ' + o.font(); const w = ctx.measureText(txt).width + 12, h = 20;
      let lx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; lx = Math.max(2, Math.min(size.width - w - 2, lx));
      ctx.fillStyle = bg; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx, y - h / 2, w, h, 4); else ctx.rect(lx, y - h / 2, w, h); ctx.fill();
      ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, lx + 6, y + 0.5);
    }
    function paint(ctx, d, isSel) {
      const k = d.type, c = col(d), w = d.w || 2;
      const P = d.pts.map(p => [X(p.t), Y(p.p)]);
      ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = w; ctx.setLineDash(DASH[d.s || 0] || []); ctx.lineCap = 'round';
      const seg = s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); };
      const ok = i => P[i] && P[i][0] != null && P[i][1] != null;
      if (TOOLS[k] && TOOLS[k].x) XX.paint({ ctx, P, d, c, w, W: size.width, H: size.height, alpha, label: (t, x, y, bg, fg, al) => label(ctx, t, x, y, bg, fg, al), fmt: o.fmt, pct, L, X, Y, lOf, tOf, bars: o.bars, xOfL: l => ts().logicalToCoordinate(l), font: o.font(), contrast, sel, hover });
      else switch (k) {
        case 'trend': case 'ray': case 'ext': case 'arrow':
          if (!ok(0) || !ok(1)) break;
          seg(lineTo(P[0][0], P[0][1], P[1][0], P[1][1], k === 'ray' ? 1 : k === 'ext' ? 2 : 0));
          if (k === 'arrow') { const a = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), L2 = 8 + 2 * w; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(P[1][0], P[1][1]); ctx.lineTo(P[1][0] - L2 * Math.cos(a - 0.45), P[1][1] - L2 * Math.sin(a - 0.45)); ctx.lineTo(P[1][0] - L2 * Math.cos(a + 0.45), P[1][1] - L2 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); }
          if (k === 'trend' && isSel && d.pts.length === 2) { const dp = d.pts[1].p - d.pts[0].p, bars = Math.round((lOf(d.pts[1].t) - lOf(d.pts[0].t))); label(ctx, `${dp >= 0 ? '+' : ''}${o.fmt(dp)} (${pct(dp / d.pts[0].p)}) · ${bars} ${L('bars')}`, P[1][0], P[1][1] + (dp >= 0 ? -16 : 16), alpha('#000000', 0.7), '#fff'); }
          break;
        case 'hline': if (P[0][1] != null) seg([0, P[0][1], size.width, P[0][1]]); break;
        case 'hray': if (ok(0)) seg([P[0][0], P[0][1], size.width, P[0][1]]); break;
        case 'vline': if (P[0][0] != null) seg([P[0][0], 0, P[0][0], size.height]); break;
        case 'cross': if (ok(0)) { seg([0, P[0][1], size.width, P[0][1]]); seg([P[0][0], 0, P[0][0], size.height]); } break;
        case 'channel': {
          if (!ok(0) || !ok(1)) break;
          seg([P[0][0], P[0][1], P[1][0], P[1][1]]);
          if (!ok(2)) break;
          const off = P[2][1] - (P[0][1] + (P[1][1] - P[0][1]) * ((P[2][0] - P[0][0]) / ((P[1][0] - P[0][0]) || 1)));
          seg([P[0][0], P[0][1] + off, P[1][0], P[1][1] + off]);
          ctx.fillStyle = alpha(c, 0.12); ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); ctx.lineTo(P[1][0], P[1][1] + off); ctx.lineTo(P[0][0], P[0][1] + off); ctx.closePath(); ctx.fill();
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1; seg([P[0][0], P[0][1] + off / 2, P[1][0], P[1][1] + off / 2]);
          break;
        }
        case 'fib': case 'fibext': {
          const lv = fibLevels(d); if (!lv) break;
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.strokeStyle = alpha('#9e9e9e', 0.8);
          if (ok(0) && ok(1)) seg([P[0][0], P[0][1], P[1][0], P[1][1]]);
          if (k === 'fibext' && ok(1) && ok(2)) seg([P[1][0], P[1][1], P[2][0], P[2][1]]);
          ctx.setLineDash([]);
          const x1 = Math.min(...lv.xs), x2 = Math.max(...lv.xs);
          for (let i = 0; i < lv.ys.length; i++) {
            const [y, lvl, p, lc] = lv.ys[i], cc = d.c || lc;
            if (i > 0) { const y0 = lv.ys[i - 1][0]; ctx.fillStyle = alpha(cc, 0.08); ctx.fillRect(x1, Math.min(y, y0), x2 - x1, Math.abs(y - y0)); }
            ctx.strokeStyle = cc; ctx.lineWidth = 1; seg([x1, y, x2, y]);
            ctx.fillStyle = cc; ctx.font = '11px ' + o.font(); ctx.textBaseline = 'bottom'; ctx.textAlign = 'right';
            ctx.fillText(`${lvl} (${o.fmt(p)})`, x1 - 4, y + 6);
          }
          break;
        }
        case 'rect': case 'ellipse': {
          if (!ok(0) || !ok(1)) break;
          ctx.fillStyle = alpha(c, 0.15);
          if (k === 'rect') { const x = Math.min(P[0][0], P[1][0]), y = Math.min(P[0][1], P[1][1]), ww = Math.abs(P[1][0] - P[0][0]), hh = Math.abs(P[1][1] - P[0][1]); ctx.fillRect(x, y, ww, hh); ctx.strokeRect(x, y, ww, hh); }
          else { ctx.beginPath(); ctx.ellipse((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, Math.abs(P[1][0] - P[0][0]) / 2, Math.abs(P[1][1] - P[0][1]) / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          break;
        }
        case 'brush': { const Q = P.filter(q => q[0] != null && q[1] != null); if (Q.length < 2) break; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); for (const q of Q) ctx.lineTo(q[0], q[1]); ctx.stroke(); break; }
        case 'text': case 'note': {
          if (!ok(0)) break;
          const fs = d.fs || 14, txt = d.text || L('Text'); ctx.font = `${k === 'note' ? 12 : fs}px ` + o.font(); ctx.setLineDash([]);
          const lines = String(txt).split('\n'), lh = (k === 'note' ? 12 : fs) * 1.3, tw = Math.max(...lines.map(s => ctx.measureText(s).width));
          let bx = P[0][0], by = P[0][1];
          if (k === 'note') { const pad = 6, bw = tw + pad * 2, bh = lh * lines.length + pad * 2; bx = P[0][0] - bw / 2; by = P[0][1] - bh - 10;
            ctx.fillStyle = c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 5); else ctx.rect(bx, by, bw, bh); ctx.fill();
            ctx.beginPath(); ctx.moveTo(P[0][0] - 5, by + bh); ctx.lineTo(P[0][0] + 5, by + bh); ctx.lineTo(P[0][0], P[0][1]); ctx.fill();
            ctx.fillStyle = contrast(c); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; lines.forEach((s, i) => ctx.fillText(s, bx + pad, by + pad + i * lh)); d._box = [bx, by, bx + bw, P[0][1]]; }
          else { ctx.textBaseline = 'top'; ctx.textAlign = 'left'; lines.forEach((s, i) => ctx.fillText(s, bx, by + i * lh)); d._box = [bx, by, bx + tw, by + lh * lines.length];
            if (isSel) { ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(d._box[0] - 3, d._box[1] - 3, tw + 6, lh * lines.length + 6); } }
          break;
        }
        case 'long': case 'short': {
          const g = posGeo(d); if (!g) break;
          const xl = Math.min(g.x0, g.x1), xr = Math.max(g.x0, g.x1), up = '#089981', dn = '#f23645';
          ctx.setLineDash([]);
          ctx.fillStyle = alpha(up, 0.22); ctx.fillRect(xl, Math.min(g.yE, g.yT), xr - xl, Math.abs(g.yT - g.yE));
          ctx.fillStyle = alpha(dn, 0.22); ctx.fillRect(xl, Math.min(g.yE, g.yS), xr - xl, Math.abs(g.yS - g.yE));
          ctx.strokeStyle = alpha('#9e9e9e', 0.9); ctx.lineWidth = 1; seg([xl, g.yE, xr, g.yE]);
          const e = d.pts[0].p, tp = d.pts[1].p, sl = d.pts[2].p, rr = Math.abs(sl - e) ? Math.abs(tp - e) / Math.abs(sl - e) : 0, cx = (xl + xr) / 2;
          const res = posResult(d);
          if (res) { ctx.fillStyle = alpha(res.win ? up : dn, 0.35); const yy = Y(res.px); if (yy != null && res.x != null) { ctx.fillRect(xl, Math.min(g.yE, yy), Math.max(0, Math.min(res.x, xr) - xl), Math.abs(yy - g.yE)); } }
          if (isSel || hover === d) {
            label(ctx, `${L('Target')}: ${o.fmt(tp)} (${pct((tp - e) / e)})`, cx, g.yT + (g.yT < g.yE ? -12 : 12), up, '#fff');
            label(ctx, `${L('Stop')}: ${o.fmt(sl)} (${pct((sl - e) / e)})`, cx, g.yS + (g.yS > g.yE ? 12 : -12), dn, '#fff');
          }
          label(ctx, `${k === 'long' ? 'Long' : 'Short'} · R:R ${rr.toFixed(2)}${res ? (res.win ? ' · ✓' : ' · ✗') : ''}`, cx, g.yE + (k === 'long' ? 13 : -13), alpha('#3a3a3a', 0.9), '#fff');
          break;
        }
        case 'prange': case 'drange': case 'measure': {
          if (!ok(0) || !ok(1)) break;
          const dp = d.pts[1].p - d.pts[0].p, upc = '#2962ff', dnc = '#f23645', cc = k === 'drange' ? upc : dp >= 0 ? upc : dnc;
          const x = Math.min(P[0][0], P[1][0]), y = Math.min(P[0][1], P[1][1]), ww = Math.abs(P[1][0] - P[0][0]), hh = Math.abs(P[1][1] - P[0][1]);
          ctx.fillStyle = alpha(cc, 0.18); ctx.setLineDash([]);
          const bars = Math.round(lOf(d.pts[1].t) - lOf(d.pts[0].t)), dur = dTxt(Math.abs(d.pts[1].t - d.pts[0].t));
          if (k === 'prange') { ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = cc; ctx.lineWidth = 1; seg([x, P[0][1], x + ww, P[0][1]]); seg([x, P[1][1], x + ww, P[1][1]]); arrowV(ctx, x + ww / 2, P[0][1], P[1][1], cc);
            label(ctx, `${dp >= 0 ? '+' : ''}${o.fmt(dp)} (${pct(dp / d.pts[0].p)})`, x + ww / 2, P[1][1] + (dp >= 0 ? -14 : 14), cc, '#fff'); }
          else if (k === 'drange') { ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = cc; ctx.lineWidth = 1; seg([P[0][0], y, P[0][0], y + hh]); seg([P[1][0], y, P[1][0], y + hh]); arrowH(ctx, P[0][0], P[1][0], y + hh / 2, cc);
            label(ctx, `${bars} ${L('bars')}, ${dur}`, x + ww / 2, y + hh + 14, cc, '#fff'); }
          else { ctx.fillRect(x, y, ww, hh); arrowV(ctx, (P[0][0] + P[1][0]) / 2, P[0][1], P[1][1], cc); arrowH(ctx, P[0][0], P[1][0], (P[0][1] + P[1][1]) / 2, cc);
            label(ctx, `${dp >= 0 ? '+' : ''}${o.fmt(dp)} (${pct(dp / d.pts[0].p)}) · ${bars} ${L('bars')}, ${dur}`, x + ww / 2, dp >= 0 ? y - 14 : y + hh + 14, cc, '#fff'); }
          break;
        }
      }
      ctx.restore();
      if (isSel || (hover === d && !drag)) for (const h of handles(d)) { ctx.beginPath(); ctx.arc(h.x, h.y, isSel ? 5 : 4, 0, Math.PI * 2); ctx.fillStyle = css('--bg') || '#000'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = TOOLS[k].g === 'pos' ? '#9e9e9e' : col(d); ctx.setLineDash([]); ctx.stroke(); }
    }
    function arrowV(ctx, x, y1, y2, c) { ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); const s = y2 > y1 ? -1 : 1; ctx.beginPath(); ctx.moveTo(x, y2); ctx.lineTo(x - 4, y2 + 6 * s); ctx.lineTo(x + 4, y2 + 6 * s); ctx.closePath(); ctx.fill(); }
    function arrowH(ctx, x1, x2, y, c) { ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); const s = x2 > x1 ? -1 : 1; ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 + 6 * s, y - 4); ctx.lineTo(x2 + 6 * s, y + 4); ctx.closePath(); ctx.fill(); }
    const pct = v => (v >= 0 ? '+' : '') + (v * 100).toFixed(2) + '%';
    function dTxt(s) { const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.round(s % 3600 / 60); return d ? `${d}d${h ? ' ' + h + 'h' : ''}` : h ? `${h}h${m ? ' ' + m + 'm' : ''}` : `${m}m`; }
    function contrast(c) { if (c[0] !== '#' || c.length !== 7) return '#fff'; const n = parseInt(c.slice(1), 16), l = 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); return l > 160 ? '#000' : '#fff'; }
    /* Where a long/short box would have ended on the bars already replayed (never looks past the current bar). */
    function posResult(d) {
      const b = o.bars(), L0 = d.type === 'long', e = d.pts[0].p, tp = d.pts[1].p, sl = d.pts[2].p, t0 = d.pts[0].t, t1 = d.pts[1].t;
      const i0 = Math.ceil(lOf(t0) + 1e-9); if (i0 == null || !isFinite(i0)) return null;
      for (let i = Math.max(0, i0 + 1); i < b.length && b[i].t <= t1; i++) {
        const x = b[i], hitS = L0 ? x.l <= sl : x.h >= sl, hitT = L0 ? x.h >= tp : x.l <= tp;
        if (hitS) return { win: false, px: sl, x: ts().logicalToCoordinate(i) };
        if (hitT) return { win: true, px: tp, x: ts().logicalToCoordinate(i) };
      }
      return null;
    }

    /* ---------- the series primitive ---------- */
    const axisP = [], axisT = [];
    const prim = {
      attached(p) { req = p.requestUpdate; },
      detached() { req = () => {}; },
      updateAllViews() {
        axisP.length = 0; axisT.length = 0;
        if (st.hide) return;
        const list = draws().concat(draft ? [draft] : []);
        for (const d of list) {
          const c = col(d), on = d === sel || d === draft;
          if (d.type === 'hline' || d.type === 'hray' || d.type === 'cross' || d.type === 'note' || on) for (const p of (TOOLS[d.type].g === 'pos' ? d.pts : d.type === 'vline' || d.type === 'drange' || free(d.type) ? [] : d.pts)) axisP.push({ p: p.p, c: TOOLS[d.type].g === 'pos' ? '#5d606b' : c });
          if (d.type === 'vline' || d.type === 'cross' || (on && d.type !== 'hline' && !free(d.type))) for (const p of d.pts.slice(0, TOOLS[d.type].g === 'pos' ? 2 : 3)) axisT.push({ t: p.t, c: TOOLS[d.type].g === 'pos' ? '#5d606b' : c });
        }
      },
      paneViews() { return [pane]; },
      priceAxisViews() { return axisP.map(a => ({ coordinate: () => Y(a.p) ?? -100, text: () => o.fmt(a.p), textColor: () => contrast(a.c), backColor: () => a.c, visible: () => true, tickVisible: () => true })); },
      timeAxisViews() { return axisT.map(a => ({ coordinate: () => X(a.t) ?? -100, text: () => o.tfmt(a.t), textColor: () => contrast(a.c), backColor: () => a.c, visible: () => true, tickVisible: () => true })); },
      hitTest() { return null; }
    };
    const pane = { zOrder: () => 'top', renderer: () => ({ draw(target) { target.useMediaCoordinateSpace(({ context: ctx, mediaSize }) => { size = mediaSize; if (st.hide) return; for (const d of draws()) paint(ctx, d, d === sel); if (draft) paint(ctx, draft, true); }); } }) };

    function attach(s) { if (series) { try { series.detachPrimitive(prim); } catch (e) { /* gone */ } } series = s; s.attachPrimitive(prim); }
    function refresh() { if (sel && !draws().includes(sel)) sel = null; syncBar(); req(); }

    /* ---------- edit history ---------- */
    const snap = () => JSON.stringify(draws().map(clean));
    const clean = d => { const c = Object.assign({}, d); delete c._box; return c; };
    function before() { undo.push(snap()); if (undo.length > 60) undo.shift(); redo = []; }
    function restore(json) { const a = o.draws(); if (!a) return; a.length = 0; for (const d of JSON.parse(json)) a.push(d); sel = null; changed(); }
    function changed() { syncBar(); req(); o.save(); toolbarState(); }

    /* ---------- pointer handling ---------- */
    const el = o.el;
    const posOf = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const inPane = p => p.x >= 0 && p.x <= size.width && p.y >= 0 && p.y <= size.height;
    function topHit(x, y) {
      if (st.hide) return null;
      if (sel) for (const h of handles(sel)) if (Math.hypot(h.x - x, h.y - y) <= 7) return { d: sel, h };
      const a = draws(); for (let i = a.length - 1; i >= 0; i--) if (hit(a[i], x, y)) return { d: a[i], h: null };
      return null;
    }
    function lockChart(on) { block = on; o.chart().applyOptions({ handleScroll: !on, handleScale: !on }); }
    function newDraw(type, p) {
      const s0 = style[type] || {};
      const d = { id: uid(), type, pts: [], c: s0.c || '', w: s0.w || (type === 'brush' ? 2 : TOOLS[type].g === 'fib' ? 1 : 2), s: s0.s || 0 };
      if (TOOLS[type].g === 'pos') {
        const b = o.bars(), n = b.length, l0 = lOf(p.t), from = Math.max(0, n - 60); let hi = -Infinity, lo = Infinity;
        for (let i = from; i < n; i++) { hi = Math.max(hi, b[i].h); lo = Math.min(lo, b[i].l); }
        const r = isFinite(hi - lo) && hi > lo ? (hi - lo) * 0.25 : p.p * 0.01, L0 = type === 'long';
        d.pts = [{ t: p.t, p: p.p }, { t: tOf(l0 + 24), p: o.round(p.p + (L0 ? 2 : -2) * r) }, { t: p.t, p: o.round(p.p + (L0 ? -1 : 1) * r) }];
        return d;
      }
      d.pts.push(p);
      if (isTxt(type)) d.text = '';
      return d;
    }
    function commit(d) {
      if (TOOLS[d.type].act === 'zoom') { const a = lOf(d.pts[0].t), b = lOf(d.pts[1].t); draft = null; if (a != null && b != null && Math.abs(b - a) >= 2) ts().setVisibleLogicalRange({ from: Math.min(a, b), to: Math.max(a, b) }); setTool(''); req(); return; }
      before(); draws().push(d); draft = null; sel = d;
      if (!st.stay || TOOLS[d.type].g === 'pos' || isTxt(d.type)) setTool('');
      else o.hint(L(TOOLS[tool] && TOOLS[tool].n ? 'Click to place the first point' : 'Press and drag to draw'));
      changed();
      if (isTxt(d.type)) editText(d, true);
    }
    function onDown(e) {
      if (e.button != null && e.button !== 0) return;
      if (ed) { finishEdit(); }
      const p = posOf(e); if (!inPane(p) || !o.ready()) return;
      if (tool) {
        e.stopPropagation(); e.preventDefault(); lockChart(true); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        const def = TOOLS[tool];
        if (def.act === 'erase') { const h = topHit(p.x, p.y); if (h) { sel = h.d; del(); } return; }
        const q = ptAt(p.x, p.y); if (!q) return;
        if (def.n === 0) { draft = newDraw(tool, q); drag = { brush: true }; req(); return; }
        if (!draft) {
          const d = newDraw(tool, q);
          if (def.n === 1) { commit(d); drag = { done: true }; return; }
          d.pts.push(Object.assign({}, q)); draft = d; drag = { place: true, x: p.x, y: p.y }; o.hint(L('Click to place the next point')); req(); return;
        }
        if (def.multi && draft.pts.length >= 3) { const pv = draft.pts[draft.pts.length - 2], px = X(pv.t), py = Y(pv.p); if (px != null && py != null && Math.hypot(px - p.x, py - p.y) < 8) { draft.pts.pop(); const d = draft; draft = null; commit(d); drag = { done: true }; return; } }
        draft.pts[draft.pts.length - 1] = q;
        if (draft.pts.length >= Math.min(def.n, 60)) { const d = draft; draft = null; commit(d); drag = { done: true }; return; }
        draft.pts.push(Object.assign({}, q)); drag = { place: true, x: p.x, y: p.y }; req(); return;
      }
      const h = topHit(p.x, p.y);
      if (!h) { if (sel) { sel = null; syncBar(); req(); } return; }
      e.stopPropagation(); e.preventDefault();
      sel = h.d; syncBar();
      if (h.d.lock || st.lock) { req(); return; }
      lockChart(true); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      drag = { d: h.d, h: h.h, x: p.x, y: p.y, orig: JSON.parse(JSON.stringify(h.d.pts)), l0: ts().coordinateToLogical(p.x), p0: series.coordinateToPrice(p.y), moved: false };
      req();
    }
    function onMove(e) {
      const p = posOf(e);
      if (tool && draft && free(draft.type) && drag && drag.brush) { const q = ptAt(p.x, p.y, true); if (q) { const lst = draft.pts[draft.pts.length - 1]; if (!lst || Math.hypot((X(lst.t) || 0) - p.x, (Y(lst.p) || 0) - p.y) > 3) draft.pts.push({ t: q.t, p: series.coordinateToPrice(p.y) }); if (draft.pts.length > 500) draft.pts.splice(1, 1); req(); } return; }
      if (tool && draft) { const q = ptAt(p.x, p.y); if (q) { draft.pts[draft.pts.length - 1] = q; req(); } return; }
      if (drag && drag.d) {
        if (!drag.moved && Math.hypot(p.x - drag.x, p.y - drag.y) < 3) return;
        if (!drag.moved) { before(); drag.moved = true; }
        const d = drag.d, q = ptAt(p.x, p.y);
        if (drag.h && drag.h.r) {                   // long/short handles
          const nl = Math.round(ts().coordinateToLogical(p.x)), np = o.round(series.coordinateToPrice(p.y));
          if (drag.h.r === 'tp') d.pts[1].p = np; else if (drag.h.r === 'sl') d.pts[2].p = np;
          else if (drag.h.r === 'end') { if (nl > lOf(d.pts[0].t)) d.pts[1].t = tOf(nl); }
          else moveAll(d, p);
        } else if (drag.h) { if (q) { const i = drag.h.i; if (d.type === 'hline') d.pts[i].p = q.p; else if (d.type === 'vline') d.pts[i].t = q.t; else d.pts[i] = q; } }
        else moveAll(d, p);
        req(); return;
      }
      if (!tool && !block) {
        const h = inPane(p) && !st.hide ? topHit(p.x, p.y) : null, nd = h ? h.d : null;
        el.style.cursor = h ? (h.h ? 'pointer' : 'move') : baseCur();
        if (nd !== hover) { hover = nd; req(); }
      }
    }
    function moveAll(d, p) {
      const dl = Math.round(ts().coordinateToLogical(p.x) - drag.l0), dp = series.coordinateToPrice(p.y) - drag.p0;
      d.pts = drag.orig.map(q => ({ t: d.type === 'hline' ? q.t : tOf(lOf(q.t) + dl), p: d.type === 'vline' ? q.p : o.round(q.p + dp) }));
    }
    function onUp(e) {
      try { el.releasePointerCapture(e.pointerId); } catch (x) { /* fine */ }
      if (draft && drag && drag.brush) { const d = draft; draft = null; drag = null; if (d.pts.length > 1) commit(d); else req(); lockChart(!!tool); return; }
      if (draft && drag && drag.place) { const p = posOf(e); if (Math.hypot(p.x - drag.x, p.y - drag.y) > 8) { const q = ptAt(p.x, p.y); if (q) draft.pts[draft.pts.length - 1] = q; if (draft.pts.length >= TOOLS[draft.type].n) { const d = draft; draft = null; commit(d); } else { draft.pts.push(Object.assign({}, draft.pts[draft.pts.length - 1])); req(); } } }
      if (drag && drag.d) { if (drag.moved) { remember(drag.d); changed(); } }
      drag = null;
      lockChart(!!tool);
    }
    for (const [ev, fn] of [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp]]) el.addEventListener(ev, fn, true);
    for (const ev of ['mousedown', 'touchstart']) el.addEventListener(ev, e => { if (block || tool) e.stopPropagation(); }, true);
    el.addEventListener('dblclick', e => { const p = posOf(e), h = topHit(p.x, p.y); if (h && isTxt(h.d.type)) { e.stopPropagation(); editText(h.d); } }, true);

    /* ---------- text editing ---------- */
    function editText(d, fresh) {
      finishEdit(); sel = d; syncBar();
      const box = document.createElement('textarea'), x = X(d.pts[0].t) || 20, y = Y(d.pts[0].p) || 20;
      box.className = 'dtx'; box.value = d.text || ''; box.placeholder = L('Type your text, then press Enter'); box.rows = 2;
      box.style.left = Math.max(4, Math.min(size.width - 230, x)) + 'px'; box.style.top = Math.max(4, d.type === 'note' ? y - 70 : y) + 'px';
      o.el.parentElement.appendChild(box); setTimeout(() => box.focus(), 0);
      ed = { box, d, fresh, prev: d.text };
      box.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); finishEdit(); } else if (ev.key === 'Escape') { ev.preventDefault(); finishEdit(true); } };
      box.oninput = () => { d.text = box.value; req(); };
      box.onblur = () => setTimeout(() => { if (ed && ed.box === box) finishEdit(); }, 120);
    }
    function finishEdit(cancel) {
      if (!ed) return; const { box, d, fresh, prev } = ed; ed = null; box.remove();
      if (cancel) d.text = prev; else d.text = box.value;
      if (!String(d.text || '').trim()) { if (fresh || cancel) { const a = draws(), i = a.indexOf(d); if (i >= 0) a.splice(i, 1); sel = null; } else d.text = prev; }
      changed();
    }

    /* ---------- floating toolbar for the selected drawing ---------- */
    const bar = document.createElement('div'); bar.className = 'dfb'; bar.hidden = true; o.el.parentElement.appendChild(bar);
    function syncBar() {
      if (!sel || drag && drag.moved) { bar.hidden = true; return; }
      const d = sel, pos = TOOLS[d.type].g === 'pos', txt = isTxt(d.type), fib = TOOLS[d.type].g === 'fib';
      bar.innerHTML = `<span class="dfn">${tName(d.type)}</span>` +
        (pos ? `<button data-a="ticket" title="${L('Use in order ticket')}">${svg('ticket')}<span>${L('Use in order ticket')}</span></button>` : '') +
        `<button data-a="color" title="${L('Color')}"><i class="sw" style="background:${d.c || 'var(--ac)'}"></i></button>` +
        (!pos && !txt ? `<select data-a="w" title="${L('Width')}">${[1, 2, 3, 4].map(n => `<option value="${n}"${(d.w || 2) === n ? ' selected' : ''}>${n}px</option>`).join('')}</select>` : '') +
        (!pos && !txt && !fib ? `<select data-a="s" title="${L('Style')}">${['Solid', 'Dashed', 'Dotted'].map((n, i) => `<option value="${i}"${(d.s || 0) === i ? ' selected' : ''}>${L(n)}</option>`).join('')}</select>` : '') +
        (d.type === 'text' || TOOLS[d.type].txt ? `<select data-a="fs">${[11, 12, 14, 16, 20, 24, 28, 36].map(n => `<option value="${n}"${(d.fs || 14) === n ? ' selected' : ''}>${n}</option>`).join('')}</select>` : '') +
        (txt ? `<button data-a="edit" title="${L('Edit text')}">${svg('edit')}</button>` : '') +
        `<button data-a="clone" title="${L('Clone')}">${svg('clone')}</button>` +
        `<button data-a="lock" title="${d.lock ? L('Unlock') : L('Lock')}" aria-pressed="${!!d.lock}">${svg(d.lock ? 'lock' : 'unlock')}</button>` +
        `<button data-a="del" title="${L('Delete')} (Del)">${svg('trash')}</button>` +
        `<div class="dpal" hidden>${PAL.map(c => `<button data-c="${c}" title="${c || L('Theme')}" style="background:${c || 'var(--ac)'}"></button>`).join('')}</div>`;
      bar.hidden = false;
    }
    function remember(d) { style[d.type] = { c: d.c, w: d.w, s: d.s }; LS.set('twbt1.drawstyle', style); }
    bar.addEventListener('pointerdown', e => e.stopPropagation());
    bar.onclick = e => {
      const b = e.target.closest('button'); if (!b || !sel) return; const d = sel;
      if (b.dataset.c != null) { before(); d.c = b.dataset.c; remember(d); changed(); return; }
      const a = b.dataset.a;
      if (a === 'color') { const p = bar.querySelector('.dpal'); p.hidden = !p.hidden; return; }
      if (a === 'del') { del(); return; }
      if (a === 'clone') { before(); const c = JSON.parse(JSON.stringify(clean(d))); c.id = uid(); const l = 4; c.pts = c.pts.map(q => ({ t: tOf(lOf(q.t) + l), p: q.p })); draws().push(c); sel = c; changed(); return; }
      if (a === 'lock') { before(); d.lock = !d.lock; changed(); return; }
      if (a === 'edit') { editText(d); return; }
      if (a === 'ticket') { o.toTicket({ side: d.type === 'long' ? 'long' : 'short', entry: d.pts[0].p, tp: d.pts[1].p, sl: d.pts[2].p }); }
    };
    bar.onchange = e => { const s = e.target; if (!sel) return; before(); const v = +s.value; if (s.dataset.a === 'w') sel.w = v; else if (s.dataset.a === 's') sel.s = v; else if (s.dataset.a === 'fs') sel.fs = v; remember(sel); changed(); };
    function del() { if (!sel) return; before(); const a = draws(), i = a.indexOf(sel); if (i >= 0) a.splice(i, 1); sel = null; hover = null; changed(); }

    /* ---------- left toolbar ---------- */
    const nav = o.nav;
    function buildNav() {
      const gb = (g, list) => { const cur = last[g] && list.includes(last[g]) ? last[g] : list[0];
        return `<div class="dg" data-g="${g}"><button class="dtb" data-tool="${cur}" title="${tName(cur)}${TOOLS[cur].key ? ' (Alt+' + TOOLS[cur].key + ')' : ''}">${svg(cur)}</button>` +
          (list.length > 1 ? `<button class="dmore" data-more="${g}" title="${L(GNAME[g])}" aria-label="${L(GNAME[g])}"><svg viewBox="0 0 6 6"><path d="M6 0v6H0z"/></svg></button>` : '') + '</div>'; };
      const curG = GROUPS[0] && GROUPS[0][0] === 'cursor';
      nav.innerHTML = (curG ? '' : `<button class="dtb" data-tool="" title="${L('Cursor')} (Esc)">${svg('cursor')}</button><hr>`) + GROUPS.map(([g, l]) => gb(g, l)).join('') +
        (TOOLS.zoom ? `<hr><button class="dtb" data-tool="measure" title="${tName('measure')}">${svg('measure')}</button><button class="dtb" data-tool="zoom" title="${tName('zoom')}">${svg('zoom')}</button><button class="dtb" data-act="zoomout" title="${L('Zoom out')}">${svg('zoomout')}</button>` : '') +
        `<hr><button class="dtb" data-opt="magnet" title="${L('Magnet mode')}">${svg('magnet')}</button>` +
        `<button class="dtb" data-opt="stay" title="${L('Stay in drawing mode')}">${svg('stay')}</button>` +
        `<button class="dtb" data-opt="lock" title="${L('Lock all drawings')}">${svg('lock')}</button>` +
        `<button class="dtb" data-opt="hide" title="${L('Hide all drawings')}">${svg('eye')}</button>` +
        `<button class="dtb" data-act="clear" title="${L('Remove all drawings')}">${svg('trash')}</button>`;
      toolbarState();
    }
    function toolbarState() {
      for (const b of nav.querySelectorAll('[data-tool]')) { const t = b.dataset.tool, cm = TOOLS[t] && TOOLS[t].cur; b.setAttribute('aria-pressed', cm ? !tool && st.cur === cm : t === tool); }
      for (const b of nav.querySelectorAll('[data-opt]')) b.setAttribute('aria-pressed', !!st[b.dataset.opt]);
      const h = nav.querySelector('[data-opt=hide]'); if (h) h.innerHTML = svg(st.hide ? 'eyeoff' : 'eye');
      o.undoState(undo.length > 0, redo.length > 0);
    }
    function closeFly() { const f = document.querySelector('.dfly'); if (f) f.remove(); }
    function openFly(g, btn) {
      closeFly(); const list = GROUPS.find(x => x[0] === g)[1], r = btn.closest('.dg').getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'dfly'; f.setAttribute('role', 'menu');
      f.innerHTML = `<div class="dfh">${L(GNAME[g])}</div>` + list.map(k => `<button data-tool="${k}" role="menuitem">${svg(k)}<span>${tName(k)}</span>${TOOLS[k].key ? `<kbd>Alt+${TOOLS[k].key}</kbd>` : ''}</button>`).join('');
      if (window.innerWidth <= 860) { f.style.left = Math.max(8, Math.min(window.innerWidth - 250, r.left)) + 'px'; f.style.top = (r.bottom + 6) + 'px'; } else { f.style.left = (r.right + 6) + 'px'; f.style.top = Math.max(8, Math.min(window.innerHeight - 40 - list.length * 34, r.top)) + 'px'; }
      document.body.appendChild(f);
      f.onclick = e => { const b = e.target.closest('[data-tool]'); if (!b) return; last[g] = b.dataset.tool; LS.set('twbt1.drawlast', last); closeFly(); buildNav(); setTool(b.dataset.tool); };
      setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!f.contains(e.target)) { closeFly(); document.removeEventListener('pointerdown', off, true); } }, true), 0);
    }
    nav.onclick = e => {
      const m = e.target.closest('[data-more]'); if (m) { openFly(m.dataset.more, m); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tool != null) { setTool(tool === b.dataset.tool ? '' : b.dataset.tool); return; }
      if (b.dataset.opt) { st[b.dataset.opt] = !st[b.dataset.opt]; LS.set('twbt1.drawopt', st); if (st.hide) { sel = null; hover = null; } toolbarState(); syncBar(); req(); return; }
      if (b.dataset.act === 'zoomout') { const r = ts().getVisibleLogicalRange(); if (r) { const m = (r.from + r.to) / 2, h = (r.to - r.from); ts().setVisibleLogicalRange({ from: m - h, to: m + h }); } return; }
      if (b.dataset.act === 'clear') { if (!draws().length || !confirm(L('Remove all drawings?'))) return; before(); draws().length = 0; sel = null; changed(); }
    };
    let pressT = 0;                                          // long-press on a group opens its menu (touch)
    nav.addEventListener('pointerdown', e => { const b = e.target.closest('.dg .dtb'); if (!b) return; pressT = setTimeout(() => { pressT = -1; openFly(b.closest('.dg').dataset.g, b); }, 450); });
    nav.addEventListener('pointerup', () => { if (pressT > 0) clearTimeout(pressT); });
    nav.addEventListener('click', e => { if (pressT === -1) { pressT = 0; e.stopImmediatePropagation(); } }, true);

    function baseCur() { return CUR[st.cur] || CUR.cross; }
    function applyCur() { const on = st.cur !== 'arrow' && st.cur !== 'dot'; try { o.chart().applyOptions({ crosshair: { vertLine: { visible: on, labelVisible: st.cur !== 'arrow' }, horzLine: { visible: on, labelVisible: st.cur !== 'arrow' } } }); } catch (e) { /* not ready */ } if (!tool) el.style.cursor = baseCur(); }
    function setTool(t) {
      if (draft) { draft = null; req(); }
      if (t && TOOLS[t] && TOOLS[t].cur) { st.cur = TOOLS[t].cur; LS.set('twbt1.drawopt', st); t = ''; applyCur(); }
      tool = t && TOOLS[t] ? t : '';
      if (tool) { sel = null; syncBar(); if (st.hide) { st.hide = false; LS.set('twbt1.drawopt', st); } }
      lockChart(!!tool);
      el.style.cursor = tool ? (TOOLS[tool].act === 'erase' ? 'cell' : 'crosshair') : baseCur();
      toolbarState();
      o.hint(tool ? (TOOLS[tool].act === 'erase' ? L('Click a drawing to remove it') : TOOLS[tool].multi ? tName(tool) + ': ' + L('Click to add points, click the last point again to finish') : TOOLS[tool].n === 0 ? L('Press and drag to draw') : TOOLS[tool].n === 1 ? tName(tool) + ': ' + L('Click to place it') : tName(tool) + ': ' + L('Click to place the first point')) : '');
      o.onTool(tool);
    }
    function key(e) {
      if (e.target.closest && e.target.closest('input,select,textarea')) return false;
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); del(); return true; }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return true; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); return true; }
      if (e.altKey && !e.ctrlKey) { const k = Object.keys(TOOLS).find(t => TOOLS[t].key === e.key.toUpperCase() || ('Key' + TOOLS[t].key) === e.code); if (k) { e.preventDefault(); setTool(k); return true; } }
      if (e.key === 'Enter' && draft && TOOLS[draft.type].multi) { e.preventDefault(); draft.pts.pop(); const d = draft; draft = null; if (d.pts.length >= 2) commit(d); else req(); return true; }
      if (e.key === 'Escape') { if (ed) { finishEdit(true); return true; } if (draft || tool) { setTool(''); return true; } if (sel) { sel = null; syncBar(); req(); return true; } }
      return false;
    }
    function doUndo() { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); }
    function doRedo() { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); }
    function migrate(a) {                                     // sessions saved before this version
      if (!a) return a;
      for (let i = 0; i < a.length; i++) { const d = a[i]; if (d.type) continue;
        if (d.k === 'h') a[i] = { id: uid(), type: 'hline', pts: [{ t: 0, p: d.p }], c: '', w: 1, s: 0 };
        else if (d.k === 't') a[i] = { id: uid(), type: 'trend', pts: [{ t: d.t1, p: d.p1 }, { t: d.t2, p: d.p2 }], c: '', w: 2, s: 0 };
        else { a.splice(i, 1); i--; } }
      return a;
    }
    function reset() { draft = null; sel = null; hover = null; undo = []; redo = []; finishEdit(true); syncBar(); toolbarState(); req(); }

    buildNav(); applyCur();
    return { attach, refresh, setTool, key, migrate, reset, undo: doUndo, redo: doRedo, relabel: () => { buildNav(); syncBar(); }, tool: () => tool, busy: () => block || !!tool || !!drag, selected: () => sel, TOOLS };
  }
  window.TWDraw = { create, TOOLS };
})();
