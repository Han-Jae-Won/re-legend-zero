// Procedural Web Audio Soundscape (Footsteps, Biome Ambience, Ceremonial SFX)
// + Pre-rendered Neural Korean Voice Acting MP3 Player (with natural Web Speech fallback)

import { VOICE_MANIFEST } from "@/data/voiceManifest";
import { assetUrl } from "@/lib/assetUrl";
import type { HeroId } from "@/types/game";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private voiceEnabled = true;
  private voiceAudio: HTMLAudioElement | null = null;
  private voiceRequestId = 0;

  // Ambient soundscape nodes
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private ambientHero: HeroId | null = null;
  private bgmTimer: number | null = null;

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopAmbience();
      this.stopSpeech();
    }
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stopSpeech();
    }
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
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
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      // Pink-ish noise for warm natural footsteps, wind, and ocean waves
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.5;
      }
      this.noiseBuffer = buffer;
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
    osc.stop(now + duration + 0.03);
  }

  /**
   * Surface-accurate procedural footsteps per historical biome + armor clink!
   */
  public playFootstep(heroId: HeroId, sprinting = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const jitter = 0.9 + Math.random() * 0.22;
    const volBoost = sprinting ? 1.25 : 1.0;

    if (heroId === "yisunsin") {
      // Weathered wooden naval dock plank + subtle armor clink
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(340 * jitter, now);
      filter.Q.setValueAtTime(1.8, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11 * volBoost, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      // Subtle metallic Dujeonggap armor rustle
      this.playTone(2400 * jitter, 0.045, "triangle", 0.012 * volBoost, 0.01);
    } else if (heroId === "gwanggaeto") {
      // Crisp northern snow/frost crunch + heavy iron boot thud
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1450 * jitter, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.095 * volBoost, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      this.playTone(105 * jitter, 0.09, "sine", 0.07 * volBoost, 0);
    } else if (heroId === "yugwansun") {
      // Soft earthen gravel market lane step
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(720 * jitter, now);
      filter.Q.setValueAtTime(0.9, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08 * volBoost, now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    } else {
      // Gyeongbokgung / Suwon Hwaseong granite flagstone step
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(980 * jitter, now);
      filter.Q.setValueAtTime(1.4, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085 * volBoost, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      this.playTone(135 * jitter, 0.06, "sine", 0.045 * volBoost, 0);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const offset = Math.random() * 2.2;
    src.start(now, offset, 0.18);
  }

  /**
   * Starts a gentle, biome-tailored atmospheric soundscape (ocean waves,
   * northern wind, palace breeze) + sparse traditional pentatonic chimes.
   */
  public startAmbience(heroId: HeroId) {
    if (this.muted || typeof window === "undefined") return;
    if (this.ambientHero === heroId && this.ambientSource) return;

    this.stopAmbience();
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    if (heroId === "yisunsin") {
      // Rhythmic Namhae ocean surf waves
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, ctx.currentTime);
      masterGain.gain.setValueAtTime(0.055, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.14, ctx.currentTime); // ~7s wave swell
      lfoGain.gain.setValueAtTime(0.032, ctx.currentTime);
    } else if (heroId === "gwanggaeto") {
      // Cold northern steppe wind
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(1.8, ctx.currentTime);
      masterGain.gain.setValueAtTime(0.042, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.19, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.02, ctx.currentTime);
    } else {
      // Serene palace / spring market breeze
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      masterGain.gain.setValueAtTime(0.026, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.012, ctx.currentTime);
    }

    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);

    src.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    src.start();
    lfo.start();

    this.ambientSource = src;
    this.ambientGain = masterGain;
    this.ambientLfo = lfo;
    this.ambientHero = heroId;

    // Gentle sparse Korean pentatonic Gayageum ambient plucks
    const scales: Record<HeroId, number[]> = {
      sejong: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
      yisunsin: [220.0, 261.63, 293.66, 329.63, 392.0],
      jeongjo: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
      gwanggaeto: [196.0, 220.0, 261.63, 293.66, 329.63],
      yugwansun: [329.63, 392.0, 440.0, 523.25, 587.33],
    };

    const notes = scales[heroId] ?? scales.sejong;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const n1 = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(n1, 1.4, "sine", 0.024, 0);
      if (Math.random() > 0.45) {
        const n2 = notes[Math.floor(Math.random() * notes.length)];
        this.playTone(n2, 1.2, "triangle", 0.018, 0.35);
      }
    }, 3400);
  }

  public stopAmbience() {
    try {
      this.ambientSource?.stop();
      this.ambientLfo?.stop();
    } catch {
      // Ignore already stopped nodes
    }
    this.ambientSource = null;
    this.ambientGain = null;
    this.ambientLfo = null;
    this.ambientHero = null;
    if (this.bgmTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  /**
   * Dramatic time-regression portal swell + Korean temple bell (에밀레종)
   */
  public playIntroTimeWarp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Deep temple bell with shimmering harmonics
    this.playTone(130.81, 2.6, "sine", 0.13, 0);
    this.playTone(262.4, 2.2, "sine", 0.07, 0.02);
    this.playTone(392.0, 1.8, "triangle", 0.045, 0.06);
    // Ascending celestial harp sweep
    const sweep = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    sweep.forEach((f, idx) => {
      this.playTone(f, 0.75, "sine", 0.04, 0.18 + idx * 0.09);
    });
  }

  public playClick() {
    this.playTone(523.25, 0.12, "triangle", 0.06);
  }

  public playDialogue() {
    this.playTone(587.33, 0.14, "sine", 0.05);
    this.playTone(659.25, 0.18, "triangle", 0.04, 0.06);
  }

  public playChoice() {
    this.playTone(523.25, 0.22, "triangle", 0.07, 0);
    this.playTone(659.25, 0.25, "triangle", 0.07, 0.08);
    this.playTone(783.99, 0.42, "sine", 0.08, 0.16);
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

  public playHit() {
    this.playTone(680, 0.09, "triangle", 0.09, 0);
    this.playTone(960, 0.14, "sine", 0.07, 0.04);
  }

  public playCannon() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(95, 0.36, "sawtooth", 0.14, 0);
    this.playTone(58, 0.45, "sine", 0.18, 0.02);
    if (this.noiseBuffer) {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(540, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, 0, 0.4);
    }
  }

  public playCombo(combo: number) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
    this.playTone(freq, 0.18, "triangle", 0.09, 0);
    this.playTone(freq * 1.5, 0.22, "sine", 0.055, 0.045);
  }

  public playMiss() {
    this.playTone(210, 0.16, "sawtooth", 0.07, 0);
    this.playTone(155, 0.22, "triangle", 0.08, 0.08);
  }

  public playTrophyUnlock() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.42, "triangle", 0.085, idx * 0.07);
    });
  }

  /**
   * Plays pre-rendered Neural Korean Voice Acting MP3 for realistic human speech,
   * falling back to natural un-distorted Web Speech only if an audio file is missing.
   */
  public speakKorean(text: string, speaker = "내레이션") {
    if (this.muted || !this.voiceEnabled || typeof window === "undefined") {
      return;
    }

    const cleaned = text.replace(/[“”"()]/g, "").trim();
    if (!cleaned) return;

    this.stopSpeech();
    const reqId = ++this.voiceRequestId;

    const manifestPath = VOICE_MANIFEST[`${speaker}|${cleaned}`];
    if (manifestPath) {
      try {
        if (!this.voiceAudio) {
          this.voiceAudio = new Audio();
          this.voiceAudio.preload = "auto";
        }
        const audio = this.voiceAudio;
        audio.volume = 0.96;
        audio.src = assetUrl(manifestPath);
        audio.currentTime = 0;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch((err: unknown) => {
            if (reqId !== this.voiceRequestId) return;
            const name =
              err && typeof err === "object" && "name" in err
                ? String((err as { name: unknown }).name)
                : "";
            // If blocked by browser autoplay policy before first gesture or aborted,
            // do NOT fall back to robotic speechSynthesis.
            if (name === "NotAllowedError" || name === "AbortError") {
              return;
            }
            this.speakFallbackWebSpeech(cleaned);
          });
        }
        return;
      } catch {
        // Fall through to natural Web Speech fallback
      }
    }

    this.speakFallbackWebSpeech(cleaned);
  }

  private speakFallbackWebSpeech(cleaned: string) {
    if (
      this.muted ||
      !this.voiceEnabled ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = "ko-KR";
      // Keep pitch at 1.0 to avoid robotic metallic DSP pitch-shifting
      utter.pitch = 1.0;
      utter.rate = 0.98;
      utter.volume = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const koVoices = voices.filter((v) =>
        v.lang.toLowerCase().startsWith("ko")
      );
      if (koVoices.length > 0) {
        const preferred =
          koVoices.find((v) =>
            /natural|online|google|yuna|sora/i.test(v.name)
          ) ?? koVoices[0];
        utter.voice = preferred;
      }

      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore restricted browsers
    }
  }

  public stopSpeech() {
    this.voiceRequestId += 1;
    if (this.voiceAudio) {
      try {
        this.voiceAudio.pause();
        this.voiceAudio.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  /** Wooden palace double-door creak & low resonant latch SFX */
  public playDoorOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low wooden creak glide
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(178, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(132, now + 0.52);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(4.5, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);

    // Subtle heavy timber thump
    this.playTone(76, 0.22, "sine", 0.075, 0.02);
  }

  /** Movie-style historical cutscene deep Korean buk drum & golden harmonic swell */
  public playCutsceneHit() {
    this.playTone(62, 0.95, "sine", 0.14, 0);
    this.playTone(124, 0.72, "triangle", 0.08, 0.04);
    this.playTone(220, 1.1, "sine", 0.06, 0.12);
    this.playTone(329.63, 1.25, "triangle", 0.055, 0.22);
    this.playTone(440, 1.35, "sine", 0.05, 0.34);
  }
}

export const soundEngine = new SoundEngine();

