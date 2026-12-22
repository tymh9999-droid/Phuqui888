# TradeWise fix 2, 22 Dec 2026: article FAQ + Replay Lab phone toolbar + /backtest/ description
Base: Pages e6777e97 originals (PAGES-HASH-old.txt = live Pages manifest hashes; byte-exact). None of these 4 articles is in the SEO patch.

1. FAQ (visible <details> + FAQPage JSON-LD), answers taken from each article's own text; dateModified and the visible "Updated" date set to 2026-12-22:
   learn/es-vs-nq-which-to-trade.html, learn/prop-firm-drawdown-rules.html, learn/position-sizing-how-much-to-risk-per-trade.html
2. FAQPage JSON-LD only (the article already shows this FAQ): learn/how-much-money-to-day-trade-futures.html
3. backtest/studio72.css: on screens <= 600px hide the duplicate drawing shortcuts in the bottom bar (they are in the left rail) so Bars / - + / Fit fit, and let the account strip wrap instead of cutting "Unrealized P&L".
4. /backtest/ sign-in page (Pages login.html, served without a session): meta description 161 -> 156 chars (drop "your"). Exact pair in edits-backtest.json.

edits-learn.json / edits-backtest.json: exact old -> new strings (each old string occurs once). Same method as fix 1: apply on the Pages response, check old hashes, fall back to the original.
Not done on purpose: datePublished for the 24 older articles. No reliable first-publish date was found (repo history starts 14 Dec, pages show only "Updated"), so no date was guessed.
Rollback: serve rollback/ originals (or remove the Worker edits).
