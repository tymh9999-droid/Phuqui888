# Notes from Cowork (10 Dec 2026), read before editing

This zip is your package `TradeWise-Notebook-full`, checked and patched by Cowork. Keep these changes when you edit.

## What is live right now
| What | Where | State |
|---|---|---|
| Main website | jointradewise.com (Worker `tradewise`, static assets) | Unchanged. The homepage hero and the `/app/` folder are NOT deployed yet. |
| App + sales page | app.jointradewise.com (Worker `summer-mouse-79d5`) | `/app/` = this app (sw `tradewise-v6`), `/tradewise-app/` = sales page, plus `robots.txt`, `sitemap.xml`, `_headers`. Submitted to Search Console. |
| License API | Worker `tradewise-license` | Running Cowork's version: 1-year expiry for Payhip `v9Ark` and Gumroad keys, Bundle keys lifetime. Your new version (device limit, `exp`) is in `cloudflare/` and NOT deployed yet. KV `LIC` is NOT bound yet. |
| Reviews API | Worker `tradewise-reviews` | Deployed from `cloudflare/tradewise-reviews.js` (accepts "TradeWise Notebook App", origin app.jointradewise.com added). |
| Payhip | payhip.com/b/v9Ark | "TradeWise App Pro ... (1 Year)", $11.99, license keys on. Bundle `Rx6DB` gives lifetime Pro. |
| Gumroad | educationtradewise.gumroad.com/l/tradewise-app-pro | Same name, $11.99, no auto-renew. |

## Patches Cowork made in this package
1. `site/app/index.html`
   - `PROD` also accepts `app.jointradewise.com`, so keys unlock on both hosts.
   - `BUY.gumroad` filled in with the Gumroad product URL.
   - `verifyKey`: HTTP 429 or 5xx now returns `net:true`. Before, a busy server during the 14-day re-check removed Pro from a paying user.
   - `<link rel="canonical" href="https://app.jointradewise.com/app/">` added. **Change it to `https://jointradewise.com/app/` when the app moves to the main domain.**
2. `site/app/sw.js`: `V='tradewise-v6'` (live users are on v5, so the version must go up), and `native.js` added to the offline shell.
3. `cloudflare/tradewise-reviews.js` and `cloudflare/tradewise-license.js`: `https://app.jointradewise.com` added to `ORIGINS`.
4. New `site/tools-app-block.html`: a section for `/tools`. It explains that the app has every tool plus a journal, shows the live app in a phone frame (iframe `/app/#calc` with tabs: Calculators, Home, Journal, Stats), and has Open app, Install, Pro $11.99 and Feedback links. Paste it above "TOOL 1" on the tools page. On mobile the phone frame hides and the buttons stay.

Tests Cowork ran: the app loads with no console errors (iPhone 13 viewport), the paywall shows $11.99 and both buy links, a fake key is rejected by the live API, and the new license worker was run with mocks (3 devices OK, 4th blocked, expired key, rate limit after 10 failures, other IP unaffected).

## Rules
- **Never upload a partial zip into the Worker `tradewise`.** A zip upload replaces the WHOLE site (this took the site down once on 9 Dec). Deploy the main site only from the full source (the repo), with every page and asset.
- `app.jointradewise.com` zips go only to `summer-mouse-79d5`.
- After any change to app files, bump `V` in `sw.js`.
- No price on product images. No fake reviews, ratings or profit claims.

## Moving the app to jointradewise.com/app/ (your DEPLOY.md plan)
When the main site is deployed with `site/index.html` (app hero), `site/app/`, `site/assets/app/`, the `_headers` rules, the `/tools` block and the new sitemap:
1. Change the app canonical to `https://jointradewise.com/app/`.
2. Make `app.jointradewise.com/app/*` redirect (301) to `https://jointradewise.com/app/`, and `app.jointradewise.com/tradewise-app/` to the main sales page (or homepage `#app`). Otherwise Google sees two copies of the app.
3. Update the links in the Payhip and Gumroad descriptions and receipts.
4. Deploy `cloudflare/tradewise-license.js` and bind KV `LIC` (namespace `tradewise-license`) to switch on the rate limit and device limit.
5. Resubmit both sitemaps in Search Console.
