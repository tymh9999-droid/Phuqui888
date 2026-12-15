Cowork, please deploy TradeWise v9 / site v46. Full steps and checks are in HANDOFF-COWORK-v9.md (attached). Files: TradeWise-Site-v46-FULL.zip, TradeWise-App-subdomain-v9.zip, TradeWise-License-Course-v9.zip.

Do these in order:
1. Payhip v9Ark → price $9.99 (keep license keys on). Gumroad tradewise-app-pro → $9.99 if it is live. Check that the Complete Edition bundle (Rx6DB) sends a license key; if not, stop and tell BOSS.
2. KV namespace bound as LIC → key `course:note-trading` = full contents of note-trading.json (inside TradeWise-License-Course-v9.zip). Read it back.
3. Worker tradewise-license → replace code with tradewise-license.js → Deploy. Keep the LIC binding and secrets.
4. Worker summer-mouse-79d5 → upload TradeWise-App-subdomain-v9.zip. Open app.jointradewise.com/app/ and reload twice (service worker tradewise-v9).
5. Worker tradewise → upload TradeWise-Site-v46-FULL.zip AS THE WHOLE SITE. Never upload a partial zip here.
6. Google Search Console → resubmit sitemap.xml, request indexing for / and /backtest/.

Checks after deploy:
- Homepage: "Backtest any market free" hero, plans Free / $9.99 / $27. Moon/sun button switches black/white with no page reload, and the price tape has no white bar in dark mode.
- /backtest/: TradeWise logo matches the site. New session → date, hour, minute, time zone, quick starts, Blind mode. Pick New York and check the summary line shows New York and UTC.
- App: Learn → NOTE TRADING course shows 28 modules; module 9 shows the $9.99 paywall; a real test key unlocks it.

Rules: never paste license keys or the course JSON into chat or anywhere public. Send BOSS a short report of each step: done or failed, with the error.
