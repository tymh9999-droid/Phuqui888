// node tests/backtest/engine.test.js
const { Engine, stats } = require('../../site/backtest/engine.js');
let pass = 0, fail = 0;
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
function eq(name, got, want) { if ((typeof want === 'number' ? near(got, want) : JSON.stringify(got) === JSON.stringify(want))) pass++; else { fail++; console.log('FAIL', name, 'got', got, 'want', want); } }
const B = (t, o, h, l, c) => ({ t, o, h, l, c });
const mk = cfg => { const e = new Engine(Object.assign({ balance: 10000, lotStep: 0.001 }, cfg)); e.onBar(B(0, 100, 101, 99, 100)); return e; };

// 1 market long, TP hit
{ const e = mk(); e.place({ side: 'long', qty: 2, sl: 95, tp: 110 }); e.onBar(B(1, 100, 111, 99, 108));
  const t = e.trades[0]; eq('mkt tp exit', t.exit, 110); eq('mkt tp pnl', t.pnl, 20); eq('mkt tp R', t.R, 2); eq('balance', e.balance, 10020); eq('reason', t.reason, 'tp'); }
// 2 short SL hit with slippage and commission per unit
{ const e = mk({ slip: 0.5, commType: 'perUnit', comm: 1 }); e.place({ side: 'short', qty: 3, sl: 105, tp: 90 });
  eq('short entry', e.pos[0].entry, 99.5); e.onBar(B(1, 101, 106, 100, 104));
  const t = e.trades[0]; eq('short sl exit', t.exit, 105.5); eq('short sl gross', t.gross, -18); eq('short comm', t.comm, 6); eq('short pnl', t.pnl, -24);
  eq('short risk', t.risk, 16.5); eq('short R', t.R, -24 / 16.5); }
// 3 gap through SL fills at open
{ const e = mk(); e.place({ side: 'long', qty: 1, sl: 95, tp: 110 }); e.onBar(B(1, 90, 92, 88, 91)); eq('gap sl at open', e.trades[0].exit, 90); }
// 4 gap through TP fills at open (better)
{ const e = mk(); e.place({ side: 'long', qty: 1, sl: 95, tp: 110 }); e.onBar(B(1, 112, 115, 111, 113)); eq('gap tp at open', e.trades[0].exit, 112); }
// 5 same bar SL+TP conservative -> SL; path mode bullish bar (O L H C) -> SL first, bearish (O H L C) -> TP first
{ const e = mk(); e.place({ side: 'long', qty: 1, sl: 95, tp: 105 }); e.onBar(B(1, 100, 106, 94, 101)); eq('cons both -> sl', e.trades[0].reason, 'sl'); }
{ const e = mk({ sameBar: 'path' }); e.place({ side: 'long', qty: 1, sl: 95, tp: 105 }); e.onBar(B(1, 100, 106, 94, 101)); eq('path bull -> sl', e.trades[0].reason, 'sl'); }
{ const e = mk({ sameBar: 'path' }); e.place({ side: 'long', qty: 1, sl: 95, tp: 105 }); e.onBar(B(1, 100, 106, 94, 99)); eq('path bear -> tp', e.trades[0].reason, 'tp'); eq('path bear tp px', e.trades[0].exit, 105); }
{ const e = mk(); e.place({ side: 'long', qty: 1, sl: 95, tp: 105 }); e.onBar(B(1, 100, 106, 94, 99)); eq('cons bear -> sl', e.trades[0].reason, 'sl'); }
// 6 buy limit: fills at limit, or better open on gap
{ const e = mk(); e.place({ side: 'long', type: 'limit', price: 98, qty: 1 }); e.onBar(B(1, 99.5, 100, 97, 99)); eq('limit fill', e.pos[0].entry, 98); }
{ const e = mk(); e.place({ side: 'long', type: 'limit', price: 98, qty: 1 }); e.onBar(B(1, 96, 97, 95, 96.5)); eq('limit gap better', e.pos[0].entry, 96); }
// 7 buy stop: fills at stop + slip, or worse open on gap
{ const e = mk({ slip: 0.1 }); e.place({ side: 'long', type: 'stop', price: 102, qty: 1 }); e.onBar(B(1, 100.5, 103, 100, 102.5)); eq('stop fill', e.pos[0].entry, 102.1); }
{ const e = mk(); e.place({ side: 'long', type: 'stop', price: 102, qty: 1 }); e.onBar(B(1, 104, 105, 103, 104)); eq('stop gap worse', e.pos[0].entry, 104); }
// 8 order not touched stays pending; invalid orders rejected
{ const e = mk(); e.place({ side: 'long', type: 'limit', price: 95, qty: 1 }); e.onBar(B(1, 100, 101, 96, 100)); eq('pending', e.orders.length, 1); eq('no pos', e.pos.length, 0); }
{ const e = mk(); eq('bad sl', !!e.place({ side: 'long', qty: 1, sl: 101 }).err, true); eq('bad tp', !!e.place({ side: 'short', qty: 1, tp: 101 }).err, true);
  eq('bad limit', !!e.place({ side: 'long', type: 'limit', price: 101, qty: 1 }).err, true); eq('bad stop', !!e.place({ side: 'short', type: 'stop', price: 101, qty: 1 }).err, true); eq('tiny', !!e.place({ side: 'long', qty: 0.0001 }).err, true); }
