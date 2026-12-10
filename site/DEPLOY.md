# Deploy: free app on jointradewise.com (for Cowork)

Checked live on 2026-12-10:
- All 61 sitemap pages return 200.
- `/app/` returns **404**, so the app is not on the website yet.
- The homepage hero still sells the guide.
- The license worker works. Its rate limit is **off**, because no KV namespace is bound as `LIC`.
- The reviews worker works (0 published reviews).

Cloudflare: the site is the Worker **`tradewise`** (static assets). The APIs are **`tradewise-license`** and **`tradewise-reviews`**.

## 1. Upload the app → `jointradewise.com/app/`
Copy everything in `site/app/` into the site's `app/` folder:
- `index.html`
- `i18n.js`
- `native.js`
- `sw.js`
- `manifest.webmanifest`
- `privacy.html`
- `terms.html`
- `icon-*.png`

Copy `site/assets/app/*.webp` into the site's `assets/app/` folder. These are the phone screens used in the hero.

## 2. Homepage: the app comes first
`site/index.html` is the live homepage with the new **app hero** added at the top. It was built from the live HTML of 2026-12-10. Changes:
- New first section `#app`: headline, **Open the free app**, **Install on my phone**, Pro $11.99/yr, **Give feedback**, two phone screens, and install steps for iPhone, Android and computer.
- The old hero stays right below it as `#method`. Its `<h1>` became `<h2 class="h1x">`, so the page keeps exactly one H1 (better for SEO).
- New `<title>`, meta description and og:title mention the free app.
- SoftwareApplication JSON-LD with a Free offer and a Pro offer $11.99 (no fake ratings).

If the homepage source has changed since then, paste the block from `site/app-hero.html` right after `<div id="tw-nav"></div>` and make the same h1 → h2 change by hand.

Also add **App** to the top menu (in `tw.js`), linking to `/app/`.

## 3. Sitemap and headers
- `site/sitemap.xml`: the live sitemap plus `/app/`. After deploying, resubmit it in Google Search Console.
- `site/_headers`: **add** these rules to the existing `_headers` file:
  - `sw.js` must never be cached.
  - A strict Content-Security-Policy for `/app/*`. It was tested: the app, the license check and feedback all work under it.

## 4. Workers (copy, paste, Deploy)
**tradewise-reviews**: replace its code with `cloudflare/tradewise-reviews.js`.
- Adds the product "TradeWise Notebook App" for in-app feedback.
- Until it's deployed, the app falls back to sending feedback as "Free articles & tools" with an `[App]` prefix, so nothing is lost.

**tradewise-license**: replace its code with `cloudflare/tradewise-license.js`, then bind KV:
- Settings → Bindings → KV namespace → variable name **`LIC`** → namespace **`tradewise-license`** (already created, id `5853537cf95641c0907ccac87e1d96e6`).
- This turns on two protections:
  - Brute-force limit: 10 failed checks per IP per 10 minutes. Successful re-checks are never blocked.
  - Key sharing limit: 1 key works on up to 3 devices.
- The answer now includes `exp` (the expiry date). It is backward compatible with the current app.
- Tested locally: valid key, expired key, lifetime bundle key, 4th device blocked, same device allowed again, rate limit after 10 failures, other IPs unaffected.

## 5. Payhip / Gumroad
- The app's buy button points to **https://payhip.com/b/v9Ark** (the yearly App Pro product the license worker knows). Check that this link opens the right product.
- Gumroad: paste the product URL into `const BUY={payhip:'…',gumroad:''}` in `app/index.html` and the Gumroad product id into the worker secret `GUMROAD_PRODUCT_IDS`.
- The receipt email or download should send buyers to **https://jointradewise.com/app/**, with: "Settings → Unlock Pro → paste your license key".
- The web paywall now says "One payment · 1 year of Pro · no auto-renew". That matches how the worker treats Payhip v9Ark keys (365 days from purchase). If you turn the Payhip product into a real subscription, change that line.

## 6. After deploy, check
- [ ] `https://jointradewise.com/app/` opens, works offline after the first visit, and can be installed.
- [ ] Homepage on a phone: the app headline and phone screens are visible without scrolling far.
- [ ] Buy Pro on Payhip with a 100% coupon, paste the key in the app, and Pro unlocks.
- [ ] Send in-app feedback, then approve it at the reviews `/admin` page.
- [ ] Resubmit the sitemap in Search Console.

## Security notes
- The reviews admin key travels in the URL (`/admin?key=`), so it can end up in browser history. Use a long random key, and never share that link.
- Pro status is cached on the device and re-checked online every 14 days. That is normal for an offline app; the worker's device limit stops mass key sharing.
- No secrets live in the app. Payhip and Gumroad secrets stay in the worker's encrypted variables.
