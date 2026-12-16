/* PQ Backtest — performance statistics computed only from simulated trades */
(function () {
  'use strict';
  const BT = (window.BT = window.BT || {});

  BT.computeStats = function (trades, startBalance, tz) {
    const n = trades.length;
    const st = { n, startBalance };
    if (!n) return st;
    const wins = trades.filter((t) => t.pnl > 0), losses = trades.filter((t) => t.pnl < 0);
    const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
    st.net = sum(trades, (t) => t.pnl);
    st.gross = sum(trades, (t) => t.gross);
    st.comm = sum(trades, (t) => t.comm);
    st.wins = wins.length; st.losses = losses.length; st.be = n - wins.length - losses.length;
    st.winRate = wins.length / n;
    st.grossWin = sum(wins, (t) => t.pnl);
    st.grossLoss = -sum(losses, (t) => t.pnl);
    st.profitFactor = st.grossLoss > 0 ? st.grossWin / st.grossLoss : (st.grossWin > 0 ? Infinity : 0);
    st.avgWin = wins.length ? st.grossWin / wins.length : 0;
    st.avgLoss = losses.length ? st.grossLoss / losses.length : 0;
    st.payoff = st.avgLoss > 0 ? st.avgWin / st.avgLoss : 0;
    st.expectancy = st.net / n;
    st.largestWin = wins.length ? Math.max(...wins.map((t) => t.pnl)) : 0;
    st.largestLoss = losses.length ? Math.min(...losses.map((t) => t.pnl)) : 0;

    const rs = trades.filter((t) => t.r != null).map((t) => t.r);
    st.rCount = rs.length;
    if (rs.length) {
      st.avgR = rs.reduce((a, b) => a + b, 0) / rs.length;
      st.totalR = rs.reduce((a, b) => a + b, 0);
      const sd = Math.sqrt(rs.reduce((a, r) => a + (r - st.avgR) ** 2, 0) / Math.max(1, rs.length - 1));
      st.sqn = sd > 0 ? Math.sqrt(Math.min(rs.length, 100)) * st.avgR / sd : 0;
    }

    // drawdown on closed-trade equity
    let eq = startBalance, peak = startBalance, maxDD = 0, maxDDPct = 0;
    const curve = [];
    for (const t of trades) {
      eq += t.pnl;
      curve.push({ time: t.exitTime, equity: eq });
      if (eq > peak) peak = eq;
      const dd = peak - eq;
      if (dd > maxDD) { maxDD = dd; maxDDPct = peak > 0 ? dd / peak : 0; }
    }
    st.maxDD = maxDD; st.maxDDPct = maxDDPct; st.curve = curve;
    st.recovery = maxDD > 0 ? st.net / maxDD : 0;

    // streaks
    let cw = 0, cl = 0; st.maxConsWin = 0; st.maxConsLoss = 0;
    for (const t of trades) {
      if (t.pnl > 0) { cw++; cl = 0; } else if (t.pnl < 0) { cl++; cw = 0; } else { cw = 0; cl = 0; }
      st.maxConsWin = Math.max(st.maxConsWin, cw); st.maxConsLoss = Math.max(st.maxConsLoss, cl);
    }

    st.avgHoldSec = sum(trades, (t) => t.exitTime - t.entryTime) / n;
    const longs = trades.filter((t) => t.side > 0), shorts = trades.filter((t) => t.side < 0);
    const side = (a) => ({ n: a.length, net: sum(a, (t) => t.pnl), winRate: a.length ? a.filter((t) => t.pnl > 0).length / a.length : 0 });
    st.long = side(longs); st.short = side(shorts);

    // MAE/MFE efficiency in R when SL exists
    const withR = trades.filter((t) => t.sl != null && Math.abs(t.entry - t.sl) > 0);
    if (withR.length) {
      st.avgMaeR = sum(withR, (t) => t.maePts / Math.abs(t.entry - t.sl)) / withR.length;
      st.avgMfeR = sum(withR, (t) => t.mfePts / Math.abs(t.entry - t.sl)) / withR.length;
    }

    // by hour / weekday (entry time, display tz)
    st.byHour = Array.from({ length: 24 }, () => ({ n: 0, net: 0 }));
    st.byDow = Array.from({ length: 7 }, () => ({ n: 0, net: 0 }));
    const byDay = {};
    for (const t of trades) {
      const d = new Date(t.entryTime * 1000 + BT.tzOffsetMs(t.entryTime * 1000, tz));
      const h = st.byHour[d.getUTCHours()]; h.n++; h.net += t.pnl;
      const w = st.byDow[d.getUTCDay()]; w.n++; w.net += t.pnl;
      const k = BT.dayKey(t.exitTime, tz);
      byDay[k] = (byDay[k] || 0) + t.pnl;
    }
    st.byDay = byDay;
    const days = Object.values(byDay);
    st.tradingDays = days.length;
    st.greenDays = days.filter((v) => v > 0).length;
    st.bestDay = days.length ? Math.max(...days) : 0;
    st.worstDay = days.length ? Math.min(...days) : 0;

    // tags
    const byTag = {};
    for (const t of trades) for (const tag of (t.tags || [])) {
      byTag[tag] = byTag[tag] || { n: 0, net: 0, wins: 0 };
      byTag[tag].n++; byTag[tag].net += t.pnl; if (t.pnl > 0) byTag[tag].wins++;
    }
    st.byTag = byTag;
    return st;
  };

  BT.tradesToCSV = function (trades, spec, tz) {
    const head = ['id', 'symbol', 'side', 'qty', 'entry_time', 'entry', 'exit_time', 'exit', 'sl', 'tp', 'reason', 'gross', 'commission', 'net_pnl', 'r_multiple', 'mae_pts', 'mfe_pts', 'bars', 'tags', 'rating', 'mistakes', 'note'];
    const esc = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const rows = trades.map((t) => [
      t.id, spec.sym, t.side > 0 ? 'LONG' : 'SHORT', t.qty,
      BT.fmtTime(t.entryTime, tz, true), t.entry, BT.fmtTime(t.exitTime, tz, true), t.exit,
      t.sl ?? '', t.tp ?? '', t.reason, t.gross.toFixed(2), t.comm.toFixed(2), t.pnl.toFixed(2),
      t.r == null ? '' : t.r.toFixed(2), t.maePts, t.mfePts, t.bars,
      (t.tags || []).join('|'), t.rating || '', (t.mistakes || []).join('|'), t.note || '',
    ].map(esc).join(','));
    return head.join(',') + '\n' + rows.join('\n');
  };
})();
