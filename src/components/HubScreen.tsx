import React from 'react';
import {
  Disc3,
  Gift,
  Grid2x2,
  Lock,
  Palette,
  Play,
  Sparkles,
  Target,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { TOTAL_LEVELS } from '../engine/levelGenerator';
import type { GameTheme, PlayerProgress } from '../types/game';

interface HubScreenProps {
  progress: PlayerProgress;
  theme: GameTheme;
  canClaimGift: boolean;
  canFreeSpin: boolean;
  claimableMissionsCount: number;
  onPlayMain: () => void;
  onOpenLevels: () => void;
  onOpenGift: () => void;
  onOpenSpin: () => void;
  onOpenMissions: () => void;
  onOpenShop: () => void;
  onOpenInvite: () => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({
  progress,
  theme,
  canClaimGift,
  canFreeSpin,
  claimableMissionsCount,
  onPlayMain,
  onOpenLevels,
  onOpenGift,
  onOpenSpin,
  onOpenMissions,
  onOpenShop,
  onOpenInvite,
}) => {
  const pct = Math.min(
    100,
    Math.round((progress.highestUnlockedLevel / TOTAL_LEVELS) * 100)
  );

  return (
    <main
      className="modal-scroll"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        padding: '6px 14px 14px',
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2px 2px 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${theme.accent}, #6366F1)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 6px 16px ${theme.accent}44`,
            }}
          >
            <Zap size={20} color="#FFFFFF" fill="#FFFFFF" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 900, letterSpacing: -0.3 }}>
              BrainZap
            </h1>
            <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>
              Casual Puzzle Hub
            </div>
          </div>
        </div>

        <button
          onClick={onOpenLevels}
          style={{
            padding: '7px 12px',
            borderRadius: 12,
            background: theme.cardBg,
            border: '1px solid rgba(255,255,255,0.14)',
            fontSize: 12,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Grid2x2 size={14} color={theme.accent} />
          <span>Levels</span>
        </button>
      </div>

      {/* Main Active Mode Hero Card */}
      <section
        style={{
          borderRadius: 24,
          padding: 18,
          background:
            'linear-gradient(145deg, rgba(56,189,248,0.22) 0%, rgba(99,102,241,0.22) 100%)',
          border: `1.5px solid ${theme.accent}66`,
          boxShadow: '0 14px 32px rgba(0,0,0,0.28)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(16,185,129,0.2)',
                border: '1px solid rgba(52,211,153,0.45)',
                color: '#6EE7B7',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 0.4,
              }}
            >
              <Sparkles size={11} />
              FEATURED MODE
            </span>
            <h2 style={{ margin: '8px 0 3px', fontSize: 21, fontWeight: 900 }}>
              Color Sort & Screw
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: '#CBD5E1', lineHeight: 1.4 }}>
              Sort hex nuts onto matching bolts across 40 handcrafted brain-teasing
              levels.
            </p>
          </div>

          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 16,
              background: 'rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Wrench size={24} color={theme.accent} />
          </div>
        </div>

        {/* Campaign Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              fontWeight: 700,
              color: '#E2E8F0',
            }}
          >
            <span>Progress: Level {progress.currentLevel}</span>
            <span>
              {progress.highestUnlockedLevel}/{TOTAL_LEVELS} ({pct}%)
            </span>
          </div>
          <div
            style={{
              height: 8,
              borderRadius: 999,
              background: 'rgba(15,23,42,0.55)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                borderRadius: 999,
                background: `linear-gradient(90deg, ${theme.accent}, #34D399)`,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        <button
          onClick={onPlayMain}
          className="animate-pulse-glow"
          style={{
            width: '100%',
            padding: '15px 18px',
            borderRadius: 16,
            background: `linear-gradient(135deg, ${theme.accent}, #4F46E5)`,
            color: '#FFFFFF',
            fontWeight: 900,
            fontSize: 16,
            letterSpacing: 0.4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Play size={20} fill="#FFFFFF" />
          <span>PLAY LEVEL {progress.currentLevel}</span>
        </button>
      </section>

      {/* Retention & Economy Quick Actions */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 8,
        }}
      >
        {[
          {
            label: 'Daily',
            icon: <Gift size={19} color="#FBBF24" />,
            badge: canClaimGift,
            onClick: onOpenGift,
          },
          {
            label: 'Spin',
            icon: <Disc3 size={19} color="#34D399" />,
            badge: canFreeSpin,
            onClick: onOpenSpin,
          },
          {
            label: 'Tasks',
            icon: <Target size={19} color="#38BDF8" />,
            badge: claimableMissionsCount > 0,
            onClick: onOpenMissions,
          },
          {
            label: 'Themes',
            icon: <Palette size={19} color="#F472B6" />,
            badge: false,
            onClick: onOpenShop,
          },
          {
            label: 'Invite',
            icon: <Users size={19} color="#A78BFA" />,
            badge: false,
            onClick: onOpenInvite,
          },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            style={{
              position: 'relative',
              padding: '11px 4px',
              borderRadius: 16,
              background: theme.cardBg,
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {item.badge && (
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 7,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#EF4444',
                  boxShadow: '0 0 0 2px #0F172A',
                }}
              />
            )}
            {item.icon}
            <span style={{ fontSize: 11, fontWeight: 700, color: '#E2E8F0' }}>
              {item.label}
            </span>
          </button>
        ))}
      </section>

      {/* Future-Ready Mini-Game Cards (2 Coming Soon Modes) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: '#94A3B8',
            letterSpacing: 0.5,
            paddingLeft: 2,
          }}
        >
          MORE PUZZLE MODES
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
          }}
        >
          {[
            {
              title: 'Tile Match Blitz',
              desc: 'Fast 3-tile combo clear',
              tint: 'rgba(244, 114, 182, 0.14)',
            },
            {
              title: 'Pipe Flow Neon',
              desc: 'Connect energy circuits',
              tint: 'rgba(52, 211, 153, 0.14)',
            },
          ].map((mode) => (
            <div
              key={mode.title}
              style={{
                padding: 13,
                borderRadius: 18,
                background: mode.tint,
                border: '1px dashed rgba(255,255,255,0.18)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                opacity: 0.85,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: 'rgba(15,23,42,0.6)',
                    fontSize: 9,
                    fontWeight: 800,
                    color: '#CBD5E1',
                  }}
                >
                  COMING SOON
                </span>
                <Lock size={14} color="#94A3B8" />
              </div>

              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>{mode.title}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                  {mode.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
