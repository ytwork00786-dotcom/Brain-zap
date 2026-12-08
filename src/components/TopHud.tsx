import React from 'react';
import { ChevronLeft, Coins, Settings, Trophy } from 'lucide-react';

interface TopHudProps {
  levelNumber: number;
  coins: number;
  showBack?: boolean;
  onBack?: () => void;
  onOpenSettings: () => void;
  onOpenShop?: () => void;
  accentColor: string;
}

export const TopHud: React.FC<TopHudProps> = ({
  levelNumber,
  coins,
  showBack = false,
  onBack,
  onOpenSettings,
  onOpenShop,
  accentColor,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px 8px',
        gap: 8,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {showBack && onBack && (
          <button
            onClick={onBack}
            aria-label="Back to Hub"
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={20} />
          </button>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.1)',
            border: `1px solid ${accentColor}55`,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: 0.2,
          }}
        >
          <Trophy size={15} color={accentColor} />
          <span>LVL {levelNumber}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onOpenShop}
          aria-label="Coins balance"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(251,191,36,0.22), rgba(245,158,11,0.14))',
            border: '1px solid rgba(251,191,36,0.45)',
            fontWeight: 800,
            fontSize: 14,
            color: '#FDE68A',
          }}
        >
          <Coins size={16} color="#FBBF24" />
          <span>{coins.toLocaleString()}</span>
        </button>

        <button
          onClick={onOpenSettings}
          aria-label="Settings"
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
};