// 9 stop entry then TP within the same up segment (path) -> both on one bar
{ const e = mk({ sameBar: 'path' }); e.place({ side: 'long', type: 'stop', price: 102, qty: 1, sl: 99, tp: 104 }); e.onBar(B(1, 100.5, 105, 100.4, 104.5));
  eq('stop->tp same bar', e.trades.length, 1); eq('stop->tp pnl', e.trades[0].pnl, 2); }
// conservative: after the fill the rest of the path (H=105, C=104.5) never reaches SL 99 -> TP stands
{ const e = mk(); e.place({ side: 'long', type: 'stop', price: 102, qty: 1, sl: 99, tp: 104 }); e.onBar(B(1, 100.5, 105, 100.4, 104.5)); eq('cons stop->tp', e.trades[0].reason, 'tp'); }
// 10 forex USD-base pair (USDJPY): P&L divided by exit price. 1 lot = 100000, buy 0.5 lot at 150, exit 151
{ const e = new Engine({ balance: 10000, mult: 100000, conv: 'inv', lotStep: 0.01 }); e.onBar(B(0, 150, 150.2, 149.8, 150)); e.place({ side: 'long', qty: 0.5, tp: 151 }); e.onBar(B(1, 150.1, 151.2, 150, 151.1));
  eq('usdjpy pnl', e.trades[0].pnl, 1 * 0.5 * 100000 / 151); }
// 11 EURUSD 1 lot 20 pips = $200; risk sizing 1% of 10000 with 20 pip stop = 0.5 lot
{ const e = new Engine({ balance: 10000, mult: 100000, lotStep: 0.01 }); e.onBar(B(0, 1.1, 1.1005, 1.0995, 1.1));
  eq('size for risk', e.sizeForRisk(1.1, 1.098, 100), 0.5); e.place({ side: 'long', qty: 1, sl: 1.098, tp: 1.102 }); e.onBar(B(1, 1.1, 1.1025, 1.0999, 1.102)); eq('eurusd 20 pips', e.trades[0].pnl, 200); }
// 12 MNQ $2 per point, 3 contracts, 25 points; commission $0.62 per side per contract
{ const e = new Engine({ balance: 50000, mult: 2, lotStep: 1, commType: 'perUnit', comm: 0.62 }); e.onBar(B(0, 21000, 21005, 20995, 21000));
  e.place({ side: 'long', qty: 3, sl: 20980, tp: 21025 }); e.onBar(B(1, 21001, 21030, 20999, 21020)); eq('mnq pnl', e.trades[0].pnl, 150 - 3.72); eq('mnq R', e.trades[0].R, (150 - 3.72) / 120); }
// 13 percent commission (crypto 0.1% per side)
{ const e = new Engine({ balance: 10000, commType: 'pct', comm: 0.1, lotStep: 0.0001 }); e.onBar(B(0, 50000, 50100, 49900, 50000));
  e.place({ side: 'long', qty: 0.1 }); e.onBar(B(1, 50000, 51000, 49950, 51000)); const t = e.closePos(e.pos[0].id); eq('pct comm', t.comm, 5 + 5.1); eq('pct pnl', t.pnl, 100 - 10.1); }
