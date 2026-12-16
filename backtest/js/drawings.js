/* PQ Backtest — drawing tools on a canvas overlay.
 * Anchors are stored as {t: utc seconds, p: price} so drawings survive timeframe changes.
 */
(function () {
  'use strict';
  const BT = (window.BT = window.BT || {});

  const FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.705, 0.786, 1, 1.272, 1.618];
  const TOOL_POINTS = { trend: 2, ray: 2, hline: 1, vline: 1, rect: 2, fib: 2, long: 2, short: 2, text: 1, measure: 2 };
  BT.TOOL_POINTS = TOOL_POINTS;

  class DrawingLayer {
    /**
     * conv: { toX(t), toY(p), fromX(x)->t, fromY(y)->p, snap(t,p)->{t,p}, spec(), tf(), rrInfo(entry, stop, target) }
     */
    constructor(host, conv) {
      this.host = host; this.conv = conv;
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'draw-layer';
      host.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      this.items = []; this.tool = 'cursor'; this.color = '#f5c542';
      this.draft = null; this.selected = null; this.drag = null; this.hover = null;
      this.stayInTool = false; this.nextId = 1;
      this.onChange = null; this.onToolChange = null;
      this._raf = 0;
      new ResizeObserver(() => this.resize()).observe(host);
      this.resize();
    }

    resize() {
      const r = this.host.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      this.w = r.width; this.h = r.height;
      this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
      this.canvas.style.width = r.width + 'px'; this.canvas.style.height = r.height + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    setTool(t) {
      this.tool = t; this.draft = null;
      this.canvas.style.pointerEvents = t === 'cursor' ? 'none' : 'auto';
      this.canvas.style.cursor = t === 'cursor' ? '' : 'crosshair';
      if (this.onToolChange) this.onToolChange(t);
      this.render();
    }
    load(items) { this.items = items || []; this.nextId = this.items.reduce((m, d) => Math.max(m, d.id + 1), 1); this.selected = null; this.render(); }
    changed() { if (this.onChange) this.onChange(this.items); this.render(); }
    removeSelected() {
      if (this.selected == null) return false;
      this.items = this.items.filter((d) => d.id !== this.selected); this.selected = null; this.changed(); return true;
    }
    clear() { this.items = []; this.selected = null; this.changed(); }

    // ------------------------------------------------------------- input (canvas in draw mode)
    localXY(e) { const r = this.host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    pointAt(x, y) {
      const t = this.conv.fromX(x), p = this.conv.fromY(y);
      if (t == null || p == null) return null;
      return this.conv.snap ? this.conv.snap(t, p, x, y) : { t, p };
    }

    drawDown(e) {
      const { x, y } = this.localXY(e);
      const pt = this.pointAt(x, y);
      if (!pt) return;
      const need = TOOL_POINTS[this.tool];
      if (!this.draft) {
        let text = '';
        if (this.tool === 'text') { text = prompt('Nội dung ghi chú:', '') || ''; if (!text) return; }
        this.draft = { id: this.nextId++, type: this.tool, pts: [pt], color: this.toolColor(this.tool), text };
        if (need === 1) return this.finishDraft();
        this.draft.pts.push({ ...pt });
      } else {
        this.draft.pts[this.draft.pts.length - 1] = pt;
        this.finishDraft();
      }
      this.render();
    }
    drawMove(e) {
      if (!this.draft) return;
      const { x, y } = this.localXY(e);
      const pt = this.pointAt(x, y);
      if (!pt) return;
      this.draft.pts[this.draft.pts.length - 1] = pt;
      this.render();
    }
    finishDraft() {
      const d = this.draft; this.draft = null;
      if (d.type === 'long' || d.type === 'short') {
        // pts: [entry@t1, stop@t2] -> add target at 2R
        const [a, b] = d.pts;
        const t2 = b.t > a.t ? b.t : a.t + (this.conv.tf() * 20);
        const risk = Math.abs(a.p - b.p) || a.p * 0.002;
        const dir = d.type === 'long' ? 1 : -1;
        const stop = a.p - dir * risk;
        d.pts = [{ t: a.t, p: a.p }, { t: t2, p: stop }, { t: t2, p: a.p + dir * risk * 2 }];
      }
      this.items.push(d);
      this.selected = d.id;
      if (!this.stayInTool) this.setTool('cursor');
      this.changed();
    }
    toolColor(t) {
      return { long: '#26a69a', short: '#ef5350', fib: '#f5c542', measure: '#5b9cf6', text: '#e6e6e6' }[t] || this.color;
    }

    // ------------------------------------------------------------- hit testing (cursor mode)
    handles(d) {
      const c = this.conv;
      if (d.type === 'hline') return [{ x: this.w - 40, y: c.toY(d.pts[0].p), i: 0 }];
      if (d.type === 'vline') return [{ x: c.toX(d.pts[0].t), y: 20, i: 0 }];
      if (d.type === 'long' || d.type === 'short') {
        const [e, s, t] = d.pts;
        const x1 = c.toX(e.t), x2 = c.toX(s.t);
        return [{ x: x1, y: c.toY(e.p), i: 0 }, { x: x1, y: c.toY(s.p), i: 1 }, { x: x1, y: c.toY(t.p), i: 2 }, { x: x2, y: c.toY(e.p), i: 3 }];
      }
      return d.pts.map((p, i) => ({ x: c.toX(p.t), y: c.toY(p.p), i }));
    }

    hitTest(x, y) {
      for (let k = this.items.length - 1; k >= 0; k--) {
        const d = this.items[k];
        for (const h of this.handles(d)) if (h.x != null && h.y != null && Math.hypot(h.x - x, h.y - y) < 7) return { d, handle: h.i };
        if (this.hitBody(d, x, y)) return { d, handle: -1 };
      }
      return null;
    }
    hitBody(d, x, y) {
      const c = this.conv, tol = 5;
      const P = d.pts.map((p) => ({ x: c.toX(p.t), y: c.toY(p.p) }));
      if (P.some((p) => p.x == null || p.y == null)) return false;
      switch (d.type) {
        case 'hline': return Math.abs(y - P[0].y) < tol;
        case 'vline': return Math.abs(x - P[0].x) < tol;
        case 'trend': case 'measure': return distSeg(x, y, P[0], P[1]) < tol;
        case 'ray': return distSeg(x, y, P[0], extend(P[0], P[1], this.w)) < tol;
        case 'text': return x >= P[0].x - 4 && x <= P[0].x + 8 * (d.text || '').length + 8 && Math.abs(y - P[0].y) < 12;
        case 'rect': case 'fib': {
          const x1 = Math.min(P[0].x, P[1].x), x2 = Math.max(P[0].x, P[1].x), y1 = Math.min(P[0].y, P[1].y), y2 = Math.max(P[0].y, P[1].y);
          if (d.type === 'fib') return x >= x1 - tol && x <= x2 + 200 && y >= y1 - tol && y <= y2 + tol;
          return x >= x1 - tol && x <= x2 + tol && y >= y1 - tol && y <= y2 + tol;
        }
        case 'long': case 'short': {
          const x1 = P[0].x, x2 = P[1].x, ys = [P[0].y, P[1].y, P[2].y];
          return x >= Math.min(x1, x2) && x <= Math.max(x1, x2) && y >= Math.min(...ys) && y <= Math.max(...ys);
        }
      }
      return false;
    }

    /** cursor-mode pointerdown; returns true if consumed */
    cursorDown(e) {
      const { x, y } = this.localXY(e);
      const hit = this.hitTest(x, y);
      if (!hit) { if (this.selected != null) { this.selected = null; this.render(); } return false; }
      this.selected = hit.d.id;
      this.drag = { d: hit.d, handle: hit.handle, start: this.pointAtRaw(x, y), orig: JSON.parse(JSON.stringify(hit.d.pts)) };
      this.render();
      return true;
    }
    pointAtRaw(x, y) { return { t: this.conv.fromX(x), p: this.conv.fromY(y) }; }
    cursorMove(e) {
      const { x, y } = this.localXY(e);
      if (!this.drag) {
        const hit = this.hitTest(x, y);
        const id = hit ? hit.d.id : null;
        if (id !== this.hover) { this.hover = id; this.render(); }
        return !!hit;
      }
      const { d, handle, start, orig } = this.drag;
      const cur = handle >= 0 ? this.pointAt(x, y) : this.pointAtRaw(x, y);
      if (!cur || cur.t == null || cur.p == null || start.t == null) return true;
      if (handle < 0) {
        const dt = cur.t - start.t, dp = cur.p - start.p;
        d.pts = orig.map((p) => ({ t: p.t + dt, p: p.p + dp }));
      } else if (d.type === 'long' || d.type === 'short') {
        const pts = JSON.parse(JSON.stringify(orig));
        if (handle === 0) { pts[0].p = cur.p; pts[0].t = cur.t; }
        else if (handle === 1) pts[1].p = cur.p;
        else if (handle === 2) pts[2].p = cur.p;
        else if (handle === 3) { pts[1].t = cur.t; pts[2].t = cur.t; }
        d.pts = pts;
      } else {
        d.pts[handle] = cur;
      }
      this.render();
      return true;
    }
    cursorUp() { if (this.drag) { this.drag = null; this.changed(); return true; } return false; }

    // ------------------------------------------------------------- render
    render() {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); });
    }
    _render() {
      const g = this.ctx;
      g.clearRect(0, 0, this.w, this.h);
      const all = this.draft ? this.items.concat([this.draft]) : this.items;
      for (const d of all) {
        g.save();
        try { this.drawItem(g, d, d.id === this.selected || d.id === this.hover || d === this.draft); } catch (e) { /* off-screen */ }
        g.restore();
      }
    }

    drawItem(g, d, active) {
      const c = this.conv, spec = c.spec();
      const P = d.pts.map((p) => ({ x: c.toX(p.t), y: c.toY(p.p) }));
      if (P.some((p) => p.x == null || p.y == null || !isFinite(p.x) || !isFinite(p.y))) {
        if (d.type !== 'hline' && d.type !== 'vline') return;
      }
      g.strokeStyle = d.color; g.fillStyle = d.color; g.lineWidth = active ? 2 : 1.4;
      g.font = '11px Inter, system-ui, sans-serif';
      const fp = (p) => p.toFixed(spec.dec);
      switch (d.type) {
        case 'trend': line(g, P[0], P[1]); break;
        case 'ray': line(g, P[0], extend(P[0], P[1], this.w * 3)); break;
        case 'hline': {
          const y = c.toY(d.pts[0].p); if (y == null) return;
          line(g, { x: 0, y }, { x: this.w, y });
          tag(g, fp(d.pts[0].p), this.w - 70, y, d.color);
          break;
        }
        case 'vline': { const x = c.toX(d.pts[0].t); if (x == null) return; line(g, { x, y: 0 }, { x, y: this.h }); break; }
        case 'rect': {
          g.globalAlpha = 0.12; g.fillRect(P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y);
          g.globalAlpha = 1; g.strokeRect(P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y);
          break;
        }
        case 'fib': {
          const [a, b] = d.pts, x1 = Math.min(P[0].x, P[1].x), x2 = Math.max(P[0].x, P[1].x) + 120;
          g.setLineDash([]);
          for (const lv of FIB) {
            const p = b.p + (a.p - b.p) * lv, y = c.toY(p);
            g.globalAlpha = lv === 0.5 || lv === 0.618 || lv === 0.705 ? 1 : 0.75;
            line(g, { x: x1, y }, { x: x2, y });
            g.fillText(lv + ' (' + fp(p) + ')', x2 + 4, y + 4);
          }
          g.globalAlpha = 0.4; g.setLineDash([4, 4]); line(g, P[0], P[1]);
          break;
        }
        case 'measure': {
          const [a, b] = d.pts, dp = b.p - a.p;
          g.globalAlpha = 0.12; g.fillRect(P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y); g.globalAlpha = 1;
          line(g, P[0], P[1]);
          const bars = Math.round((b.t - a.t) / c.tf());
          const ticks = Math.round(dp / spec.tick);
          const txt = (dp >= 0 ? '+' : '') + fp(dp) + ' (' + (dp / a.p * 100).toFixed(2) + '%)  ' + ticks + ' ticks  ' + bars + ' nến  ' + BT.fmtMoney(dp * spec.pointValue, true) + '/1';
          box(g, txt, (P[0].x + P[1].x) / 2, Math.min(P[0].y, P[1].y) - 14, '#1e2a3d', '#cfe0ff');
          break;
        }
        case 'text': box(g, d.text, P[0].x + (8 * d.text.length) / 2 + 4, P[0].y, 'rgba(20,24,32,.85)', d.color); break;
        case 'long': case 'short': {
          const [e, s, t] = d.pts, x1 = P[0].x, x2 = P[1].x, ye = P[0].y, ys = P[1].y, yt = P[2].y;
          g.globalAlpha = 0.18; g.fillStyle = '#ef5350'; g.fillRect(x1, ye, x2 - x1, ys - ye);
          g.fillStyle = '#26a69a'; g.fillRect(x1, ye, x2 - x1, yt - ye); g.globalAlpha = 1;
          g.strokeStyle = '#9aa4b2'; line(g, { x: x1, y: ye }, { x: x2, y: ye });
          const info = c.rrInfo(d.type === 'long' ? 1 : -1, e.p, s.p, t.p);
          const mid = (x1 + x2) / 2;
          box(g, 'TP ' + fp(t.p) + '  ' + info.tpTicks + ' ticks  ' + BT.fmtMoney(info.reward, true), mid, yt + (yt < ye ? -11 : 11), '#0f3b35', '#b9f3e8');
          box(g, 'SL ' + fp(s.p) + '  ' + info.slTicks + ' ticks  ' + BT.fmtMoney(-info.risk, true), mid, ys + (ys > ye ? 11 : -11), '#4a1e1e', '#ffd0d0');
          box(g, (d.type === 'long' ? 'LONG' : 'SHORT') + ' ' + fp(e.p) + '  R:R 1:' + info.rr.toFixed(2) + '  qty ' + info.qty, mid, ye, '#232a36', '#e6e6e6');
          break;
        }
      }
      if (active) {
        g.globalAlpha = 1; g.setLineDash([]);
        for (const h of this.handles(d)) {
          if (h.x == null || h.y == null) continue;
          g.fillStyle = '#0d1117'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5;
          g.beginPath(); g.arc(h.x, h.y, 4.5, 0, Math.PI * 2); g.fill(); g.stroke();
        }
      }
    }
  }

  function line(g, a, b) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  function extend(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    return { x: a.x + dx / L * len, y: a.y + dy / L * len };
  }
  function distSeg(x, y, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
    let t = L2 ? ((x - a.x) * dx + (y - a.y) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy));
  }
  function box(g, txt, cx, cy, bg, fg) {
    g.font = '11px Inter, system-ui, sans-serif';
    const w = g.measureText(txt).width + 10;
    g.fillStyle = bg; g.globalAlpha = 0.92;
    g.fillRect(cx - w / 2, cy - 9, w, 18);
    g.globalAlpha = 1; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, cx, cy); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }
  function tag(g, txt, x, y, color) {
    g.font = '11px Inter, system-ui, sans-serif';
    const w = g.measureText(txt).width + 8;
    g.fillStyle = color; g.fillRect(x, y - 8, w, 16);
    g.fillStyle = '#0d1117'; g.textBaseline = 'middle'; g.fillText(txt, x + 4, y); g.textBaseline = 'alphabetic';
  }

  BT.DrawingLayer = DrawingLayer;
})();
