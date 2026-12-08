import { describe, expect, it } from 'vitest';
import { generateLevel, TOTAL_LEVELS } from '../engine/levelGenerator';
import { findSolutionMoves } from '../engine/solver';
import { countCompletedBolts } from '../engine/puzzleLogic';
import type { NutColorId } from '../types/game';

describe('Color Sort & Screw Puzzle - 40 Levels Integrity', () => {
  it('generates 40 valid, un-solved, balanced levels that are all solvable', () => {
    expect(TOTAL_LEVELS).toBe(40);

    for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl += 1) {
      const config = generateLevel(lvl);
      expect(config.levelNumber).toBe(lvl);
      expect(config.bolts.length).toBeGreaterThanOrEqual(config.colorCount + 1);

      // Verify exact nut counts per color (each color appears exactly capacity=4 times)
      const counts = new Map<NutColorId, number>();
      for (const bolt of config.bolts) {
        for (const nut of bolt.nuts) {
          counts.set(nut, (counts.get(nut) ?? 0) + 1);
        }
      }
      expect(counts.size).toBe(config.colorCount);
      for (const count of counts.values()) {
        expect(count).toBe(config.capacity);
      }

      // Verify no bolt starts pre-completed
      expect(countCompletedBolts(config.bolts)).toBe(0);

      // Verify solvability with solver
      const solution = findSolutionMoves(config.bolts, config.colorCount, 15000);
      expect(solution, `Level ${lvl} should be solvable`).not.toBeNull();
      expect(solution!.length).toBeGreaterThan(0);
    }
  });
});
