import React from 'react';
import { Check, Coins, Lock, Palette } from 'lucide-react';
import { GAME_THEMES } from '../../constants/themes';
import type { ThemeId } from '../../types/game';
import { ModalShell } from './ModalShell';

interface ShopModalProps {
  coins: number;
  unlockedThemes: ThemeId[];
  activeTheme: ThemeId;
  onUnlockTheme: (themeId: ThemeId) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  unlockedThemes,
  activeTheme,
  onUnlockTheme,
  onSelectTheme,
  onClose,
}) => {
  const themeList = Object.values(GAME_THEMES);

  return (
    <ModalShell
      title="Theme Shop"
      subtitle={`Your balance: ${coins.toLocaleString()} coins`}
      onClose={onClose}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {themeList.map((theme) => {
          const isUnlocked = unlockedThemes.includes(theme.id);
          const isActive = activeTheme === theme.id;
          const canAfford = coins >= theme.price;

          return (
            <div
              key={theme.id}
              style={{
                padding: 12,
                borderRadius: 16,
                background: isActive
                  ? 'rgba(56, 189, 248, 0.14)'
                  : 'rgba(255,255,255,0.06)',
                border: isActive
                  ? `1.5px solid ${theme.accent}`
                  : '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: theme.bgGradient,
                    border: `2px solid ${theme.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    flexShrink: 0,
                  }}
                >
                  {theme.previewColors.map((c, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: c,
                      }}
                    />
                  ))}
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    <Palette size={14} color={theme.accent} />
                    <span>{theme.name}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                    {theme.description}
                  </div>
                </div>
              </div>

              {isActive ? (
                <div
                  style={{
                    padding: '7px 12px',
                    borderRadius: 10,
                    background: 'rgba(56,189,248,0.2)',
                    color: '#7DD3FC',
                    fontSize: 12,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  <Check size={14} />
                  <span>Equipped</span>
                </div>
              ) : isUnlocked ? (
                <button
                  onClick={() => onSelectTheme(theme.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.14)',
                    fontSize: 12,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  Equip
                </button>
              ) : (
                <button
                  onClick={() => onUnlockTheme(theme.id)}
                  disabled={!canAfford}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: canAfford
                      ? 'linear-gradient(135deg, #FBBF24, #F59E0B)'
                      : 'rgba(255,255,255,0.08)',
                    color: canAfford ? '#1E1B08' : '#64748B',
                    fontSize: 12,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    flexShrink: 0,
                  }}
                >
                  {canAfford ? <Coins size={13} /> : <Lock size={13} />}
                  <span>{theme.price}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
