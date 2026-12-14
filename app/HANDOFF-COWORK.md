# Handoff for Cowork: TradeWise Notebook v8 (Dec 14, 2026)

Deploy `TradeWise-Notebook.zip` (14 app files, same list as v7) to `summer-mouse-79d5`. `sw.js` is `tradewise-v8`.
Changes (only `index.html`, `i18n2.js`, `sw.js`):
1. **Backtest import:**
   - Opens `/app/#bt=...` links from jointradewise.com/backtest/.
   - Shows a confirmation sheet; nothing is saved before the user taps Import.
   - Trades go into a separate "Backtest · SYMBOL" account.
   - The link is read only on the device; all text is escaped and every number is checked.
2. **Backtest accounts** are left out of the All accounts total and out of the free plan's one-account limit. Importing the same backtest again replaces its trades.
3. **Journal → Trading files** links to the free Backtest (web only).
4. **Translations:** new strings in all 14 languages.

Full backtest guide: `backtest-handoff/HANDOFF-BACKTEST.md`.

---

# Handoff for Cowork: TradeWise Notebook v7 (Dec 11, 2026)

## Deploy rules (read first)
- `sw.js` is now `const V='tradewise-v7'` (live was v6). Bump it again after any app change.
- **Never upload a partial zip into the Worker `tradewise`.** A zip replaces the WHOLE site. Use `TradeWise-Notebook-full.zip` (the full `site/` folder) for jointradewise.com.
- The app.jointradewise.com zip (`TradeWise-Notebook.zip`: the 14 app files) goes only to the Worker `summer-mouse-79d5`.
- The app now has 3 more files that must be uploaded with `index.html`: `assets.js`, `lessons.js`, `i18n2.js`. Without them the symbol logos, lessons and new translations are missing.
- No price on product images. No fake reviews, ratings or profit claims.

## What changed in v7
1. **$0 start:** new users get one empty "My account" at $0 and no demo data. Every new account starts at $0. Old installs with only sample data are reset once.
2. **"+" on All accounts:** picks one of 8 account types: Futures, Prop firm, Crypto futures, Crypto spot, Stocks, Forex, Options, DCA. Each type keeps its own formula: trade P&L, or holdings with average cost for Crypto spot and DCA. The free plan reuses the empty account; Pro adds unlimited accounts.
3. **Symbols:** about 290 assets with logos in `assets.js` (futures, crypto, US stocks, ETFs, VN stocks, forex, metals, indices, bonds, commodities), a search picker, and custom symbols.
4. **Side:** Buy/Sell in green/red. Spot and DCA show Buy/Sell only, never Long/Short.
5. **Net P&L ranges:** fixed bar with 30m, 4H, 1D, 7D, 30D, All. The choice is remembered.
6. **P&L calculator:**
   - An asset type at the top fills in the point value (CME specs, forex lots, gold 100 oz).
   - A single $ fee field; green/red results.
   - A long-term history table by month and by asset type, with **PDF** and CSV export.
7. **DCA:**
   - Asset type plus a required asset for every holding; buys and sells with date and time.
   - Saves to any DCA or spot account.
   - A portfolio table: invested, value, unrealized and realized P&L, allocation, full history. Numbers are green/red.
8. **Odds chart:** log scale for large results, Median label always readable, a warning when the inputs are unrealistic.
9. **Trading files:**
   - Journal → Trading files → Upload CSV, supporting Tradovate/Topstep, NinjaTrader, Binance, Bybit, IBKR, MetaTrader and generic CSV.
   - Trades are sorted by market, fees are optional, duplicates are skipped, and an import can be removed later.
   - The file is read only on the device.
10. **Lessons:** all 19 lessons rewritten and fact-checked, in English and Vietnamese (`lessons.js`).
11. **Translation:** `i18n2.js` adds about 240 strings and 50 patterns in all 14 languages for the new UI, lesson titles and coach notes.
    - Lesson bodies are full in **EN and VI only**. The other 12 languages show translated titles and English lesson bodies.

---

# Earlier handoff (Dec 10, 2026)

