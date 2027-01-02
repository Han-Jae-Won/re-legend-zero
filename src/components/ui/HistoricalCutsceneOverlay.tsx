"use client";

import React, { useEffect, useState } from "react";
import { Film, SkipForward } from "lucide-react";
import { assetUrl } from "@/lib/assetUrl";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";

/**
 * Movie-style 2.35:1 Cinematic Letterbox + 2.5D Ken Burns Parallax Historical Cutscene.
 * Brings key Korean historical turning points to life with film typography and voice narration.
 */
export function HistoricalCutsceneOverlay() {
  const cutscene = useGameStore((s) => s.activeCutscene);
  const dismissCutscene = useGameStore((s) => s.dismissCutscene);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!cutscene) return;
    soundEngine.playCutsceneHit();
    soundEngine.speakKorean(cutscene.quote, "내레이션");

    const start = performance.now();
    const duration = 6800;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        dismissCutscene();
      }
    };
    rafId = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        dismissCutscene();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKey);
    };
  }, [cutscene, dismissCutscene]);

  if (!cutscene) return null;

  return (
    <div
      id="historical-cutscene-overlay"
      className="cutscene-cinema-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`역사 시네마틱 컷신 - ${cutscene.title}`}
      style={{ "--cutscene-accent": cutscene.accentColor } as React.CSSProperties}
      onClick={dismissCutscene}
    >
      {/* Top 2.35:1 Cinema Letterbox Bar */}
      <div className="cutscene-letterbox top">
        <div className="cutscene-cinema-badge">
          <Film size={13} />
          <span>HISTORICAL CINEMATIC · 2.5D 시네마틱 연출</span>
        </div>
        <button
          id="btn-skip-cutscene"
          type="button"
          className="cutscene-skip-btn"
          onClick={(e) => {
            e.stopPropagation();
            dismissCutscene();
          }}
        >
          <SkipForward size={13} />
          건너뛰기
        </button>
      </div>

      {/* Main Widescreen Film Stage (2.5D Parallax Backdrop + Hero Cutout + Vignette) */}
      <div className="cutscene-stage">
        <div
          className="cutscene-backdrop-25d"
          style={{
            backgroundImage: `url("${assetUrl("/images/gyeongbokgung-title.jpg")}")`,
          }}
        />
        <div className="cutscene-vignette" />
        <div className="cutscene-light-ray" />

        <div className="cutscene-content-grid">
          <div className="cutscene-portrait-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl(cutscene.portrait)}
              alt={cutscene.title}
              className="cutscene-portrait-img"
            />
            <div className="cutscene-seal-stamp">史</div>
          </div>

          <div className="cutscene-text-col">
            <div className="cutscene-era-tag">{cutscene.eraLabel}</div>
            <div className="cutscene-chapter-banner">{cutscene.chapterBanner}</div>
            <h2 className="cutscene-title">{cutscene.title}</h2>
            <p className="cutscene-subtitle">{cutscene.subtitle}</p>
            <blockquote className="cutscene-quote">“{cutscene.quote}”</blockquote>
          </div>
        </div>
      </div>

      {/* Bottom 2.35:1 Cinema Letterbox Bar + Timeline Progress */}
      <div className="cutscene-letterbox bottom">
        <div className="cutscene-progress-track">
          <div
            className="cutscene-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="cutscene-hint-copy">화면 클릭 또는 ESC · Space로 즉시 복귀</span>
      </div>
    </div>
  );
}
