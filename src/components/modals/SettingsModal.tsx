import React, { useState } from 'react';
import { RotateCcw, ShieldCheck, Smartphone, Volume2, VolumeX } from 'lucide-react';
import { USE_TEST_ADS } from '../../config/adConfig';
import type { GameSettings } from '../../types/game';
import { ModalShell } from './ModalShell';

interface SettingsModalProps {
  settings: GameSettings;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onToggleSound,
  onToggleHaptics,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalShell
      title="Settings"
      subtitle="BrainZap Casual Puzzle v1.0.0"
      onClose={onClose}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Sound Toggle */}
        <button
          onClick={onToggleSound}
          style={{
            padding: '14px 16px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {settings.soundEnabled ? (
              <Volume2 size={20} color="#38BDF8" />
            ) : (
              <VolumeX size={20} color="#94A3B8" />
            )}
            <span style={{ fontWeight: 700, fontSize: 15 }}>Sound Effects</span>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 800,
              background: settings.soundEnabled
                ? 'rgba(16,185,129,0.2)'
                : 'rgba(255,255,255,0.08)',
              color: settings.soundEnabled ? '#34D399' : '#94A3B8',
            }}
          >
            {settings.soundEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Haptics Toggle */}
        <button
          onClick={onToggleHaptics}
          style={{
            padding: '14px 16px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Smartphone
              size={20}
              color={settings.hapticsEnabled ? '#A78BFA' : '#94A3B8'}
            />
            <span style={{ fontWeight: 700, fontSize: 15 }}>
              Haptic Vibration
            </span>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 800,
              background: settings.hapticsEnabled
                ? 'rgba(16,185,129,0.2)'
                : 'rgba(255,255,255,0.08)',
              color: settings.hapticsEnabled ? '#34D399' : '#94A3B8',
            }}
          >
            {settings.hapticsEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* AdMob Mode Info */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: 'rgba(56,189,248,0.08)',
            border: '1px solid rgba(56,189,248,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 12,
            color: '#CBD5E1',
          }}
        >
          <ShieldCheck size={18} color="#38BDF8" style={{ flexShrink: 0 }} />
          <span>
            AdMob Mode:{' '}
            <strong>{USE_TEST_ADS ? 'Google Test Ads' : 'Live Production'}</strong>
          </span>
        </div>

        {/* Reset Progress */}
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            style={{
              marginTop: 6,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.35)',
              color: '#FCA5A5',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <RotateCcw size={16} />
            <span>Reset Local Progress</span>
          </button>
        ) : (
          <div
            style={{
              marginTop: 6,
              padding: 12,
              borderRadius: 14,
              background: 'rgba(239,68,68,0.18)',
              border: '1px solid rgba(239,68,68,0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, textAlign: 'center' }}>
              Reset all levels, coins, and unlocked themes?
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setConfirmReset(false)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.12)',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: '#EF4444',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
