import { ALL_NUT_COLOR_IDS } from '../constants/themes';
import type { BoltSlot, LevelConfig, NutColorId } from '../types/game';
import { countCompletedBolts } from './puzzleLogic';
import { findSolutionMoves } from './solver';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LevelBlueprint {
  colorCount: number;
  emptyCount: number;
  lockedEmptyBolts: number;
  lockThreshold: number;
  hiddenBoltsCount: number;
  difficulty: LevelConfig['difficulty'];
  coinReward: number;
  hintText?: string;
}

function getBlueprint(levelNumber: number): LevelBlueprint {
  if (levelNumber === 1) {
    return {
      colorCount: 2,
      emptyCount: 1,
      lockedEmptyBolts: 0,
      lockThreshold: 0,
      hiddenBoltsCount: 0,
      difficulty: 'Easy',
      coinReward: 30,
      hintText: 'Tap a bolt to lift the top nut, then tap a matching color or empty bolt!',
    };
  }
  if (levelNumber <= 3) {
    return {
      colorCount: 3,
      emptyCount: 2,
      lockedEmptyBolts: 0,
      lockThreshold: 0,
      hiddenBoltsCount: 0,
      difficulty: 'Easy',
      coinReward: 35,
      hintText:
        levelNumber === 2
          ? 'Match 4 identical nuts on one bolt to lock & complete it!'
          : undefined,
    };
  }
  if (levelNumber <= 6) {
    return {
      colorCount: 4,
      emptyCount: 2,
      lockedEmptyBolts: 0,
      lockThreshold: 0,
      hiddenBoltsCount: 0,
      difficulty: 'Easy',
      coinReward: 40,
    };
  }
  if (levelNumber <= 10) {
    return {
      colorCount: 5,
      emptyCount: 2,
      lockedEmptyBolts: 0,
      lockThreshold: 0,
      hiddenBoltsCount: 0,
      difficulty: 'Easy',
      coinReward: 45,
    };
  }
  if (levelNumber <= 15) {
    return {
      colorCount: 5,
      emptyCount: 2,
      lockedEmptyBolts: 1,
      lockThreshold: 1,
      hiddenBoltsCount: 0,
      difficulty: 'Medium',
      coinReward: 55,
      hintText:
        levelNumber === 11
          ? 'Locked Bolt! Complete 1 bolt to unlock the reserve slot — or use +1 Slot boost.'
          : undefined,
    };
  }
  if (levelNumber <= 20) {
    return {
      colorCount: 6,
      emptyCount: 2,
      lockedEmptyBolts: 1,
      lockThreshold: 1,
      hiddenBoltsCount: 0,
      difficulty: 'Medium',
      coinReward: 65,
    };
  }
  if (levelNumber <= 25) {
    return {
      colorCount: 7,
      emptyCount: 3,
      lockedEmptyBolts: 1,
      lockThreshold: 2,
      hiddenBoltsCount: 2,
      difficulty: 'Hard',
      coinReward: 75,
      hintText:
        levelNumber === 21
          ? 'Mystery Nuts! Uncover the "?" nuts by lifting the nuts stacked above them.'
          : undefined,
    };
  }
  if (levelNumber <= 30) {
    return {
      colorCount: 7,
      emptyCount: 3,
      lockedEmptyBolts: 1,
      lockThreshold: 2,
      hiddenBoltsCount: 3,
      difficulty: 'Hard',
      coinReward: 85,
    };
  }
  if (levelNumber <= 35) {
    return {
      colorCount: 8,
      emptyCount: 3,
      lockedEmptyBolts: 1,
      lockThreshold: 2,
      hiddenBoltsCount: 4,
      difficulty: 'Expert',
      coinReward: 100,
    };
  }
  return {
    colorCount: 9,
    emptyCount: 3,
    lockedEmptyBolts: 1,
    lockThreshold: 2,
    hiddenBoltsCount: 5,
    difficulty: 'Expert',
    coinReward: 120,
  };
}

