"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { AchievementBanner } from "@/components/ui/AchievementBanner";
import { DialogueModal } from "@/components/ui/DialogueModal";
import { GameDrawers } from "@/components/ui/GameDrawers";
import { GameHud } from "@/components/ui/GameHud";
import { HeroMiniGameModal } from "@/components/ui/HeroMiniGameModal";
import { IntroSequence } from "@/components/ui/IntroSequence";
import { MissionFxOverlay } from "@/components/ui/MissionFxOverlay";
import { TitleScreen } from "@/components/ui/TitleScreen";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";

const GameCanvas = dynamic(
  () => import("@/components/world/GameCanvas").then((mod) => mod.GameCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        className="canvas-layer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#161310",
          color: "var(--royal-gold)",
          fontFamily: "var(--font-serif)",
          fontSize: "16px",
        }}
      >
        역사 3D 월드를 불러오는 중입니다...
      </div>
    ),
  }
);

export function ReLegendGame() {
  const hydrateFromStorage = useGameStore((s) => s.hydrateFromStorage);
  const showIntro = useGameStore((s) => s.showIntro);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const audioMuted = useGameStore((s) => s.audioMuted);

  useEffect(() => {
    void hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (hasStarted && !audioMuted) {
      soundEngine.startAmbience(selectedHeroId);
    } else {
      soundEngine.stopAmbience();
    }
    return () => {
      soundEngine.stopAmbience();
    };
  }, [hasStarted, audioMuted, selectedHeroId]);

  return (
    <main className="game-shell">
      <GameCanvas />
      {showIntro && <IntroSequence />}
      <TitleScreen />
      <GameHud />
      <MissionFxOverlay />
      <AchievementBanner />
      <DialogueModal />
      <GameDrawers />
      <HeroMiniGameModal />
    </main>
  );
}
