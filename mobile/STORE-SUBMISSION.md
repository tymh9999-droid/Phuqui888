# TradeWise: App Store and Google Play submission guide

This folder is a ready Capacitor 9 project: `ios/` (Xcode, Swift Package Manager, no CocoaPods) and `android/` (Android Studio). The app itself lives in `../app/`; `npm run build` copies it into `www/`, and `npx cap sync` copies `www/` into both native projects.

## 0. What was done for store compliance

| Store rule | What the app does |
|---|---|
| **Apple 3.1.1 / Google Play Billing:** digital unlocks must use in-app purchase | In the native app Pro is sold **only** through StoreKit / Play Billing (RevenueCat). License keys, Payhip/Gumroad links and the `DEMO-PRO` key are hidden and blocked in native builds. |
| **Apple 3.1.2:** subscription disclosure | The paywall shows the store's localized price and period, auto-renew terms, Terms of Use and Privacy Policy links, and **Restore purchases**. Settings has Manage subscription and Restore purchases. |
| **Apple 4.2:** minimum functionality, not a website wrapper | All files are bundled and work offline; no remote URL is loaded. Native share sheet, haptics, status bar, splash, Android back button. |
| **Apple 5.1.1 / Play data safety:** privacy | Privacy Policy and Terms are inside the app (`privacy.html`, `terms.html`) and should also be published on the website. All trading data stays on the device. |
| **Privacy manifest** (required since May 2024) | `ios/App/App/PrivacyInfo.xcprivacy`: no tracking; UserDefaults reason CA92.1; Purchase History (not linked, app functionality) for RevenueCat. |
| **Data safety** | iOS can clear WebView storage, so data is mirrored to native Preferences and restored on launch. Backup files go through the share sheet. |
| **Export compliance** | `ITSAppUsesNonExemptEncryption = false` in Info.plist (the app only uses HTTPS). |
| **Device and layout** | iPhone only (no iPad screenshots needed), portrait, safe areas, arm64. Android: minSdk 26, targetSdk 37. |
| **Assets** | 1024×1024 opaque icon, adaptive Android icons, light and dark splash screens (`assets/`). |

## 1. One-time accounts and setup

1. **Apple Developer Program** ($99/year) and **Google Play Console** ($25 once).
   - New personal Play accounts must run a **closed test with at least 12 testers for 14 days** before they can publish to production. Start this early.
2. **Bundle ID / package name:** `com.jointradewise.notebook`. If you want a different one, change it in `capacitor.config.json`, Xcode (Signing & Capabilities) and `android/app/build.gradle` before the first upload. It can never change after release.
3. **Create the subscription in both stores:**
   - App Store Connect → your app → Subscriptions → group "TradeWise Pro" → product `tradewise_pro_yearly`, duration 1 year, price $11.99 (tier); add the localized display name and description; add the review screenshot of the paywall.
   - Play Console → Monetize → Subscriptions → product `tradewise_pro_yearly` → base plan `yearly`, auto-renewing, $11.99.
4. **RevenueCat** (free up to $2.5k monthly revenue): create a project, add the iOS app (App Store Connect API key / in-app purchase key) and the Android app (Play service account JSON). Create the entitlement **`pro`**, attach both products, and make an offering "default" with an **Annual** package.
5. Paste the public SDK keys into `app/native.js`:
   ```js
   const RC_KEYS={ios:'appl_…',android:'goog_…'};
   ```
6. Set a real support email. `privacy.html` and `terms.html` use **support@jointradewise.com**: create that mailbox or change it.

## 2. Build

```bash
cd mobile
npm install
npm run sync          # copy ../app → www → ios + android (Capacitor CLI needs Node 24+)
```

**iOS (on a Mac with Xcode 16+):** run `npx cap open ios`, select the **App** target → Signing: your team → Product → Archive → Distribute → App Store Connect.

**Android:** run `npx cap open android` and wait for Gradle sync. Then Build → Generate Signed App Bundle → **.aab**, create an upload key, and keep the keystore safe forever. Upload to the Closed testing track first.

