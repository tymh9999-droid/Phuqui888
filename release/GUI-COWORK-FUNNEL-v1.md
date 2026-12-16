# For Cowork: deploy the funnel fix (site v47 + app v9.1), 16 Dec 2026

Claude Code has finished part A of HANDOFF-FIX-FUNNEL-v1. Please deploy and test it.

## Files
- `TradeWise-Site-v47-FULL.zip`: the WHOLE website. Upload it to Worker `tradewise`. Never upload a partial zip there: a zip replaces the whole site.
- `TradeWise-App-subdomain-v9.1.zip`: the app. Upload only to `summer-mouse-79d5` (app.jointradewise.com). The service worker is now `tradewise-v9.1`.

## What changed (part A)
- A1 numbers:
  - PDF guide = 23 modules + 3 appendices, 152 pages, 46 diagrams (homepage, /product).
  - "50,000+ words" removed. "$27 vs … separately" removed everywhere (now "One payment"); "Worth $58.96 bought separately" removed from the app landing page.
  - App course = 24 modules + 3 appendices (counted in note-trading.json: preface + 24 modules + 3 appendices = 28 chapters). Same figure on homepage, /product, FAQ, JSON-LD, sticky bar and inside the app. The app progress line now says "X of 28 chapters read".
  - Tools: "9 free web tools" (site) and "8-tool Excel Toolkit" (bundle).
  - "Built to be used" counters: 23 modules, 152 pages, 6 markets, 14 days. All counters now have the final number in the HTML, so scrapers and Google read the right value.
- A2 email:
  - Homepage hero: "Free: 14-page preview + Trading Toolkit LITE →" + email field, under the 2 buttons.
  - /backtest/ Full report: "Save your stats habit" box with an email field. Hidden once the visitor has signed up.
  - Both post to the same MailerLite form as the site: "TradeWise - Free Chapter Signup" (id 205437594098468149). No new popup.
  - `_headers`: /backtest/ CSP now allows https://assets.mailerlite.com.
- A3: `_redirects` has `/tools.html /tools 301`. The homepage link now points to /tools.
- A4: TikTok @educationtradewise removed (JSON-LD sameAs and the social links). Only @tradewisecapital remains. Facebook profile.php?id=61591022512113 kept.

## Tests Cowork must do after deploy (A5)
- [ ] MailerLite: Forms → Embedded → "TradeWise - Free Chapter Signup" must be **Active** first, or no form will save emails.
- [ ] Homepage hero form: sign up with a test email → it appears in the group "Tradewise - Free Preview Leads" and the preview email arrives.
- [ ] /backtest/: run a few trades → Full report → same test with another email.
- [ ] https://jointradewise.com/tools.html returns 301 to /tools.
- [ ] 4 Payhip links: Rx6DB ($27), nRk8s ($19.99), R12AY ($13.99), v9Ark ($9.99).
- [ ] Phone (375px): the hero email field and button are visible and not cut off.
- [ ] app.jointradewise.com/app/: reload once, Learn shows "0 of 28 chapters read".

## Still for Cowork / BOSS (parts B and C, done in dashboards)
1. Payhip bundle Rx6DB: replace "Bought separately: $58.96. Together: $27." with "One payment: $27."
2. Payhip store description: "Trading guide, journal, toolkit and app. No signals. No hype. Just discipline."
3. Payhip social links: TikTok → https://www.tiktok.com/@tradewisecapital ; Facebook → https://www.facebook.com/profile.php?id=61591022512113
4. Payhip App Pro v9Ark: make it visible in the store.
5. App Pro v9Ark "8 Full Context Trading lessons" line: BOSS decides.
6. Payhip → MailerLite connection for the free preview (btye3 → "Tradewise - Free Preview Leads").
7. MailerLite: turn the embedded form Active (see the first test).

Please report each item as done or with the error you got.
