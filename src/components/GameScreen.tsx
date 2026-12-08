import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Coins,
  Film,
  Lightbulb,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { generateLevel, TOTAL_LEVELS } from '../engine/levelGenerator';
import {
  applyMove,
  canMoveNut,
  canPickFromBolt,
  cloneBolts,
  countCompletedBolts,
  createExtraEmptyBolt,
  hasAnyValidMove,
  isLevelSolved,
} from '../engine/puzzleLogic';
import type { BoltSlot, GameTheme, MoveSnapshot } from '../types/game';
import { hapticsEngine } from '../utils/haptics';
import { soundEngine } from '../utils/sound';
import { BoltView } from './BoltView';
import { ConfettiCanvas } from './ConfettiCanvas';

interface GameScreenProps {
  levelNumber: number;
  freeUndos: number;
  theme: GameTheme;
  isLoadingAd: boolean;
  onBoostUsed: () => void;
  onBoltCompleted: () => void;
  onConsumeFreeUndo: () => void;
  onEarnUndosFromAd: (count: number) => void;
  onRequestRewardedAd: () => Promise<boolean>;
  onLevelComplete: (
    baseCoins: number,
    doubledWithAd: boolean,
    nextLevel: number
  ) => Promise<void>;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  levelNumber,
  freeUndos,
  theme,
  isLoadingAd,
  onBoostUsed,
  onBoltCompleted,
  onConsumeFreeUndo,
  onEarnUndosFromAd,
  onRequestRewardedAd,
  onLevelComplete,
}) => {
  const levelConfig = useMemo(() => generateLevel(levelNumber), [levelNumber]);

  const [bolts, setBolts] = useState<BoltSlot[]>(() =>
    cloneBolts(levelConfig.bolts)
  );
  const [history, setHistory] = useState<MoveSnapshot[]>([]);
  const [moves, setMoves] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [lastLandedIdx, setLastLandedIdx] = useState<number | null>(null);
  const [extraSlotAdded, setExtraSlotAdded] = useState(false);
  const [solved, setSolved] = useState(false);
  const [claimingWin, setClaimingWin] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Reset board whenever levelNumber changes
  useEffect(() => {
    setBolts(cloneBolts(levelConfig.bolts));
    setHistory([]);
    setMoves(0);
    setSelectedIdx(null);
    setLastLandedIdx(null);
    setExtraSlotAdded(false);
    setSolved(false);
    setClaimingWin(false);
    setStatusMessage(null);
  }, [levelConfig]);

  const completedBoltsCount = useMemo(
    () => countCompletedBolts(bolts),
    [bolts]
  );

  const stuck = useMemo(
    () => !solved && !hasAnyValidMove(bolts),
    [bolts, solved]
  );

  const showTempMessage = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleRestart = () => {
    soundEngine.playPick();
    hapticsEngine.light();
    setBolts(cloneBolts(levelConfig.bolts));
    setHistory([]);
    setMoves(0);
    setSelectedIdx(null);
    setLastLandedIdx(null);
    setExtraSlotAdded(false);
    setSolved(false);
  };

  const handleUndo = async () => {
    if (history.length === 0 || solved || isLoadingAd) return;

    if (freeUndos > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setBolts(prev.bolts);
      setMoves(prev.moves);
      setSelectedIdx(null);
      onConsumeFreeUndo();
      onBoostUsed();
      soundEngine.playPick();
      hapticsEngine.light();
      return;
    }

    // Out of free undos -> Rewarded Ad grants +2 Undos & immediately undoes last move
    const rewarded = await onRequestRewardedAd();
    if (!rewarded) return;

    onEarnUndosFromAd(1); // +2 total minus 1 used right now = +1 net remaining
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBolts(prev.bolts);
    setMoves(prev.moves);
    setSelectedIdx(null);
    onBoostUsed();
    soundEngine.playUnlock();
    hapticsEngine.success();
    showTempMessage('+2 Undos unlocked!');
  };

  const handleAddExtraSlot = async () => {
    if (extraSlotAdded || solved || isLoadingAd) return;
    const rewarded = await onRequestRewardedAd();
    if (!rewarded) return;

    setBolts((prev) => [...prev, createExtraEmptyBolt(prev.length)]);
    setExtraSlotAdded(true);
    setSelectedIdx(null);
    onBoostUsed();
    soundEngine.playUnlock();
    hapticsEngine.success();
    showTempMessage('+1 Extra Slot added!');
  };

  const handleTapBolt = (idx: number) => {
    if (solved || claimingWin) return;
    const tapped = bolts[idx];

    if (selectedIdx === null) {
      if (canPickFromBolt(tapped, completedBoltsCount)) {
        setSelectedIdx(idx);
        soundEngine.playPick();
        hapticsEngine.light();
      } else {
        soundEngine.playError();
        hapticsEngine.warning();
      }
      return;
    }

    if (selectedIdx === idx) {
      setSelectedIdx(null);
      soundEngine.playPick();
      return;
    }

    const source = bolts[selectedIdx];
    if (canMoveNut(source, tapped, completedBoltsCount)) {
      const snapshot: MoveSnapshot = {
        bolts: cloneBolts(bolts),
        moves,
      };
      const result = applyMove(bolts, selectedIdx, idx);
      if (!result) return;

      setHistory((h) => [...h, snapshot]);
      setBolts(result.nextBolts);
      setMoves((m) => m + 1);
      setSelectedIdx(null);
      setLastLandedIdx(idx);
      window.setTimeout(() => setLastLandedIdx(null), 260);

      if (result.newlyCompletedBolt) {
        soundEngine.playBoltComplete();
        hapticsEngine.success();
        onBoltCompleted();
        if (result.unlockedNewSlot) {
          showTempMessage('Reserve Bolt Unlocked!');
        }
      } else {
        soundEngine.playPlace();
        hapticsEngine.medium();
      }

      if (isLevelSolved(result.nextBolts, levelConfig.colorCount)) {
        setSolved(true);
        window.setTimeout(() => {
          soundEngine.playWin();
          hapticsEngine.success();
        }, 160);
      }
      return;
    }

    // Smooth one-tap switch if user tapped another valid source bolt
    if (canPickFromBolt(tapped, completedBoltsCount)) {
      setSelectedIdx(idx);
      soundEngine.playPick();
      hapticsEngine.light();
    } else {
      setSelectedIdx(null);
      soundEngine.playError();
      hapticsEngine.warning();
    }
  };

  const handleFinishLevel = async (doubleWithAd: boolean) => {
    if (claimingWin) return;
    setClaimingWin(true);

    let doubled = false;
    if (doubleWithAd) {
      const rewarded = await onRequestRewardedAd();
      if (!rewarded) {
        setClaimingWin(false);
        return;
      }
      doubled = true;
    }

    soundEngine.playCoin();
    const nextLvl =
      levelNumber >= TOTAL_LEVELS ? TOTAL_LEVELS : levelNumber + 1;
    await onLevelComplete(levelConfig.coinReward, doubled, nextLvl);
    setClaimingWin(false);
  };

  const compact = bolts.length > 8;

  return (
    <main
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '2px 10px 8px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <ConfettiCanvas active={solved} />

      {/* Level Info Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 6px',
          gap: 8,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 800 }}>
            {levelConfig.title}
          </div>
          <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>
            {levelConfig.difficulty} • {completedBoltsCount}/
            {levelConfig.colorCount} Bolts Sorted
          </div>
        </div>

        <div
          style={{
            padding: '5px 10px',
            borderRadius: 10,
            background: 'rgba(255,255,255,0.08)',
            fontSize: 12,
            fontWeight: 700,
            color: '#CBD5E1',
          }}
        >
          Moves: {moves}
        </div>
      </div>

      {/* Onboarding / Status Hint Banner */}
      {(statusMessage || stuck || levelConfig.hintText) && (
        <div
          style={{
            margin: '2px 6px 0',
            padding: '7px 10px',
            borderRadius: 12,
            background: stuck
              ? 'rgba(245, 158, 11, 0.2)'
              : 'rgba(56, 189, 248, 0.14)',
            border: stuck
              ? '1px solid rgba(251, 191, 36, 0.5)'
              : '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 11,
            fontWeight: 600,
            color: stuck ? '#FDE68A' : '#E0F2FE',
          }}
        >
          <Lightbulb
            size={14}
            color={stuck ? '#FBBF24' : '#38BDF8'}
            style={{ flexShrink: 0 }}
          />
          <span>
            {statusMessage ??
              (stuck
                ? 'No valid moves left! Tap Undo or "+1 Slot" below.'
                : levelConfig.hintText)}
          </span>
        </div>
      )}

      {/* Puzzle Board */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexWrap: 'wrap',
          alignContent: 'center',
          justifyContent: 'center',
          gap: compact ? '10px 6px' : '14px 10px',
          padding: '8px 2px',
        }}
      >
        {bolts.map((bolt, idx) => {
          const isSelected = selectedIdx === idx;
          const isValidTarget =
            selectedIdx !== null &&
            selectedIdx !== idx &&
            canMoveNut(bolts[selectedIdx], bolt, completedBoltsCount);

          return (
            <BoltView
              key={bolt.id}
              bolt={bolt}
              completedBoltsCount={completedBoltsCount}
              isSelected={isSelected}
              isValidTarget={isValidTarget}
              justLanded={lastLandedIdx === idx}
              theme={theme}
              compact={compact}
              onTap={() => handleTapBolt(idx)}
            />
          );
        })}
      </div>

      {/* Bottom Power-up Toolbar (Above Banner Safe Space) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.25fr 1fr',
          gap: 8,
          padding: '4px 4px 2px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => void handleUndo()}
          disabled={history.length === 0 || solved || isLoadingAd}
          className={stuck && history.length > 0 ? 'animate-pulse-glow' : ''}
          style={{
            padding: '10px 8px',
            borderRadius: 14,
            background:
              history.length === 0
                ? 'rgba(255,255,255,0.05)'
                : 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.14)',
            opacity: history.length === 0 ? 0.45 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {freeUndos > 0 ? (
            <>
              <Undo2 size={16} />
              <span>Undo ({freeUndos})</span>
            </>
          ) : (
            <>
              <Film size={15} color="#FBBF24" />
              <span>Undo (Ad)</span>
            </>
          )}
        </button>

        <button
          onClick={() => void handleAddExtraSlot()}
          disabled={extraSlotAdded || solved || isLoadingAd}
          className={stuck && !extraSlotAdded ? 'animate-pulse-glow' : ''}
          style={{
            padding: '10px 8px',
            borderRadius: 14,
            background: extraSlotAdded
              ? 'rgba(255,255,255,0.05)'
              : 'linear-gradient(135deg, rgba(251,191,36,0.28), rgba(245,158,11,0.2))',
            border: extraSlotAdded
              ? '1px solid rgba(255,255,255,0.1)'
              : '1px solid rgba(251,191,36,0.55)',
            opacity: extraSlotAdded ? 0.45 : 1,
            color: extraSlotAdded ? '#94A3B8' : '#FDE68A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {extraSlotAdded ? (
            <>
              <PlusCircle size={15} />
              <span>Slot Added</span>
            </>
          ) : (
            <>
              <Film size={15} color="#FBBF24" />
              <span>+1 Slot (Ad)</span>
            </>
          )}
        </button>

        <button
          onClick={handleRestart}
          disabled={moves === 0 || solved}
          style={{
            padding: '10px 8px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.14)',
            opacity: moves === 0 ? 0.45 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <RotateCcw size={15} />
          <span>Restart</span>
        </button>
      </div>

      {/* Level Complete Modal */}
      {solved && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            background: 'rgba(5, 8, 20, 0.82)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18,
          }}
        >
          <div
            className="animate-pop-in"
            style={{
              width: '100%',
              maxWidth: 360,
              borderRadius: 26,
              padding: 22,
              background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)',
              border: '1.5px solid rgba(52, 211, 153, 0.5)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                background: 'linear-gradient(135deg, #10B981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 22px rgba(16,185,129,0.45)',
              }}
            >
              <Sparkles size={30} color="#FFFFFF" />
            </div>

            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
                Level {levelNumber} Cleared!
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94A3B8' }}>
                Solved in {moves} moves
              </p>
            </div>

            <div
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 16,
                background: 'rgba(251, 191, 36, 0.14)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 18,
                fontWeight: 900,
                color: '#FDE68A',
              }}
            >
              <Coins size={22} color="#FBBF24" />
              <span>+{levelConfig.coinReward} Coins</span>
            </div>

            {/* 2X Coins Rewarded Ad Button */}
            <button
              onClick={() => void handleFinishLevel(true)}
              disabled={claimingWin || isLoadingAd}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #FBBF24, #F59E0B)',
                color: '#1E1B08',
                fontWeight: 900,
                fontSize: 15,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 8px 20px rgba(245,158,11,0.35)',
              }}
            >
              <Film size={18} />
              <span>
                {claimingWin
                  ? 'Processing...'
                  : `2X Coins (+${levelConfig.coinReward * 2})`}
              </span>
            </button>

            <button
              onClick={() => void handleFinishLevel(false)}
              disabled={claimingWin || isLoadingAd}
              style={{
                width: '100%',
                padding: '13px 16px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.12)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <span>
                {levelNumber >= TOTAL_LEVELS
                  ? 'Claim & Replay Finale'
                  : 'Claim & Next Level'}
              </span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
