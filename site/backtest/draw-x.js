/* TradeWise Backtest: extra drawing tools (channels, pitchforks, Gann, Fibonacci family, patterns, Elliott waves,
   cycles, forecasting, volume tools, shapes and notes). Loaded before draw.js, which merges these in.
   All icons are TradeWise's own simple line drawings. */
(function () {
  'use strict';
  const T = (n, g, en, vi, extra) => Object.assign({ n, g, en, vi, x: true }, extra || {});
  const TOOLS = {
    cur_cross: T(1, 'cursor', 'Cross', 'Chữ thập', { cur: 'cross', x: false }),
    cur_dot: T(1, 'cursor', 'Dot', 'Chấm', { cur: 'dot', x: false }),
    cur_arrow: T(1, 'cursor', 'Arrow', 'Mũi tên chuột', { cur: 'arrow', x: false }),
    eraser: T(1, 'cursor', 'Eraser', 'Tẩy', { act: 'erase', x: false }),
    info: T(2, 'lines', 'Info line', 'Đường thông tin'),
    angle: T(2, 'lines', 'Trend angle', 'Góc xu hướng'),
    regr: T(2, 'lines', 'Regression trend', 'Xu hướng hồi quy'),
    flat: T(3, 'lines', 'Flat top/bottom', 'Đỉnh/đáy phẳng'),
    disjoint: T(3, 'lines', 'Disjoint channel', 'Kênh rời'),
    pitchfork: T(3, 'lines', 'Pitchfork', 'Pitchfork'),
    schiff: T(3, 'lines', 'Schiff pitchfork', 'Schiff pitchfork'),
    mschiff: T(3, 'lines', 'Modified Schiff pitchfork', 'Schiff pitchfork điều chỉnh'),
    ipitch: T(3, 'lines', 'Inside pitchfork', 'Pitchfork bên trong'),
    fibch: T(3, 'fib', 'Fib channel', 'Kênh Fibonacci'),
    fibtz: T(2, 'fib', 'Fib time zone', 'Vùng thời gian Fibonacci'),
    fibfan: T(2, 'fib', 'Fib speed resistance fan', 'Quạt kháng cự tốc độ Fibonacci'),
    fibtime: T(3, 'fib', 'Trend-based Fib time', 'Thời gian Fibonacci theo xu hướng'),
    fibcirc: T(2, 'fib', 'Fib circles', 'Vòng tròn Fibonacci'),
    fibarc: T(2, 'fib', 'Fib speed resistance arcs', 'Cung kháng cự Fibonacci'),
    fibwedge: T(3, 'fib', 'Fib wedge', 'Nêm Fibonacci'),
    pitchfan: T(3, 'fib', 'Pitchfan', 'Quạt Pitchfork'),
    gannbox: T(2, 'fib', 'Gann box', 'Hộp Gann'),
    gannsq: T(2, 'fib', 'Gann square', 'Hình vuông Gann'),
    gannfan: T(2, 'fib', 'Gann fan', 'Quạt Gann'),
    xabcd: T(5, 'pattern', 'XABCD pattern', 'Mô hình XABCD', { labels: ['X', 'A', 'B', 'C', 'D'] }),
    cypher: T(5, 'pattern', 'Cypher pattern', 'Mô hình Cypher', { labels: ['X', 'A', 'B', 'C', 'D'] }),
    hs: T(7, 'pattern', 'Head and shoulders', 'Vai đầu vai', { labels: ['', 'Left shoulder', '', 'Head', '', 'Right shoulder', ''] }),
    abcd: T(4, 'pattern', 'ABCD pattern', 'Mô hình ABCD', { labels: ['A', 'B', 'C', 'D'] }),
    tripat: T(4, 'pattern', 'Triangle pattern', 'Mô hình tam giác', { labels: ['A', 'B', 'C', 'D'] }),
    drives: T(7, 'pattern', 'Three drives pattern', 'Mô hình ba nhịp', { labels: ['', '1', '', '2', '', '3', ''] }),
    ew5: T(6, 'pattern', 'Elliott impulse wave (12345)', 'Sóng đẩy Elliott (12345)', { labels: ['0', '1', '2', '3', '4', '5'], wave: 1 }),
    ewabc: T(4, 'pattern', 'Elliott correction wave (ABC)', 'Sóng điều chỉnh Elliott (ABC)', { labels: ['0', 'A', 'B', 'C'], wave: 1 }),
    ewtri: T(6, 'pattern', 'Elliott triangle wave (ABCDE)', 'Sóng tam giác Elliott (ABCDE)', { labels: ['0', 'A', 'B', 'C', 'D', 'E'], wave: 1 }),
    ewwxy: T(4, 'pattern', 'Elliott double combo wave (WXY)', 'Sóng kết hợp đôi Elliott (WXY)', { labels: ['0', 'W', 'X', 'Y'], wave: 1 }),
    ewwxyxz: T(6, 'pattern', 'Elliott triple combo wave (WXYXZ)', 'Sóng kết hợp ba Elliott (WXYXZ)', { labels: ['0', 'W', 'X', 'Y', 'X', 'Z'], wave: 1 }),
    cyclic: T(2, 'pattern', 'Cyclic lines', 'Đường chu kỳ'),
    tcycles: T(2, 'pattern', 'Time cycles', 'Chu kỳ thời gian'),
    sine: T(2, 'pattern', 'Sine line', 'Đường hình sin'),
    forecast: T(2, 'fore', 'Forecast', 'Dự báo'),
    avwap: T(1, 'fore', 'Anchored VWAP', 'VWAP neo'),
    vprof: T(2, 'fore', 'Fixed range volume profile', 'Hồ sơ khối lượng vùng cố định'),
    highlighter: T(0, 'shapes', 'Highlighter', 'Bút dạ quang'),
    amarker: T(2, 'shapes', 'Arrow marker', 'Mũi tên đánh dấu'),
    aup: T(1, 'shapes', 'Arrow mark up', 'Mũi tên lên'),
    adown: T(1, 'shapes', 'Arrow mark down', 'Mũi tên xuống'),
    rrect: T(3, 'shapes', 'Rotated rectangle', 'Hình chữ nhật xoay'),
    path: T(99, 'shapes', 'Path', 'Đường dẫn', { multi: true }),
    circle: T(2, 'shapes', 'Circle', 'Hình tròn'),
    polyline: T(99, 'shapes', 'Polyline', 'Đường gấp khúc', { multi: true }),
    triangle: T(3, 'shapes', 'Triangle', 'Tam giác'),
    arc: T(3, 'shapes', 'Arc', 'Cung'),
    curve: T(3, 'shapes', 'Curve', 'Đường cong'),
    dcurve: T(4, 'shapes', 'Double curve', 'Đường cong kép'),
    atext: T(1, 'text', 'Anchored text', 'Chữ có nền', { txt: true }),
    pin: T(1, 'text', 'Pin', 'Ghim', { txt: true }),
    callout: T(2, 'text', 'Callout', 'Chú thích', { txt: true }),
    comment: T(1, 'text', 'Comment', 'Bình luận', { txt: true }),
    plabel: T(1, 'text', 'Price label', 'Nhãn giá'),
    signpost: T(1, 'text', 'Signpost', 'Biển chỉ dẫn', { txt: true }),
    flag: T(1, 'text', 'Flag mark', 'Cờ đánh dấu'),
    zoom: T(2, 'zoom', 'Zoom in', 'Phóng to vùng', { act: 'zoom' })
  };
  // Order follows the usual charting-platform toolbar: cursors, lines, Fib/Gann, patterns, forecasting, shapes, notes.
  const GROUPS = [
    ['cursor', ['cur_cross', 'cur_dot', 'cur_arrow', 'eraser']],
    ['lines', ['trend', 'ray', 'info', 'ext', 'angle', 'hline', 'hray', 'vline', 'cross', 'arrow', 'channel', 'regr', 'flat', 'disjoint', 'pitchfork', 'schiff', 'mschiff', 'ipitch']],
    ['fib', ['fib', 'fibext', 'fibch', 'fibtz', 'fibfan', 'fibtime', 'fibcirc', 'fibarc', 'fibwedge', 'pitchfan', 'gannbox', 'gannsq', 'gannfan']],
    ['pattern', ['xabcd', 'cypher', 'hs', 'abcd', 'tripat', 'drives', 'ew5', 'ewabc', 'ewtri', 'ewwxy', 'ewwxyxz', 'cyclic', 'tcycles', 'sine']],
    ['pos', ['long', 'short', 'forecast', 'avwap', 'vprof', 'prange', 'drange', 'measure']],
    ['shapes', ['brush', 'highlighter', 'amarker', 'arrow', 'aup', 'adown', 'rect', 'rrect', 'path', 'circle', 'ellipse', 'polyline', 'triangle', 'arc', 'curve', 'dcurve']],
    ['text', ['text', 'atext', 'note', 'pin', 'callout', 'comment', 'plabel', 'signpost', 'flag']]
  ];
  const GNAME = { cursor: 'Cursors', lines: 'Trend line tools', fib: 'Gann and Fibonacci tools', pattern: 'Patterns', pos: 'Forecasting and measurement tools', shapes: 'Geometric shapes', text: 'Annotation tools' };
  const UI = {
    Cursors: 'Con trỏ', 'Trend line tools': 'Công cụ đường xu hướng', 'Gann and Fibonacci tools': 'Công cụ Gann và Fibonacci', Patterns: 'Mô hình',
    'Forecasting and measurement tools': 'Công cụ dự báo và đo lường', 'Geometric shapes': 'Hình học', 'Annotation tools': 'Công cụ chú thích',
    'Zoom in': 'Phóng to vùng', 'Zoom out': 'Thu nhỏ', Measure: 'Đo', 'Click a drawing to remove it': 'Bấm vào hình vẽ để xóa',
    'Click to add points, click the last point again to finish': 'Bấm để thêm điểm, bấm lại điểm cuối để kết thúc', 'Drag over the area to zoom in': 'Chọn 2 điểm để phóng to vùng đó',
    'Left shoulder': 'Vai trái', Head: 'Đầu', 'Right shoulder': 'Vai phải', 'Target reached': 'Đã chạm mục tiêu', 'Not reached': 'Chưa chạm', Angle: 'Góc'
  };
  const P2 = (a, b) => `<path d="${a}"/>${b || ''}`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.6"/>`;
  const ICON = {
    cur_cross: P2('M10 2v16M2 10h16'),
    cur_dot: '<circle cx="10" cy="10" r="2.6" fill="currentColor"/>',
    cur_arrow: P2('M6 3l9 6.5-4 1 2.2 4.6-1.8.9-2.2-4.6L6 14z'),
    eraser: P2('M3 14l7-9 7 5-6 7H7zM7 17h10M6.5 9.5l6 4.5'),
    info: P2('M3 15L15 5', dot(3, 15) + dot(15, 5)) + '<rect x="9" y="11" width="9" height="6" rx="1"/>',
    angle: P2('M3 16L16 4M3 16h14', dot(3, 16)) + '<path d="M9 16a6 6 0 0 0-1.6-4"/>',
    regr: P2('M2 12L18 4M2 16L18 8M2 8L18 0', ''),
    flat: P2('M3 6h14M3 16L17 9', dot(3, 16) + dot(17, 9)),
    disjoint: P2('M3 4L17 9M3 16L17 11'),
    pitchfork: P2('M3 10L17 10M8 4L17 4M8 16L17 16M3 10L8 4M3 10L8 16', dot(3, 10)),
    schiff: P2('M3 7L17 10M8 4L17 6M8 16L17 15M3 7L8 4M3 7L8 16', dot(3, 7)),
    mschiff: P2('M5 9L17 10M9 4L17 5M9 16L17 15M5 9L9 4M5 9L9 16', dot(5, 9)),
    ipitch: P2('M6 10H17M10 5H17M10 15H17M6 10l4-5M6 10l4 5M3 13l3-3', dot(3, 13)),
    fibch: P2('M2 13L12 3M5 17L15 7M8 19L18 9', ''),
    fibtz: P2('M3 2v16M5 2v16M8 2v16M13 2v16'),
    fibfan: P2('M3 17L17 3M3 17L17 7M3 17L17 11M3 17L17 14', dot(3, 17)),
    fibtime: P2('M4 2v16M9 2v16M12 2v16M17 2v16M2 14l4-8 3 5', ''),
    fibcirc: '<circle cx="10" cy="10" r="3"/><circle cx="10" cy="10" r="5.5"/><circle cx="10" cy="10" r="8"/>',
    fibarc: P2('M17 17a5 5 0 0 0-5-5M17 17a9 9 0 0 0-9-9M17 17a13 13 0 0 0-13-13', dot(17, 17)),
    fibwedge: P2('M3 17L17 5M3 17L17 15M13 8a10.5 10.5 0 0 1 0 7M9 10a7 7 0 0 1 0 6', dot(3, 17)),
    pitchfan: P2('M3 10L17 3M3 10L17 10M3 10L17 17M15 3v14', dot(3, 10)),
    gannbox: '<rect x="3" y="3" width="14" height="14"/>' + P2('M3 3l14 14M3 17L17 3M10 3v14M3 10h14'),
    gannsq: '<rect x="3" y="3" width="14" height="14"/>' + P2('M3 17L17 3M3 17a14 14 0 0 1 14-14M3 17L17 10M3 17L10 3'),
    gannfan: P2('M3 17L17 3M3 17L17 8M3 17L17 13M3 17L8 3M3 17L13 3', dot(3, 17)),
    xabcd: P2('M2 15L6 4l3 8 4-6 5 10', '') + '<path d="M2 15L9 12" stroke-dasharray="2 2"/>',
    cypher: P2('M2 13L6 4l4 9 3-6 5 11'),
    hs: P2('M1 15l3-6 3 5 3-10 3 10 3-5 3 6M3 13h14'),
    abcd: P2('M2 15L7 4l4 7 6-9', '') + '<path d="M2 15l9-4" stroke-dasharray="2 2"/>',
    tripat: P2('M2 4L6 16 10 7 14 13 18 10'),
    drives: P2('M1 17l3-4 2 2 4-6 2 2 4-7 2 2'),
    ew5: P2('M2 17l3-7 3 4 4-10 3 6 3-5'),
    ewabc: P2('M2 4l5 10 4-5 6 9'),
    ewtri: P2('M2 3l4 13 3-10 3 7 3-5 3 3'),
    ewwxy: P2('M2 4l5 9 4-4 6 8'),
    ewwxyxz: P2('M2 4l3 8 3-4 3 7 3-4 4 6'),
    cyclic: P2('M3 2v16M8 2v16M13 2v16M18 2v16'),
    tcycles: P2('M1 15a4 4 0 0 1 8 0a4 4 0 0 1 8 0'),
    sine: P2('M1 10c3-9 5-9 6 0s3 9 6 0 3-9 6 0'),
    forecast: P2('M3 14L12 6', dot(3, 14)) + '<path d="M12 6l5-3M12 6l5 1M12 6l5 5" stroke-dasharray="2 2"/>',
    avwap: P2('M2 16c4-2 5-7 8-8s5 2 8-3', dot(2, 16)) + '<path d="M2 18V3"/>',
    vprof: '<path d="M3 3v14"/><rect x="3" y="4" width="6" height="2.5"/><rect x="3" y="8" width="12" height="2.5"/><rect x="3" y="12" width="8" height="2.5"/>',
    highlighter: '<path d="M3 15c3-5 6 1 9-4s4 0 5-3" stroke-width="4" stroke-opacity=".55"/>',
    amarker: '<path d="M3 15l8-8-2-2h7v7l-2-2-8 8z"/>',
    aup: '<path d="M10 3l6 7h-4v7H8v-7H4z"/>',
    adown: '<path d="M10 17l6-7h-4V3H8v7H4z"/>',
    rrect: '<path d="M5 3l12 5-4 9L1 12z"/>',
    path: P2('M2 16l5-9 5 6 4-8', '') + '<path d="M13 5h3v3"/>',
    circle: '<circle cx="10" cy="10" r="7"/>',
    polyline: P2('M2 16l5-9 5 6 6-9', dot(2, 16) + dot(7, 7) + dot(12, 13) + dot(18, 4)),
    triangle: '<path d="M10 3l8 14H2z"/>',
    arc: P2('M2 16C4 4 16 4 18 16'),
    curve: P2('M2 16C6 2 12 18 18 4'),
    dcurve: P2('M2 10C5 2 8 2 10 10s5 8 8 0'),
    atext: '<rect x="2" y="4" width="16" height="12" rx="2"/>' + P2('M6 8h8M10 8v5'),
    pin: P2('M10 18v-6M6 12h8l-1-3V4h1V2H6v2h1v5z'),
    callout: P2('M3 3h14v9H9l-3 5v-5H3z'),
    comment: '<path d="M10 3c4.5 0 8 2.5 8 6s-3.5 6-8 6c-1 0-2-.1-3-.4L3 17l1-3.5C2.7 12.3 2 10.7 2 9c0-3.5 3.5-6 8-6z"/>',
    plabel: P2('M2 10l4-5h12v10H6z'),
    signpost: P2('M10 18V7M4 3h12l2 2-2 2H4z'),
    flag: P2('M5 18V3M5 3h10l-3 4 3 4H5'),
    zoom: '<circle cx="8.5" cy="8.5" r="5.5"/>' + P2('M13 13l5 5M6 8.5h5M8.5 6v5'),
    zoomout: '<circle cx="8.5" cy="8.5" r="5.5"/>' + P2('M13 13l5 5M6 8.5h5')
  };

  /* ---------- painting (env: ctx, P screen points, d, c colour, w width, W/H pane size, helpers) ---------- */
  const FIBCH = [0, 0.382, 0.5, 0.618, 1, 1.618];
  const FCOL = ['#9e9e9e', '#f0a020', '#4caf50', '#089981', '#9e9e9e', '#2962ff', '#ab47bc', '#ec407a', '#00bcd4'];
  const FTZ = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
  const FTIME = [0, 0.382, 0.5, 0.618, 1, 1.382, 1.618, 2, 2.618];
  const FFAN = [0.25, 0.382, 0.5, 0.618, 0.75, 1];
  const FCIRC = [0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618];
  const GLEV = [0, 0.25, 0.382, 0.5, 0.618, 0.75, 1];
  const GFAN = [[1, 8], [1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [8, 1]];
  const PFAN = [0, 0.25, 0.382, 0.5, 0.618, 0.75, 1];

  function paint(E) {
    const { ctx, P, d, c, W, H } = E, k = d.type, def = TOOLS[k], G = { s: [], poly: [], circ: [], box: [] };
    Object.defineProperty(d, '_g', { value: G, writable: true, configurable: true, enumerable: false });
    const setBox = b => Object.defineProperty(d, '_box', { value: b, writable: true, configurable: true, enumerable: false });
    const ok = i => P[i] && P[i][0] != null && P[i][1] != null, n = P.length;
    const S = (x1, y1, x2, y2, hit) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); if (hit !== false) G.s.push([x1, y1, x2, y2]); };
    const ray = (x1, y1, x2, y2, both) => { const dx = x2 - x1, dy = y2 - y1, L = 4 * Math.max(W, H, 1000) / (Math.hypot(dx, dy) || 1); S(both ? x1 - dx * L : x1, both ? y1 - dy * L : y1, x2 + dx * L, y2 + dy * L); };
    const fillPoly = (pts, a) => { ctx.save(); ctx.fillStyle = E.alpha(c, a); ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.restore(); G.poly.push(pts); };
    const poly = (pts, close) => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); if (close) ctx.closePath(); ctx.stroke(); for (let i = 1; i < pts.length; i++) G.s.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]); if (close && pts.length > 2) G.s.push([pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1]]); };
    const txt = (s, x, y, col, align, base, font) => { ctx.save(); ctx.fillStyle = col || c; ctx.font = (font || 11) + 'px ' + E.font; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'middle'; ctx.fillText(s, x, y); ctx.restore(); };
    const dashed = fn => { ctx.save(); ctx.setLineDash([4, 4]); ctx.lineWidth = 1; fn(); ctx.restore(); };
    const thin = (col, fn) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([]); fn(); ctx.restore(); };
    const qpts = (a, cp, b, m) => { const out = []; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; out.push(m ? [u * u * u * a[0] + 3 * u * u * t * cp[0] + 3 * u * t * t * m[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * cp[1] + 3 * u * t * t * m[1] + t * t * t * b[1]] : [u * u * a[0] + 2 * u * t * cp[0] + t * t * b[0], u * u * a[1] + 2 * u * t * cp[1] + t * t * b[1]]); } return out; };
    const perpOff = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, dd = (p[0] - a[0]) * nx + (p[1] - a[1]) * ny; return [nx * dd, ny * dd]; };
    if (!ok(0)) return;
    switch (k) {
      case 'zoom': { if (!ok(1)) break; ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1; ctx.fillStyle = E.alpha('#2962ff', 0.12); ctx.strokeStyle = '#2962ff'; const x0 = Math.min(P[0][0], P[1][0]), y0 = Math.min(P[0][1], P[1][1]), w0 = Math.abs(P[1][0] - P[0][0]), h0 = Math.abs(P[1][1] - P[0][1]); ctx.fillRect(x0, y0, w0, h0); ctx.strokeRect(x0, y0, w0, h0); ctx.restore(); break; }
      case 'info': case 'angle': {
        if (!ok(1)) break; S(P[0][0], P[0][1], P[1][0], P[1][1]);
        const deg = Math.atan2(P[0][1] - P[1][1], P[1][0] - P[0][0]) * 180 / Math.PI;
        if (k === 'angle') { dashed(() => S(P[0][0], P[0][1], P[0][0] + Math.max(40, Math.abs(P[1][0] - P[0][0])), P[0][1], false)); ctx.beginPath(); ctx.arc(P[0][0], P[0][1], 28, 0, -deg * Math.PI / 180, deg > 0); ctx.stroke(); txt(deg.toFixed(1) + '°', P[0][0] + 34, P[0][1] - (deg >= 0 ? 10 : -10)); break; }
        const a = d.pts[0], b = d.pts[1], dp = b.p - a.p, bars = Math.round(E.lOf(b.t) - E.lOf(a.t));
        E.label(`${dp >= 0 ? '+' : ''}${E.fmt(dp)} (${E.pct(dp / a.p)}) · ${bars} ${E.L('bars')} · ${deg.toFixed(1)}°`, P[1][0], P[1][1] + (P[1][1] < P[0][1] ? -16 : 16), E.alpha('#000000', 0.72), '#fff');
        break;
      }
      case 'regr': {
        if (!ok(1)) break;
        const b = E.bars(), i0 = Math.max(0, Math.round(Math.min(E.lOf(d.pts[0].t), E.lOf(d.pts[1].t)))), i1 = Math.min(b.length - 1, Math.round(Math.max(E.lOf(d.pts[0].t), E.lOf(d.pts[1].t))));
        if (i1 - i0 < 2) { S(P[0][0], P[0][1], P[1][0], P[1][1]); break; }
        let sx = 0, sy = 0, sxy = 0, sxx = 0; const m = i1 - i0 + 1;
        for (let i = i0; i <= i1; i++) { const x = i - i0, y = b[i].c; sx += x; sy += y; sxy += x * y; sxx += x * x; }
        const sl = (m * sxy - sx * sy) / ((m * sxx - sx * sx) || 1), ic = (sy - sl * sx) / m; let ss = 0;
        for (let i = i0; i <= i1; i++) { const e = b[i].c - (ic + sl * (i - i0)); ss += e * e; }
        const sd = Math.sqrt(ss / m), xa = E.xOfL(i0), xb = E.xOfL(i1);
        if (xa == null || xb == null) break;
        for (const [o, col] of [[0, c], [2, '#f23645'], [-2, '#089981']]) { const ya = E.Y(ic + o * sd), yb = E.Y(ic + sl * (m - 1) + o * sd); if (ya == null || yb == null) continue; ctx.save(); ctx.strokeStyle = col; if (o) ctx.setLineDash([5, 4]); S(xa, ya, xb, yb); ctx.restore(); }
        const yu = E.Y(ic + 2 * sd), yd = E.Y(ic - 2 * sd), yu2 = E.Y(ic + sl * (m - 1) + 2 * sd), yd2 = E.Y(ic + sl * (m - 1) - 2 * sd);
        if ([yu, yd, yu2, yd2].every(v => v != null)) fillPoly([[xa, yu], [xb, yu2], [xb, yd2], [xa, yd]], 0.08);
        break;
      }
      case 'flat': {
        if (!ok(1)) break; S(P[0][0], P[0][1], P[1][0], P[1][1]); if (!ok(2)) break;
        S(P[0][0], P[2][1], P[1][0], P[2][1]); fillPoly([[P[0][0], P[0][1]], [P[1][0], P[1][1]], [P[1][0], P[2][1]], [P[0][0], P[2][1]]], 0.12); break;
      }
      case 'disjoint': {
        if (!ok(1)) break; S(P[0][0], P[0][1], P[1][0], P[1][1]); if (!ok(2)) break;
        const y2 = P[2][1] - (P[1][1] - P[0][1]); S(P[0][0], P[2][1], P[1][0], y2);
        fillPoly([[P[0][0], P[0][1]], [P[1][0], P[1][1]], [P[1][0], y2], [P[0][0], P[2][1]]], 0.12); break;
      }
      case 'pitchfork': case 'schiff': case 'mschiff': case 'ipitch': {
        if (!ok(1)) break; S(P[0][0], P[0][1], P[1][0], P[1][1], false); if (!ok(2)) break;
        const m = [(P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2];
        let o0 = P[0];
        if (k === 'schiff') o0 = [P[0][0], (P[0][1] + P[1][1]) / 2];
        else if (k === 'mschiff') o0 = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
        else if (k === 'ipitch') o0 = [(P[0][0] + m[0]) / 2, (P[0][1] + m[1]) / 2];
        dashed(() => { S(P[1][0], P[1][1], P[2][0], P[2][1], false); if (o0 !== P[0]) S(P[0][0], P[0][1], o0[0], o0[1], false); });
        const dx = m[0] - o0[0], dy = m[1] - o0[1];
        ray(o0[0], o0[1], m[0], m[1]);
        ctx.save(); ctx.strokeStyle = '#089981'; ray(P[1][0], P[1][1], P[1][0] + dx, P[1][1] + dy); ctx.strokeStyle = '#f23645'; ray(P[2][0], P[2][1], P[2][0] + dx, P[2][1] + dy); ctx.restore();
        const far = 4 * Math.max(W, H, 1000) / (Math.hypot(dx, dy) || 1);
        fillPoly([[P[1][0], P[1][1]], [P[1][0] + dx * far, P[1][1] + dy * far], [P[2][0] + dx * far, P[2][1] + dy * far], [P[2][0], P[2][1]]], 0.07);
        G.poly.pop();
        break;
      }
      case 'fibch': {
        if (!ok(1)) break; if (!ok(2)) { S(P[0][0], P[0][1], P[1][0], P[1][1]); break; }
        const off = perpOff(P[0], P[1], P[2]);
        FIBCH.forEach((lv, i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i]; ctx.lineWidth = 1; ray(P[0][0] + off[0] * lv, P[0][1] + off[1] * lv, P[1][0] + off[0] * lv, P[1][1] + off[1] * lv); ctx.restore(); txt(String(lv), P[0][0] + off[0] * lv - 4, P[0][1] + off[1] * lv, d.c || FCOL[i], 'right'); });
        break;
      }
      case 'fibtz': case 'cyclic': {
        if (!ok(1)) break; const dx = P[1][0] - P[0][0]; if (Math.abs(dx) < 2) break;
        if (k === 'fibtz') FTZ.forEach((f, i) => { const x = P[0][0] + dx * f; ctx.save(); ctx.strokeStyle = d.c || FCOL[i % FCOL.length]; ctx.lineWidth = 1; S(x, 0, x, H); ctx.restore(); txt(String(f), x + 3, H - 10, d.c || FCOL[i % FCOL.length]); });
        else { for (let x = P[0][0], i = 0; x <= W && i < 400; x += Math.abs(dx), i++) S(x, 0, x, H); for (let x = P[0][0] - Math.abs(dx), i = 0; x >= 0 && i < 400; x -= Math.abs(dx), i++) S(x, 0, x, H); }
        break;
      }
      case 'fibfan': case 'gannfan': case 'pitchfan': {
        if (!ok(1)) break;
        if (k === 'pitchfan') { if (!ok(2)) { S(P[0][0], P[0][1], P[1][0], P[1][1]); break; } dashed(() => S(P[1][0], P[1][1], P[2][0], P[2][1], false));
          PFAN.forEach((f, i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i]; ctx.lineWidth = 1; ray(P[0][0], P[0][1], P[1][0] + (P[2][0] - P[1][0]) * f, P[1][1] + (P[2][1] - P[1][1]) * f); ctx.restore(); }); break; }
        const dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1];
        if (k === 'gannfan') GFAN.forEach(([a, b], i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i % FCOL.length]; ctx.lineWidth = a === b ? 1.5 : 1; ray(P[0][0], P[0][1], P[0][0] + dx * b, P[0][1] + dy * a); ctx.restore(); txt(`${a}/${b}`, P[0][0] + dx * b + 4, P[0][1] + dy * a, d.c || FCOL[i % FCOL.length]); });
        else { FFAN.forEach((f, i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i]; ctx.lineWidth = 1; ray(P[0][0], P[0][1], P[1][0], P[0][1] + dy * f); ray(P[0][0], P[0][1], P[0][0] + dx * f, P[1][1]); ctx.restore(); txt(String(f), P[1][0] + 4, P[0][1] + dy * f, d.c || FCOL[i]); });
          thin(E.alpha('#9e9e9e', 0.6), () => { ctx.strokeRect(Math.min(P[0][0], P[1][0]), Math.min(P[0][1], P[1][1]), Math.abs(dx), Math.abs(dy)); }); }
        break;
      }
      case 'fibtime': {
        if (!ok(1)) break; dashed(() => S(P[0][0], P[0][1], P[1][0], P[1][1])); if (!ok(2)) break; dashed(() => S(P[1][0], P[1][1], P[2][0], P[2][1]));
        const dx = P[1][0] - P[0][0];
        FTIME.forEach((f, i) => { const x = P[2][0] + dx * f; ctx.save(); ctx.strokeStyle = d.c || FCOL[i % FCOL.length]; ctx.lineWidth = 1; S(x, 0, x, H); ctx.restore(); txt(String(f), x + 3, 12, d.c || FCOL[i % FCOL.length]); });
        break;
      }
      case 'fibcirc': case 'fibarc': {
        if (!ok(1)) break; const r0 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); dashed(() => S(P[0][0], P[0][1], P[1][0], P[1][1]));
        const cx = k === 'fibcirc' ? (P[0][0] + P[1][0]) / 2 : P[1][0], cy = k === 'fibcirc' ? (P[0][1] + P[1][1]) / 2 : P[1][1], base = k === 'fibcirc' ? r0 / 2 : r0;
        const up = P[0][1] > P[1][1];
        FCIRC.forEach((f, i) => { const r = base * f; ctx.save(); ctx.strokeStyle = d.c || FCOL[i % FCOL.length]; ctx.lineWidth = 1; ctx.beginPath();
          if (k === 'fibcirc') ctx.arc(cx, cy, r, 0, Math.PI * 2); else ctx.arc(cx, cy, r, up ? 0 : Math.PI, up ? Math.PI : 0);
          ctx.stroke(); ctx.restore(); G.circ.push([cx, cy, r]); });
        break;
      }
      case 'fibwedge': {
        if (!ok(1)) break; S(P[0][0], P[0][1], P[1][0], P[1][1]); if (!ok(2)) break; S(P[0][0], P[0][1], P[2][0], P[2][1]);
        const r0 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), a1 = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), a2 = Math.atan2(P[2][1] - P[0][1], P[2][0] - P[0][0]);
        const ccw = ((a2 - a1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI < 0;
        [0.236, 0.382, 0.5, 0.618, 0.786, 1].forEach((f, i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i]; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P[0][0], P[0][1], r0 * f, a1, a2, ccw); ctx.stroke(); ctx.restore(); G.circ.push([P[0][0], P[0][1], r0 * f]); });
        break;
      }
      case 'gannbox': case 'gannsq': {
        if (!ok(1)) break; let x0 = P[0][0], y0 = P[0][1], x1 = P[1][0], y1 = P[1][1];
        if (k === 'gannsq') { const s = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); x1 = x0 + Math.sign(x1 - x0 || 1) * s; y1 = y0 + Math.sign(y1 - y0 || 1) * s; }
        const dx = x1 - x0, dy = y1 - y0;
        fillPoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.06);
        GLEV.forEach((f, i) => { ctx.save(); ctx.strokeStyle = d.c || FCOL[i]; ctx.lineWidth = 1; S(x0 + dx * f, y0, x0 + dx * f, y1); S(x0, y0 + dy * f, x1, y0 + dy * f); ctx.restore(); txt(String(f), x0 + dx * f, y1 + (dy > 0 ? 9 : -9), d.c || FCOL[i], 'center'); });
        thin(E.alpha(c, 0.7), () => { S(x0, y0, x1, y1); S(x0, y1, x1, y0); if (k === 'gannsq') { ctx.beginPath(); ctx.arc(x0, y1, Math.abs(dx), dy > 0 ? -Math.PI / 2 : 0, dy > 0 ? 0 : Math.PI / 2); ctx.stroke(); } });
        break;
      }
      case 'xabcd': case 'cypher': case 'hs': case 'abcd': case 'tripat': case 'drives':
      case 'ew5': case 'ewabc': case 'ewtri': case 'ewwxy': case 'ewwxyxz': {
        const Q = P.filter(q => q[0] != null && q[1] != null); if (Q.length < 2) break;
        if (k === 'xabcd' || k === 'cypher') { if (Q.length >= 3) fillPoly(Q.slice(0, 3), 0.15); if (Q.length >= 5) fillPoly(Q.slice(2, 5), 0.15);
          dashed(() => { if (Q.length >= 3) S(Q[0][0], Q[0][1], Q[2][0], Q[2][1], false); if (Q.length >= 4) S(Q[1][0], Q[1][1], Q[3][0], Q[3][1], false); if (Q.length >= 5) { S(Q[2][0], Q[2][1], Q[4][0], Q[4][1], false); S(Q[0][0], Q[0][1], Q[4][0], Q[4][1], false); } });
          const pr = d.pts, r = (a, b, c2) => Math.abs((pr[b].p - pr[c2].p) / ((pr[a].p - pr[b].p) || 1)).toFixed(3);
          if (pr.length >= 3) txt(r(0, 1, 2), (Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2, c, 'center');
          if (pr.length >= 4) txt(r(1, 2, 3), (Q[1][0] + Q[3][0]) / 2, (Q[1][1] + Q[3][1]) / 2, c, 'center');
          if (pr.length >= 5) { txt(r(2, 3, 4), (Q[2][0] + Q[4][0]) / 2, (Q[2][1] + Q[4][1]) / 2, c, 'center'); txt(Math.abs((pr[3].p - pr[4].p) / ((pr[0].p - pr[1].p) || 1)).toFixed(3), (Q[0][0] + Q[4][0]) / 2, (Q[0][1] + Q[4][1]) / 2, c, 'center'); } }
        if (k === 'abcd') { dashed(() => { if (Q.length >= 3) S(Q[0][0], Q[0][1], Q[2][0], Q[2][1], false); if (Q.length >= 4) S(Q[1][0], Q[1][1], Q[3][0], Q[3][1], false); });
          const pr = d.pts; if (pr.length >= 3) txt(Math.abs((pr[1].p - pr[2].p) / ((pr[0].p - pr[1].p) || 1)).toFixed(3), (Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2, c, 'center');
          if (pr.length >= 4) txt(Math.abs((pr[2].p - pr[3].p) / ((pr[1].p - pr[2].p) || 1)).toFixed(3), (Q[1][0] + Q[3][0]) / 2, (Q[1][1] + Q[3][1]) / 2, c, 'center'); }
        if (k === 'tripat' && Q.length >= 3) fillPoly(Q, 0.12);
        if (k === 'hs') { if (Q.length >= 5) { const a = Q[2], b = Q[4]; ctx.save(); ctx.strokeStyle = '#2962ff'; ray(a[0], a[1], b[0], b[1], true); ctx.restore(); } if (Q.length >= 7) fillPoly(Q, 0.1); }
        poly(Q);
        const lb = def.labels || [];
        Q.forEach((q, i) => { const s = E.L(lb[i] || ''); if (!s) return; const above = i > 0 ? q[1] <= Q[i - 1][1] : (Q[1] ? q[1] <= Q[1][1] : true);
          txt(def.wave && i ? `(${s})` : s, q[0], q[1] + (above ? -10 : 10), c, 'center', 'middle', 12); });
        break;
      }
      case 'tcycles': {
        if (!ok(1)) break; const dx = Math.abs(P[1][0] - P[0][0]); if (dx < 3) break; const r = dx / 2, y = P[0][1];
        for (let x = Math.min(P[0][0], P[1][0]) % dx - dx, i = 0; x < W + dx && i < 400; x += dx, i++) { ctx.beginPath(); ctx.arc(x + r, y, r, Math.PI, 0); ctx.stroke(); G.circ.push([x + r, y, r]); }
        break;
      }
      case 'sine': {
        if (!ok(1)) break; const half = P[1][0] - P[0][0], amp = (P[1][1] - P[0][1]) / 2, mid = (P[0][1] + P[1][1]) / 2; if (Math.abs(half) < 3) break;
        const pts = []; for (let x = 0; x <= W; x += 3) pts.push([x, mid - amp * Math.cos(Math.PI * (x - P[0][0]) / half)]); poly(pts); break;
      }
      case 'forecast': {
        if (!ok(1)) break; ctx.save(); ctx.setLineDash([6, 4]); S(P[0][0], P[0][1], P[1][0], P[1][1]); ctx.restore();
        ctx.beginPath(); ctx.arc(P[1][0], P[1][1], 4, 0, Math.PI * 2); ctx.fill();
        const a = d.pts[0], b = d.pts[1], dp = b.p - a.p, bars = E.bars(), i0 = Math.ceil(E.lOf(a.t)); let hitAt = null;
        for (let i = Math.max(0, i0 + 1); i < bars.length; i++) { const x = bars[i]; if (dp >= 0 ? x.h >= b.p : x.l <= b.p) { hitAt = i; break; } }
        const ok2 = hitAt != null;
        E.label(`${dp >= 0 ? '+' : ''}${E.fmt(dp)} (${E.pct(dp / a.p)}) · ${E.L(ok2 ? 'Target reached' : 'Not reached')}`, P[1][0], P[1][1] + (dp >= 0 ? -16 : 16), ok2 ? '#089981' : E.alpha('#3a3a3a', 0.9), '#fff');
        break;
      }
      case 'avwap': {
        const b = E.bars(), i0 = Math.max(0, Math.ceil(E.lOf(d.pts[0].t) - 1e-9)); if (i0 >= b.length) break;
        let pv = 0, vv = 0; const pts = [];
        for (let i = i0; i < b.length; i++) { const x = b[i], tp = (x.h + x.l + x.c) / 3, v = x.v || 1; pv += tp * v; vv += v; const X = E.xOfL(i), Y = E.Y(pv / vv); if (X != null && Y != null) pts.push([X, Y]); }
        if (pts.length > 1) poly(pts);
        ctx.beginPath(); ctx.arc(P[0][0], P[0][1], 3, 0, Math.PI * 2); ctx.fill();
        if (pts.length) txt('VWAP ' + E.fmt(pv / vv), pts[pts.length - 1][0] + 4, pts[pts.length - 1][1] - 10, c);
        break;
      }
      case 'vprof': {
        if (!ok(1)) break; const b = E.bars(), l0 = Math.min(E.lOf(d.pts[0].t), E.lOf(d.pts[1].t)), l1 = Math.max(E.lOf(d.pts[0].t), E.lOf(d.pts[1].t));
        const i0 = Math.max(0, Math.ceil(l0 - 1e-9)), i1 = Math.min(b.length - 1, Math.floor(l1 + 1e-9)); if (i1 < i0) break;
        let hi = -Infinity, lo = Infinity; for (let i = i0; i <= i1; i++) { hi = Math.max(hi, b[i].h); lo = Math.min(lo, b[i].l); }
        const N = 24, step = (hi - lo) / N || 1, vol = new Array(N).fill(0), up = new Array(N).fill(0);
        for (let i = i0; i <= i1; i++) { const x = b[i], v = x.v || 1, a = Math.max(0, Math.floor((x.l - lo) / step)), z = Math.min(N - 1, Math.floor((x.h - lo) / step)), each = v / (z - a + 1); for (let j = a; j <= z; j++) { vol[j] += each; if (x.c >= x.o) up[j] += each; } }
        const mx = Math.max(...vol) || 1, xa = Math.min(P[0][0], P[1][0]), wd = Math.abs(P[1][0] - P[0][0]) * 0.7, poc = vol.indexOf(mx);
        for (let j = 0; j < N; j++) { const yT = E.Y(lo + step * (j + 1)), yB = E.Y(lo + step * j); if (yT == null || yB == null) continue; const hh = Math.max(1, yB - yT - 1), w1 = wd * vol[j] / mx, wu = w1 * (vol[j] ? up[j] / vol[j] : 0);
          ctx.fillStyle = E.alpha('#089981', 0.45); ctx.fillRect(xa, yT, wu, hh); ctx.fillStyle = E.alpha('#f23645', 0.45); ctx.fillRect(xa + wu, yT, w1 - wu, hh); }
        const yP = E.Y(lo + step * (poc + 0.5)); if (yP != null) { ctx.save(); ctx.strokeStyle = '#f0a020'; ctx.lineWidth = 1.5; S(xa, yP, Math.max(P[0][0], P[1][0]), yP); ctx.restore(); txt('POC ' + E.fmt(lo + step * (poc + 0.5)), Math.max(P[0][0], P[1][0]) + 4, yP, '#f0a020'); }
        const yH = E.Y(hi), yL = E.Y(lo); if (yH != null && yL != null) { thin(E.alpha(c, 0.6), () => ctx.strokeRect(xa, yH, Math.abs(P[1][0] - P[0][0]), yL - yH)); G.box.push([xa, yH, xa + Math.abs(P[1][0] - P[0][0]), yL]); }
        break;
      }
      case 'highlighter': { const Q = P.filter(q => q[0] != null && q[1] != null); if (Q.length < 2) break; ctx.save(); ctx.globalAlpha = 0.35; ctx.lineWidth = Math.max(10, (d.w || 2) * 6); ctx.lineJoin = 'round'; poly(Q); ctx.restore(); break; }
      case 'amarker': {
        if (!ok(1)) break; const a = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), L = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), hw = Math.max(4, (d.w || 2) * 2.5), hl = Math.min(L * 0.45, 18 + hw * 2);
        const pt = (dl, dw) => [P[0][0] + Math.cos(a) * dl - Math.sin(a) * dw, P[0][1] + Math.sin(a) * dl + Math.cos(a) * dw];
        const shape = [pt(0, -hw / 2), pt(L - hl, -hw / 2), pt(L - hl, -hw * 1.6), pt(L, 0), pt(L - hl, hw * 1.6), pt(L - hl, hw / 2), pt(0, hw / 2)];
        ctx.save(); ctx.fillStyle = c; ctx.beginPath(); shape.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.restore(); G.poly.push(shape); break;
      }
      case 'aup': case 'adown': {
        const s = k === 'aup' ? 1 : -1, x = P[0][0], y = P[0][1], col = d.c || (k === 'aup' ? '#089981' : '#f23645');
        const shape = [[x, y], [x + 9, y + 10 * s], [x + 4, y + 10 * s], [x + 4, y + 22 * s], [x - 4, y + 22 * s], [x - 4, y + 10 * s], [x - 9, y + 10 * s]];
        ctx.save(); ctx.fillStyle = col; ctx.beginPath(); shape.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.restore(); G.poly.push(shape); break;
      }
      case 'rrect': {
        if (!ok(1)) break; if (!ok(2)) { S(P[0][0], P[0][1], P[1][0], P[1][1]); break; }
        const o = perpOff(P[0], P[1], P[2]), q = [[P[0][0], P[0][1]], [P[1][0], P[1][1]], [P[1][0] + o[0], P[1][1] + o[1]], [P[0][0] + o[0], P[0][1] + o[1]]];
        fillPoly(q, 0.15); poly(q, true); break;
      }
      case 'circle': { if (!ok(1)) break; const r = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); ctx.save(); ctx.fillStyle = E.alpha(c, 0.15); ctx.beginPath(); ctx.arc(P[0][0], P[0][1], r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); G.circ.push([P[0][0], P[0][1], r, 1]); break; }
      case 'triangle': { const Q = P.filter(q => q[0] != null && q[1] != null); if (Q.length < 2) break; if (Q.length >= 3) fillPoly(Q, 0.15); poly(Q, Q.length >= 3); break; }
      case 'path': case 'polyline': {
        const Q = P.filter(q => q[0] != null && q[1] != null); if (Q.length < 2) break; poly(Q);
        if (k === 'path') { const a = Q[Q.length - 2], b = Q[Q.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 8 + 2 * (d.w || 2); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - L * Math.cos(an - 0.45), b[1] - L * Math.sin(an - 0.45)); ctx.lineTo(b[0] - L * Math.cos(an + 0.45), b[1] - L * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill(); }
        break;
      }
      case 'arc': case 'curve': {
        if (!ok(1)) break; if (!ok(2)) { S(P[0][0], P[0][1], P[1][0], P[1][1]); break; }
        const cp = [2 * P[2][0] - (P[0][0] + P[1][0]) / 2, 2 * P[2][1] - (P[0][1] + P[1][1]) / 2], pts = qpts(P[0], cp, P[1]);
        if (k === 'arc') fillPoly(pts, 0.15); poly(pts); break;
      }
      case 'dcurve': {
        if (!ok(1)) break; const c1 = ok(2) ? P[2] : P[0], c2 = ok(3) ? P[3] : P[1]; const pts = qpts(P[0], c1, P[1], c2); poly(pts);
        dashed(() => { if (ok(2)) S(P[0][0], P[0][1], P[2][0], P[2][1], false); if (ok(3)) S(P[1][0], P[1][1], P[3][0], P[3][1], false); }); break;
      }
      case 'atext': case 'pin': case 'callout': case 'comment': case 'signpost': case 'plabel': case 'flag': {
        const fs = d.fs || 13, s = k === 'plabel' ? E.fmt(d.pts[0].p) : k === 'flag' ? '' : (d.text || E.L('Text'));
        ctx.save(); ctx.font = fs + 'px ' + E.font; ctx.setLineDash([]);
        const lines = String(s).split('\n'), lh = fs * 1.3, tw = Math.max(1, ...lines.map(t => ctx.measureText(t).width)), pad = 7, bw = tw + pad * 2, bh = lh * lines.length + pad * 2;
        const bub = (bx, by) => { ctx.fillStyle = c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 5); else ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.fillStyle = E.contrast(c); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; lines.forEach((t, i) => ctx.fillText(t, bx + pad, by + pad + i * lh)); G.box.push([bx, by, bx + bw, by + bh]); setBox([bx, by, bx + bw, by + bh]); };
        const x = P[0][0], y = P[0][1];
        if (k === 'atext') { ctx.fillStyle = E.alpha(c, 0.18); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 4); else ctx.rect(x, y, bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; ctx.textBaseline = 'top'; lines.forEach((t, i) => ctx.fillText(t, x + pad, y + pad + i * lh)); G.box.push([x, y, x + bw, y + bh]); setBox([x, y, x + bw, y + bh]); }
        else if (k === 'pin') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y - 14, 7, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 4, y - 10); ctx.lineTo(x + 4, y - 10); ctx.lineTo(x, y); ctx.fill(); G.circ.push([x, y - 12, 9, 1]);
          if (d.text || E.sel === d || E.hover === d) bub(x - bw / 2, y - 24 - bh); else setBox([x - 8, y - 22, x + 8, y]); }
        else if (k === 'callout') { if (!ok(1)) { bub(x, y); break; } const bx = P[1][0], by = P[1][1]; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx + bw / 2 - 6, by + bh / 2); ctx.lineTo(bx + bw / 2 + 6, by + bh / 2); ctx.closePath(); ctx.fill(); bub(bx, by); G.s.push([x, y, bx + bw / 2, by + bh / 2]); }
        else if (k === 'comment') { bub(x - 6, y - bh - 10); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 6, y - 12); ctx.lineTo(x + 6, y - 12); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.fill(); }
        else if (k === 'signpost') { ctx.strokeStyle = c; ctx.lineWidth = 1.5; S(x, y, x, y - 40); bub(x - bw / 2, y - 40 - bh); ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
        else if (k === 'plabel') { ctx.fillStyle = c; const bx = x + 8, by = y - bh / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx, by + bh); ctx.closePath(); ctx.fill(); ctx.fillStyle = E.contrast(c); ctx.textBaseline = 'middle'; ctx.fillText(s, bx + pad, y); G.box.push([x, by, bx + bw, by + bh]); }
        else if (k === 'flag') { ctx.strokeStyle = c; ctx.lineWidth = 2; S(x, y, x, y - 26); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x + 16, y - 26); ctx.lineTo(x + 11, y - 20); ctx.lineTo(x + 16, y - 14); ctx.lineTo(x, y - 14); ctx.closePath(); ctx.fill(); G.box.push([x - 3, y - 27, x + 17, y]); }
        ctx.restore();
        break;
      }
    }
  }

  /* ---------- hit testing on the shapes recorded by the last paint ---------- */
  function segDist(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let u = L2 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy)); }
  function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / ((p[j][1] - p[i][1]) || 1e-9) + p[i][0]) c = !c; return c; }
  function hit(d, x, y, tol) {
    const G = d._g; if (!G) return false;
    for (const s of G.s) if (segDist(x, y, s[0], s[1], s[2], s[3]) <= tol) return true;
    for (const p of G.poly) if (inPoly(x, y, p)) return true;
    for (const c of G.circ) { const r = Math.hypot(x - c[0], y - c[1]); if (c[3] ? r <= c[2] + tol : Math.abs(r - c[2]) <= tol) return true; }
    for (const b of G.box) if (x >= b[0] - 3 && x <= b[2] + 3 && y >= b[1] - 3 && y <= b[3] + 3) return true;
    return false;
  }

  window.TWDrawX = { TOOLS, GROUPS, GNAME, UI, ICON, paint, hit };
})();
