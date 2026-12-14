/* TradeWise Backtest instrument list.
   src: 'binance' = free public candles, works with no setup. 'api' = served by the tradewise-data Worker (needs its key).
   mult: USD value of a 1.0 price move for 1 unit (lot / contract / share / coin). conv 'inv': USD is the base currency.
   comm: default commission per side (perUnit USD, or pct of notional). Every default can be changed in session settings. */
(function (root) {
  'use strict';
  const L = [];
  const add = (c, list, base) => { for (const x of list) L.push(Object.assign({ c }, base, x)); };
  add('Crypto', [
    ['BTCUSDT', 'Bitcoin'], ['ETHUSDT', 'Ethereum'], ['SOLUSDT', 'Solana'], ['BNBUSDT', 'BNB'], ['XRPUSDT', 'XRP'], ['DOGEUSDT', 'Dogecoin'],
    ['ADAUSDT', 'Cardano'], ['AVAXUSDT', 'Avalanche'], ['LINKUSDT', 'Chainlink'], ['DOTUSDT', 'Polkadot'], ['TRXUSDT', 'TRON'], ['LTCUSDT', 'Litecoin'],
    ['BCHUSDT', 'Bitcoin Cash'], ['TONUSDT', 'Toncoin'], ['SHIBUSDT', 'Shiba Inu'], ['NEARUSDT', 'NEAR'], ['ATOMUSDT', 'Cosmos'], ['UNIUSDT', 'Uniswap'],
    ['APTUSDT', 'Aptos'], ['ARBUSDT', 'Arbitrum'], ['OPUSDT', 'Optimism'], ['SUIUSDT', 'Sui'], ['PEPEUSDT', 'Pepe'], ['INJUSDT', 'Injective'],
    ['FILUSDT', 'Filecoin'], ['ETCUSDT', 'Ethereum Classic'], ['XLMUSDT', 'Stellar'], ['AAVEUSDT', 'Aave'], ['HBARUSDT', 'Hedera'], ['WIFUSDT', 'dogwifhat'],
    ['FETUSDT', 'Fetch.ai'], ['TIAUSDT', 'Celestia'], ['SEIUSDT', 'Sei']
  ].map(([s, n]) => ({ s, n, q: s })), { src: 'binance', mult: 1, unit: 'coin', commType: 'pct', comm: 0.1, auto: 1 });
  add('Forex', [
    ['EURUSD', 'Euro / US Dollar'], ['GBPUSD', 'British Pound / US Dollar'], ['AUDUSD', 'Australian Dollar / US Dollar'], ['NZDUSD', 'New Zealand Dollar / US Dollar']
  ].map(([s, n]) => ({ s, n, prec: 5, pip: 0.0001 })), { src: 'api', mult: 100000, unit: 'lot', lotStep: 0.01, commType: 'perUnit', comm: 3.5 });
  add('Forex', [
    ['USDJPY', 'US Dollar / Japanese Yen', 3, 0.01], ['USDCHF', 'US Dollar / Swiss Franc', 5, 0.0001], ['USDCAD', 'US Dollar / Canadian Dollar', 5, 0.0001]
  ].map(([s, n, prec, pip]) => ({ s, n, prec, pip })), { src: 'api', mult: 100000, conv: 'inv', unit: 'lot', lotStep: 0.01, commType: 'perUnit', comm: 3.5 });
  add('Metals', [
    { s: 'XAUUSD', n: 'Gold spot · 1 lot = 100 oz', mult: 100, prec: 2, pip: 0.1 },
    { s: 'XAGUSD', n: 'Silver spot · 1 lot = 5,000 oz', mult: 5000, prec: 3, pip: 0.01 }
  ], { src: 'api', unit: 'lot', lotStep: 0.01, commType: 'perUnit', comm: 3.5 });
  add('Futures', [
    { s: 'NQ', n: 'E-mini Nasdaq-100 · $20/pt', mult: 20, px: 'NDX' }, { s: 'MNQ', n: 'Micro Nasdaq-100 · $2/pt', mult: 2, px: 'NDX', comm: 0.62 },
    { s: 'ES', n: 'E-mini S&P 500 · $50/pt', mult: 50, px: 'SPX' }, { s: 'MES', n: 'Micro S&P 500 · $5/pt', mult: 5, px: 'SPX', comm: 0.62 },
    { s: 'YM', n: 'E-mini Dow · $5/pt', mult: 5, px: 'DJI' }, { s: 'MYM', n: 'Micro Dow · $0.50/pt', mult: 0.5, px: 'DJI', comm: 0.62 },
    { s: 'RTY', n: 'E-mini Russell 2000 · $50/pt', mult: 50, px: 'RUT' }, { s: 'M2K', n: 'Micro Russell 2000 · $5/pt', mult: 5, px: 'RUT', comm: 0.62 },
    { s: 'GC', n: 'Gold futures · $100 per $1', mult: 100, px: 'XAUUSD' }, { s: 'MGC', n: 'Micro Gold · $10 per $1', mult: 10, px: 'XAUUSD', comm: 0.62 },
    { s: 'SI', n: 'Silver futures · $5,000 per $1', mult: 5000, px: 'XAGUSD', prec: 3 }, { s: 'SIL', n: 'Micro Silver · $1,000 per $1', mult: 1000, px: 'XAGUSD', prec: 3, comm: 0.62 },
    { s: 'CL', n: 'Crude oil WTI · $1,000 per $1', mult: 1000, px: 'WTI' }, { s: 'MCL', n: 'Micro crude oil · $100 per $1', mult: 100, px: 'WTI', comm: 0.62 }
  ], { src: 'api', unit: 'contract', lotStep: 1, commType: 'perUnit', comm: 2.25, prec: 2, proxy: 1 });
  add('Indices', [
    { s: 'US100', n: 'Nasdaq-100 index (CFD)', px: 'NDX' }, { s: 'US500', n: 'S&P 500 index (CFD)', px: 'SPX' },
    { s: 'US30', n: 'Dow Jones 30 index (CFD)', px: 'DJI' }, { s: 'US2000', n: 'Russell 2000 index (CFD)', px: 'RUT' }
  ], { src: 'api', mult: 1, unit: 'lot', lotStep: 0.1, commType: 'none', comm: 0, prec: 2 });
  add('Commodities', [
    { s: 'WTI', n: 'WTI crude oil (CFD) · 1 lot = 1,000 bbl', mult: 1000, lotStep: 0.01, prec: 2 }
  ], { src: 'api', unit: 'lot', commType: 'perUnit', comm: 3.5 });
  add('Stocks', [
    ['AAPL', 'Apple'], ['MSFT', 'Microsoft'], ['NVDA', 'NVIDIA'], ['TSLA', 'Tesla'], ['AMZN', 'Amazon'], ['META', 'Meta Platforms'], ['GOOGL', 'Alphabet'],
    ['AMD', 'AMD'], ['NFLX', 'Netflix'], ['AVGO', 'Broadcom'], ['JPM', 'JPMorgan Chase'], ['V', 'Visa'], ['COIN', 'Coinbase'], ['MSTR', 'MicroStrategy'],
    ['PLTR', 'Palantir'], ['INTC', 'Intel'], ['BA', 'Boeing'], ['DIS', 'Disney'], ['KO', 'Coca-Cola'], ['WMT', 'Walmart']
  ].map(([s, n]) => ({ s, n })), { src: 'api', mult: 1, unit: 'share', lotStep: 1, commType: 'none', comm: 0, prec: 2 });
  add('ETF', [
    ['SPY', 'SPDR S&P 500 ETF'], ['QQQ', 'Invesco QQQ (Nasdaq-100)'], ['IWM', 'iShares Russell 2000'], ['DIA', 'SPDR Dow Jones'],
    ['GLD', 'SPDR Gold Shares'], ['SLV', 'iShares Silver'], ['TLT', 'iShares 20+ Year Treasury'], ['USO', 'United States Oil Fund']
  ].map(([s, n]) => ({ s, n })), { src: 'api', mult: 1, unit: 'share', lotStep: 1, commType: 'none', comm: 0, prec: 2 });

  const CLASSES = ['Crypto', 'Forex', 'Metals', 'Futures', 'Indices', 'Commodities', 'Stocks', 'ETF'];
  /* Fill in sizes that depend on price (crypto) once the first candle is known. */
  function tune(sym, price) {
    const x = Object.assign({}, sym);
    if (x.auto && price > 0) {
      const k = Math.floor(Math.log10(price));
      x.lotStep = +('1e' + (-k));
      x.prec = Math.min(10, Math.max(2, 4 - k));
    }
    if (!x.lotStep) x.lotStep = 0.01;
    if (x.prec == null) x.prec = 2;
    if (!x.pip) x.pip = x.c === 'Futures' || x.c === 'Indices' ? 1 : Math.pow(10, -x.prec);
    return x;
  }
  const find = s => L.find(x => x.s === String(s || '').toUpperCase());
  const api = { list: L, CLASSES, find, tune, MARKET: { Crypto: 'Crypto', Forex: 'Forex', Metals: 'Metals', Futures: 'Futures', Indices: 'Indices', Commodities: 'Commodities', Stocks: 'Stocks', ETF: 'ETF', CSV: 'Stocks' } };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TWSYM = api;
})(typeof self !== 'undefined' ? self : this);
