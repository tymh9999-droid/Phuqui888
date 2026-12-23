# TradeWise SEO round 23 Dec 2026: 2 new articles + links
Base (all edited files rebuilt byte-exact from live and hash-checked first):
- Pages tradewise-access production e6777e97 (unchanged since 22 Dec 06:27 UTC): learn/*.html, assets/articles-index.js, sitemap.xml
- Worker tradewise-preview homepage: repo tradewise/home-en.html @ 2138f5c9 (sha256 fb483400972a2cbef2a8e7d987c680578cb955c04900b7c19faa7bfcca9aef5a)

## New pages (serve as new paths)
| path | file | type |
|---|---|---|
| /learn/economic-calendar-january-2027 | learn/economic-calendar-january-2027.html | text/html |
| /learn/fomc-january-2027-preview | learn/fomc-january-2027-preview.html | text/html |
| /assets/covers/economic-calendar-january-2027.jpg / .webp | assets/covers/... | image/jpeg, image/webp |
| /assets/covers/fomc-january-2027-preview.jpg / .webp | assets/covers/... | image/jpeg, image/webp |

## Replaced files (each = live file + small edit)
| path | change |
|---|---|
| / (home-en.html) | 2 links added at the top of "Latest lessons" |
| /learn/fed-rate-hike-december-2026 | one "Next decision" line after the table of contents |
| /learn/how-to-trade-cpi | one "Next CPI" line after the table of contents |
| /learn/how-to-trade-nfp | one "Next jobs report" line after the table of contents |
| /assets/articles-index.js | 2 entries appended (blog list, related cards, markets board) |
| /sitemap.xml | 2 URLs added (71 total), application/xml |

Note: articles load /assets/articles-index.js?v=85. Serve the new file at that URL (or bump ?v in the 2 new pages + all articles), otherwise the blog list keeps the cached old index. The new articles still render fully from static HTML if the old index is served.

## SHA-256
fd84f69f15148765ebde8601c8210caf2c447a5c486face2bd0f64b50df03d2a  assets/articles-index.js
10f3c586fd784a44579c0afca489dc7b9dc4fdebc9c2cf06aa77c6c32fc97247  assets/covers/economic-calendar-january-2027.jpg
ba437a0dadbbf2216a7dc1a738d3b7fa1f2a0f828ea9c6b09effca0dd968ffd4  assets/covers/economic-calendar-january-2027.webp
3f99847418a97e5ccd4d418426a0594a7d2d48b510d814a422b9e428bf733989  assets/covers/fomc-january-2027-preview.jpg
6309811b5d12fb7574c1129e68ee64053bb492c4c5852c30da9abd094bf300bb  assets/covers/fomc-january-2027-preview.webp
86cc1b75802327c972b396346802f55199ed701100ac10623bccdbff750e5d86  home-en.html
534046ad4c4fad0ebecace2e9b80c04e81d059f08c2527f64e7d6ab565d7dce4  learn/economic-calendar-january-2027.html
b404741f59abb3f7204cd0a32981b133dd7463693d4488653f9e669fce37786a  learn/fed-rate-hike-december-2026.html
069200e53744600f7ee4619c6d9a4b818862d496905ca944534596cdf0d328d1  learn/fomc-january-2027-preview.html
d72154ac6733d3a06cc8b2cffb2772dff250b80a66a8f6ebeb5f3cbcfe66c0f9  learn/how-to-trade-cpi.html
375f899183e3dd264c3bf9a07ef038d19a0afee43ca766214cf892d7fc094469  learn/how-to-trade-nfp.html
ecfdcf03f39c143e70cac77068d5acb20a3223975cba765266741c60f481a9e1  sitemap.xml

## Rollback
Remove the new SEO-map entries / restore the previous Worker version (tradewise-preview, version live before this deploy). Pages is not touched.

## After deploy
Tell the SEO thread: it checks all pages live, then (with BOSS's Chrome) resubmits the sitemap and requests indexing for the 2 new articles and the homepage.
