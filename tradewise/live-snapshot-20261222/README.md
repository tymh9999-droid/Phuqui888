# jointradewise.com — live snapshot, 22 Dec 2026

Read-only copy of what jointradewise.com served on 22 Dec 2026 (~17:00 VN). Nothing on the live site was changed to make it.

## How the live site is built
- **Cloudflare Worker `tradewise-preview`** (`worker/worker.js`) answers jointradewise.com, www and app.jointradewise.com.
  - `/` serves `tw-src/home.txt` (from Pages project `tradewise-access`, path `/tw-src/home.txt`) and injects `window.TW_CC` (visitor country, for VND/USD pricing).
  - `/product` serves `tw-src/shop.txt` plus the classic skin.
  - `/tw/*.css|js` serves the skin files in `tw/` (from GitHub at commit d1932fc, except `site-nav.js` = `tw-src/site-nav.txt`).
  - Every other path is proxied to the Pages project `tradewise-access.pages.dev`. HTML pages get the classic skin (`fey-site.css`, `chat-skin.css`, `site-nav.js`, `page-fx.js`, Google fonts) and every HTML page gets `protect.js` and security headers.
- **Pages project `tradewise-access`**: everything else (blog/learn articles, academy, tools, markets, backtest, `/assets/*`, `/api/*` functions).

## Folders
- `tw-src/`: the three files the Worker reads from the Pages project. **Edit `tw-src/home.txt` for homepage SEO.** `pages/index.html` and `pages/product.html` are copies of `home.txt` and `shop.txt`.
- `pages/`: the 69 pages in `sitemap.xml` and the 78 assets they reference, crawled from the live domain. The Worker's injected tags are stripped, so this is the Pages project content.
- `served-html/`: the same pages exactly as browsers receive them, with the Worker injections, for comparison.
- `tw/`: the Worker skin files.
- `worker/worker.js`: the live Worker code.

## Not included
- Pages Functions source (`/api/support`, `/backtest/access`, …): it cannot be downloaded from a deployment. Use the Pages project's own source if you need it.
- Files loaded only from JavaScript at runtime that no page links to.
- `app.jointradewise.com` (a separate Worker, `summer-mouse-79d5`).
