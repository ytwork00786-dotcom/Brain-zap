import type { BoltSlot, NutColorId } from '../types/game';

export function cloneBolts(bolts: BoltSlot[]): BoltSlot[] {
  return bolts.map((bolt) => ({
    ...bolt,
    nuts: [...bolt.nuts],
  }));
}

export function isBoltLocked(bolt: BoltSlot, completedBoltsCount: number): boolean {
  if (bolt.unlocked) return false;
  if (bolt.lockedUntilCompletedBolts === undefined) return false;
  return completedBoltsCount < bolt.lockedUntilCompletedBolts;
}

export function isBoltCompleted(bolt: BoltSlot, completedBoltsCount = 999): boolean {
  if (isBoltLocked(bolt, completedBoltsCount)) return false;
  if (bolt.nuts.length !== bolt.capacity) return false;
  const firstColor = bolt.nuts[0];
  return bolt.nuts.every((c) => c === firstColor);
}

export function countCompletedBolts(bolts: BoltSlot[]): number {
  let count = 0;
  for (const bolt of bolts) {
    if (bolt.nuts.length === bolt.capacity && bolt.nuts.every((c) => c === bolt.nuts[0])) {
      count += 1;
    }
  }
  return count;
}

export function canPickFromBolt(bolt: BoltSlot, completedBoltsCount: number): boolean {
  if (isBoltLocked(bolt, completedBoltsCount)) return false;
  if (bolt.nuts.length === 0) return false;
  if (isBoltCompleted(bolt, completedBoltsCount)) return false;
  return true;
}

export function canMoveNut(
  source: BoltSlot,
  target: BoltSlot,
  completedBoltsCount: number
): boolean {
  if (source.id === target.id) return false;
  if (!canPickFromBolt(source, completedBoltsCount)) return false;
  if (isBoltLocked(target, completedBoltsCount)) return false;
  if (target.nuts.length >= target.capacity) return false;
  if (target.nuts.length === 0) return true;

  const topSource = source.nuts[source.nuts.length - 1];
  const topTarget = target.nuts[target.nuts.length - 1];
  return topSource === topTarget;
}

export interface MoveResult {
  nextBolts: BoltSlot[];
  movedColor: NutColorId;
  newlyCompletedBolt: boolean;
  unlockedNewSlot: boolean;
  revealedHiddenNut: boolean;
}

export function applyMove(
  bolts: BoltSlot[],
  fromIndex: number,
  toIndex: number
): MoveResult | null {
  const prevCompleted = countCompletedBolts(bolts);
  const source = bolts[fromIndex];
  const target = bolts[toIndex];
  if (!source || !target) return null;
  if (!canMoveNut(source, target, prevCompleted)) return null;

  const nextBolts = cloneBolts(bolts);
  const nextSource = nextBolts[fromIndex];
  const nextTarget = nextBolts[toIndex];

  const movedColor = nextSource.nuts.pop()!;
  nextTarget.nuts.push(movedColor);

  let revealedHiddenNut = false;
  if (nextSource.hiddenCount && nextSource.hiddenCount > 0) {
    // Only the nuts strictly below the top nut are hidden; once remaining nuts <= hiddenCount, reveal one
    if (nextSource.nuts.length <= nextSource.hiddenCount) {
      nextSource.hiddenCount = Math.max(0, nextSource.nuts.length - 1);
      revealedHiddenNut = true;
    }
  }

  const afterCompleted = countCompletedBolts(nextBolts);
  const newlyCompletedBolt = afterCompleted > prevCompleted;

  let unlockedNewSlot = false;
  if (newlyCompletedBolt) {
    for (const bolt of nextBolts) {
      if (
        !bolt.unlocked &&
        bolt.lockedUntilCompletedBolts !== undefined &&
        afterCompleted >= bolt.lockedUntilCompletedBolts
      ) {
        bolt.unlocked = true;
        unlockedNewSlot = true;
      }
    }
  }

  return {
    nextBolts,
    movedColor,
    newlyCompletedBolt,
    unlockedNewSlot,
    revealedHiddenNut,
  };
}

export function isLevelSolved(bolts: BoltSlot[], colorCount: number): boolean {
  const completed = countCompletedBolts(bolts);
  const allOthersEmpty = bolts.every(
    (bolt) =>
      bolt.nuts.length === 0 ||
      (bolt.nuts.length === bolt.capacity && bolt.nuts.every((c) => c === bolt.nuts[0]))
  );
  return completed >= colorCount && allOthersEmpty;
}

export function hasAnyValidMove(bolts: BoltSlot[]): boolean {
  const completed = countCompletedBolts(bolts);
  for (let i = 0; i < bolts.length; i += 1) {
    for (let j = 0; j < bolts.length; j += 1) {
      if (i !== j && canMoveNut(bolts[i], bolts[j], completed)) {
        // Avoid treating pointless single-color transfer to an empty bolt when source only has 1 color
        const source = bolts[i];
        const target = bolts[j];
        const sourceAllSame = source.nuts.every((c) => c === source.nuts[0]);
        if (target.nuts.length === 0 && sourceAllSame) {
          continue;
        }
        return true;
      }
    }
  }
  return false;
}

export function createExtraEmptyBolt(existingCount: number): BoltSlot {
  return {
    id: `extra-bolt-${existingCount + 1}`,
    nuts: [],
    capacity: 4,
    unlocked: true,
  };
}
