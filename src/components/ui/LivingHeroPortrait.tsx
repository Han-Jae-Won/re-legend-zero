"use client";

import React, { useState } from "react";
import { assetUrl } from "@/lib/assetUrl";
import type { HeroId } from "@/types/game";

interface LivingHeroPortraitProps {
  src: string;
  alt: string;
  heroId?: HeroId | string;
  variant?: "strip" | "spotlight" | "hud" | "dialogue";
  isActive?: boolean;
  className?: string;
}

const HERO_PARTICLES: Record<
  string,
  { kind: "glyph" | "petal" | "snow" | "ember"; items: string[]; tint: string }
> = {
  sejong: {
    kind: "glyph",
    items: ["훈", "민", "정"],
    tint: "rgba(246, 212, 126, 0.85)",
  },
  yisunsin: {
    kind: "ember",
    items: ["✦", "•", "✧"],
    tint: "rgba(130, 216, 248, 0.88)",
  },
  jeongjo: {
    kind: "petal",
    items: ["🍁", "✦", "•"],
    tint: "rgba(244, 162, 92, 0.85)",
  },
  gwanggaeto: {
    kind: "snow",
    items: ["❄", "•", "✦"],
    tint: "rgba(220, 240, 255, 0.9)",
  },
  yugwansun: {
    kind: "petal",
    items: ["🌸", "•", "🌸"],
    tint: "rgba(255, 188, 212, 0.92)",
  },
};

const HERO_MOTION_DELAY: Record<string, string> = {
  sejong: "0s",
  yisunsin: "-1.3s",
  jeongjo: "-2.6s",
  gwanggaeto: "-3.8s",
  yugwansun: "-0.7s",
};

/**
 * Enchanted Living Picture Frame:
 * Renders historical portraits inside a gilt museum frame where the hero gently
 * breathes, sways, shifts gaze, reacts to pointer tilt, and is surrounded by
 * subtle era-authentic drifting particles — fully GPU-accelerated and iOS-safe.
 */
export function LivingHeroPortrait({
  src,
  alt,
  heroId = "sejong",
  variant = "strip",
  isActive = false,
  className = "",
}: LivingHeroPortraitProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const particleCfg = HERO_PARTICLES[heroId] ?? HERO_PARTICLES.sejong;
  const delay = HERO_MOTION_DELAY[heroId] ?? "0s";
  const resolvedSrc = src.startsWith("http") || src.startsWith("data:") ? src : assetUrl(src);
  const isSvg = src.endsWith(".svg");

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className={`living-frame living-frame-${variant} ${isActive ? "is-active" : ""} ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--living-delay": delay,
          "--living-tint": particleCfg.tint,
        } as React.CSSProperties
      }
    >
      <div
        className="living-portrait-stage"
        style={{
          transform:
            tilt.rx !== 0 || tilt.ry !== 0
              ? `perspective(240px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`
              : undefined,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedSrc}
          alt={alt}
          className={`living-portrait-img living-motion-${heroId} ${isSvg ? "is-svg" : ""}`}
          draggable={false}
        />

        {/* Subtle candlelight / gaze warmth shimmer */}
        <span className="living-warmth-glow" aria-hidden="true" />

        {/* Era-specific floating particles inside the picture frame */}
        <span className="living-particles" aria-hidden="true">
          {particleCfg.items.map((sym, idx) => (
            <span
              key={idx}
              className={`living-particle lp-${idx + 1} lp-${particleCfg.kind}`}
            >
              {sym}
            </span>
          ))}
        </span>

        {/* Museum glass light sheen */}
        <span className="living-glass-sheen" aria-hidden="true" />
      </div>

      {/* Ornate gilt picture frame inner bezel */}
      <span className="living-frame-bezel" aria-hidden="true" />
    </div>
  );
}
