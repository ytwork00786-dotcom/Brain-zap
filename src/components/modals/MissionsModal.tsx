import React from 'react';
import { CheckCircle2, Coins, Target } from 'lucide-react';
import type { DailyMission } from '../../types/game';
import { ModalShell } from './ModalShell';

interface MissionsModalProps {
  missions: DailyMission[];
  onClaimMission: (missionId: string) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  missions,
  onClaimMission,
  onClose,
}) => {
  return (
    <ModalShell
      title="Daily Missions"
      subtitle="Complete tasks today for bonus coins"
      onClose={onClose}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {missions.map((m) => {
          const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
          const readyToClaim = m.progress >= m.target && !m.claimed;

          return (
            <div
              key={m.id}
              style={{
                padding: 14,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.06)',
                border: readyToClaim
                  ? '1px solid rgba(52,211,153,0.6)'
                  : '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Target size={18} color="#38BDF8" />
                  <span style={{ fontWeight: 700, fontSize: 14 }}>
                    {m.title}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#94A3B8',
                  }}
                >
                  {Math.min(m.progress, m.target)}/{m.target}
                </span>
              </div>

              {/* Progress Bar */}
              <div
                style={{
                  height: 8,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    borderRadius: 999,
                    background: m.claimed
                      ? '#34D399'
                      : 'linear-gradient(90deg, #38BDF8, #818CF8)',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#FDE68A',
                  }}
                >
                  <Coins size={15} color="#FBBF24" />
                  <span>+{m.rewardCoins} Coins</span>
                </div>

                {m.claimed ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      color: '#34D399',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>Claimed</span>
                  </div>
                ) : (
                  <button
                    onClick={() => onClaimMission(m.id)}
                    disabled={!readyToClaim}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: 800,
                      background: readyToClaim
                        ? 'linear-gradient(135deg, #10B981, #059669)'
                        : 'rgba(255,255,255,0.08)',
                      color: readyToClaim ? '#FFFFFF' : '#64748B',
                    }}
                  >
                    {readyToClaim ? 'Claim' : 'In Progress'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
