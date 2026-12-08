import { describe, expect, it } from 'vitest';
import {
  applyMove,
  canMoveNut,
  isLevelSolved,
} from '../engine/puzzleLogic';
import type { BoltSlot } from '../types/game';
import {
  createDefaultProgress,
  getLocalDateKey,
  normalizeProgressForToday,
} from '../utils/storage';

describe('Puzzle Rules & Progression Logic', () => {
  it('enforces color matching, locked bolt thresholds, and hidden nut reveal', () => {
    const bolts: BoltSlot[] = [
      { id: 'b1', nuts: ['coral', 'coral', 'coral'], capacity: 4, unlocked: true },
      { id: 'b2', nuts: ['cyan', 'coral'], capacity: 4, unlocked: true, hiddenCount: 1 },
      { id: 'b3', nuts: [], capacity: 4, lockedUntilCompletedBolts: 1, unlocked: false },
    ];

    // Cannot move into locked bolt yet
    expect(canMoveNut(bolts[1], bolts[2], 0)).toBe(false);

    // Move top coral from b2 onto b1 -> completes b1 and unlocks b3
    const res = applyMove(bolts, 1, 0);
    expect(res).not.toBeNull();
    expect(res!.newlyCompletedBolt).toBe(true);
    expect(res!.unlockedNewSlot).toBe(true);
    expect(res!.nextBolts[2].unlocked).toBe(true);
    expect(res!.nextBolts[1].hiddenCount).toBe(0);
  });

  it('detects solved board only when all colors are sorted', () => {
    const solved: BoltSlot[] = [
      { id: 'b1', nuts: ['coral', 'coral', 'coral', 'coral'], capacity: 4, unlocked: true },
      { id: 'b2', nuts: ['cyan', 'cyan', 'cyan', 'cyan'], capacity: 4, unlocked: true },
      { id: 'b3', nuts: [], capacity: 4, unlocked: true },
    ];
    expect(isLevelSolved(solved, 2)).toBe(true);
  });

  it('resets daily missions on a new calendar day without resetting coins or themes', () => {
    const prev = createDefaultProgress();
    prev.coins = 777;
    prev.unlockedThemes = ['workshop', 'neon'];
    prev.missionsDate = '2020-01-01';
    prev.missions[0].progress = 3;
    prev.missions[0].claimed = true;

    const normalized = normalizeProgressForToday(prev);
    expect(normalized.coins).toBe(777);
    expect(normalized.unlockedThemes).toEqual(['workshop', 'neon']);
    expect(normalized.missionsDate).toBe(getLocalDateKey());
    expect(normalized.missions[0].progress).toBe(0);
    expect(normalized.missions[0].claimed).toBe(false);
  });
});
