# TradeWise SEO patch v86-seo (22 Dec 2026)
Base: live Pages project "tradewise-access", production deployment e6777e97 (22 Dec 06:27 UTC). Each file below was rebuilt byte-exact from the live snapshot (repo branch javis/keen-franklin-wz9iaw, 2f5ad02) and checked against the Cloudflare file hash of that deployment before editing. Only these 4 files change.

## What goes where
1. Pages project tradewise-access: replace these 4 files in the CURRENT build folder (same paths), keep every other file, functions and _worker.js as they are, then deploy:
   - /tw-src/home.txt  (homepage; served at / by Worker tradewise-preview)
   - /learn/mnq-vs-nq.html
   - /learn/topstep-consistency-rule-explained.html
   - /learn/futures-tick-value-cheat-sheet.html
   Before replacing, check the current file's Cloudflare hash equals "live hash" below. If not, the base changed: stop and re-apply the edits from SEO-PATCH-ready-to-paste-dec22.md instead.
2. Worker tradewise-preview: bump const V (now "4218d3a") to a new value, e.g. "4218d3b". The Worker fetches /tw-src/home.txt?v=V with a 24h edge cache, so without the bump the homepage change can take up to a day. No other Worker change.

| file | live hash (before) | new hash |
|---|---|---|
| /tw-src/home.txt | 5f2b276bcc3284f6ece1405090f14a10 | c898154442889e39fd600534fcd3367f |
| /learn/mnq-vs-nq.html | c93fe18c5a6bb9e9017c34fff3e3b42c | f6ed56fc02e19cc6e6399cddd4f48428 |
| /learn/topstep-consistency-rule-explained.html | f7cb18226e1b01b88cc34128842f451e | fdaa81e809eae56592f98595054a19e7 |
| /learn/futures-tick-value-cheat-sheet.html | 28ab09f86b8105dc51837f9d6e405b44 | a352af005f6e655469b60df79fe1c638 |

## Changes
- home.txt: English translation of the meta description (dictionary entry) and og:description -> "Free bar-by-bar backtesting simulator, trading journal and risk calculators for futures, crypto, forex and gold. Practise your plan before you risk money."; JSON-LD restored before </head> (Organization with sameAs, WebSite with alternateName Trade Wise / TradeWise Academy / NOTE TRADING, WebApplication Replay Lab, free); "Latest lessons" block with 5 plain article links + All lessons, inserted before <footer class="site"> (data-notr, so the translator leaves it alone). Vietnamese meta and title unchanged.
- mnq-vs-nq: meta + og description (was cut with "..."), datePublished 2026-12-03 in Article schema, FAQPage (4 questions).
- topstep: FAQPage (4 questions, numbers as in the article).
- tick value: <title> "MNQ, NQ, ES Tick Value: Futures Cheat Sheet (2026)".
Checked: all JSON-LD parses; homepage inline scripts pass node --check; diffs touch only the lines above.

## Rollback
Pages: Deployments > e6777e97 > Rollback. Worker: set V back to "4218d3a".

## After deploy
Tell the SEO thread: it checks the live pages and asks Google to re-crawl / and the 3 articles.
