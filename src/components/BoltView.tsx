import React from 'react';
import { Check, Lock } from 'lucide-react';
import { NUT_COLORS } from '../constants/themes';
import type { BoltSlot, GameTheme } from '../types/game';
import { isBoltCompleted, isBoltLocked } from '../engine/puzzleLogic';

interface BoltViewProps {
  bolt: BoltSlot;
  completedBoltsCount: number;
  isSelected: boolean;
  isValidTarget: boolean;
  justLanded: boolean;
  theme: GameTheme;
  compact: boolean;
  onTap: () => void;
}

export const BoltView: React.FC<BoltViewProps> = ({
  bolt,
  completedBoltsCount,
  isSelected,
  isValidTarget,
  justLanded,
  theme,
  compact,
  onTap,
}) => {
  const locked = isBoltLocked(bolt, completedBoltsCount);
  const completed = isBoltCompleted(bolt, completedBoltsCount);
  const hiddenCount = bolt.hiddenCount ?? 0;

  const boltWidth = compact ? 58 : 66;
  const nutHeight = compact ? 26 : 30;
  const rodHeight = compact ? 128 : 146;

  return (
    <button
      onClick={onTap}
      aria-label={`Bolt ${bolt.id}${locked ? ' locked' : ''}${completed ? ' completed' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        width: boltWidth + 10,
        height: rodHeight + 28,
        padding: '4px 4px 0',
        borderRadius: 16,
        position: 'relative',
        background: isSelected
          ? 'rgba(255,255,255,0.12)'
          : isValidTarget
            ? `${theme.accent}18`
            : 'transparent',
        border: isSelected
          ? `1.5px solid ${theme.accent}`
          : isValidTarget
            ? `1.5px dashed ${theme.accent}99`
            : '1.5px solid transparent',
        transition: 'background 0.16s ease, border-color 0.16s ease',
      }}
    >
      {/* Completion Golden Cap */}
      {completed && (
        <div
          className="animate-pop-in"
          style={{
            position: 'absolute',
            top: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            padding: '2px 7px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #FBBF24, #D97706)',
            color: '#1E1B08',
            fontSize: 10,
            fontWeight: 800,
            zIndex: 5,
            boxShadow: '0 2px 8px rgba(251,191,36,0.45)',
          }}
        >
          <Check size={11} strokeWidth={3} />
        </div>
      )}

      {/* Padlock Overlay for Locked Slots */}
      {locked && (
        <div
          style={{
            position: 'absolute',
            inset: 4,
            borderRadius: 12,
            background: 'rgba(10, 15, 32, 0.72)',
            border: '1px solid rgba(255,255,255,0.16)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            zIndex: 6,
            padding: 4,
          }}
        >
          <Lock size={18} color="#FBBF24" />
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#E2E8F0',
              textAlign: 'center',
              lineHeight: 1.15,
            }}
          >
            Clear {bolt.lockedUntilCompletedBolts}
            <br />
            to open
          </span>
        </div>
      )}

      {/* Threaded Bolt Shaft */}
      <div
        style={{
          position: 'relative',
          width: boltWidth,
          height: rodHeight,
          display: 'flex',
          flexDirection: 'column-reverse',
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingBottom: 10,
          gap: 3,
        }}
      >
        {/* Metallic vertical shaft behind nuts */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            width: 14,
            height: rodHeight - 14,
            borderRadius: '8px 8px 2px 2px',
            background: `linear-gradient(90deg, ${theme.boltMetal}99 0%, ${theme.boltCap} 45%, ${theme.boltMetal} 100%)`,
            boxShadow: 'inset 0 0 4px rgba(0,0,0,0.4)',
            zIndex: 1,
          }}
        >
          {/* Thread grooves */}
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundImage:
                'repeating-linear-gradient(170deg, transparent 0px, transparent 5px, rgba(0,0,0,0.22) 5px, rgba(0,0,0,0.22) 7px)',
              borderRadius: 'inherit',
            }}
          />
        </div>

        {/* Nuts Stack (bottom to top) */}
        {bolt.nuts.map((colorId, idx) => {
          const isTop = idx === bolt.nuts.length - 1;
          const isHidden = !isTop && idx < hiddenCount;
          const visual = NUT_COLORS[colorId];
          const lifted = isSelected && isTop;
          const landed = justLanded && isTop;

          return (
            <div
              key={`${bolt.id}-nut-${idx}`}
              className={`${lifted ? 'animate-nut-selected' : ''} ${
                landed ? 'animate-nut-land' : ''
              }`}
              style={{
                position: 'relative',
                zIndex: isTop ? 4 : 2,
                width: boltWidth - 4,
                height: nutHeight,
                borderRadius: 9,
                background: isHidden
                  ? 'linear-gradient(180deg, #475569 0%, #334155 60%, #1E293B 100%)'
                  : `linear-gradient(180deg, ${visual.highlight} 0%, ${visual.base} 48%, ${visual.shadow} 100%)`,
                border: isHidden
                  ? '1.5px solid rgba(255,255,255,0.2)'
                  : '1.5px solid rgba(255,255,255,0.32)',
                boxShadow: lifted
                  ? `0 10px 18px ${visual.base}77`
                  : '0 3px 6px rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 6px',
                transition: 'transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              {/* Hex Nut Vertical Facets */}
              <div
                style={{
                  width: 6,
                  height: '62%',
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.2)',
                }}
              />
              <span
                style={{
                  fontSize: compact ? 11 : 12,
                  fontWeight: 900,
                  color: 'rgba(255,255,255,0.9)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.45)',
                }}
              >
                {isHidden ? '?' : visual.symbol}
              </span>
              <div
                style={{
                  width: 6,
                  height: '62%',
                  borderRadius: 3,
                  background: 'rgba(0,0,0,0.22)',
                }}
              />
            </div>
          );
        })}

        {/* Heavy Bolt Base Washer */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            width: boltWidth,
            height: 11,
            borderRadius: 6,
            background: `linear-gradient(180deg, ${theme.boltCap} 0%, ${theme.boltMetal} 100%)`,
            boxShadow: '0 3px 6px rgba(0,0,0,0.45)',
            zIndex: 3,
          }}
        />
      </div>
    </button>
  );
};
