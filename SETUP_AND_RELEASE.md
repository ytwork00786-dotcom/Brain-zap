# BrainZap Casual Puzzle — Cloud Build & Play Store Guide

Everything in this project is configured for **100% cloud compilation** via GitHub Actions so you never need a PC, Android Studio, or heavy local Gradle builds on your phone.

---

## 1. Triggering Your Cloud Build (2 Commands)

After creating a GitHub repository and adding it as `origin`:

```bash
git add . && git commit -m "Build BrainZap Casual Puzzle"
git push -u origin main
```

That's it! GitHub Actions automatically runs tests, builds the TypeScript/Vite bundle, syncs Capacitor, and compiles both:
- **`BrainZap-Test-APK`** (`app-debug.apk`) — install directly on your Infinix Hot 30i to test gameplay & test ads.
- **`BrainZap-PlayStore-AAB`** (`app-release.aab`) — Android App Bundle for Google Play Console.

Download both from your GitHub repo **Actions → Build Android APK & Play Store AAB → Artifacts**.

*(You can also trigger a build anytime from the GitHub app/browser via **Actions → Run workflow**.)*

---

## 2. Switching From Test Ads to Live AdMob IDs

Right now, the app uses **Google's official Android Test Ad IDs** so you can test safely without risking an AdMob policy ban.

Before uploading to Google Play Store:

1. Open **`src/config/adConfig.ts`**:
   - Paste your real AdMob IDs into `LIVE_AD_UNITS` (`appId`, `bannerId`, `interstitialId`, `rewardedId`).
   - Change `export const USE_TEST_ADS = true;` to:
     ```ts
     export const USE_TEST_ADS = false;
     ```
2. Open **`android/app/src/main/res/values/strings.xml`**:
   - Replace the test `admob_app_id` with your live AdMob App ID (`ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`):
     ```xml
     <string name="admob_app_id">ca-app-pub-YOUR_APP_ID~YOUR_NUMBER</string>
     ```

---

## 3. Signing Your Play Store `.aab` in the Cloud

Google Play requires release `.aab` bundles to be signed with an upload key:

1. Generate a keystore once (using `keytool` or Termux OpenJDK if installed, or enable Google Play App Signing):
   ```bash
   keytool -genkey -v -keystore release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias brainzap
   ```
2. Base64-encode it:
   ```bash
   base64 -w 0 release-keystore.jks
   ```
3. In your GitHub repo **Settings → Secrets and variables → Actions**, add 4 secrets:
   - `ANDROID_KEYSTORE_BASE64` — the base64 output
   - `KEYSTORE_PASSWORD` — your keystore password
   - `KEY_ALIAS` — `brainzap`
   - `KEY_PASSWORD` — your key password

Once added, every cloud build outputs a Play Store-signed `app-release.aab`.

---

## 4. Google Play Store Listing Copy

### App Title (30 chars max)
`BrainZap Casual Puzzle`

### Short Description (80 chars max — 76 chars)
`Sort colorful hex nuts onto matching bolts! 40 relaxing brain-teasing levels.`

### Full Description
```text
Ready to unwind and sharpen your mind? Welcome to BrainZap Casual Puzzle!

Start with our addictive Color Sort & Screw Puzzle mode — sort vibrant hex nuts onto threaded steel bolts until every bolt holds 4 matching colors. Easy to learn in seconds, deeply satisfying to master!

FEATURES:
• 40 Progressive Levels: Smooth onboarding in Levels 1–10, ramping up with padlocked reserve bolts and mystery nuts in Levels 11–40.
• Crisp 60 FPS Feel: Smooth spring physics, satisfying synthesized clicks, haptic vibrations, and confetti celebrations.
• Daily Rewards & Lucky Spin: Claim escalating 7-day coin gifts, spin the daily prize wheel, and complete daily missions.
• Unlockable Themes: Customize your board with Neon Cyber, Ocean Pearl, Royal Gold, Emerald Vault, and more.
• Play Anywhere Offline: All progress, coins, and unlocked themes save safely on your device.
• Fair Power-Ups: Stuck on a tricky stack? Use Undo or unlock +1 Extra Slot whenever you need a hand.

Download BrainZap Casual Puzzle now and conquer all 40 levels!
```

---

## 5. Privacy Policy & Play Console Checklist

Before submitting to Google Play Console, verify these items:
- [ ] **Privacy Policy URL**: Host a simple Privacy Policy page (GitHub Pages works great for free) disclosing Google AdMob SDK usage (`Advertising ID`, approximate location/device info collected by Google Mobile Ads SDK for ad delivery and analytics).
- [ ] **App Content → Ads declaration**: Select **"Yes, my app contains ads"**.
- [ ] **Data Safety Form**: Declare `Device or other IDs` (Advertising ID via Google AdMob SDK, encrypted in transit, used for Advertising/Marketing & Analytics). Game progress itself is stored locally offline only.
- [ ] **Target Audience & Content Rating**: Set appropriate age rating (e.g., 13+ / General if serving standard AdMob ads, unless configured for Families policy).
- [ ] **App Icon & Feature Graphic**: Replace default icons in `android/app/src/main/res/mipmap-*` with your custom 512×512 Play Store icon & adaptive launcher assets before final submission.
- [ ] **Version Bump**: Increment `versionCode` and `versionName` in `android/app/build.gradle` for every Play Store update.
