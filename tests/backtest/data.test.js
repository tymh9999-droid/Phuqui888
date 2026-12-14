// node tests/backtest/data.test.js
const D = require('../../site/backtest/data.js'), SY = require('../../site/backtest/symbols.js');
let pass = 0, fail = 0; const eq = (n, g, w) => { if (JSON.stringify(g) === JSON.stringify(w)) pass++; else { fail++; console.log('FAIL', n, g, w); } };
// resample 1h -> 4h
const H = []; for (let i = 0; i < 9; i++) H.push({ t: 1700006400 + i * 3600, o: 10 + i, h: 12 + i, l: 9 + i, c: 11 + i, v: 1 });
const R = D.resample(H, 14400);
eq('4h buckets', R.map(b => b.t), [1700006400, 1700020800, 1700035200]);
eq('4h first', [R[0].o, R[0].h, R[0].l, R[0].c, R[0].v], [10, 15, 9, 14, 4]);
eq('partial last', [R[2].o, R[2].c, R[2].v], [18, 19, 1]);
eq('week starts monday', new Date(D.bucket(Date.UTC(2026, 11, 17, 15) / 1000, 604800) * 1000).toISOString(), '2026-12-14T00:00:00.000Z');
// CSV: TradingView (unix seconds)
let c = D.parseCSV('time,open,high,low,close,Volume\n' + Array.from({ length: 30 }, (_, i) => `${1700000000 + i * 3600},1,2,0.5,1.5,10`).join('\n'));
eq('tv csv', [c.bars.length, c.tf, c.bars[0].t], [30, '1h', 1700000000]);
// MetaTrader no header
c = D.parseCSV(Array.from({ length: 25 }, (_, i) => `2024.01.02,${String(i % 24).padStart(2, '0')}:00,1.1,1.2,1.0,1.15,100`).join('\n'));
eq('mt4 csv', [c.bars.length, c.bars[0].t], [24, Date.UTC(2024, 0, 2, 0) / 1000]);
// NinjaTrader semicolon
c = D.parseCSV(Array.from({ length: 22 }, (_, i) => `20240102 ${String(10 + Math.floor(i / 12)).padStart(2, '0')}${String((i % 12) * 5).padStart(2, '0')}00;100;101;99;100.5;7`).join('\n'));
eq('nt csv', [c.bars.length, c.tf, c.bars[1].t - c.bars[0].t], [22, '5m', 300]);
// ISO with offset, header with date+time columns, comma decimals in semicolon files
c = D.parseCSV('Date;Time;Open;High;Low;Close\n' + Array.from({ length: 21 }, (_, i) => `2024-03-0${1 + Math.floor(i / 10)};${String(i % 10).padStart(2, '0')}:00;1,5;2,5;1,0;2,0`).join('\n'));
eq('date+time cols', [c.bars.length, c.bars[0].o, c.bars[0].t], [21, 1.5, Date.UTC(2024, 2, 1, 0) / 1000]);
eq('offset', D.time('2024-01-01T10:00:00+07:00'), Date.UTC(2024, 0, 1, 3) / 1000);
eq('bad csv', !!D.parseCSV('a,b\n1,2\n3,4').err, true);
// clean drops bad rows, fixes high/low, dedups
eq('clean', D.clean([{ t: 2, o: 1, h: 0.5, l: 2, c: 1.5 }, { t: 1, o: 1, h: 1, l: 1, c: NaN }, { t: 2, o: 1, h: 3, l: 1, c: 2 }]), [{ t: 2, o: 1, h: 3, l: 1, c: 2, v: 0 }]);
// symbols: every instrument valid, tune lot step / precision
for (const s of SY.list) if (!(s.mult > 0) || !['binance', 'api'].includes(s.src) || !SY.CLASSES.includes(s.c)) { fail++; console.log('bad symbol', s.s); }
eq('symbols unique', new Set(SY.list.map(s => s.s)).size, SY.list.length);
eq('btc tune', [SY.tune(SY.find('BTCUSDT'), 95000).lotStep, SY.tune(SY.find('BTCUSDT'), 95000).prec], [0.0001, 2]);
eq('pepe tune', [SY.tune(SY.find('PEPEUSDT'), 0.0000123).lotStep, SY.tune(SY.find('PEPEUSDT'), 0.0000123).prec], [100000, 9]);
eq('count', SY.list.length >= 85, true);
console.log(`${pass} passed, ${fail} failed, ${SY.list.length} instruments`); process.exit(fail ? 1 : 0);
