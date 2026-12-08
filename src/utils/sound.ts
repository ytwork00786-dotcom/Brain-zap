class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, freqEnd),
          now + durationSec
        );
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public playPick(): void {
    this.playTone(420, 680, 0.06, 'triangle', 0.11);
  }

  public playPlace(): void {
    this.playTone(340, 210, 0.075, 'triangle', 0.13);
    this.playTone(680, 520, 0.045, 'sine', 0.05, 0.01);
  }

  public playError(): void {
    this.playTone(170, 125, 0.11, 'sawtooth', 0.07);
    this.playTone(145, 110, 0.11, 'sawtooth', 0.06, 0.08);
  }

  public playBoltComplete(): void {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 783.99, 0.2, 'sine', 0.14, 0.14);
  }

  public playUnlock(): void {
    this.playTone(440, 880, 0.11, 'triangle', 0.12, 0);
    this.playTone(1046.5, 1046.5, 0.18, 'sine', 0.12, 0.08);
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.24, 'triangle', 0.13, idx * 0.085);
    });
  }

  public playCoin(): void {
    this.playTone(987.77, 987.77, 0.08, 'sine', 0.11, 0);
    this.playTone(1318.51, 1318.51, 0.18, 'sine', 0.12, 0.065);
  }

  public playSpinTick(): void {
    this.playTone(820, 620, 0.025, 'triangle', 0.06);
  }
}

export const soundEngine = new SoundEngine();
