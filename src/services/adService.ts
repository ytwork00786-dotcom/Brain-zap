import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  type AdMobBannerSize,
} from '@capacitor-community/admob';
import { ACTIVE_AD_CONFIG, AD_RULES, USE_TEST_ADS } from '../config/adConfig';

export interface RewardedAdOutcome {
  rewarded: boolean;
  reason: 'earned' | 'dismissed' | 'unavailable' | 'web_preview';
  message?: string;
}

class AdService {
  private initialized = false;
  private bannerVisible = false;
  private interstitialReady = false;
  private interstitialLoading = false;
  private rewardedReady = false;
  private rewardedLoading = false;
  private bannerSizeHandle: PluginListenerHandle | null = null;

  public isNativePlatform(): boolean {
    return Capacitor.isNativePlatform();
  }

  public isTestMode(): boolean {
    return USE_TEST_ADS;
  }

  public async initialize(): Promise<void> {
    if (this.initialized || !this.isNativePlatform()) return;
    try {
      await AdMob.initialize({
        initializeForTesting: USE_TEST_ADS,
      });
      this.initialized = true;
      void this.preloadInterstitial();
      void this.preloadRewarded();
    } catch (err) {
      console.warn('[AdMob] Initialization failed:', err);
    }
  }

  public async showBottomBanner(
    onHeightChange?: (heightPx: number) => void
  ): Promise<void> {
    if (!this.isNativePlatform()) {
      onHeightChange?.(AD_RULES.bannerSafePaddingPx);
      return;
    }
    await this.initialize();
    if (this.bannerVisible) return;

    try {
      if (!this.bannerSizeHandle && onHeightChange) {
        this.bannerSizeHandle = await AdMob.addListener(
          BannerAdPluginEvents.SizeChanged,
          (size: AdMobBannerSize) => {
            onHeightChange(Math.max(AD_RULES.bannerSafePaddingPx, size.height + 8));
          }
        );
      }

      await AdMob.showBanner({
        adId: ACTIVE_AD_CONFIG.bannerId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: USE_TEST_ADS,
      });
      this.bannerVisible = true;
    } catch (err) {
      console.warn('[AdMob] Banner failed:', err);
    }
  }

  public async hideBottomBanner(): Promise<void> {
    if (!this.isNativePlatform() || !this.bannerVisible) return;
    try {
      await AdMob.hideBanner();
      this.bannerVisible = false;
    } catch {
      // Ignore
    }
  }

  public async preloadInterstitial(): Promise<void> {
    if (!this.isNativePlatform() || this.interstitialReady || this.interstitialLoading) {
      return;
    }
    await this.initialize();
    this.interstitialLoading = true;
    try {
      await AdMob.prepareInterstitial({
        adId: ACTIVE_AD_CONFIG.interstitialId,
        isTesting: USE_TEST_ADS,
        immersiveMode: true,
      });
      this.interstitialReady = true;
    } catch (err) {
      console.warn('[AdMob] Interstitial preload failed:', err);
      this.interstitialReady = false;
    } finally {
      this.interstitialLoading = false;
    }
  }

  /**
   * Shows an interstitial ad ONLY after every `AD_RULES.interstitialEveryNLevels` completed levels.
   * Never interrupts mid-move.
   */
  public async maybeShowInterstitialAfterLevel(
    completedLevelsCount: number
  ): Promise<boolean> {
    if (
      completedLevelsCount <= 0 ||
      completedLevelsCount % AD_RULES.interstitialEveryNLevels !== 0
    ) {
      return false;
    }

    if (!this.isNativePlatform()) {
      return false;
    }

    if (!this.interstitialReady) {
      void this.preloadInterstitial();
      return false;
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const handles: PluginListenerHandle[] = [];

      const cleanup = () => {
        for (const h of handles) {
          void h.remove();
        }
        this.interstitialReady = false;
        void this.preloadInterstitial();
      };

      const finish = (shown: boolean) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(shown);
      };

      void (async () => {
        try {
          handles.push(
            await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () =>
              finish(true)
            ),
            await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () =>
              finish(false)
            )
          );
          await AdMob.showInterstitial();
        } catch {
          finish(false);
        }
      })();
    });
  }

  public async preloadRewarded(): Promise<void> {
    if (!this.isNativePlatform() || this.rewardedReady || this.rewardedLoading) {
      return;
    }
    await this.initialize();
    this.rewardedLoading = true;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: ACTIVE_AD_CONFIG.rewardedId,
        isTesting: USE_TEST_ADS,
        immersiveMode: true,
      });
      this.rewardedReady = true;
    } catch (err) {
      console.warn('[AdMob] Rewarded preload failed:', err);
      this.rewardedReady = false;
    } finally {
      this.rewardedLoading = false;
    }
  }

  /**
   * Triggers a Rewarded Video Ad and STRICTLY grants the reward
   * ONLY after `RewardAdPluginEvents.Rewarded` (EARNED_REWARD) fires.
   */
  public async showRewardedAd(): Promise<RewardedAdOutcome> {
    // Non-native web preview fallback for browser testing only
    if (!this.isNativePlatform()) {
      await new Promise((r) => setTimeout(r, 700));
      return {
        rewarded: true,
        reason: 'web_preview',
        message: 'Test reward granted (Web Preview mode)',
      };
    }

    await this.initialize();
    if (!this.rewardedReady) {
      try {
        await AdMob.prepareRewardVideoAd({
          adId: ACTIVE_AD_CONFIG.rewardedId,
          isTesting: USE_TEST_ADS,
          immersiveMode: true,
        });
        this.rewardedReady = true;
      } catch {
        return {
          rewarded: false,
          reason: 'unavailable',
          message: 'Ad is still loading. Please try again in a moment.',
        };
      }
    }

    return new Promise<RewardedAdOutcome>((resolve) => {
      let earnedReward = false;
      let settled = false;
      const handles: PluginListenerHandle[] = [];

      const cleanup = () => {
        for (const h of handles) {
          void h.remove();
        }
        this.rewardedReady = false;
        void this.preloadRewarded();
      };

      const settle = (outcome: RewardedAdOutcome) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(outcome);
      };

      void (async () => {
        try {
          // Strictly wait for EARNED_REWARD event before allowing reward grant
          handles.push(
            await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
              earnedReward = true;
            }),
            await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
              if (earnedReward) {
                settle({ rewarded: true, reason: 'earned' });
              } else {
                settle({
                  rewarded: false,
                  reason: 'dismissed',
                  message: 'Watch the full video to earn your reward.',
                });
              }
            }),
            await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => {
              settle({
                rewarded: false,
                reason: 'unavailable',
                message: 'Video ad could not be displayed. Try again shortly.',
              });
            })
          );

          await AdMob.showRewardVideoAd();
        } catch {
          settle({
            rewarded: false,
            reason: 'unavailable',
            message: 'Unable to load rewarded ad right now.',
          });
        }
      })();
    });
  }
}

export const adService = new AdService();
