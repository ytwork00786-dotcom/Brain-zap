import React from 'react';
import { Check, Lock, Play } from 'lucide-react';
import { TOTAL_LEVELS } from '../../engine/levelGenerator';
import { ModalShell } from './ModalShell';

interface LevelSelectModalProps {
  currentLevel: number;
  highestUnlockedLevel: number;
  onSelectLevel: (levelNumber: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  currentLevel,
  highestUnlockedLevel,
  onSelectLevel,
  onClose,
}) => {
  const levels = Array.from({ length: TOTAL_LEVELS }, (_, i) => i + 1);

  return (
    <ModalShell
      title="Select Level"
      subtitle={`${highestUnlockedLevel} / ${TOTAL_LEVELS} Levels Unlocked`}
      onClose={onClose}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 10,
        }}
      >
        {levels.map((lvl) => {
          const unlocked = lvl <= highestUnlockedLevel;
          const completed = lvl < highestUnlockedLevel;
          const isCurrent = lvl === currentLevel;

          return (
            <button
              key={lvl}
              disabled={!unlocked}
              onClick={() => onSelectLevel(lvl)}
              style={{
                height: 56,
                borderRadius: 14,
                background: isCurrent
                  ? 'linear-gradient(135deg, #38BDF8, #4F46E5)'
                  : completed
                    ? 'rgba(16, 185, 129, 0.16)'
                    : unlocked
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(255,255,255,0.04)',
                border: isCurrent
                  ? '2px solid #93C5FD'
                  : completed
                    ? '1px solid rgba(52,211,153,0.45)'
                    : '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                opacity: unlocked ? 1 : 0.45,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 15 }}>{lvl}</span>
              {!unlocked ? (
                <Lock size={11} color="#94A3B8" />
              ) : isCurrent ? (
                <Play size={11} fill="#FFFFFF" />
              ) : completed ? (
                <Check size={11} color="#34D399" strokeWidth={3} />
              ) : null}
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
};