Paste this whole file into Cowork together with `TradeWise-Notebook-full.zip`.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app (journal, calculators, stats, lessons, Pro). |
| `i18n.js` | Translations for 14 languages. It translates UI text in place, auto-detects the language, and the globe button switches it. |
| `sw.js` | Service worker: offline cache. It only runs on https, never inside the Claude artifact viewer. |
| `manifest.webmanifest` | Install-to-home-screen settings, icons and shortcuts. |
| `icon-32/180/192/512.png` | App icons. |
| `LAUNCH-KIT.md` | Payhip/Gumroad listings, social posts, website checklist. |

Live preview (owner only): https://claude.ai/artifact/QNZ1bN5ETsx8bhbxUoaGYm
GitHub: `tymh9999-droid/Phuqui888`, branch `javis/serene-albattani-5e0lg4`, folder `app/`.

## What changed in this version
1. **14 languages:** en, vi, es, pt, fr, de, zh, ja, ko, id, th, hi, ru, ar (right to left). Lesson bodies (`.prose`) and coach notes are still English.
2. **Pro at $11.99/year:** new paywall with price, a Free vs Pro table and buy buttons.
   - Free: 1 account, 11 lessons, journal, calculators, basic stats.
   - Pro: unlimited accounts, 19 lessons, Edge Lab, Tilt guard, Discipline streak, Share card, Cost of mistakes, session stats, prop-firm tracking.
3. **New Pro features** (in `index.html`, the block starting with the comment `Pro pricing, Edge Lab, Tilt guard`):
   - `renderEdge()`: Bayesian Beta posterior per setup, P(win rate > breakeven), with a 90% range.
   - `renderTilt()`: tilt score 0–100 plus the count of days in a row with every trade on plan.
   - `shareCard()`: a 1080×1350 PNG of the results.
4. **Bug fixes:**
   - The trade form has a **Time** field. Past-date trades used to be saved at noon, which broke session stats.
   - Select `<option>`s now have fixed `value`s. Translated text had broken the size calculator.
   - A toast message no longer covers an open sheet.
5. **Data:** the backup file is downloaded and restored as JSON. `saveFile()` uses the Claude downloads capability inside an artifact, and a normal download on the website.
6. **Offline:** service worker, offline banner, and an **Install app** button in Settings.

## Must do before launch
1. Upload the files to **https://jointradewise.com/app/**. The jointradewise.com domain did not resolve from the cloud session, so check that the site is live.
2. Create a yearly $11.99 membership with license keys on **Payhip** and **Gumroad**.
3. In `index.html`, fill in:
   ```js
   const BUY={payhip:'',gumroad:''}; // paste your product URLs here
   ```
4. License checks run only on `jointradewise.com` (`PROD`, and the worker at `API`). The Cloudflare worker must accept Payhip and Gumroad keys, **reject expired yearly memberships**, and allow the origin `https://jointradewise.com`.
5. After changing `sw.js` or the app files, bump `const V` (now `tradewise-v7`) in `sw.js` so users get the update.

## Known limits / next ideas
- Pro status is stored in localStorage, so a tech-savvy user can fake it. For stronger protection, verify the key on the server.
- Translate the lesson texts (`LS` array) and coach notes.
- `privacy.html` and `terms.html` now exist. Add a Refund and Risk disclaimer page too, and confirm the contact address `support@jointradewise.com` is a real inbox.
- To add a language: append it to `LANGS`, `ORDER` and `LOCALE` in `i18n.js`, and add one more `|`-separated value to every entry.

## App Store / Google Play (new)
- The native project is in `mobile/` (Capacitor 9, app id `com.jointradewise.notebook`). Read `mobile/STORE-SUBMISSION.md` for the full step-by-step guide.
- `native.js` connects the app to native features. In the iOS and Android builds:
  - Pro is sold only via in-app subscription (RevenueCat, product `tradewise_pro_yearly`, entitlement `pro`). No Payhip/Gumroad links or license keys appear, as Apple guideline 3.1.1 requires.
  - The paywall shows the auto-renew terms, Restore Purchases, and Terms/Privacy links, as guideline 3.1.2 requires.
- Paste the RevenueCat public keys into `RC_KEYS` in `native.js`.
- To rebuild after editing `app/`, run `cd mobile && npm run sync`, then build in Xcode (Mac) and Android Studio.

## Website launch (2026-12-10)
Read **`site/DEPLOY.md`** first. In short:
- Upload `site/app/` to `jointradewise.com/app/`.
- Use the new app-first homepage `site/index.html`.
- Redeploy both workers from `cloudflare/`.
- Bind KV `LIC` to the license worker.