After any change in `app/`, run `npm run sync` again and bump the version: Xcode `MARKETING_VERSION` / build number, Android `versionName` / `versionCode`.

## 3. App Store Connect listing

| Field | Value |
|---|---|
| Name (30) | TradeWise: Trading Journal |
| Subtitle (30) | Edge Lab, risk calc & lessons |
| Category | Finance (secondary: Education) |
| Keywords (100) | trading journal,trade log,position size,prop firm,futures,forex,crypto,risk,win rate,day trading |
| Promotional text | Know if your edge is real. Edge Lab shows the probability each setup truly works, from your own trades. |
| Privacy Policy URL | https://jointradewise.com/privacy.html |
| Support URL | https://jointradewise.com |
| Age rating | Answer the questionnaire honestly: no gambling, contests or user-generated content, so it is usually 4+. Apple may ask for 17+ for finance-related content; accept what the form gives. |
| App Privacy | Data Not Linked to You → Purchases (App Functionality). No tracking. |
| Screenshots | `store/ios/1-home.png … 5-learn.png` (1320×2868, 6.9") |
| Review notes | "All data is stored on the device; no login. Pro is an auto-renewing yearly subscription via in-app purchase (Settings → Unlock, or any Pro lock). Restore purchases is in Settings and on the paywall. Sample data is shown on first launch and can be removed in Settings." |

**Description:**
> TradeWise is the trading journal that tells you whether your edge is real, not just what your win rate was.
>
> EDGE LAB (Pro): see the probability that each of your setups truly beats its breakeven win rate, calculated from your own trades.
> TILT GUARD (Pro): a live score from your emotions, losing streaks and rule breaks warns you before revenge trading starts.
> RISK CALCULATORS: position size for futures (MNQ, MES, NQ, ES…), stocks, crypto and forex; P&L after fees; DCA average; Monte Carlo odds of drawdowns and losing streaks.
> JOURNAL & STATS: log a trade in seconds; P&L calendar, equity curve, R-multiples, results by setup, session, emotion and weekday.
> PROP FIRM TRACKING (Pro): profit target and trailing-drawdown room, live.
> 19 LESSONS on risk, probability, psychology and market structure.
> 14 LANGUAGES. Works offline. Your data never leaves your device.
>
> Free to use. TradeWise Pro is an auto-renewing yearly subscription; the price is shown in the app before purchase.
> Education only, not financial advice. Trading involves risk of loss.
> Terms: https://jointradewise.com/terms.html · Privacy: https://jointradewise.com/privacy.html

## 4. Google Play listing

- **Short description (80):** Trading journal with Edge Lab, risk calculators, prop-firm tracking & lessons.
- **Full description:** same as above.
- **Graphics:** icon 512 (`app/icon-512.png`), feature graphic `store/android/feature-graphic-1024x500.png`, phone screenshots `store/android/*.png` (1080×2340).
- **App content declarations:**
  - Data safety: Collected → Financial info / Purchase history (via RevenueCat), not shared, encrypted in transit, no deletion request needed (no account). Everything else: not collected.
  - Financial features: "My app doesn't provide any financial features" (it's a journal and education tool, not a broker).
  - Ads: No. Target audience: 18+. News app: No.
- **Category:** Finance. **Contact email:** your support email.

## 5. Common rejection reasons to double-check before submitting

- [ ] The RevenueCat keys are set and **the paywall shows a price** on a real device (sandbox tester). Reviewers reject a "Store unavailable" button.
- [ ] Restore purchases works with a sandbox account.
- [ ] Terms and Privacy open from the paywall (they do, in-app), and the URLs in App Store Connect load.
- [ ] No mention of "Android", "Google Play", "beta", "demo" or external prices in the iOS build or screenshots.
- [ ] The subscription is "Ready to Submit" and **attached to the app version** in App Store Connect (first subscription must be submitted with a build).
- [ ] Tested on the smallest supported iPhone (SE, 375 pt) and in dark mode.
