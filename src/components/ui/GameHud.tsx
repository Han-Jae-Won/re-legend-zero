"use client";

import React, { useState } from "react";
import {
  Award,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Compass,
  Gamepad2,
  HardDriveDownload,
  Home,
  Mic,
  MicOff,
  ScrollText,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import {
  CHRONO_LEGACY_ORDER,
  CHRONO_LEGACY_SKILLS,
  CHRONO_RIFTS_BY_HERO,
} from "@/data/chronoLegacy";
import { soundEngine } from "@/lib/audio/soundEngine";
import { UI_COPY } from "@/lib/i18n";
import { useGameStore } from "@/store/gameStore";
import type { KingdomStats } from "@/types/game";
import { LivingHeroPortrait } from "./LivingHeroPortrait";

const STAT_CLASSES: Record<keyof KingdomStats, string> = {
  people: "people",
  scholarship: "scholarship",
  science: "science",
  authority: "authority",
};

function worldToMap(x: number, z: number): { mx: number; my: number } {
  const mx = ((x + 36) / 72) * 132 + 4;
  const my = ((z + 34) / 66) * 132 + 4;
  return { mx, my };
}

function PalaceMinimap() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const playerPosition = useGameStore((s) => s.playerPosition);
  const currentAct = useGameStore((s) => s.currentAct);
  const purifiedRiftIds = useGameStore((s) => s.purifiedRiftIds);

  const chapter = getHeroChapter(selectedHeroId);
  const activeScene = chapter.scenes.find((s) => s.actNumber === currentAct);
  const activeRifts = CHRONO_RIFTS_BY_HERO[selectedHeroId].filter(
    (r) => !purifiedRiftIds.includes(r.id)
  );
  const playerPt = worldToMap(playerPosition[0], playerPosition[2]);
  const targetPt = activeScene
    ? worldToMap(activeScene.targetPosition[0], activeScene.targetPosition[2])
    : null;

  return (
    <div
      className="royal-panel minimap-box hud-interactive"
      aria-label="지도 안내도"
    >
      <div className="minimap-header">
        <span>{chapter.mapLabels.north} 안내도</span>
        <span>북(N) ↑</span>
      </div>
      <svg className="minimap-svg" viewBox="0 0 140 140">
        <rect
          x="6"
          y="6"
          width="128"
          height="128"
          rx="4"
          fill="#221e19"
          stroke="rgba(213,169,86,0.28)"
          strokeWidth="1"
        />
        <rect
          x="64"
          y="54"
          width="12"
          height="74"
          fill="rgba(214,206,191,0.22)"
        />
        <rect
          x="44"
          y="16"
          width="52"
          height="32"
          rx="2"
          fill="rgba(185,58,46,0.55)"
          stroke="#d5a956"
          strokeWidth="0.9"
        />
        <text x="70" y="34" textAnchor="middle" fill="#f6efe2" fontSize="7.2">
          {chapter.mapLabels.north}
        </text>
        <rect
          x="16"
          y="53"
          width="21"
          height="30"
          rx="2"
          fill="rgba(47,125,110,0.52)"
          stroke="rgba(213,169,86,0.5)"
          strokeWidth="0.7"
        />
        <text x="26.5" y="70" textAnchor="middle" fill="#f6efe2" fontSize="6.4">
          {chapter.mapLabels.west}
        </text>
        <rect
          x="101"
          y="56"
          width="20"
          height="24"
          rx="2"
          fill="rgba(70,116,158,0.55)"
          stroke="rgba(213,169,86,0.5)"
          strokeWidth="0.7"
        />
        <text x="111" y="70" textAnchor="middle" fill="#f6efe2" fontSize="6.4">
          {chapter.mapLabels.east}
        </text>
        <rect
          x="14"
          y="94"
          width="30"
          height="24"
          rx="4"
          fill="rgba(43,94,99,0.55)"
        />
        {chapter.npcs.map((npc) => {
          const p = worldToMap(npc.position[0], npc.position[2]);
          return (
            <circle key={npc.id} cx={p.mx} cy={p.my} r="2.6" fill="#8fe0cf" />
          );
        })}
        {/* Active 3D Chrono-Rift combat markers */}
        {activeRifts.map((rift) => {
          const p = worldToMap(rift.position[0], rift.position[2]);
          return (
            <g key={rift.id}>
              <circle
                cx={p.mx}
                cy={p.my}
                r="5.2"
                fill="rgba(224, 68, 128, 0.34)"
              />
              <circle cx={p.mx} cy={p.my} r="2.5" fill="#ff5ca8" />
            </g>
          );
        })}
        {targetPt && (
          <g>
            <circle
              cx={targetPt.mx}
              cy={targetPt.my}
              r="6.2"
              fill="rgba(213,169,86,0.28)"
            />
            <circle cx={targetPt.mx} cy={targetPt.my} r="3.2" fill="#ffd369" />
          </g>
        )}
        <circle
          cx={playerPt.mx}
          cy={playerPt.my}
          r="3.8"
          fill="#ff5c4d"
          stroke="#ffffff"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function TouchDirectionPad() {
  const locale = useGameStore((s) => s.locale);
  const setTouchMove = useGameStore((s) => s.setTouchMove);
  const touchSprint = useGameStore((s) => s.touchSprint);
  const setTouchSprint = useGameStore((s) => s.setTouchSprint);
  const triggerNearbyInteraction = useGameStore(
    (s) => s.triggerNearbyInteraction
  );
  const nearbyInteractable = useGameStore((s) => s.nearbyInteractable);
  const [activeDir, setActiveDir] = useState<string | null>(null);
  const t = UI_COPY[locale];

  const press = (dir: string, x: number, z: number) => {
    soundEngine.unlock();
    setActiveDir(dir);
    setTouchMove(x, z);
  };

  const release = () => {
    setActiveDir(null);
    setTouchMove(0, 0);
  };

  return (
    <div className="touch-pad-wrap hud-interactive" aria-label="터치 이동 패드">
      <div className="dpad-cluster">
        <div className="dpad-grid">
          <div />
          <button
            id="dpad-up"
            type="button"
            className={`dpad-btn ${activeDir === "up" ? "active" : ""}`}
            aria-label="앞으로 이동"
            onPointerDown={() => press("up", 0, -1)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            ▲
          </button>
          <div />

          <button
            id="dpad-left"
            type="button"
            className={`dpad-btn ${activeDir === "left" ? "active" : ""}`}
            aria-label="왼쪽으로 이동"
            onPointerDown={() => press("left", -1, 0)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            ◀
          </button>
          <button
            id="dpad-interact"
            type="button"
            className="dpad-center"
            aria-label="상호작용"
            onClick={() => {
              soundEngine.unlock();
              triggerNearbyInteraction();
            }}
            style={
              nearbyInteractable
                ? { background: "var(--royal-gold)", color: "#161412" }
                : undefined
            }
          >
            {nearbyInteractable ? t.dpadTalk : t.dpadMove}
          </button>
          <button
            id="dpad-right"
            type="button"
            className={`dpad-btn ${activeDir === "right" ? "active" : ""}`}
            aria-label="오른쪽으로 이동"
            onPointerDown={() => press("right", 1, 0)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            ▶
          </button>

          <div />
          <button
            id="dpad-down"
            type="button"
            className={`dpad-btn ${activeDir === "down" ? "active" : ""}`}
            aria-label="뒤로 이동"
            onPointerDown={() => press("down", 0, 1)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            ▼
          </button>
          <div />
        </div>

        <button
          id="btn-touch-dash"
          type="button"
          className={`dash-toggle-btn ${touchSprint ? "active" : ""}`}
          aria-label="질주 전환"
          aria-pressed={touchSprint}
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            setTouchSprint(!touchSprint);
          }}
        >
          <Zap size={14} />
          <span>{touchSprint ? t.dashOn : t.dashOff}</span>
        </button>
      </div>
    </div>
  );
}

export function GameHud() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const currentAct = useGameStore((s) => s.currentAct);
  const stats = useGameStore((s) => s.stats);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const nearbyInteractable = useGameStore((s) => s.nearbyInteractable);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const activeDrawer = useGameStore((s) => s.activeDrawer);
  const toasts = useGameStore((s) => s.toasts);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const completedQuestIds = useGameStore((s) => s.completedQuestIds);
  const completedSceneIds = useGameStore((s) => s.completedSceneIds);
  const unlockedAchievementIds = useGameStore((s) => s.unlockedAchievementIds);
  const unlockedLegacyIds = useGameStore((s) => s.unlockedLegacyIds);
  const purifiedRiftIds = useGameStore((s) => s.purifiedRiftIds);
  const miniGameRecords = useGameStore((s) => s.miniGameRecords);
  const onboardingDismissed = useGameStore((s) => s.onboardingDismissed);

  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const toggleAudioMuted = useGameStore((s) => s.toggleAudioMuted);
  const toggleVoiceEnabled = useGameStore((s) => s.toggleVoiceEnabled);
  const openMiniGame = useGameStore((s) => s.openMiniGame);
  const triggerNearbyInteraction = useGameStore(
    (s) => s.triggerNearbyInteraction
  );
  const teleportPlayer = useGameStore((s) => s.teleportPlayer);
  const openCurrentStoryScene = useGameStore((s) => s.openCurrentStoryScene);
  const castLegacySkill = useGameStore((s) => s.castLegacySkill);
  const castChronoWave = useGameStore((s) => s.castChronoWave);
  const respawnChapterRifts = useGameStore((s) => s.respawnChapterRifts);
  const dismissOnboarding = useGameStore((s) => s.dismissOnboarding);

  // Start collapsed on narrow mobile screens so 85%+ of the 3D viewport is unobstructed
  const [hudExpanded, setHudExpanded] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth > 900 : true
  );

  if (!hasStarted) return null;

  const chapter = getHeroChapter(selectedHeroId);
  const activeScene = chapter.scenes.find((s) => s.actNumber === currentAct);
  const chapterRifts = CHRONO_RIFTS_BY_HERO[selectedHeroId];
  const clearedRiftCount = chapterRifts.filter((r) =>
    purifiedRiftIds.includes(r.id)
  ).length;
  const nextActiveRift = chapterRifts.find(
    (r) => !purifiedRiftIds.includes(r.id)
  );

  const handleFastTravelToObjective = () => {
    if (!activeScene) {
      setActiveDrawer("ending");
      return;
    }
    const [tx, ty, tz] = activeScene.targetPosition;
    const offsetZ = activeScene.actNumber === 4 ? 1.4 : 2.1;
    teleportPlayer([tx, ty, tz + offsetZ], Math.PI);
  };

  const handleFastTravelToRift = () => {
    if (!nextActiveRift) {
      respawnChapterRifts();
      return;
    }
    const [rx, ry, rz] = nextActiveRift.position;
    teleportPlayer([rx, ry, rz + 2.6], Math.PI);
  };

  const showOnboarding =
    !onboardingDismissed &&
    !activeDialogue &&
    activeDrawer === "none" &&
    completedSceneIds.length === 0 &&
    clearedRiftCount === 0;

  return (
    <>
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            {t.text}
          </div>
        ))}
      </div>

      {/* Hide main HUD panels while Dialogue is open to eliminate any visual overlap */}
      {!activeDialogue && (
        <div className="hud-layer">
          <div className="hud-top">
            {/* Top-Left: Collapsible Status Pill + Expandable Stats & Objective */}
            <div className="hud-top-left">
              <div className="royal-panel chapter-card hud-interactive">
                <div className="hud-header-with-avatar">
                  <button
                    type="button"
                    className="hud-sejong-avatar"
                    title="위인 도감 · 다른 위인으로 전환"
                    onClick={() => setActiveDrawer("heroes")}
                  >
                    <LivingHeroPortrait
                      src={chapter.heroPortrait}
                      alt={chapter.heroName}
                      heroId={selectedHeroId}
                      variant="hud"
                      isActive
                    />
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="chapter-meta">
                      <span className="chapter-year-text">
                        {activeScene
                          ? activeScene.yearLabel
                          : `${chapter.heroName} · 완결`}
                      </span>
                      <span className="chapter-act-pill">
                        {currentAct >= 5 ? "4/4" : `${currentAct}/4장`}
                      </span>
                    </div>
                    <div className="chapter-title-row">
                      <h2 className="chapter-title">
                        {activeScene
                          ? activeScene.title
                          : `${chapter.heroName} · 자유 탐색`}
                      </h2>
                    </div>
                  </div>
                  <button
                    id="btn-toggle-hud-panel"
                    type="button"
                    className="btn-ghost hud-collapse-btn"
                    aria-label={hudExpanded ? "상태창 접기" : "상태창 펼치기"}
                    title={hudExpanded ? "상태창 접기" : "상태창 펼치기"}
                    onClick={() => setHudExpanded((v) => !v)}
                  >
                    {hudExpanded ? (
                      <ChevronUp size={15} />
                    ) : (
                      <ChevronDown size={15} />
                    )}
                  </button>
                </div>

                {hudExpanded && (
                  <div className="stats-grid">
                    {(Object.keys(STAT_CLASSES) as (keyof KingdomStats)[]).map(
                      (key) => (
                        <div key={key} className="stat-item">
                          <div className="stat-label-row">
                            <span>{chapter.statLabels[key]}</span>
                            <span className="stat-value">{stats[key]}</span>
                          </div>
                          <div className="stat-track">
                            <div
                              className={`stat-fill ${STAT_CLASSES[key]}`}
                              style={{ width: `${stats[key]}%` }}
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

              {hudExpanded && (
                <div className="royal-panel quest-tracker hud-interactive">
                  <div className="quest-tracker-header">
                    <span>현재 목표</span>
                    <span className="rift-counter-badge">
                      🌀 균열 정화 {clearedRiftCount}/{chapterRifts.length} · 퀘스트{" "}
                      {completedQuestIds.length}/{chapter.quests.length}
                    </span>
                  </div>
                  <div className="quest-tracker-title">
                    {activeScene
                      ? activeScene.locationName
                      : "역사 실록 엔딩 확인"}
                  </div>
                  <p className="quest-tracker-desc">
                    {activeScene
                      ? activeScene.objectiveSummary
                      : `${chapter.heroName} 챕터를 완수했습니다. 자유롭게 탐험하거나 다른 위인 챕터를 시작해 보세요.`}
                  </p>
                  <div className="quest-actions-row">
                    <button
                      id="btn-hud-fast-travel"
                      type="button"
                      className="quest-action-link"
                      onClick={handleFastTravelToObjective}
                    >
                      <Compass size={13} />
                      {activeScene ? "목표 이동" : "엔딩 평가서"}
                    </button>
                    <button
                      id="btn-hud-rift-track"
                      type="button"
                      className="quest-action-link"
                      onClick={handleFastTravelToRift}
                      style={{ color: "#ff7eb8" }}
                    >
                      <Sparkles size={13} />
                      {nextActiveRift ? "3D 균열 추적" : "균열 재소환"}
                    </button>
                    {activeScene && (
                      <button
                        id="btn-hud-start-scene"
                        type="button"
                        className="quest-action-link"
                        onClick={openCurrentStoryScene}
                        style={{ color: "#8fe0cf" }}
                      >
                        <BookMarked size={13} />
                        장면 진행
                      </button>
                    )}
                    <button
                      id="btn-hud-minigame"
                      type="button"
                      className="quest-action-link"
                      onClick={() => openMiniGame(selectedHeroId)}
                      style={{ color: "#ffb86c" }}
                    >
                      <Gamepad2 size={13} />
                      미니게임
                      {miniGameRecords[selectedHeroId]
                        ? ` (${miniGameRecords[selectedHeroId]?.bestRank})`
                        : ""}
                    </button>
                  </div>
                </div>
              )}

              {!hudExpanded && (
                <div className="hud-mini-quick-row hud-interactive">
                  <button
                    id="btn-hud-rift-track"
                    type="button"
                    className="mini-quick-chip rift"
                    onClick={handleFastTravelToRift}
                  >
                    <Sparkles size={12} />
                    균열 {clearedRiftCount}/{chapterRifts.length}
                  </button>
                  {activeScene && (
                    <>
                      <button
                        id="btn-hud-fast-travel"
                        type="button"
                        className="mini-quick-chip"
                        onClick={handleFastTravelToObjective}
                      >
                        <Compass size={12} />
                        목표 이동
                      </button>
                      <button
                        id="btn-hud-start-scene"
                        type="button"
                        className="mini-quick-chip accent"
                        onClick={openCurrentStoryScene}
                      >
                        <BookMarked size={12} />
                        스토리
                      </button>
                    </>
                  )}
                  <button
                    id="btn-hud-minigame"
                    type="button"
                    className="mini-quick-chip arcade"
                    onClick={() => openMiniGame(selectedHeroId)}
                  >
                    <Gamepad2 size={12} />
                    미니게임
                  </button>
                </div>
              )}
            </div>

            {/* Top-Right: Single-Row Non-Overlapping Toolbar + Desktop Minimap */}
            <div className="hud-top-right">
              <div
                className="royal-panel hud-toolbar hud-interactive"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <button
                  id="btn-return-title"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title="메인 페이지로"
                  onClick={(e) => {
                    e.stopPropagation();
                    returnToTitle();
                  }}
                >
                  <Home size={15} />
                  <span className="toolbar-label toolbar-label-wide">메인</span>
                </button>
                {lastSavedAt && (
                  <span className="save-badge" title="IndexedDB 자동 저장 활성">
                    <span className="save-dot" />
                    <span className="toolbar-label toolbar-label-wide">자동저장</span>
                  </span>
                )}
                <button
                  id="btn-open-heroes"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title="위인 도감"
                  style={{
                    borderColor: "rgba(213, 169, 86, 0.45)",
                    color: "var(--royal-gold)",
                  }}
                  onClick={() => setActiveDrawer("heroes")}
                >
                  <Users size={15} />
                  <span className="toolbar-label">위인</span>
                </button>
                <button
                  id="btn-open-arcade"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title={`아케이드 · 업적 (${unlockedAchievementIds.length}/12)`}
                  style={{
                    borderColor: "rgba(255, 184, 108, 0.45)",
                    color: "#ffb86c",
                  }}
                  onClick={() => setActiveDrawer("arcade")}
                >
                  <Trophy size={15} />
                  <span className="toolbar-label">
                    시연·업적 {unlockedAchievementIds.length}/12
                  </span>
                </button>
                <button
                  id="btn-open-quests"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title="퀘스트"
                  onClick={() => setActiveDrawer("quests")}
                >
                  <ScrollText size={15} />
                  <span className="toolbar-label">퀘스트</span>
                </button>
                <button
                  id="btn-open-chronicle"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title="실록"
                  onClick={() => setActiveDrawer("chronicle")}
                >
                  <BookMarked size={15} />
                  <span className="toolbar-label toolbar-label-wide">실록</span>
                </button>
                <button
                  id="btn-open-storage"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title="저장/백업"
                  onClick={() => setActiveDrawer("storage")}
                >
                  <HardDriveDownload size={15} />
                  <span className="toolbar-label toolbar-label-wide">저장</span>
                </button>
                {currentAct >= 5 && (
                  <button
                    id="btn-open-ending"
                    type="button"
                    className="btn-ghost toolbar-btn"
                    title="엔딩 평가"
                    style={{
                      borderColor: "var(--royal-gold)",
                      color: "var(--royal-gold)",
                    }}
                    onClick={() => setActiveDrawer("ending")}
                  >
                    <Award size={15} />
                    <span className="toolbar-label">엔딩</span>
                  </button>
                )}
                <button
                  id="btn-toggle-voice"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title={voiceEnabled ? "캐릭터 음성 끄기" : "캐릭터 음성 켜기"}
                  aria-label={voiceEnabled ? "캐릭터 음성 끄기" : "캐릭터 음성 켜기"}
                  style={
                    voiceEnabled && !audioMuted
                      ? {
                          borderColor: "rgba(143, 224, 207, 0.42)",
                          color: "#8fe0cf",
                        }
                      : undefined
                  }
                  onClick={() => {
                    soundEngine.unlock();
                    toggleVoiceEnabled();
                  }}
                >
                  {voiceEnabled && !audioMuted ? (
                    <Mic size={15} />
                  ) : (
                    <MicOff size={15} />
                  )}
                </button>
                <button
                  id="btn-toggle-audio"
                  type="button"
                  className="btn-ghost toolbar-btn"
                  title={audioMuted ? "음향 켜기" : "음향 끄기"}
                  aria-label={audioMuted ? "소리 켜기" : "소리 끄기"}
                  onClick={() => {
                    soundEngine.unlock();
                    toggleAudioMuted();
                  }}
                >
                  {audioMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>

              <PalaceMinimap />
            </div>
          </div>

          {showOnboarding && (
            <div className="onboarding-strip hud-interactive" role="status">
              <span className="onboarding-text">
                ⚡ <strong>3D 현장 RPG 가이드:</strong> 바닥 클릭/WASD 이동 → 빛나는{" "}
                <strong>시간 균열(🌀)</strong> 근처에서 <strong>F / 시공 파동</strong>으로 정화 → NPC와 대화(E)!
              </span>
              <button
                id="btn-dismiss-onboarding"
                type="button"
                className="onboarding-close-btn"
                aria-label="가이드 닫기"
                onClick={dismissOnboarding}
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Bottom HUD: Clean 3-zone non-overlapping bar */}
          <div className="hud-bottom">
            <TouchDirectionPad />

            <div className="hud-bottom-center">
              {/* Desktop Interact Prompt neatly stacked ABOVE the skill bar — never overlaps */}
              {nearbyInteractable && activeDrawer === "none" && (
                <button
                  id="btn-interact-prompt"
                  type="button"
                  className="interact-prompt-inline hud-interactive"
                  onClick={triggerNearbyInteraction}
                >
                  <span className="interact-key">E</span>
                  <span className="interact-label">{nearbyInteractable.label}</span>
                </button>
              )}

              {/* 3D Action Wave + 5-Hero Chrono-Legacy Skill Bar */}
              <div
                className="royal-panel legacy-skill-bar hud-interactive"
                aria-label="3D 시공 파동 및 5대 위인 계승 스킬 바"
              >
                <button
                  id="btn-cast-chrono-wave"
                  type="button"
                  className="legacy-skill-btn wave-primary"
                  title="3D 시공 파동 발동 (단축키 F) — 주변 시간 균열 정화!"
                  onClick={() => {
                    soundEngine.unlock();
                    castChronoWave();
                  }}
                >
                  <span className="legacy-key-badge">F</span>
                  <span className="legacy-skill-icon">⚡</span>
                  <span className="legacy-skill-name">시공 파동</span>
                </button>

                <span className="legacy-bar-divider" aria-hidden="true" />

                {CHRONO_LEGACY_ORDER.map((heroId) => {
                  const skill = CHRONO_LEGACY_SKILLS[heroId];
                  const unlocked = unlockedLegacyIds.includes(heroId);
                  return (
                    <button
                      key={heroId}
                      id={`btn-legacy-skill-${heroId}`}
                      type="button"
                      className={`legacy-skill-btn ${unlocked ? "unlocked" : "locked"}`}
                      title={
                        unlocked
                          ? `[${skill.keyNum}] ${skill.name}: ${skill.worldEffect}`
                          : `🔒 ${skill.name} 미해금 (${skill.unlockHint})`
                      }
                      style={
                        unlocked
                          ? ({
                              "--skill-accent": skill.color,
                            } as React.CSSProperties)
                          : undefined
                      }
                      onClick={() => {
                        soundEngine.unlock();
                        castLegacySkill(heroId);
                      }}
                    >
                      <span className="legacy-key-badge">{skill.keyNum}</span>
                      <span className="legacy-skill-icon">
                        {unlocked ? skill.icon : "🔒"}
                      </span>
                      <span className="legacy-skill-name">
                        {skill.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="royal-panel controls-hint-bar">
                <span>
                  <span className="kbd">클릭 / WASD</span> 이동
                </span>
                <span>
                  <span className="kbd">F</span> 3D 균열 정화
                </span>
                <span>
                  <span className="kbd">1~5</span> 계승 스킬
                </span>
                <span>
                  <span className="kbd">E</span> 대화 · 조사
                </span>
                <span>
                  <span className="kbd">드래그 / 휠</span> 시점
                </span>
              </div>
            </div>

            {/* Mobile-only right-side action cluster (never collides with left D-pad!) */}
            <div className="mobile-action-stack hud-interactive">
              {nearbyInteractable && activeDrawer === "none" && (
                <button
                  id="btn-interact-prompt-mobile"
                  type="button"
                  className="mobile-interact-btn"
                  onClick={triggerNearbyInteraction}
                >
                  <span className="interact-key">E</span>
                  <span className="mobile-interact-text">
                    {nearbyInteractable.label}
                  </span>
                </button>
              )}
              <button
                id="btn-mobile-chrono-wave"
                type="button"
                className="mobile-wave-btn"
                onClick={() => {
                  soundEngine.unlock();
                  castChronoWave();
                }}
              >
                <Zap size={15} />
                <span>균열 정화</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
