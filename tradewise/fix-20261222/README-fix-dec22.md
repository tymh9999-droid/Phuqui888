# TradeWise web fix, 22 Dec 2026 (5 files, Pages project tradewise-access)

Base: live Pages deployment e6777e97 (22 Dec 06:27 UTC). The 5 files below were hash-checked against it before patching.
Touches NO homepage file (tw-src/*, index.html) and no learn/ article, so it does not clash with the design session's SEO patch.

## Fixes
1. backtest/engine.js: open P&L now includes the exit commission. Before: Lab showed "+$0.01" open, then booked "-$0.09" on close. Now both match.
2. backtest/bt.js: exit marker on the chart showed "0" for small results (e.g. -0.09). Now shows "-0.09"; 10 or more still rounds.
3. backtest/login.js + login.css: "Checking access..." showed in red like an error. Now grey; real errors stay red.
4. assets/support.js: on phones the round chat button sat on top of the "Backtest free" bar (tools, blog, glossary, etc.) because chat-skin.css forces bottom:12px !important. The lift now uses an inline !important, so the button moves above the bar again.

## How to deploy
Replace these 5 files in the CURRENT full Pages build (same paths), then deploy the whole build. Never upload this zip alone.
Before replacing, live Pages hashes must still be:
- backtest/bt.js 1126cfa3766c176d792fcf4802cd6a3c
- backtest/engine.js 72c67c1d07a2bdef46c05d2afbb84565
- backtest/login.css 7d8c6fb87bdb1f5e74d403406d8ed652
- backtest/login.js 13d8bd7b7c6469a05b28e85efe8bb1d5
- assets/support.js 7b5e2444c36e8ab83142d2585b9b9351
If one differs, stop: the live file changed, re-apply the one-line edit instead.

New sha256: see the zip; listed in the thread report too.
Note: /assets/*.js is cached 1 day, so phones may keep the old support.js up to a day unless ?v=86 is bumped in the pages.

## Rollback
Put the files in rollback/ back, or in Cloudflare Pages > tradewise-access > Deployments > e6777e97 (or the one before the fix) > Rollback.

## Checked
node --check on all JS; engine test: open P&L -0.09 = booked -0.09 on a 0.10/side commission trade. Live Lab test on desktop and 500px width done before the fix (test email row and 2 event counts removed from D1 afterwards).
