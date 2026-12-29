"use client";

import React from "react";
import { Trophy } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export function AchievementBanner() {
  const banner = useGameStore((s) => s.achievementBanner);
  if (!banner) return null;

  return (
    <div className="achievement-toast-wrap" role="status" aria-live="polite">
      <div className={`achievement-toast tier-${banner.tier}`}>
        <div className="achievement-toast-icon">{banner.icon}</div>
        <div className="achievement-toast-copy">
          <div className="achievement-toast-kicker">
            <Trophy size={12} />
            업적 해금!
          </div>
          <div className="achievement-toast-title">{banner.title}</div>
          <div className="achievement-toast-desc">{banner.description}</div>
        </div>
      </div>
    </div>
  );
}
