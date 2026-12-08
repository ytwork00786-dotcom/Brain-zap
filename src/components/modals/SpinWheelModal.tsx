import React, { useState } from 'react';
import { Coins, Film, Sparkles } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { soundEngine } from '../../utils/sound';
import { hapticsEngine } from '../../utils/haptics';

interface SpinSlice {
  label: string;
  coins: number;
  bonusUndo?: number;
  color: string;
}

const WHEEL_SLICES: SpinSlice[] = [
  { label: '50', coins: 50, color: '#3B82F6' },
  { label: '100', coins: 100, color: '#10B981' },
  { label: '25', coins: 25, color: '#6366F1' },
  { label: '200', coins: 200, color: '#F59E0B' },
  { label: '+1 Undo', coins: 25, bonusUndo: 1, color: '#EC4899' },
  { label: '150', coins: 150, color: '#06B6D4' },
  { label: '75', coins: 75, color: '#8B5CF6' },
  { label: '500!', coins: 500, color: '#EF4444' },
];

interface SpinWheelModalProps {
  canFreeSpin: boolean;
  isLoadingAd: boolean;
  onSpinReward: (
    coins: number,
    bonusUndo: number,
    usedFreeSpin: boolean
  ) => void;
  onRequestAdSpin: () => Promise<boolean>;
  onClose: () => void;
}

export const SpinWheelModal: React.FC<SpinWheelModalProps> = ({
  canFreeSpin,
  isLoadingAd,
  onSpinReward,
  onRequestAdSpin,
  onClose,
}) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastPrize, setLastPrize] = useState<SpinSlice | null>(null);

  const performSpin = (isFree: boolean) => {
    if (spinning) return;
    setSpinning(true);
    setLastPrize(null);

    const sliceCount = WHEEL_SLICES.length;
    const sliceAngle = 360 / sliceCount;
    const chosenIndex = Math.floor(Math.random() * sliceCount);

    // Center of slice `chosenIndex` is at `chosenIndex * sliceAngle + sliceAngle / 2`.
    // Pointer is at top (0 deg), so we rotate clockwise to bring that center to 0 deg.
    const targetMod = (360 - (chosenIndex * sliceAngle + sliceAngle / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const extraTurns = 360 * 5;
    const nextRotation = rotation + extraTurns + delta;

    setRotation(nextRotation);

    let ticks = 0;
    const tickTimer = window.setInterval(() => {
      ticks += 1;
      soundEngine.playSpinTick();
      if (ticks >= 14) {
        window.clearInterval(tickTimer);
      }
    }, 170);

    window.setTimeout(() => {
      window.clearInterval(tickTimer);
      const prize = WHEEL_SLICES[chosenIndex];
      setSpinning(false);
      setLastPrize(prize);
      soundEngine.playCoin();
      hapticsEngine.success();
      onSpinReward(prize.coins, prize.bonusUndo ?? 0, isFree);
    }, 2900);
  };

  const handleBonusSpin = async () => {
    if (spinning || isLoadingAd) return;
    const earned = await onRequestAdSpin();
    if (earned) {
      performSpin(false);
    }
  };

  const sliceAngle = 360 / WHEEL_SLICES.length;
  const conicStops = WHEEL_SLICES.map(
    (s, i) => `${s.color} ${i * sliceAngle}deg ${(i + 1) * sliceAngle}deg`
  ).join(', ');

  return (
    <ModalShell
      title="Lucky Spin Wheel"
      subtitle="Spin daily for free coins & power-ups!"
      onClose={onClose}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        {/* Pointer */}
        <div
          style={{
            width: 0,
            height: 0,
            borderLeft: '11px solid transparent',
            borderRight: '11px solid transparent',
            borderTop: '18px solid #FBBF24',
            marginBottom: -10,
            zIndex: 4,
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
          }}
        />

        {/* Wheel */}
        <div
          style={{
            position: 'relative',
            width: 230,
            height: 230,
            borderRadius: '50%',
            padding: 8,
            background: 'linear-gradient(135deg, #FBBF24, #B45309)',
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: `conic-gradient(${conicStops})`,
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 2.85s cubic-bezier(0.16, 1, 0.24, 1)'
                : 'none',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {WHEEL_SLICES.map((slice, idx) => {
              const angle = idx * sliceAngle + sliceAngle / 2;
              return (
                <div
                  key={slice.label + idx}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: `rotate(${angle}deg) translate(-50%, -74px)`,
                    transformOrigin: '0 0',
                    fontSize: 12,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textShadow: '0 1px 3px rgba(0,0,0,0.75)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {slice.label}
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#0F172A',
              border: '3px solid #FDE68A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={18} color="#FBBF24" />
          </div>
        </div>

        {lastPrize && (
          <div
            className="animate-pop-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 12,
              background: 'rgba(16,185,129,0.2)',
              border: '1px solid rgba(16,185,129,0.5)',
              fontWeight: 800,
              fontSize: 14,
              color: '#6EE7B7',
            }}
          >
            <Coins size={16} color="#FBBF24" />
            <span>
              Won +{lastPrize.coins} Coins
              {lastPrize.bonusUndo ? ` & +${lastPrize.bonusUndo} Undo!` : '!'}
            </span>
          </div>
        )}

        {canFreeSpin ? (
          <button
            onClick={() => performSpin(true)}
            disabled={spinning}
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 15,
            }}
          >
            {spinning ? 'Spinning...' : 'FREE DAILY SPIN!'}
          </button>
        ) : (
          <button
            onClick={() => void handleBonusSpin()}
            disabled={spinning || isLoadingAd}
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              color: '#1E1B08',
              fontWeight: 800,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Film size={18} />
            <span>
              {spinning
                ? 'Spinning...'
                : isLoadingAd
                  ? 'Loading Ad...'
                  : 'Watch Ad for Bonus Spin'}
            </span>
          </button>
        )}
      </div>
    </ModalShell>
  );
};
