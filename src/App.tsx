import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { GAME_THEMES } from './constants/themes';
import { AD_RULES, USE_TEST_ADS } from './config/adConfig';
import { TOTAL_LEVELS } from './engine/levelGenerator';
import { adService } from './services/adService';
import type { AppScreen, MissionType, PlayerProgress, ThemeId } from './types/game';
import { hapticsEngine } from './utils/haptics';
import { soundEngine } from './utils/sound';
import {
  createDefaultProgress,
  getLocalDateKey,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { TopHud } from './components/TopHud';
import { HubScreen } from './components/HubScreen';
import { GameScreen } from './components/GameScreen';
import {
  DAILY_GIFT_AMOUNTS,
  DailyGiftModal,
} from './components/modals/DailyGiftModal';
import { SpinWheelModal } from './components/modals/SpinWheelModal';
import { MissionsModal } from './components/modals/MissionsModal';
import { ShopModal } from './components/modals/ShopModal';
import { InviteModal } from './components/modals/InviteModal';
import { LevelSelectModal } from './components/modals/LevelSelectModal';
import { SettingsModal } from './components/modals/SettingsModal';

type ActiveModal =
  | null
  | 'gift'
  | 'spin'
  | 'missions'
  | 'shop'
  | 'invite'
  | 'levels'
  | 'settings';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [screen, setScreen] = useState<AppScreen>('hub');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [bannerSpacePx, setBannerSpacePx] = useState<number>(
    AD_RULES.bannerSafePaddingPx
  );
  const [isLoadingAd, setIsLoadingAd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  // Load saved progress offline & initialize AdMob
  useEffect(() => {
    let active = true;
    void loadProgress().then((loaded) => {
      if (!active) return;
      setProgress(loaded);
      soundEngine.setEnabled(loaded.settings.soundEnabled);
      hapticsEngine.setEnabled(loaded.settings.hapticsEnabled);
    });

    void adService.showBottomBanner((heightPx) => {
      if (active) setBannerSpacePx(heightPx);
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist every progress change
  const updateProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        void saveProgress(next);
        return next;
      });
    },
    []
  );

  // Android hardware back button handling
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = CapApp.addListener('backButton', () => {
      if (modal !== null) {
        setModal(null);
      } else if (screen === 'play') {
        setScreen('hub');
      } else {
        void CapApp.exitApp();
      }
    });
    return () => {
      void handle.then((h) => h.remove());
    };
  }, [modal, screen]);

  const incrementMission = useCallback(
    (type: MissionType, delta = 1) => {
      updateProgress((prev) => ({
        ...prev,
        missions: prev.missions.map((m) =>
          m.type === type
            ? { ...m, progress: Math.min(m.target, m.progress + delta) }
            : m
        ),
      }));
    },
    [updateProgress]
  );

  const handleRequestRewardedAd = useCallback(async (): Promise<boolean> => {
    setIsLoadingAd(true);
    try {
      const outcome = await adService.showRewardedAd();
      if (!outcome.rewarded) {
        showToast(outcome.message ?? 'Reward not earned.');
        return false;
      }
      if (outcome.reason === 'web_preview') {
        showToast('Web Preview: Simulated Rewarded Ad complete!');
      }
      return true;
    } finally {
      setIsLoadingAd(false);
    }
  }, [showToast]);

  const todayKey = getLocalDateKey();

  const canClaimGift = useMemo(() => {
    if (!progress) return false;
    return progress.lastDailyGiftDate !== todayKey;
  }, [progress, todayKey]);

  const canFreeSpin = useMemo(() => {
    if (!progress) return false;
    return progress.lastFreeSpinDate !== todayKey;
  }, [progress, todayKey]);

  const claimableMissionsCount = useMemo(() => {
    if (!progress) return 0;
    return progress.missions.filter((m) => m.progress >= m.target && !m.claimed)
      .length;
  }, [progress]);

  const canClaimShareBonus = useMemo(() => {
    if (!progress) return false;
    return progress.lastShareRewardDate !== todayKey;
  }, [progress, todayKey]);

  if (!progress) {
    return (
      <div
        className="app-shell"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B1021',
          fontWeight: 700,
          color: '#94A3B8',
        }}
      >
        Loading BrainZap...
      </div>
    );
  }

  const activeTheme = GAME_THEMES[progress.activeTheme] ?? GAME_THEMES.workshop;

  return (
    <div
      className="app-shell"
      style={{
        background: activeTheme.bgGradient,
      }}
    >
      <TopHud
        levelNumber={progress.currentLevel}
        coins={progress.coins}
        showBack={screen === 'play'}
        onBack={() => setScreen('hub')}
        onOpenSettings={() => setModal('settings')}
        onOpenShop={() => setModal('shop')}
        accentColor={activeTheme.accent}
      />

      {screen === 'hub' ? (
        <HubScreen
          progress={progress}
          theme={activeTheme}
          canClaimGift={canClaimGift}
          canFreeSpin={canFreeSpin}
          claimableMissionsCount={claimableMissionsCount}
          onPlayMain={() => {
            soundEngine.playPick();
            hapticsEngine.light();
            setScreen('play');
          }}
          onOpenLevels={() => setModal('levels')}
          onOpenGift={() => setModal('gift')}
          onOpenSpin={() => setModal('spin')}
          onOpenMissions={() => setModal('missions')}
          onOpenShop={() => setModal('shop')}
          onOpenInvite={() => setModal('invite')}
        />
      ) : (
        <GameScreen
          levelNumber={progress.currentLevel}
          freeUndos={progress.freeUndos}
          theme={activeTheme}
          isLoadingAd={isLoadingAd}
          onBoostUsed={() => incrementMission('use_boost', 1)}
          onBoltCompleted={() => incrementMission('complete_bolts', 1)}
          onConsumeFreeUndo={() =>
            updateProgress((prev) => ({
              ...prev,
              freeUndos: Math.max(0, prev.freeUndos - 1),
            }))
          }
          onEarnUndosFromAd={(netGain) =>
            updateProgress((prev) => ({
              ...prev,
              freeUndos: prev.freeUndos + netGain,
            }))
          }
          onRequestRewardedAd={handleRequestRewardedAd}
          onLevelComplete={async (baseCoins, doubledWithAd, nextLevel) => {
            const reward = doubledWithAd ? baseCoins * 2 : baseCoins;
            const nextCompletedCount = progress.completedLevelsCount + 1;

            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins + reward,
              completedLevelsCount: prev.completedLevelsCount + 1,
              currentLevel: nextLevel,
              highestUnlockedLevel: Math.min(
                TOTAL_LEVELS,
                Math.max(prev.highestUnlockedLevel, nextLevel)
              ),
              missions: prev.missions.map((m) =>
                m.type === 'complete_levels'
                  ? { ...m, progress: Math.min(m.target, m.progress + 1) }
                  : m
              ),
            }));

            showToast(`+${reward} Coins earned!`);
            // Show interstitial ONLY every 3 completed levels (never mid-move)
            await adService.maybeShowInterstitialAfterLevel(nextCompletedCount);
          }}
        />
      )}

      {/* Toast Overlay */}
      {toast && (
        <div
          className="animate-pop-in"
          style={{
            position: 'fixed',
            bottom: bannerSpacePx + 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 70,
            padding: '9px 16px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.94)',
            border: `1px solid ${activeTheme.accent}`,
            color: '#F8FAFC',
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}

      {/* Safe-area Banner Spacer so UI controls never overlap the bottom AdMob Banner */}
      <footer
        style={{
          height: bannerSpacePx,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(5, 8, 20, 0.55)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {!adService.isNativePlatform() && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#64748B',
              letterSpacing: 0.4,
            }}
          >
            ADMOB BANNER SAFE AREA (
            {USE_TEST_ADS ? 'TEST ID ACTIVE' : 'LIVE ID ACTIVE'})
          </span>
        )}
      </footer>

      {/* Modals */}
      {modal === 'gift' && (
        <DailyGiftModal
          streakDay={progress.dailyStreakDay}
          canClaimToday={canClaimGift}
          onClaim={() => {
            if (!canClaimGift) return;
            const amount = DAILY_GIFT_AMOUNTS[progress.dailyStreakDay];
            soundEngine.playCoin();
            hapticsEngine.success();
            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins + amount,
              lastDailyGiftDate: todayKey,
              dailyStreakDay: (prev.dailyStreakDay + 1) % 7,
            }));
            showToast(`Daily Gift: +${amount} Coins!`);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'spin' && (
        <SpinWheelModal
          canFreeSpin={canFreeSpin}
          isLoadingAd={isLoadingAd}
          onSpinReward={(coins, bonusUndo, usedFreeSpin) => {
            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins + coins,
              freeUndos: prev.freeUndos + bonusUndo,
              lastFreeSpinDate: usedFreeSpin ? todayKey : prev.lastFreeSpinDate,
            }));
            showToast(`Wheel Prize: +${coins} Coins!`);
          }}
          onRequestAdSpin={handleRequestRewardedAd}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'missions' && (
        <MissionsModal
          missions={progress.missions}
          onClaimMission={(missionId) => {
            const target = progress.missions.find((m) => m.id === missionId);
            if (!target || target.claimed || target.progress < target.target) {
              return;
            }
            soundEngine.playCoin();
            hapticsEngine.success();
            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins + target.rewardCoins,
              missions: prev.missions.map((m) =>
                m.id === missionId ? { ...m, claimed: true } : m
              ),
            }));
            showToast(`Mission Reward: +${target.rewardCoins} Coins!`);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'shop' && (
        <ShopModal
          coins={progress.coins}
          unlockedThemes={progress.unlockedThemes}
          activeTheme={progress.activeTheme}
          onUnlockTheme={(themeId: ThemeId) => {
            const chosen = GAME_THEMES[themeId];
            if (!chosen || progress.coins < chosen.price) return;
            soundEngine.playUnlock();
            hapticsEngine.success();
            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins - chosen.price,
              unlockedThemes: [...prev.unlockedThemes, themeId],
              activeTheme: themeId,
            }));
            showToast(`${chosen.name} unlocked & equipped!`);
          }}
          onSelectTheme={(themeId: ThemeId) => {
            soundEngine.playPick();
            hapticsEngine.light();
            updateProgress((prev) => ({
              ...prev,
              activeTheme: themeId,
            }));
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'invite' && (
        <InviteModal
          referralCode={progress.referralCode}
          canClaimShareBonus={canClaimShareBonus}
          onShareSuccess={() => {
            if (!canClaimShareBonus) {
              showToast('Thanks for sharing BrainZap!');
              return;
            }
            soundEngine.playCoin();
            hapticsEngine.success();
            updateProgress((prev) => ({
              ...prev,
              coins: prev.coins + 100,
              lastShareRewardDate: todayKey,
            }));
            showToast('Invite Bonus: +100 Coins!');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'levels' && (
        <LevelSelectModal
          currentLevel={progress.currentLevel}
          highestUnlockedLevel={progress.highestUnlockedLevel}
          onSelectLevel={(lvl) => {
            soundEngine.playPick();
            hapticsEngine.light();
            updateProgress((prev) => ({
              ...prev,
              currentLevel: lvl,
            }));
            setModal(null);
            setScreen('play');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          settings={progress.settings}
          onToggleSound={() => {
            const nextVal = !progress.settings.soundEnabled;
            soundEngine.setEnabled(nextVal);
            if (nextVal) soundEngine.playPick();
            updateProgress((prev) => ({
              ...prev,
              settings: { ...prev.settings, soundEnabled: nextVal },
            }));
          }}
          onToggleHaptics={() => {
            const nextVal = !progress.settings.hapticsEnabled;
            hapticsEngine.setEnabled(nextVal);
            if (nextVal) hapticsEngine.light();
            updateProgress((prev) => ({
              ...prev,
              settings: { ...prev.settings, hapticsEnabled: nextVal },
            }));
          }}
          onResetProgress={() => {
            const fresh = createDefaultProgress();
            setProgress(fresh);
            soundEngine.setEnabled(fresh.settings.soundEnabled);
            hapticsEngine.setEnabled(fresh.settings.hapticsEnabled);
            void saveProgress(fresh);
            setModal(null);
            setScreen('hub');
            showToast('Progress reset.');
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};