// 14 partial close and breakeven
{ const e = mk(); e.place({ side: 'long', qty: 4, sl: 96, tp: 120 }); e.onBar(B(1, 100, 104, 100, 104));
  const t1 = e.closePos(e.pos[0].id, 1); eq('partial pnl', t1.pnl, 4); eq('remaining', e.pos[0].qty, 3); eq('partial R', t1.R, 1);
  eq('be ok', e.breakeven(e.pos[0].id).ok, true); e.onBar(B(2, 103, 103.5, 99, 99.5)); eq('be exit', e.trades[1].exit, 100); eq('be pnl', e.trades[1].pnl, 0); }
// 15 modify validation
{ const e = mk(); e.place({ side: 'long', qty: 1 }); eq('modify bad', !!e.modify(e.pos[0].id, 100.5, null).err, true); eq('modify ok', e.modify(e.pos[0].id, 99, 103).ok, true); }
// 16 MAE / MFE
{ const e = mk(); e.place({ side: 'long', qty: 1 }); e.onBar(B(1, 100, 103, 98, 101)); e.closePos(e.pos[0].id); eq('mae', e.trades[0].mae, 2); eq('mfe', e.trades[0].mfe, 3); }
// 17 serialization round-trip
{ const e = mk(); e.place({ side: 'long', type: 'limit', price: 97, qty: 1, sl: 95 }); const j = JSON.parse(JSON.stringify(e)); const e2 = Engine.from(j);
  e2.onBar(B(1, 99, 99, 96, 98)); eq('restore fill', e2.pos[0].entry, 97); }
// 18 stats on known trades
{ const T = [10, -5, 20, -5, -5, 0, 15].map((p, i) => ({ id: i + 1, side: i % 2 ? 'short' : 'long', pnl: p, R: p / 5, tIn: 86400 * i, tOut: 86400 * i + 3600, comm: 0, bars: 2, reason: 'tp' }));
  const s = stats(T, 1000); eq('n', s.n, 7); eq('wins', s.wins, 3); eq('losses', s.losses, 3); eq('net', s.net, 30); eq('pf', s.pf, 45 / 15);
  eq('avgWin', s.avgWin, 15); eq('avgLoss', s.avgLoss, 5); eq('payoff', s.payoff, 3); eq('mdd', s.mdd, 10); eq('mcl', s.maxConsLosses, 2); eq('mcw', s.maxConsWins, 1);
  eq('end', s.end, 1030); eq('mddPct', s.mddPct, 10 / 1025); eq('long n', s.long.n, 4); eq('long net', s.long.net, 40); eq('sumR', s.sumR, 6); }
// 19 property test: final balance == start + sum(pnl) on random sessions, never NaN
{ let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let bad = 0;
  for (let run = 0; run < 300; run++) {
    const e = new Engine({ balance: 10000, slip: rnd() < .5 ? 0 : 0.05, commType: rnd() < .5 ? 'perUnit' : 'pct', comm: rnd(), sameBar: rnd() < .5 ? 'path' : 'conservative', lotStep: 0.01 });
    let px = 100; e.onBar(B(0, px, px + 1, px - 1, px));
    for (let i = 1; i < 200; i++) {
      if (rnd() < 0.15) { const long = rnd() < .5, c = e.last.c, d = 0.5 + rnd() * 3, ty = ['market', 'limit', 'stop'][Math.floor(rnd() * 3)];
        const pr = ty === 'market' ? c : ty === 'limit' ? (long ? c - d : c + d) : (long ? c + d : c - d), ref = ty === 'market' ? c + (long ? 0.06 : -0.06) : pr;
        e.place({ side: long ? 'long' : 'short', type: ty, price: pr, qty: 1 + Math.floor(rnd() * 5), sl: long ? ref - d : ref + d, tp: long ? ref + 2 * d : ref - 2 * d }); }
      if (rnd() < 0.03 && e.pos.length) e.closePos(e.pos[0].id, rnd() < .5 ? 1 : null);
      const o = px + (rnd() - .5) * 1.5, c = o + (rnd() - .5) * 4; const h = Math.max(o, c) + rnd() * 2, l = Math.min(o, c) - rnd() * 2; px = c; e.onBar(B(i, o, h, l, c));
    }
    e.closeAll('end');
    const sum = e.trades.reduce((a, t) => a + t.pnl, 0), s = stats(e.trades, 10000);
    if (!near(e.balance, 10000 + sum, 1e-5) || !near(s.end, e.balance, 1e-5) || e.trades.some(t => !Number.isFinite(t.pnl)) || e.pos.length) bad++;
  }
  eq('property runs ok', bad, 0); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
