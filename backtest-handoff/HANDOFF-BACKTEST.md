# Handoff for Cowork: TradeWise Backtest (Dec 14, 2026)

A free TradingView / FX Replay style backtest page at **jointradewise.com/backtest/**.
Users replay the market bar by bar, trade it, get a full statistics report, and send the trades into
TradeWise Notebook. The goal is to keep visitors on the site longer and lead them to the app.

GitHub: `tymh9999-droid/Phuqui888`, branch `javis/serene-albattani-5e0lg4`.
Design canvas (owner only): https://claude.ai/artifact/PKw3SzrbEtxLreEqWHhqHJ

## Rules (unchanged, read first)
- **Never upload a partial zip into the Worker `tradewise`.** A zip replaces the WHOLE site.
  `TradeWise-Backtest.zip` is NOT a site: copy its `backtest/` folder into the full site source, then deploy the full site.
- `app.jointradewise.com` zips go only to the Worker `summer-mouse-79d5`.
- The app's `sw.js` is now `tradewise-v8`. Bump it again after any app change.
- No price on product images. No fake reviews, ratings or profit claims. The page says results are hypothetical.

## What is in the zip
| Path | What it is | Where it goes |
|---|---|---|
| `backtest/index.html` | The page (layout, styles, settings at the top) | site source `/backtest/` |
| `backtest/bt.js` | UI: replay, orders, drawings, indicators, report, sessions, EN/VI | `/backtest/` |
| `backtest/engine.js` | Fill engine and statistics (no DOM, tested) | `/backtest/` |
| `backtest/data.js` | Candles: Binance, data Worker, CSV import | `/backtest/` |
| `backtest/symbols.js` | 89 instruments in 8 classes | `/backtest/` |
| `backtest/lib/` | TradingView Lightweight Charts 5.4.0 + Apache-2.0 LICENSE + NOTICE | `/backtest/lib/` (keep the license files) |
| `cloudflare/tradewise-data.js` | New Worker `tradewise-data` (market data proxy) | Cloudflare Workers |
| `backtest-home-block.html` | Homepage section "Free Backtest simulator" | paste into the homepage |
| `headers-backtest.txt` | `_headers` rules for `/backtest/*` (CSP) | merge into the site `_headers` |
| `tests/` | Engine, data and Worker tests | not deployed |

## Deploy order
### 1. App v8 on app.jointradewise.com (needed for "Send to TradeWise Notebook")
Upload `TradeWise-Notebook.zip` (the 14 app files) to `summer-mouse-79d5` as before. v8 changes:
- Opens `/app/#bt=...` links from the backtest page.
  - Shows a confirmation sheet first; nothing is saved until the user taps Import.
  - Puts the trades in a separate "Backtest · SYMBOL" account.
- Backtest accounts are left out of the All accounts total and out of the free plan's one-account limit.
- Importing the same backtest again replaces its trades instead of duplicating them.
- Journal → Trading files has a link to the free Backtest (web only, hidden in the native apps).
- New strings are translated in all 14 languages (`i18n2.js`).

Until v8 is live, the button opens the old app, which ignores the link.
Users can still use the report's "TradeWise CSV" export and the app's CSV import.

### 2. Data Worker `tradewise-data` (forex, gold, silver, oil, futures, indices, stocks, ETFs)
Crypto works without this step: the page reads Binance's free public candles straight from the browser.
1. Create an account at twelvedata.com and copy the API key.
2. Create a Worker named `tradewise-data` and paste `cloudflare/tradewise-data.js`.
3. Add the secret `TWELVEDATA_KEY`. The key never reaches the browser, and the Worker only serves the symbols in its list.
4. Test it:
   - `https://tradewise-data.educationtradewise.workers.dev/health` should return `{"ok":true,"key":true}`.
   - `.../bars?s=EURUSD&tf=1h&from=1733011200&to=1733270400` should return bars.
   - Then try `XAUUSD`, `AAPL`, `NQ` (uses `NDX`) and `CL` (uses `WTI/USD`).
5. Check which symbols your plan covers.
   - The free Twelve Data plan allows 800 requests a day and 8 a minute.
   - Indices (`NDX`, `SPX`, `DJI`, `RUT`) and `WTI/USD` may need a paid plan.
   - A symbol the plan does not cover returns an error, and the page shows "could not load". It never shows fake data.
   - To change a mapping, edit the `MAP` object in the Worker.
6. Recommended: add one Cloudflare rate-limiting rule on the Worker's hostname, for example 60 requests per minute per IP.
   - Finished history is cached at the edge for 7 days and recent data for 2 minutes, so normal use stays small.
7. Optional: give the Worker a custom domain such as `data.jointradewise.com`.

### 3. Turn the data server on in the page
In `backtest/index.html`, near the top:
```
window.TWBT_CFG = { dataApi: '', appUrl: 'https://app.jointradewise.com/app/', productUrl: '/product' };
```
- `dataApi`: put the Worker URL, e.g. `https://tradewise-data.educationtradewise.workers.dev`.
  - Empty means only crypto and CSV upload; the other markets show "Needs data server".
  - If you use a custom domain, also change the host in the `connect-src` of the CSP (step 4).
- `appUrl`: where "Send to TradeWise Notebook" opens. When the app moves to `jointradewise.com/app/`, change it to `/app/`.
- `productUrl`: the "About the app" link in the report.

### 4. Main site (Worker `tradewise`), from the FULL source
1. Copy the folder `backtest/` to the site root, so the page is at `/backtest/`.
   - All script paths are absolute (`/backtest/...`), so `/backtest` and `/backtest/` both work.
2. Merge `headers-backtest.txt` into the site's `_headers`.
3. Add to `sitemap.xml`:
   ```
   <url><loc>https://jointradewise.com/backtest/</loc><lastmod>2026-12-14</lastmod></url>
   ```
4. Add a nav link `<a href="/backtest/">Backtest</a>` next to Tools.
5. Paste `backtest-home-block.html` on the homepage, below the app hero.
6. Deploy the whole site. Then submit the sitemap again in Search Console.

### 5. Check after deploy
- `/backtest/` loads BTCUSDT 1h with candles and no console errors.
  - Press ▶, place a Buy with a stop loss and 2R, and let it run until it closes.
  - Open Statistics.
- New session → Forex → EURUSD (after steps 2–3) loads candles.
- Send to TradeWise Notebook opens the app with the import sheet. Import, then check that the Backtest account is not in the All accounts total.
- Reload `/backtest/`: the session resumes where it stopped.
- Phone width: the chart, order ticket and tables stack, and all of them work.

## What the page does
- **Markets (89):**
  - 33 crypto pairs (Binance, no key).
  - 7 forex pairs, gold and silver.
  - 14 CME futures (NQ, MNQ, ES, MES, YM, MYM, RTY, M2K, GC, MGC, SI, SIL, CL, MCL) with real point values; prices come from the index or spot as a proxy, and the page says so.
  - 4 index CFDs, WTI oil, 20 US stocks and 8 ETFs.
  - Any CSV export: TradingView, MetaTrader, NinjaTrader or generic OHLC. The file stays on the device.
- **Replay:**
  - Pick a start date (or a random date) and a replay timeframe (1m–1D).
  - Play or pause at 6 speeds, step one bar, or step one candle on the chart timeframe.
  - Switch to a higher timeframe at any time: the forming candle is built only from bars already replayed, so there is no look-ahead.
- **Orders:**
  - Market, limit and stop orders, with stop loss and take profit.
  - Size by risk %, risk $ or units; 1R, 1.5R, 2R and 3R buttons.
  - Click the chart to set a price.
  - Live risk/reward lines on the chart.
  - Breakeven, close half and close; edit SL/TP in the table.
  - Setup tag and a note per trade.
- **Costs:** commission per side ($ per unit or % of notional) and slippage. Defaults are realistic per market and can be edited.
- **Report:**
  - Net profit and return, win rate against the breakeven win rate, profit factor.
  - Expectancy in $ and R, with a 90% confidence range.
  - Max drawdown in $ and %.
  - Average win and loss, payoff ratio, largest win and loss, streaks.
  - SQN, recovery factor, commissions, holding time.
  - Monte Carlo drawdown (1,000 reshuffles).
  - Equity and drawdown curves.
  - R distribution, plus results by hour, weekday, session, long/short, exit reason and setup.
  - Full trade list with MAE/MFE.
  - Export as CSV, TradeWise CSV or Print/PDF.
- **Sessions:** saved on the device (localStorage) and resumed after a reload. A sessions list lets users resume or delete.
- **Other:**
  - EN/VI, dark/light theme, keyboard shortcuts (Space, →, Shift+→, Esc).
  - EMA ×3, SMA, Bollinger, VWAP, RSI and volume.
  - Horizontal and trend lines.

## Fill rules (also shown on the page under "How fills work")
- **Market orders:** fill at the close of the last visible bar, plus slippage.
- **When pending orders, SL and TP are checked:**
  - From the next bar on.
  - The bar path is open→low→high→close for a rising bar, and open→high→low→close for a falling bar.
- **Gaps:** an order past its level fills at the open. A limit gets the better price; a stop gets the worse price.
- **SL and TP inside the same bar:**
  - Default "conservative" mode counts the stop loss.
  - "Follow the bar path" mode takes the level the path reaches first.
- **Slippage:** applies to market orders, stop entries and stop losses.
- **Commission:** charged on entry and on exit.
- **P&L in USD:**
  - Forex 1 lot = 100,000 units; USD-base pairs are converted at the exit price.
  - Gold 1 lot = 100 oz; silver 5,000 oz.

## How it was checked
- `node tests/backtest/engine.test.js`: 68 hand-worked cases.
  - Market, limit and stop fills; gaps; same-bar SL/TP in both modes; slippage and both commission types.
  - USDJPY conversion, EURUSD pips, MNQ point value, risk sizing.
  - Partial close, breakeven, MAE/MFE, save/restore, statistics.
  - 300 random sessions where balance = start + sum of P&L.
- `node tests/backtest/gen.js <seed> out.json` and `python3 tests/backtest/check_engine.py out.json`:
  - An independent Python version of the fill rules and statistics.
  - 4 seeds × 400 random sessions, about 44,000 trades. 0 differences.
- `node tests/backtest/data.test.js`: 15 cases.
  - Resampling and Monday weeks.
  - TradingView, MetaTrader, NinjaTrader and date+time CSV formats; time zones; data cleaning; symbol settings.
- `node tests/backtest/worker.test.mjs`: 16 cases.
  - Symbol mapping, UTC, sorting, edge cache.
  - Refuses unknown symbols, timeframes, ranges and origins.
  - No key, plan errors, "no data", the key is not leaked, POST refused.
- **Browser (Playwright, desktop 1280–1600 px and 390 px phone, EN and VI):** 0 console errors.
  - Every action through the UI.
  - No look-ahead after a timeframe switch.
  - Session resume.
  - USDJPY and NQ through a mocked data Worker, CSV upload.
  - Send to the app: 12 trades and the net to the cent.
  - Re-import replaces the trades.
  - A broken link and a script-injection link are both rejected or escaped.
  - The app's earlier v7 tests (DCA, P&L, trading files) still pass.
- **Not tested here:** live Binance and Twelve Data calls, because this sandbox cannot reach them. The tests used synthetic candles. Please run the checks in step 5 after deploying.
