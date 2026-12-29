"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FastForward,
  Globe,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { HERO_LIST } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { soundEngine } from "@/lib/audio/soundEngine";
import { HERO_EN_META, INTRO_EN_SCENES, UI_COPY } from "@/lib/i18n";
import { useGameStore } from "@/store/gameStore";

interface CinemaScene {
  id: number;
  startSec: number;
  endSec: number;
  tag: string;
  headline: string;
  subtitle: string;
  narration: string;
  mode: "warp" | "heroes" | "regression" | "finale";
}

const TOTAL_DURATION_SEC = 20;

const CINEMA_SCENES: CinemaScene[] = [
  {
    id: 0,
    startSec: 0,
    endSec: 5.5,
    tag: "SCENE 01 · 2026 → 391",
    headline: "시간의 균열이 열렸다",
    subtitle:
      "어느 날, 현대를 살아가던 당신 앞에 거대한 역사의 소용돌이가 열립니다.",
    narration:
      "어느 날, 현대를 살아가던 당신 앞에 거대한 시간의 균열이 열립니다.",
    mode: "warp",
  },
  {
    id: 1,
    startSec: 5.5,
    endSec: 11.2,
    tag: "SCENE 02 · 운명의 부름",
    headline: "역사의 가장 위태롭고 찬란한 순간들",
    subtitle:
      "세종대왕, 충무공 이순신, 정조대왕, 광개토대왕, 유관순... 다섯 시대가 당신을 부릅니다.",
    narration:
      "역사의 가장 위태롭고 찬란했던 순간들. 세종대왕, 충무공 이순신, 정조대왕, 광개토대왕, 그리고 유관순의 시대가 당신을 부르고 있습니다.",
    mode: "heroes",
  },
  {
    id: 2,
    startSec: 11.2,
    endSec: 16.5,
    tag: "SCENE 03 · 회귀 (REGRESSION)",
    headline: "당신은 역사 속 위인으로 회귀한다",
    subtitle:
      "이제 당신의 발걸음과 단 한 번의 결단이 조선과 한반도의 실록을 새롭게 써 내려갑니다.",
    narration:
      "이제 당신은 역사 속 위인의 몸으로 회귀합니다. 당신의 발걸음과 결단이 새로운 역사를 써 내려갑니다.",
    mode: "regression",
  },
  {
    id: 3,
    startSec: 16.5,
    endSec: TOTAL_DURATION_SEC,
    tag: "RE:LEGEND ZERO",
    headline: "당신이 곧 역사가 된다",
    subtitle: "시간의 문을 넘어, 전설의 첫 장을 시작하십시오.",
    narration: "리 레전드 제로. 당신이 곧 역사가 됩니다.",
    mode: "finale",
  },
];

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function IntroSequence() {
  const locale = useGameStore((s) => s.locale);
  const showIntro = useGameStore((s) => s.showIntro);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const finishIntro = useGameStore((s) => s.finishIntro);
  const quickStartPlay = useGameStore((s) => s.quickStartPlay);
  const toggleAudioMuted = useGameStore((s) => s.toggleAudioMuted);
  const toggleLocale = useGameStore((s) => s.toggleLocale);

  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spokenSceneRef = useRef<number>(-1);

  const activeScene =
    CINEMA_SCENES.find((s) => elapsed >= s.startSec && elapsed < s.endSec) ??
    CINEMA_SCENES[CINEMA_SCENES.length - 1];
  const t = UI_COPY[locale];
  const enScene = INTRO_EN_SCENES[activeScene.id];
  const sceneTag = locale === "en" ? enScene.tag : activeScene.tag;
  const sceneHeadline = locale === "en" ? enScene.headline : activeScene.headline;
  const sceneSubtitle = locale === "en" ? enScene.subtitle : activeScene.subtitle;

  // Reverse chronological year counter (2026 -> 391 during scene 0)
  const displayedYear = (() => {
    if (elapsed < 5.5) {
      const p = Math.min(1, elapsed / 5.2);
      const eased = 1 - Math.pow(1 - p, 2.2);
      return Math.round(2026 - eased * (2026 - 391));
    }
    if (elapsed < 7.0) return 1430;
    if (elapsed < 8.4) return 1592;
    if (elapsed < 9.8) return 1776;
    if (elapsed < 11.2) return 1919;
    return 1446;
  })();

  // Continuous 60fps video playback timeline
  useEffect(() => {
    if (!showIntro || paused) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [showIntro, paused]);

  // Auto-transition to Main Page cleanly once video finishes
  useEffect(() => {
    if (!showIntro) return;
    if (elapsed >= TOTAL_DURATION_SEC) {
      const timer = window.setTimeout(() => {
        soundEngine.stopSpeech();
        finishIntro();
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [elapsed, showIntro, finishIntro]);

  // Trigger Korean voice narration & ceremonial SFX at each scene cut
  useEffect(() => {
    if (!showIntro || paused) return;
    if (spokenSceneRef.current === activeScene.id) return;
    spokenSceneRef.current = activeScene.id;

    if (!audioMuted) {
      if (activeScene.id === 0) {
        soundEngine.playIntroTimeWarp();
      } else if (activeScene.id === 2 || activeScene.id === 3) {
        soundEngine.playMissionBurst();
      } else {
        soundEngine.playChoice();
      }
      soundEngine.speakKorean(activeScene.narration, "내레이션");
    }
  }, [activeScene, showIntro, paused, audioMuted]);

  // Reset intro playback when re-opened and cancel speech on unmount
  useEffect(() => {
    if (showIntro) {
      spokenSceneRef.current = -1;
    } else {
      soundEngine.stopSpeech();
    }
    return () => {
      soundEngine.stopSpeech();
    };
  }, [showIntro]);

  // Animated 60fps HTML5 Canvas Time-Vortex & Golden Sparks Layer
  useEffect(() => {
    if (!showIntro) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const sparks = Array.from({ length: 90 }, (_, i) => ({
      angle: (i / 90) * Math.PI * 2,
      radius: 40 + (i % 15) * 34,
      speed: 0.4 + (i % 6) * 0.22,
      size: 1.2 + (i % 3) * 1.1,
    }));

    const startTime = performance.now();
    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Rotating temporal vortex rings
      ctx.save();
      ctx.translate(cx, cy);
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(213, 169, 86, ${0.09 + (r % 2) * 0.06})`;
        ctx.lineWidth = r === 2 ? 1.8 : 1;
        ctx.setLineDash(r % 2 === 0 ? [18, 12] : [6, 14]);
        ctx.rotate(t * (r % 2 === 0 ? 0.12 : -0.09));
        ctx.arc(0, 0, r * Math.min(w, h) * 0.14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Swirling golden time sparks flying inward/outward
      for (const s of sparks) {
        const a = s.angle + t * s.speed * 0.55;
        const rad =
          ((s.radius - t * 38) % (Math.max(w, h) * 0.55) +
            Math.max(w, h) * 0.55) %
          (Math.max(w, h) * 0.55);
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        const alpha = Math.min(0.85, rad / 180);
        ctx.fillStyle = `rgba(246, 212, 132, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [showIntro]);

  if (!showIntro) return null;

  const handleUnlockAudio = () => {
    soundEngine.unlock();
    setAudioUnlocked(true);
    if (!audioMuted) {
      soundEngine.playIntroTimeWarp();
      soundEngine.speakKorean(activeScene.narration, "내레이션");
    }
  };

  const handleSkip = () => {
    soundEngine.unlock();
    soundEngine.stopSpeech();
    soundEngine.playClick();
    finishIntro();
  };

  const progressPct = Math.min(100, (elapsed / TOTAL_DURATION_SEC) * 100);

  return (
    <section
      className="intro-cinema-overlay"
      aria-label="RE:LEGEND ZERO 인트로 영상"
      onClick={() => {
        if (!audioUnlocked) handleUnlockAudio();
      }}
    >
      {/* Animated Ken Burns Historical Backdrop */}
      <div
        className={`intro-kenburns-bg mode-${activeScene.mode}`}
        style={{
          backgroundImage: `url("${assetUrl("/images/gyeongbokgung-title.jpg")}")`,
        }}
      />
      <div className="intro-cinema-vignette" />

      {/* 60fps Time-Vortex Particle Canvas */}
      <canvas ref={canvasRef} className="intro-vortex-canvas" />

      {/* Top Cinema Letterbox Bar with Locale Toggle, Skip & Audio Unlock */}
      <div className="intro-letterbox-top">
        <span className="intro-cinema-tag">{sceneTag}</span>
        <div className="intro-top-actions">
          <button
            id="btn-intro-toggle-locale"
            type="button"
            className="intro-pill-btn"
            aria-label="언어 전환"
            onClick={(e) => {
              e.stopPropagation();
              toggleLocale();
            }}
          >
            <Globe size={13} />
            {locale === "ko" ? "EN" : "한국어"}
          </button>
          {!audioUnlocked && !audioMuted && (
            <button
              id="btn-intro-unlock-audio"
              type="button"
              className="intro-pill-btn accent"
              onClick={(e) => {
                e.stopPropagation();
                handleUnlockAudio();
              }}
            >
              <Volume2 size={14} />
              {t.introUnlock}
            </button>
          )}
          <button
            id="btn-intro-quick-play"
            type="button"
            className="intro-pill-btn quickplay"
            onClick={(e) => {
              e.stopPropagation();
              quickStartPlay();
            }}
          >
            <Zap size={13} />
            {locale === "en" ? "Play 3D Now" : "바로 3D 플레이"}
          </button>
          <button
            id="btn-intro-skip"
            type="button"
            className="intro-pill-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
          >
            {t.introSkip}
            <FastForward size={14} />
          </button>
        </div>
      </div>

      {/* Center Cinematic Visual Stage */}
      <div className="intro-stage" key={activeScene.id}>
        {activeScene.mode === "warp" && (
          <div className="intro-warp-scene">
            <div className="intro-year-counter">AD {displayedYear}</div>
            <h1 className="intro-headline">{sceneHeadline}</h1>
          </div>
        )}

        {activeScene.mode === "heroes" && (
          <div className="intro-heroes-scene">
            <div className="intro-hero-filmstrip">
              {HERO_LIST.map((hero, idx) => (
                <div
                  key={hero.id}
                  className="intro-hero-frame"
                  style={{ animationDelay: `${idx * 0.16}s` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(hero.heroPortrait)} alt={hero.heroName} />
                  <span>
                    {locale === "en"
                      ? HERO_EN_META[hero.id].shortName
                      : hero.heroName.replace(/\s*\([^)]*\)/, "")}
                  </span>
                </div>
              ))}
            </div>
            <h1 className="intro-headline">{sceneHeadline}</h1>
          </div>
        )}

        {activeScene.mode === "regression" && (
          <div className="intro-regression-scene">
            <div className="intro-seal-emblem">회귀</div>
            <h1 className="intro-headline">{sceneHeadline}</h1>
          </div>
        )}

        {activeScene.mode === "finale" && (
          <div className="intro-finale-scene">
            <div className="intro-finale-kicker">HISTORICAL REGRESSION RPG</div>
            <h1 className="intro-finale-logo">RE:LEGEND ZERO</h1>
            <p className="intro-finale-sub">{sceneHeadline}</p>
            <button
              id="btn-intro-enter-main"
              type="button"
              className="btn-primary"
              style={{ marginTop: "10px" }}
              onClick={(e) => {
                e.stopPropagation();
                handleSkip();
              }}
            >
              {t.introEnterMain}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Cinema Letterbox Bar: Subtitles + Video Timeline Controls */}
      <div
        className="intro-letterbox-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="intro-movie-subtitle">{sceneSubtitle}</p>

        <div className="intro-player-controls">
          <button
            id="btn-intro-play-pause"
            type="button"
            className="intro-icon-btn"
            aria-label={paused ? "재생" : "일시정지"}
            onClick={() => {
              soundEngine.unlock();
              setAudioUnlocked(true);
              setPaused((p) => {
                const nextPaused = !p;
                if (nextPaused) {
                  soundEngine.stopSpeech();
                } else if (!audioMuted) {
                  soundEngine.speakKorean(activeScene.narration, "내레이션");
                }
                return nextPaused;
              });
            }}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>

          <div
            className="intro-progress-track"
            role="progressbar"
            aria-valuenow={Math.round(progressPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(
                0,
                Math.min(1, (e.clientX - rect.left) / rect.width)
              );
              setElapsed(ratio * TOTAL_DURATION_SEC);
            }}
          >
            <div
              className="intro-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <span className="intro-time-code">
            {formatClock(elapsed)} / {formatClock(TOTAL_DURATION_SEC)}
          </span>

          <button
            type="button"
            className="intro-icon-btn"
            aria-label={audioMuted ? "소리 켜기" : "소리 끄기"}
            onClick={() => {
              soundEngine.unlock();
              setAudioUnlocked(true);
              toggleAudioMuted();
            }}
          >
            {audioMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
      </div>
    </section>
  );
}
