import { Preferences } from '@capacitor/preferences';
import type { DailyMission, PlayerProgress } from '../types/game';

const STORAGE_KEY = 'brainzap_player_progress_v1';

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDailyMissions(): DailyMission[] {
  return [
    {
      id: 'm-levels',
      title: 'Complete 3 Levels',
      type: 'complete_levels',
      target: 3,
      progress: 0,
      rewardCoins: 100,
      claimed: false,
    },
    {
      id: 'm-boost',
      title: 'Use 1 Boost (Undo or +1 Slot)',
      type: 'use_boost',
      target: 1,
      progress: 0,
      rewardCoins: 75,
      claimed: false,
    },
    {
      id: 'm-bolts',
      title: 'Complete 5 Screw Bolts',
      type: 'complete_bolts',
      target: 5,
      progress: 0,
      rewardCoins: 80,
      claimed: false,
    },
  ];
}

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ZAP-${suffix}`;
}

export function createDefaultProgress(): PlayerProgress {
  return {
    currentLevel: 1,
    highestUnlockedLevel: 1,
    completedLevelsCount: 0,
    coins: 120,
    freeUndos: 3,
    unlockedThemes: ['workshop'],
    activeTheme: 'workshop',
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
    },
    lastDailyGiftDate: null,
    dailyStreakDay: 0,
    lastFreeSpinDate: null,
    missionsDate: getLocalDateKey(),
    missions: createDailyMissions(),
    referralCode: generateReferralCode(),
    lastShareRewardDate: null,
  };
}

export function normalizeProgressForToday(progress: PlayerProgress): PlayerProgress {
  const today = getLocalDateKey();
  const defaults = createDefaultProgress();

  const merged: PlayerProgress = {
    ...defaults,
    ...progress,
    settings: {
      ...defaults.settings,
      ...(progress.settings ?? {}),
    },
    unlockedThemes:
      Array.isArray(progress.unlockedThemes) && progress.unlockedThemes.length > 0
        ? progress.unlockedThemes
        : ['workshop'],
    referralCode: progress.referralCode || defaults.referralCode,
  };

  if (merged.missionsDate !== today || !Array.isArray(merged.missions) || merged.missions.length !== 3) {
    merged.missionsDate = today;
    merged.missions = createDailyMissions();
  }

  return merged;
}

export async function loadProgress(): Promise<PlayerProgress> {
  try {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (value) {
      const parsed = JSON.parse(value) as PlayerProgress;
      return normalizeProgressForToday(parsed);
    }
  } catch {
    // Fallback to localStorage below
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlayerProgress;
        return normalizeProgressForToday(parsed);
      }
    } catch {
      // Ignore corrupt localStorage
    }
  }

  return createDefaultProgress();
}

export async function saveProgress(progress: PlayerProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota issues
    }
  }
  try {
    await Preferences.set({ key: STORAGE_KEY, value: serialized });
  } catch {
    // Ignore native storage errors in web preview
  }
}
