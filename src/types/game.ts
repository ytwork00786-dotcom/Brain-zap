export type NutColorId =
  | 'coral'
  | 'cyan'
  | 'amber'
  | 'emerald'
  | 'violet'
  | 'rose'
  | 'indigo'
  | 'lime'
  | 'orange';

export interface BoltSlot {
  id: string;
  /** Bottom-to-top array of nut colors on this bolt */
  nuts: NutColorId[];
  /** Maximum capacity (default 4) */
  capacity: number;
  /** Optional padlock: requires N completed bolts in the level before unlocking (or ad/coin boost) */
  lockedUntilCompletedBolts?: number;
  /** If true, unlocked manually via extra-slot boost or condition */
  unlocked?: boolean;
  /** Number of bottom nuts currently hidden until uncovered (levels 21+) */
  hiddenCount?: number;
}

export interface LevelConfig {
  levelNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  colorCount: number;
  boltCount: number;
  capacity: number;
  bolts: BoltSlot[];
  coinReward: number;
  hintText?: string;
}

export interface MoveSnapshot {
  bolts: BoltSlot[];
  moves: number;
}

export type ThemeId =
  | 'workshop'
  | 'neon'
  | 'pastel'
  | 'ocean'
  | 'royal'
  | 'emerald';

export interface GameTheme {
  id: ThemeId;
  name: string;
  description: string;
  price: number;
  bgGradient: string;
  cardBg: string;
  boltMetal: string;
  boltCap: string;
  accent: string;
  previewColors: [string, string, string];
}

export type MissionType = 'complete_levels' | 'use_boost' | 'complete_bolts';

export interface DailyMission {
  id: string;
  title: string;
  type: MissionType;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface PlayerProgress {
  currentLevel: number;
  highestUnlockedLevel: number;
  completedLevelsCount: number;
  coins: number;
  freeUndos: number;
  unlockedThemes: ThemeId[];
  activeTheme: ThemeId;
  settings: GameSettings;
  /** YYYY-MM-DD of last daily gift claim */
  lastDailyGiftDate: string | null;
  dailyStreakDay: number; // 0..6
  /** YYYY-MM-DD of last free spin */
  lastFreeSpinDate: string | null;
  /** YYYY-MM-DD of current daily missions */
  missionsDate: string;
  missions: DailyMission[];
  referralCode: string;
  /** YYYY-MM-DD of last invite reward claim (prevents infinite spam while staying rewarding) */
  lastShareRewardDate: string | null;
}

export type AppScreen = 'hub' | 'play';
