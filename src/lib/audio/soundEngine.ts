// Procedural Korean Pentatonic (궁상각치우) Web Audio Sound Engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "triangle",
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(523.25, 0.12, "triangle", 0.06); // C5
  }

  public playDialogue() {
    this.playTone(587.33, 0.14, "sine", 0.05); // D5
    this.playTone(659.25, 0.18, "triangle", 0.04, 0.06); // E5
  }

  public playChoice() {
    this.playTone(523.25, 0.22, "triangle", 0.07, 0);
    this.playTone(659.25, 0.25, "triangle", 0.07, 0.08);
    this.playTone(783.99, 0.42, "sine", 0.08, 0.16); // G5
  }

  public playQuestComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.45, "triangle", 0.075, idx * 0.09);
    });
  }

  public playMissionBurst() {
    // Low ceremonial Korean drum (대고) resonance
    this.playTone(110, 0.42, "sine", 0.16, 0);
    this.playTone(82.4, 0.5, "triangle", 0.12, 0.04);
    // Ascending pentatonic Pyeongyeong fanfare
    const fanfare = [523.25, 587.33, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.5, "triangle", 0.08, 0.06 + idx * 0.075);
    });
  }
}

export const soundEngine = new SoundEngine();
