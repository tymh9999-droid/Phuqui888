# TradeWise Notebook: launch kit

## 1. What you are selling

| | Free | Pro: $11.99 a year |
|---|---|---|
| Trade journal, calendar, equity curve | ✓ | ✓ |
| Size, P&L, DCA and Monte Carlo odds calculators | ✓ | ✓ |
| Lessons | 11 | 19 (8 Full Context lessons) |
| Accounts | 1 | Unlimited |
| **Edge Lab**: probability each setup has a real edge (Bayesian) | | ✓ |
| **Tilt guard**: live tilt score and discipline streak | | ✓ |
| **Share card**: a result image for social media | | ✓ |
| Cost of mistakes, session stats, prop-firm drawdown tracking | | ✓ |
| 14 languages, offline install, backup file | ✓ | ✓ |

Edge Lab and Tilt guard are what set it apart from the big journals (TradeZella, Tradervue, Edgewonk). Those apps show your past win rate. TradeWise tells you how likely it is that a setup's edge is **real** and not luck, and warns you **before** you revenge-trade.

## 2. How customers get the app

Recommended: host the `app/` folder at **https://jointradewise.com/app/**. Then:

1. Free users open the link and tap **Install app**. It works offline and runs on iPhone, Android, Windows and Mac.
2. Buyers pay on Payhip or Gumroad. The receipt email contains their **license key** and the app link.
3. In the app: **Settings → Unlock → paste key**. The app checks the key with your Cloudflare worker (`tradewise-license…workers.dev`).

> Pro keys only verify when the app runs on `jointradewise.com` (the `PROD` check in `index.html`). A copy opened from a zip file can't unlock Pro. So deliver the **link**, and use the zip only as a backup download.

After you create the products, paste their URLs into `index.html`:
```js
const BUY={payhip:'https://payhip.com/b/XXXX',gumroad:'https://yourname.gumroad.com/l/xxxx'};
```

## 3. Payhip listing

- **Product type:** Membership / subscription, billed yearly at $11.99, with license keys turned on.
- **Title:** TradeWise Notebook Pro: Trading Journal + Edge Lab (1 year)
- **Description:**

> Stop guessing whether your strategy works.
>
> TradeWise Notebook is a trading journal that lives on your phone. Log a trade in 10 seconds, then let the app tell you what matters:
>
> • **Edge Lab**: the probability each of your setups has a real edge, calculated from your own trades
> • **Tilt guard**: a live score that warns you before revenge trading starts
> • Position size, P&L, DCA and Monte Carlo odds calculators for futures, stocks, crypto and forex
> • Prop-firm target and trailing-drawdown tracking
> • 19 lessons on risk, probability and market structure
> • 14 languages, works offline, and your data never leaves your device
>
> Free plan available. Pro is $11.99 a year (about $1 a month).
> After purchase you get a license key and the app link. Paste the key in Settings → Unlock.
>
> Education only, not financial advice. Trading carries a real risk of loss.

## 4. Gumroad listing

- **Type:** Membership, yearly at $11.99. Turn on "Generate a unique license key per sale".
- **Name:** TradeWise Notebook Pro (yearly)
- **Summary line:** The trading journal that tells you if your edge is real.
- Use the same description as Payhip. Add 3 or 4 screenshots: Home, Edge Lab, Calculators and Share card.
- **Content:** a link to `https://jointradewise.com/app/` plus the install steps from section 2.

## 5. Social media posts

**Facebook / Instagram (carousel of 4 screenshots)**
> Your win rate means nothing after 20 trades. 📉
> TradeWise Edge Lab shows the *probability* that your setup really works, from your own journal.
> Free to start. Pro $11.99/year. Link in bio → jointradewise.com
> #tradingjournal #daytrading #futurestrading #propfirm #forex #crypto

**TikTok / Reels (15–25 s script)**
1. (0–3 s) Text on screen: "Is your strategy real or just luck?"
2. (3–10 s) Screen recording: log a trade in 10 seconds.
3. (10–18 s) Open Edge Lab: "Sweep + FVG: 98% real edge. Pullback: 22%, cut it."
4. (18–25 s) Tilt guard turns red after 2 losses: "The app told me to stop. It saved my account." CTA: jointradewise.com

**Pinterest (vertical 1000×1500 pins)**
- Pin 1: "Position size calculator for futures (MNQ, ES, NQ)": a screenshot of the Size tab.
- Pin 2: "Losing streaks are normal: the math": the lesson table.
- Pin 3: "Free trading journal app in 14 languages."
Each pin links to jointradewise.com/app/.

**Posting rhythm:** 1 TikTok/Reel a day, 3 Pinterest pins a day, 3 Facebook posts a week. Use the in-app **Share card** to post real results; never post made-up results or testimonials.

## 6. Website checklist (jointradewise.com)

I couldn't reach the site from this session (DNS lookup failed), so check these yourself:

- [ ] Does the domain resolve? Open it on your phone with Wi-Fi off.
- [ ] `/app/` serves these files: `index.html, i18n.js, sw.js, manifest.webmanifest, icon-*.png`.
- [ ] The homepage has a clear "Open free app" button and a "Get Pro $11.99/yr" button.
- [ ] Pages exist: Privacy policy, Terms, Refund policy, and a risk disclaimer in the footer.
- [ ] `<title>`, meta description, Open Graph image, `robots.txt` and `sitemap.xml` are set, and the sitemap is submitted in Google Search Console.
- [ ] The Cloudflare license worker allows the `https://jointradewise.com` origin and rejects expired yearly memberships.
