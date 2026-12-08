/**
 * Google AdMob Configuration for BrainZap Casual Puzzle
 * -----------------------------------------------------
 * By default, `USE_TEST_ADS` is `true` and uses Google's official Android test IDs
 * so you can safely test ads during development without violating AdMob policies.
 *
 * BEFORE PUBLISHING TO GOOGLE PLAY STORE:
 * 1. Create your Android app & Ad Units in https://admob.google.com
 * 2. Paste your live App ID and Ad Unit IDs into `LIVE_AD_UNITS` below.
 * 3. Set `USE_TEST_ADS = false`.
 * 4. Update `android/app/src/main/AndroidManifest.xml` (com.google.android.gms.ads.APPLICATION_ID)
 *    with your live AdMob App ID (see SETUP_AND_RELEASE.md).
 */

export const USE_TEST_ADS = true;

export const TEST_AD_UNITS = {
  /** Official Google AdMob Android Test App ID */
  appId: 'ca-app-pub-3940256099942544~3347511713',
  /** Official Google AdMob Android Test Banner ID */
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  /** Official Google AdMob Android Test Interstitial ID */
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  /** Official Google AdMob Android Test Rewarded Video ID */
  rewardedId: 'ca-app-pub-3940256099942544/5224354917',
} as const;

export const LIVE_AD_UNITS = {
  /** Replace with your live AdMob Android App ID: ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY */
  appId: 'ca-app-pub-REPLACE_WITH_YOUR_APP_ID~0000000000',
  /** Replace with your live Banner Ad Unit ID */
  bannerId: 'ca-app-pub-REPLACE_WITH_YOUR_BANNER_ID/0000000001',
  /** Replace with your live Interstitial Ad Unit ID */
  interstitialId: 'ca-app-pub-REPLACE_WITH_YOUR_INTERSTITIAL_ID/0000000002',
  /** Replace with your live Rewarded Video Ad Unit ID */
  rewardedId: 'ca-app-pub-REPLACE_WITH_YOUR_REWARDED_ID/0000000003',
} as const;

export const ACTIVE_AD_CONFIG = USE_TEST_ADS ? TEST_AD_UNITS : LIVE_AD_UNITS;

/**
 * Ad Display Frequency & Policy Rules
 */
export const AD_RULES = {
  /** Show an interstitial ad only after every N completed levels (never mid-move). */
  interstitialEveryNLevels: 3,
  /** Safe bottom height reserved for the anchored Adaptive Banner so buttons never overlap. */
  bannerSafePaddingPx: 64,
} as const;