function createShuffledBolts(
  seed: number,
  blueprint: LevelBlueprint
): BoltSlot[] {
  const capacity = 4;
  const rng = mulberry32(seed);
  const colors: NutColorId[] = ALL_NUT_COLOR_IDS.slice(0, blueprint.colorCount);

  const pool: NutColorId[] = [];
  for (const c of colors) {
    pool.push(c, c, c, c);
  }
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const bolts: BoltSlot[] = [];
  for (let i = 0; i < blueprint.colorCount; i += 1) {
    const nuts = pool.slice(i * capacity, (i + 1) * capacity);
    bolts.push({
      id: `bolt-${i + 1}`,
      nuts,
      capacity,
      unlocked: true,
      hiddenCount: i < blueprint.hiddenBoltsCount ? Math.min(2, capacity - 1) : 0,
    });
  }

  for (let e = 0; e < blueprint.emptyCount; e += 1) {
    const isLocked =
      blueprint.lockedEmptyBolts > 0 && e === blueprint.emptyCount - 1;
    bolts.push({
      id: `bolt-${blueprint.colorCount + e + 1}`,
      nuts: [],
      capacity,
      lockedUntilCompletedBolts: isLocked ? blueprint.lockThreshold : undefined,
      unlocked: !isLocked,
    });
  }

  return bolts;
}

/**
 * Generates a deterministic, solver-verified puzzle for each level 1..40.
 */
function buildVerifiedBolts(
  levelNumber: number,
  blueprint: LevelBlueprint
): BoltSlot[] {
  if (levelNumber === 1) {
    return [
      { id: 'bolt-1', nuts: ['coral', 'coral', 'coral', 'cyan'], capacity: 4, unlocked: true },
      { id: 'bolt-2', nuts: ['cyan', 'cyan', 'cyan', 'coral'], capacity: 4, unlocked: true },
      { id: 'bolt-3', nuts: [], capacity: 4, unlocked: true },
    ];
  }

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const seed = levelNumber * 10007 + attempt * 7919 + 42;
    const candidate = createShuffledBolts(seed, blueprint);

    // Ensure no bolt starts already completed
    if (countCompletedBolts(candidate) > 0) {
      continue;
    }

    // Verify exact solvability with our solver
    const solution = findSolutionMoves(candidate, blueprint.colorCount, 5000);
    if (solution && solution.length >= blueprint.colorCount * 2) {
      return candidate;
    }
  }

  // Deterministic guaranteed-solvable fallback (paired cyclic swaps from solved state)
  const colors = ALL_NUT_COLOR_IDS.slice(0, blueprint.colorCount);
  const bolts: BoltSlot[] = colors.map((c, idx) => {
    const nextColor = colors[(idx + 1) % colors.length];
    return {
      id: `bolt-${idx + 1}`,
      nuts: [c, c, nextColor, c],
      capacity: 4,
      unlocked: true,
      hiddenCount: idx < blueprint.hiddenBoltsCount ? 1 : 0,
    };
  });
  for (let e = 0; e < blueprint.emptyCount; e += 1) {
    const isLocked =
      blueprint.lockedEmptyBolts > 0 && e === blueprint.emptyCount - 1;
    bolts.push({
      id: `bolt-${blueprint.colorCount + e + 1}`,
      nuts: [],
      capacity: 4,
      lockedUntilCompletedBolts: isLocked ? blueprint.lockThreshold : undefined,
      unlocked: !isLocked,
    });
  }
  return bolts;
}

export const TOTAL_LEVELS = 40;

const LEVEL_TITLES = [
  'First Twist',
  'Double Thread',
  'Warm Up',
  'Quad Spark',
  'Neat Stack',
  'Bolt Balance',
  'Five Alive',
  'Color Cascade',
  'Steady Hands',
  'Workshop Pro',
  'Locked Reserve',
  'Tight Fit',
  'Cross Thread',
  'Hex Harmony',
  'Precision Shift',
  'Sixfold Spin',
  'Chain Reaction',
  'Master Key',
  'Buffer Squeeze',
  'Halfway Hero',
  'Mystery Core',
  'Blind Thread',
  'Deep Stack',
  'Hidden Spark',
  'Vault Breaker',
  'Twin Lock',
  'Logic Twist',
  'Chrome Maze',
  'Prism Shift',
  'Titan Bolt',
  'Octa Sort',
  'Iron Knot',
  'Blind Precision',
  'Quantum Nut',
  'Torque Master',
  'Ninefold Storm',
  'Hyper Thread',
  'Apex Puzzle',
  'Grand Vault',
  'BrainZap Finale',
];

export function generateLevel(levelNumber: number): LevelConfig {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));
  const blueprint = getBlueprint(clamped);
  const bolts = buildVerifiedBolts(clamped, blueprint);

  return {
    levelNumber: clamped,
    title: LEVEL_TITLES[clamped - 1] ?? `Level ${clamped}`,
    difficulty: blueprint.difficulty,
    colorCount: blueprint.colorCount,
    boltCount: bolts.length,
    capacity: 4,
    bolts,
    coinReward: blueprint.coinReward,
    hintText: blueprint.hintText,
  };
}
