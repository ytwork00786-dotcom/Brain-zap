import type { BoltSlot } from '../types/game';
import {
  applyMove,
  canMoveNut,
  cloneBolts,
  countCompletedBolts,
  isLevelSolved,
} from './puzzleLogic';

function serializeState(bolts: BoltSlot[]): string {
  // Canonicalize bolt order (excluding lock metadata distinction via sorted strings + lock state)
  return bolts
    .map(
      (b) =>
        `${b.unlocked ? 'U' : `L${b.lockedUntilCompletedBolts ?? 0}`}:${b.nuts.join(',')}`
    )
    .sort()
    .join('|');
}

function scoreState(bolts: BoltSlot[]): number {
  let score = countCompletedBolts(bolts) * 100;
  for (const b of bolts) {
    if (b.nuts.length === 0) {
      score += 8;
      continue;
    }
    // Reward contiguous same-color runs from bottom
    let run = 1;
    for (let i = 1; i < b.nuts.length; i += 1) {
      if (b.nuts[i] === b.nuts[i - 1]) {
        run += 1;
      } else {
        break;
      }
    }
    score += run * 6;
  }
  return score;
}

/**
 * Heuristic best-first solver used in tests to prove levels 1-40 are solvable
 * under the exact game rules (including padlocked slots).
 */
export function findSolutionMoves(
  initialBolts: BoltSlot[],
  colorCount: number,
  maxStates = 12000
): Array<[number, number]> | null {
  interface Node {
    bolts: BoltSlot[];
    moves: Array<[number, number]>;
    priority: number;
  }

  const visited = new Set<string>();
  const start = cloneBolts(initialBolts);
  visited.add(serializeState(start));

  // Simple bucketed beam/best-first queue
  let frontier: Node[] = [{ bolts: start, moves: [], priority: scoreState(start) }];
  let explored = 0;

  while (frontier.length > 0 && explored < maxStates) {
    frontier.sort((a, b) => b.priority - a.priority);
    const current = frontier.shift()!;
    explored += 1;

    if (isLevelSolved(current.bolts, colorCount)) {
      return current.moves;
    }

    const completedNow = countCompletedBolts(current.bolts);
    let movedToEmpty = false;

    for (let i = 0; i < current.bolts.length; i += 1) {
      const src = current.bolts[i];
      if (src.nuts.length === 0) continue;
      const srcAllSame = src.nuts.every((c) => c === src.nuts[0]);

      for (let j = 0; j < current.bolts.length; j += 1) {
        if (i === j) continue;
        const dst = current.bolts[j];

        if (!canMoveNut(src, dst, completedNow)) continue;
        // Pruning: never move a pure single-color stack into an empty slot
        if (dst.nuts.length === 0 && srcAllSame) continue;
        // Pruning: only try one empty target per source
        if (dst.nuts.length === 0) {
          if (movedToEmpty) continue;
          movedToEmpty = true;
        }

        const res = applyMove(current.bolts, i, j);
        if (!res) continue;

        const key = serializeState(res.nextBolts);
        if (visited.has(key)) continue;
        visited.add(key);

        frontier.push({
          bolts: res.nextBolts,
          moves: [...current.moves, [i, j]],
          priority: scoreState(res.nextBolts) - current.moves.length * 0.5,
        });
      }
      movedToEmpty = false;
    }

    // Keep frontier bounded for fast mobile/CI execution
    if (frontier.length > 1500) {
      frontier = frontier.slice(0, 800);
    }
  }

  return null;
}
