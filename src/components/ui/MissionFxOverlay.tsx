"use client";

import React from "react";
import { useGameStore } from "@/store/gameStore";

export function MissionFxOverlay() {
  const fx = useGameStore((s) => s.activeMissionFx);
  if (!fx) return null;

  return (
    <div
      key={fx.id}
      className="mission-fx-overlay"
      aria-live="assertive"
      style={{ "--fx-accent": fx.accentColor } as React.CSSProperties}
    >
      <div className="mission-fx-flash" />
      <div className="mission-fx-banner">
        <div className="mission-fx-stamp">{fx.stampText}</div>
        <div className="mission-fx-copy">
          <div className="mission-fx-title">{fx.title}</div>
          <div className="mission-fx-subtitle">{fx.subtitle}</div>
          {fx.statDeltas.length > 0 && (
            <div className="mission-fx-deltas">
              {fx.statDeltas.map((d) => (
                <span
                  key={d.label}
                  className={`mission-fx-delta-pill ${d.delta >= 0 ? "pos" : "neg"}`}
                >
                  {d.label} {d.delta > 0 ? `+${d.delta}` : d.delta}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
