import React, { useState } from 'react';
import { Share } from '@capacitor/share';
import { Check, Coins, Copy, Share2, Users } from 'lucide-react';
import { ModalShell } from './ModalShell';

interface InviteModalProps {
  referralCode: string;
  canClaimShareBonus: boolean;
  onShareSuccess: () => void;
  onClose: () => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  referralCode,
  canClaimShareBonus,
  onShareSuccess,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const inviteMessage = `Join me on BrainZap Casual Puzzle! Sort the bolts and beat Level 40! Use my invite code ${referralCode} to start strong.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(referralCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({
        title: 'BrainZap Casual Puzzle',
        text: inviteMessage,
        dialogTitle: 'Invite Friends & Earn Coins',
      });
      onShareSuccess();
    } catch {
      // Fallback for web preview if native Share isn't supported or cancelled
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({
            title: 'BrainZap Casual Puzzle',
            text: inviteMessage,
          });
          onShareSuccess();
        } catch {
          // User cancelled share sheet
        }
      } else {
        await handleCopy();
        onShareSuccess();
      }
    }
  };

  return (
    <ModalShell
      title="Invite & Win"
      subtitle="Share BrainZap with friends and earn bonus coins!"
      onClose={onClose}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #38BDF8, #6366F1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Users size={30} color="#FFFFFF" />
        </div>

        <p style={{ margin: 0, fontSize: 13, color: '#CBD5E1', lineHeight: 1.5 }}>
          Send your personal invite code to friends. Share once a day for an
          instant <strong style={{ color: '#FDE68A' }}>+100 Coins</strong> bonus!
        </p>

        <div
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.07)',
            border: '1px dashed rgba(255,255,255,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 10, color: '#94A3B8', fontWeight: 700 }}>
              YOUR REFERRAL CODE
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2 }}>
              {referralCode}
            </div>
          </div>

          <button
            onClick={() => void handleCopy()}
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.12)',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {copied ? <Check size={14} color="#34D399" /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <button
          onClick={() => void handleNativeShare()}
          style={{
            width: '100%',
            padding: '14px 16px',
            borderRadius: 16,
            background: 'linear-gradient(135deg, #38BDF8, #4F46E5)',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Share2 size={18} />
          <span>
            {canClaimShareBonus
              ? 'Share Now (+100 Coins)'
              : 'Share With Friends'}
          </span>
          {canClaimShareBonus && <Coins size={16} color="#FDE68A" />}
        </button>
      </div>
    </ModalShell>
  );
};
