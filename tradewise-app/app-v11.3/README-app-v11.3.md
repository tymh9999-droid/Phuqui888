# TradeWise Notebook app v11.3 (Worker summer-mouse-79d5), 22 Dec 2026
Base: v11.2 zip (= live v11.1 + chat button fix, never uploaded). Live is still v11.1 (Worker last upload 20 Dec 16:01 UTC).
Includes v11.2: chat button no longer covers the Learn tab on phones (live bug confirmed 22 Dec at 500px).
New in v11.3:
- Accounts row: first account card no longer sticks to the left screen edge (scroll-padding).
- Tilt guard (locked view): stray green dot removed (ring with score 0 drew a round dot).
- sw.js cache name tradewise-v11-3 so phones pick up the new files.
Checked: headless run, no script errors; inline script syntax OK.
Upload: Cloudflare > Workers & Pages > summer-mouse-79d5 > upload the contents of TradeWise-App-subdomain-v11.3.zip like v11.1.
Rollback: summer-mouse-79d5 > Deployments > 20 Dec 16:01 version > Rollback.

## Files
Everything in this folder except README-app-v11.3.md and SHA256SUMS.txt is the upload (same as TradeWise-App-subdomain-v11.3.zip). SHA256SUMS.txt lists each file's sha256.
Changed vs v11.1 (live): app/index.html (chat button above bottom nav, accounts scroll-padding, tilt ring dot), app/sw.js (cache tradewise-v11-3). All other files identical to v11.2/v11.1.
