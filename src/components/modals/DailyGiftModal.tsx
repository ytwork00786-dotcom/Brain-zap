import React from 'react';
import { Check, Coins, Gift } from 'lucide-react';
import { ModalShell } from './ModalShell';

export const DAILY_GIFT_AMOUNTS = [50, 75, 100, 125, 160, 200, 300] as const;

interface DailyGiftModalProps {
  streakDay: number;
  canClaimToday: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyGiftModal: React.FC<DailyGiftModalProps> = ({
  streakDay,
  canClaimToday,
  onClaim,
  onClose,
}) => {
  return (
    <ModalShell
      title="Daily Gift"
      subtitle="Come back every day for bigger coin rewards!"
      onClose={onClose}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
        }}
      >
        {DAILY_GIFT_AMOUNTS.map((amount, idx) => {
          const isDay7 = idx === 6;
          const claimedPast = idx < streakDay;
          const isCurrent = idx === streakDay;

          return (
            <div
              key={idx}
              style={{
                gridColumn: isDay7 ? '1 / -1' : undefined,
                padding: '12px 8px',
                borderRadius: 16,
                background:
                  isCurrent && canClaimToday
                    ? 'linear-gradient(135deg, rgba(251,191,36,0.28), rgba(245,158,11,0.16))'
                    : claimedPast
                      ? 'rgba(16, 185, 129, 0.14)'
                      : 'rgba(255,255,255,0.06)',
                border:
                  isCurrent && canClaimToday
                    ? '1.5px solid #FBBF24'
                    : claimedPast
                      ? '1px solid rgba(16,185,129,0.45)'
                      : '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                flexDirection: isDay7 ? 'row' : 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isDay7 ? 12 : 6,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: isCurrent ? '#FDE68A' : '#94A3B8',
                }}
              >
                DAY {idx + 1}
              </span>
              {claimedPast ? (
                <Check size={20} color="#34D399" />
              ) : (
                <Gift
                  size={20}
                  color={isCurrent && canClaimToday ? '#FBBF24' : '#94A3B8'}
                />
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 800,
                  fontSize: 14,
                  color: '#FDE68A',
                }}
              >
                <Coins size={14} color="#FBBF24" />
                <span>+{amount}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={onClaim}
        disabled={!canClaimToday}
        style={{
          marginTop: 16,
          width: '100%',
          padding: '14px 16px',
          borderRadius: 16,
          fontWeight: 800,
          fontSize: 15,
          background: canClaimToday
            ? 'linear-gradient(135deg, #FBBF24, #F59E0B)'
            : 'rgba(255,255,255,0.1)',
          color: canClaimToday ? '#1E1B08' : '#94A3B8',
          boxShadow: canClaimToday ? '0 8px 20px rgba(245,158,11,0.35)' : 'none',
        }}
      >
        {canClaimToday
          ? `Claim +${DAILY_GIFT_AMOUNTS[streakDay]} Coins`
          : 'Already Claimed Today — Come Back Tomorrow!'}
      </button>
    </ModalShell>
  );
};
