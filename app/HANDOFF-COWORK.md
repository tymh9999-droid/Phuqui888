# Handoff for Cowork: TradeWise Notebook (Dec 10, 2026)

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
5. After changing `sw.js` or the app files, bump `const V='tradewise-v2'` in `sw.js` so users get the update.

## Known limits / next ideas
- Pro status is stored in localStorage, so a tech-savvy user can fake it. For stronger protection, verify the key on the server.
- Translate the lesson texts (`LS` array) and coach notes.
- Add Privacy, Terms, Refund and Risk disclaimer pages to the website.
- To add a language: append it to `LANGS`, `ORDER` and `LOCALE` in `i18n.js`, and add one more `|`-separated value to every entry.
