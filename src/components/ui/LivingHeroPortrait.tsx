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
    items: ["훈", "민", "정", "음", "✦"],
    tint: "rgba(255, 224, 134, 0.96)",
  },
  yisunsin: {
    kind: "ember",
    items: ["✦", "🔥", "✧", "•", "✦"],
    tint: "rgba(130, 224, 255, 0.96)",
  },
  jeongjo: {
    kind: "petal",
    items: ["🍁", "✦", "🍁", "•", "✧"],
    tint: "rgba(255, 174, 96, 0.95)",
  },
  gwanggaeto: {
    kind: "snow",
    items: ["❄", "✦", "❄", "•", "✧"],
    tint: "rgba(225, 244, 255, 0.96)",
  },
  yugwansun: {
    kind: "petal",
    items: ["🌸", "✦", "🌸", "🌸", "✧"],
    tint: "rgba(255, 192, 218, 0.98)",
  },
};

const HERO_MOTION_DELAY: Record<string, string> = {
  sejong: "0s",
  yisunsin: "-0.9s",
  jeongjo: "-1.8s",
  gwanggaeto: "-2.5s",
  yugwansun: "-0.4s",
};

/**
 * Enchanted Living Picture Frame ("액자 속 살아 움직이는 위인"):
 * Dynamic 2.5D portrait choreography unique to each hero (royal nod, naval deck
 * roll, cavalry surge, Taegeukgi rally bounce), shifting candlelight rim sheen,
 * 5 era-specific floating particles, and interactive burst on hover/tap.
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
  const [burstTick, setBurstTick] = useState(0);
  const particleCfg = HERO_PARTICLES[heroId] ?? HERO_PARTICLES.sejong;
  const delay = HERO_MOTION_DELAY[heroId] ?? "0s";
  const resolvedSrc =
    src.startsWith("http") || src.startsWith("data:") ? src : assetUrl(src);
  const isSvg = src.endsWith(".svg");

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -ny * 18, ry: nx * 20 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className={`living-frame living-frame-${variant} ${isActive ? "is-active" : ""} ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={() => setBurstTick((n) => n + 1)}
      style={
        {
          "--living-delay": delay,
          "--living-tint": particleCfg.tint,
        } as React.CSSProperties
      }
    >
      <div
        key={burstTick}
        className={`living-portrait-stage ${burstTick > 0 ? "is-bursting" : ""}`}
        style={{
          transform:
            tilt.rx !== 0 || tilt.ry !== 0
              ? `perspective(180px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg) scale(1.06)`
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

        {/* Dynamic shifting candlelight & rim-light aura */}
        <span className="living-warmth-glow" aria-hidden="true" />

        {/* 5 lively era-specific floating particles inside the frame */}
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
