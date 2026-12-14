// Writes random scenarios with the JS engine's trades, for check_engine.py to replay independently.
const { Engine, stats } = require('../../site/backtest/engine.js');
let seed = +process.argv[2] || 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const out = [];
for (let run = 0; run < 400; run++) {
  const cfg = { balance: 10000, slip: rnd() < .5 ? 0 : 0.05, commType: ['none', 'perUnit', 'pct'][Math.floor(rnd() * 3)], comm: Math.round(rnd() * 100) / 100,
    sameBar: rnd() < .5 ? 'path' : 'conservative', lotStep: 0.01, mult: rnd() < .3 ? 2 : 1, conv: rnd() < .2 ? 'inv' : 'usd' };
  const e = new Engine(cfg), bars = [], acts = [];
  let px = 100; const b0 = { t: 0, o: px, h: px + 1, l: px - 1, c: px }; bars.push(b0); e.onBar(b0);
  for (let i = 1; i < 150; i++) {
    if (rnd() < 0.2) { const long = rnd() < .5, c = e.last.c, d = Math.round((0.3 + rnd() * 3) * 100) / 100, ty = ['market', 'limit', 'stop'][Math.floor(rnd() * 3)];
      const pr = ty === 'market' ? null : ty === 'limit' ? (long ? c - d : c + d) : (long ? c + d : c - d), ref = ty === 'market' ? c + (long ? 0.06 : -0.06) : pr;
      const a = { k: 'place', i, side: long ? 'long' : 'short', type: ty, price: pr, qty: 1 + Math.floor(rnd() * 5), sl: rnd() < .85 ? (long ? ref - d : ref + d) : null, tp: rnd() < .85 ? (long ? ref + 1.5 * d : ref - 1.5 * d) : null };
      const r = e.place(a); a.ok = !!r.ok; acts.push(a); }
    if (rnd() < 0.04 && e.pos.length) { const a = { k: 'close', i, id: e.pos[0].id, qty: rnd() < .5 ? 1 : null }; e.closePos(a.id, a.qty); acts.push(a); }
    if (rnd() < 0.02 && e.orders.length) { const a = { k: 'cancel', i, id: e.orders[0].id }; e.cancel(a.id); acts.push(a); }
    const o = Math.round((px + (rnd() - .5) * 1.5) * 100) / 100, c = Math.round((o + (rnd() - .5) * 4) * 100) / 100;
    const h = Math.round((Math.max(o, c) + rnd() * 2) * 100) / 100, l = Math.round((Math.min(o, c) - rnd() * 2) * 100) / 100; px = c;
    const b = { t: i * 3600, o, h, l, c }; bars.push(b); e.onBar(b);
  }
  e.closeAll('end');
  const s = stats(e.trades, cfg.balance);
  out.push({ cfg, bars, acts, trades: e.trades, balance: e.balance, stats: { n: s.n, wins: s.wins, net: s.net, pf: s.pf === Infinity ? 'inf' : s.pf, mdd: s.mdd, mcl: s.maxConsLosses, sqn: s.sqn, avgR: s.avgR } });
}
require('fs').writeFileSync(process.argv[3] || '/tmp/claude-0/s/312048902310/scratchpad/scen.json', JSON.stringify(out));
console.log('scenarios', out.length, 'trades', out.reduce((a, x) => a + x.trades.length, 0));
