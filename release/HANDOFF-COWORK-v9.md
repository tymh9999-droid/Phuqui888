# Handoff for Cowork: TradeWise v9 (Dec 14, 2026)

The website now leads with the **free backtest simulator** and the **TradeWise Notebook app at $9.99/year**.
The app gets the full **NOTE TRADING course (28 modules)** in Learn for Pro users. Website, app and
backtest all have a **black/white light-dark toggle** (no blue).

GitHub: `tymh9999-droid/Phuqui888`, branch `javis/serene-albattani-5e0lg4`.

## Rules (read first)
- **Never upload a partial zip into the Worker `tradewise`.** A zip replaces the WHOLE site.
  `TradeWise-Site-v46-FULL.zip` IS the whole site (v44 + changes, v46 = Dec 15 fixes). Upload it as one piece.
- `TradeWise-App-subdomain-v9.zip` goes only to the Worker `summer-mouse-79d5` (app.jointradewise.com).
- The app's `sw.js` is now `tradewise-v9`. Bump it again after any app change.
- No price on product images. No fake reviews, ratings or profit claims.
- Never paste a license key, API key or the course JSON into chat, email or a public place.

## Files
| File | What it is | Where it goes |
|---|---|---|
| `TradeWise-Site-v46-FULL.zip` | Full jointradewise.com site (63 pages + `/backtest/`) | Worker `tradewise` (whole site) |
| `TradeWise-App-subdomain-v9.zip` | app.jointradewise.com: landing page + `/app/` | Worker `summer-mouse-79d5` |
| `TradeWise-License-Course-v9.zip` → `tradewise-license.js` | License Worker with the new `/course` endpoint | Worker `tradewise-license` |
| `TradeWise-License-Course-v9.zip` → `note-trading.json` | Full course (179 KB, licensed content) | KV namespace bound as `LIC`, key `course:note-trading` |

## Steps, in this order

### 1. Payhip: price
1. Open payhip.com/b/v9Ark ("TradeWise App Pro (1 Year)"). Set the price to **$9.99**. Keep license keys ON.
2. If the Gumroad product `tradewise-app-pro` is live, set it to **$9.99** too.
3. Check that the **Complete Edition bundle (Rx6DB)** delivers a license key. The site now says the
   bundle includes lifetime app Pro. If the bundle has no key, tell BOSS before deploying the site.

### 2. Course into KV
1. Cloudflare → Storage & Databases → KV → the namespace bound to `tradewise-license` as `LIC`.
2. Add entry: key `course:note-trading`, value = the full contents of `note-trading.json`.
   Command line alternative:
   `wrangler kv key put --binding=LIC "course:note-trading" --path=note-trading.json --remote`
3. Read it back and check it starts with `{"product":"NOTE TRADING` and ends with `}`.

### 3. License Worker
1. Workers → `tradewise-license` → Edit code → replace with `tradewise-license.js` → Deploy.
2. Keep the existing `LIC` binding and any secrets.
3. Test (replace KEY with a real test key you own; do not share the result):
   - `POST /license {"key":"KEY","dev":"test-1"}` → `{"ok":true,...}` (unchanged behaviour)
   - `POST /course {"key":"KEY","dev":"test-1"}` → `{"ok":true,"rev":"2026-12-14","course":{...}}`
   - `POST /course {"key":"WRONG","dev":"x"}` → `{"ok":false,...}` (no course in the reply)

### 4. App subdomain
1. Upload `TradeWise-App-subdomain-v9.zip` to `summer-mouse-79d5`.
2. Open https://app.jointradewise.com/app/, reload twice (service worker `tradewise-v9`).
3. Check: Learn → "NOTE TRADING course" shows 28 modules, 3 marked Free; module 9 shows the $9.99 paywall;
   unlocking with a test key loads module 9; the moon/sun button switches black/white.

### 5. Main site
1. Upload `TradeWise-Site-v46-FULL.zip` to the Worker `tradewise` (whole site).
2. Check:
   - Homepage first screen: "Backtest any market free. Journal every trade for $9.99 a year."
   - `#plans`: Free / Pro $9.99 / Complete Edition $27. "Get Pro" opens payhip.com/b/v9Ark.
   - `/backtest/` loads BTCUSDT and replays. EURUSD, XAUUSD, NQ load through `tradewise-data`.
   - The moon/sun button in the nav switches the whole site to black and back; the choice carries
     to `/backtest/` and `/dashboard`.
   - Footer has "Products: Free backtest simulator, TradeWise Notebook app, App Pro $9.99/yr".
3. Google Search Console: submit `https://jointradewise.com/sitemap.xml` again, and request indexing for
   `/` and `/backtest/`. Run the homepage through the Rich Results Test (FAQ + SoftwareApplication).

### 6. After launch (first week)
- GA4: mark `click /backtest/` and `click payhip.com/b/v9Ark` as key events.
- Watch the tradewise-data Worker usage (Twelve Data quota). If it runs out, forex/gold/futures stop
  loading; crypto keeps working.

## What changed (for reference)
- Homepage rebuilt: backtest-first hero, plans with $9.99 app, price comparison table (sourced, dated),
  "4 problems that blow up new accounts" section, 4 new FAQs, JSON-LD for WebApplication,
  SoftwareApplication ($0 / $9.99 offers) and FAQPage (15 questions).
- Nav: Backtest · App · Tools · Markets · Learn · Academy · Shop, buttons "Backtest free" and "Get the app · $9.99".
- Section spacing reduced site-wide (120px → 72px desktop) so pages are denser.
- 41 Learn articles: end box now points to the backtest, the app and the Complete Edition.
- Sticky bar on 11 pages: "Practice before you risk money → Backtest free".
- Dark mode on every page (black `#000`, white text; P&L green/red kept for meaning only).
- Backtest: black/white palette, theme shared with the site (`tw-theme`), "Send to TradeWise Notebook" neutral.
- App: $9.99, Learn has two tabs (NOTE TRADING course / Quick lessons), search, progress, offline cache,
  13-language UI labels for the course screens.
- Course: 28 fixes to the source text, 3 new sections (contract specs, perpetual futures, risk-per-trade
  drawdown table) and a new Module 24 "Testing Your Edge".

## Update Dec 15 (site v46)
- TradingView ticker tape and widgets now switch light/dark instantly (no page reload, no white bar
  behind the tape in dark mode). Pages with static embeds (markets, calendar) still reload once.
- Backtest header uses the real TradeWise logo (same mark and Playfair wordmark as the site).
- Backtest "New session": date + hour + minute pickers, time zone choice (your zone, UTC, New York,
  London, Frankfurt, Tokyo, Singapore, Ho Chi Minh City, Sydney), quick starts (1 week … 2 years ago),
  "Unknown date" and Blind mode (dates hidden until the session ends). The chart axis, clock, tables
  and reports all use the chosen time zone. Click the date in the top bar to restart from another date.
- Check after deploy: /backtest/ → New session → pick New York → the summary line shows the start in
  New York and UTC.
