# SEO round 4 (25 Dec 2026): 5 new articles

Built on the exact live round 3 files (Worker `tradewise-preview` version 4ca60825, deployed 24 Dec 16:41 UTC; base SHA-256 checked). Nothing in Pages changes. NOT deployed: waiting for BOSS's yes.

## Serve these paths (same mechanism as round 3: SEO map for HTML, SEOA for sitemap, index and covers)

| Live path | File | New SHA-256 | Current live source |
|---|---|---|---|
| `/assets/articles-index.js` | `assets/articles-index.js` | `d562d91ede88389726b2cb43b65eb47462b951712cf3332453f13ad7035b7656` | e48bf14ff636095654af1018923ad0840071f0655810e98644ed0f5f4fb77585 (round 3, live) |
| `/assets/covers/futures-market-hours.jpg` | `assets/covers/futures-market-hours.jpg` | `652e89272d178adb675966d9a95809c6d625b9feb31da2ed5500ff6157072da5` | new file |
| `/assets/covers/futures-market-hours.webp` | `assets/covers/futures-market-hours.webp` | `44bd6e0cbbda6e1db9b254ba746ab4a1137f80b8e30feb05860e14a91822e879` | new file |
| `/assets/covers/futures-vs-options.jpg` | `assets/covers/futures-vs-options.jpg` | `1a775f39eda093fe342c57ab1b53981446a42da9d81dbfd4ae73f34828c1d9b4` | new file |
| `/assets/covers/futures-vs-options.webp` | `assets/covers/futures-vs-options.webp` | `a721b6daa4d1f000c5d1d0e7508be9e198ee7579efa09a1a2e13f51aae07fce0` | new file |
| `/assets/covers/how-to-trade-futures.jpg` | `assets/covers/how-to-trade-futures.jpg` | `b3247194a102768795985adf2641f9fa80ac4bee68dbd8fc506276e640fdaf24` | new file |
| `/assets/covers/how-to-trade-futures.webp` | `assets/covers/how-to-trade-futures.webp` | `131fc55958b3497e09415c73343d7593b499c8a7a7258915822f9385f7aca0a8` | new file |
| `/assets/covers/stock-market-holidays-2027.jpg` | `assets/covers/stock-market-holidays-2027.jpg` | `fb461e7bb230506142ff60586cb1ac0e2be5e925532fbd1b27badc117dde7928` | new file |
| `/assets/covers/stock-market-holidays-2027.webp` | `assets/covers/stock-market-holidays-2027.webp` | `0da6fcd613a9f1e35785dfe6e0a0038af24eadac250739b2a5724e1d6a1200a9` | new file |
| `/assets/covers/topstep-rules.jpg` | `assets/covers/topstep-rules.jpg` | `0c41fdffe1650df6dfda026493508a171e2caa0a691e89a6fb4750a4a352e282` | new file |
| `/assets/covers/topstep-rules.webp` | `assets/covers/topstep-rules.webp` | `33a15d2f152204eac096051127453e0341b9d7351f4b790a01ea153e1a75dc28` | new file |
| `/` | `home-en.html` | `14604e70689388d538d25e09381a176724fef9783f5638329472a8cf646af3cc` | d3bab24ae6d6aca3eb84e6da35ce0956edd68a231d89ff9a9b989963616d16fa (round 3, live) |
| `/learn/futures-market-hours` | `learn/futures-market-hours.html` | `74f6c7043b297c048eb2a85181c33eeb514de69c502d4368dc9a9b931f7e2b90` | new file |
| `/learn/futures-vs-options` | `learn/futures-vs-options.html` | `f20fe0049743edf2c94701b6a3555435791ad637ab0cbce1b7410e5aab0c223d` | new file |
| `/learn/how-to-trade-futures` | `learn/how-to-trade-futures.html` | `d3e1634050a830bd2260855d243e3eca8d54e742404d7fb8678c7fb7fed8f66e` | new file |
| `/learn/stock-market-holidays-2027` | `learn/stock-market-holidays-2027.html` | `7dbc900de7c4d864c90c2082a09868cc49fc0c810490941946c09aaf3a21542b` | new file |
| `/learn/topstep-rules` | `learn/topstep-rules.html` | `0eec74242d39f2c15282e13bbe1eb61386d2dd990e0001f675688076002e9fbe` | new file |
| `/sitemap.xml` | `sitemap.xml` | `f1296fa89fad6866b58469c33989ed9c21b53d35c453c52063eb76b51f35c760` | b0cef93dfe52a03382cf134aaf96ac7d69ce602bfa270a4f3a8a03aba8126656 (round 3, live) |

Content types: sitemap `application/xml` (max-age=0, must-revalidate), articles-index.js `application/javascript`, covers `image/jpeg` / `image/webp` (max-age=86400).

## Steps
1. Re-check that the live base of the 3 edited files still matches the last column, and that Worker 4ca60825 is still 100% deployed. If anything differs, stop and rebuild on the new base.
2. Push this folder to the repo on a new branch, point the SEO map / SEOA at that commit and these SHA-256 values, add the 5 slugs to the 308 (.html → clean URL) regex, bump `V`.
3. Upload a new Worker version and deploy it at 100%.
4. Check: 5 new URLs return 200 with the right title, canonical and JSON-LD; sitemap has 81 URLs; homepage Latest lessons shows the 5 new links; /blog lists 65 articles (cache may lag); one untouched page (e.g. /learn/fair-value-gap) still OK.
5. Google Search Console (BOSS's Chrome): resubmit sitemap, request indexing for the 5 new URLs + homepage, plus the 4 left from 24 Dec (es-vs-nq, ict-silver-bullet, how-much-money, topstep-consistency). Daily quota is about 10.

## Rollback
Redeploy Worker version 4ca60825-0de3-4afc-9ba6-b31b5a9cbe39 (live before this change). Every edited file falls back.

## What changed
- New: /learn/futures-market-hours (futures market hours 4,400/mo, KD 10), /learn/stock-market-holidays-2027 (1,000/mo, KD 30), /learn/how-to-trade-futures (2,900/mo, KD 12; also targets futures trading for beginners 880), /learn/futures-vs-options (3,600/mo, KD 0), /learn/topstep-rules (880/mo, KD 24). Each has Article + Breadcrumb + FAQ schema, TOC, cover (jpg+webp), internal links to existing guides, sources line.
- home-en.html: 5 links added to Latest lessons; 3 expired news links removed (santa-claus-rally-2026, fed-rate-hike-december-2026, nasdaq-100-reconstitution-2026; pages stay live and in the sitemap).
- sitemap.xml: +5 URLs (81). articles-index.js: +5 entries (cat futures), appended after smart-money-concepts so the prev/next chain continues.
- Skipped on purpose: Apex rules (rules change often, lower volume); best-prop-firm rankings (need live prices).

## Facts checked 25 Dec 2026
- NYSE holidays 2027 and early close Nov 26 1:00 p.m. ET: nyse.com/trade/hours-calendars.
- CME Globex hours (Sun 5 p.m. to Fri 4 p.m. CT, break 4-5 p.m. CT) and Good Friday Mar 26, 2027 no trading: cmegroup.com/trading-hours.
- US DST 2027: Mar 14 / Nov 7; UK: Mar 28 (tz database).
- Topstep: Trading Combine Parameters, Consistency at Topstep, XFA Parameters (help.topstep.com, XFA page modified 9 Dec 2026).
- No probabilities, prices or performance claims quoted.
