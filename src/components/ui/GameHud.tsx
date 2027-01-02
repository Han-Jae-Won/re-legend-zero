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
  Map as MapIcon,
  Mic,
  MicOff,
  ScrollText,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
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
import type { HeroId, KingdomStats } from "@/types/game";

const STAT_KEYS: (keyof KingdomStats)[] = [
  "people",
  "scholarship",
  "science",
  "authority",
];

const LEGACY_GLYPH: Record<HeroId, string> = {
  sejong: "훈",
  yisunsin: "학",
  jeongjo: "거",
  gwanggaeto: "광",
  yugwansun: "만",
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
      className="aaa-minimap-card hud-interactive"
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
          fill="#1b1713"
          stroke="rgba(213,169,86,0.3)"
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
    <div className="aaa-dpad-wrap hud-interactive" aria-label="터치 이동 패드">
      <div className="aaa-dpad-box">
        <div className="aaa-dpad-grid">
          <div />
          <button
            id="dpad-up"
            type="button"
            className={`aaa-dpad-btn ${activeDir === "up" ? "active" : ""}`}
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
            className={`aaa-dpad-btn ${activeDir === "left" ? "active" : ""}`}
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
            className={`aaa-dpad-center ${nearbyInteractable ? "ready" : ""}`}
            aria-label="상호작용"
            onClick={() => {
              soundEngine.unlock();
              triggerNearbyInteraction();
            }}
          >
            {nearbyInteractable ? t.dpadTalk : t.dpadMove}
          </button>
          <button
            id="dpad-right"
            type="button"
            className={`aaa-dpad-btn ${activeDir === "right" ? "active" : ""}`}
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
            className={`aaa-dpad-btn ${activeDir === "down" ? "active" : ""}`}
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
      </div>

      <button
        id="btn-touch-dash"
        type="button"
        className={`aaa-dash-btn ${touchSprint ? "active" : ""}`}
        aria-label="질주 전환"
        aria-pressed={touchSprint}
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setTouchSprint(!touchSprint);
        }}
      >
        <Zap size={13} />
        <span>{touchSprint ? "질주" : "걷기"}</span>
      </button>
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
  const unlockedAchievementIds = useGameStore((s) => s.unlockedAchievementIds);
  const unlockedLegacyIds = useGameStore((s) => s.unlockedLegacyIds);
  const purifiedRiftIds = useGameStore((s) => s.purifiedRiftIds);
  const miniGameRecords = useGameStore((s) => s.miniGameRecords);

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

  const [objectiveExpanded, setObjectiveExpanded] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth > 680 : true
  );
  const [showMinimap, setShowMinimap] = useState<boolean>(false);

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

  const handlePrimaryInteract = () => {
    soundEngine.unlock();
    if (nearbyInteractable) {
      triggerNearbyInteraction();
    } else if (activeScene) {
      openCurrentStoryScene();
    } else {
      setActiveDrawer("ending");
    }
  };

  const actTitle = activeScene
    ? activeScene.title
    : `${chapter.heroName} · 자유 탐색`;

  return (
    <>
      <div className="toast-stack aaa-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            {t.text}
          </div>
        ))}
      </div>

      {/* Ultra-Clean AAA Minimalist Cinematic HUD — leaves ~90% viewport open 3D world */}
      {!activeDialogue && (
        <div className="aaa-hud-layer">
          {/* 1. Slim Obsidian Top Bar: 5 Legacy Skills (Left) | Inline Stats (Center) | Utility Icons (Right) */}
          <header
            className="aaa-top-bar hud-interactive"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              className="aaa-top-skills"
              aria-label="5대 위인 시대 계승 스킬 (단축키 1~5)"
            >
              {CHRONO_LEGACY_ORDER.map((heroId) => {
                const skill = CHRONO_LEGACY_SKILLS[heroId];
                const unlocked = unlockedLegacyIds.includes(heroId);
                const isCurrentHero = heroId === selectedHeroId;
                return (
                  <button
                    key={heroId}
                    id={`btn-legacy-skill-${heroId}`}
                    type="button"
                    className={`aaa-skill-tile ${unlocked ? "unlocked" : "locked"} ${
                      isCurrentHero ? "active-hero" : ""
                    }`}
                    title={
                      unlocked
                        ? `[${skill.keyNum}] ${skill.name} — ${skill.worldEffect}`
                        : `🔒 [${skill.keyNum}] ${skill.name} (${skill.unlockHint})`
                    }
                    onClick={() => {
                      soundEngine.unlock();
                      castLegacySkill(heroId);
                    }}
                  >
                    <span className="aaa-skill-glyph">
                      {unlocked ? LEGACY_GLYPH[heroId] : "·"}
                    </span>
                    <span className="aaa-skill-num">{skill.keyNum}</span>
                  </button>
                );
              })}
            </div>

            {/* Inline Kingdom Stats (Zero bulky boxes) */}
            <div className="aaa-top-stats" aria-label="국정 능력치">
              {STAT_KEYS.map((key) => (
                <span key={key} className="aaa-stat-pill">
                  <span className={`aaa-stat-dot ${key}`} />
                  <span className="aaa-stat-name">{chapter.statLabels[key]}</span>
                  <strong className="aaa-stat-val">{stats[key]}</strong>
                </span>
              ))}
            </div>

            {/* Crisp Minimal Utility Icon Cluster */}
            <div className="aaa-top-utils">
              {lastSavedAt && (
                <span
                  className="aaa-save-dot aaa-hide-xs"
                  title="IndexedDB 자동 저장 활성"
                  aria-label="자동 저장 활성"
                />
              )}
              <button
                id="btn-return-title"
                type="button"
                className="aaa-icon-btn"
                title="메인 페이지로"
                aria-label="메인 페이지로"
                onClick={(e) => {
                  e.stopPropagation();
                  returnToTitle();
                }}
              >
                <Home size={14} />
              </button>
              <button
                id="btn-open-heroes"
                type="button"
                className="aaa-icon-btn accent-gold"
                title="위인 도감 · 다른 위인으로 전환"
                aria-label="위인 도감"
                onClick={() => setActiveDrawer("heroes")}
              >
                <Users size={14} />
              </button>
              <button
                id="btn-open-arcade"
                type="button"
                className="aaa-icon-btn has-badge"
                title={`미니게임 아케이드 · 업적 (${unlockedAchievementIds.length}/12)`}
                aria-label="미니게임 및 업적"
                onClick={() => setActiveDrawer("arcade")}
              >
                <Trophy size={14} />
                {unlockedAchievementIds.length > 0 && (
                  <span className="aaa-badge-dot" />
                )}
              </button>
              <button
                id="btn-open-quests"
                type="button"
                className="aaa-icon-btn"
                title="퀘스트 (Q)"
                aria-label="퀘스트"
                onClick={() => setActiveDrawer("quests")}
              >
                <ScrollText size={14} />
              </button>
              <button
                id="btn-open-chronicle"
                type="button"
                className="aaa-icon-btn aaa-hide-xs"
                title="역사 실록"
                aria-label="역사 실록"
                onClick={() => setActiveDrawer("chronicle")}
              >
                <BookMarked size={14} />
              </button>
              <button
                id="btn-open-storage"
                type="button"
                className="aaa-icon-btn aaa-hide-xs"
                title="저장 / 백업"
                aria-label="저장 및 백업"
                onClick={() => setActiveDrawer("storage")}
              >
                <HardDriveDownload size={14} />
              </button>
              {currentAct >= 5 && (
                <button
                  id="btn-open-ending"
                  type="button"
                  className="aaa-icon-btn accent-gold"
                  title="엔딩 평가"
                  aria-label="엔딩 평가"
                  onClick={() => setActiveDrawer("ending")}
                >
                  <Award size={14} />
                </button>
              )}
              <button
                id="btn-toggle-minimap"
                type="button"
                className={`aaa-icon-btn ${showMinimap ? "is-active" : ""}`}
                title={showMinimap ? "안내도 숨기기" : "궁궐 안내도 보기"}
                aria-label="안내도 토글"
                onClick={() => setShowMinimap((v) => !v)}
              >
                <MapIcon size={14} />
              </button>
              <button
                id="btn-toggle-voice"
                type="button"
                className={`aaa-icon-btn aaa-hide-xs ${
                  voiceEnabled && !audioMuted ? "is-active" : ""
                }`}
                title={voiceEnabled ? "캐릭터 음성 끄기" : "캐릭터 음성 켜기"}
                aria-label="음성 토글"
                onClick={() => {
                  soundEngine.unlock();
                  toggleVoiceEnabled();
                }}
              >
                {voiceEnabled && !audioMuted ? (
                  <Mic size={14} />
                ) : (
                  <MicOff size={14} />
                )}
              </button>
              <button
                id="btn-toggle-audio"
                type="button"
                className="aaa-icon-btn"
                title={audioMuted ? "음향 켜기" : "음향 끄기"}
                aria-label="음향 토글"
                onClick={() => {
                  soundEngine.unlock();
                  toggleAudioMuted();
                }}
              >
                {audioMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </header>

          {/* 2. Floating Sub-Header: Bare Serif Chapter Title (Left) + Sleek Translucent Objective Badge (Right) */}
          <div className="aaa-sub-header">
            <div className="aaa-floating-chapter">
              <h1 className="aaa-chapter-heading">{actTitle}</h1>
              <div className="aaa-chapter-subline">
                <span>
                  {activeScene
                    ? activeScene.yearLabel
                    : `${chapter.eraLabel} · 완결`}
                </span>
                <span className="aaa-dot-sep">·</span>
                <span>{chapter.heroName}</span>
                <span className="aaa-dot-sep">·</span>
                <span>{currentAct >= 5 ? "4/4장" : `${currentAct}/4장`}</span>
              </div>
            </div>

            <div className="aaa-right-stack">
              <div className="aaa-objective-card hud-interactive">
                <div className="aaa-objective-head">
                  <span className="aaa-objective-diamond" aria-hidden="true">
                    ◆
                  </span>
                  <div className="aaa-objective-meta">
                    <span className="aaa-objective-kicker">현재 목표</span>
                    <span className="aaa-objective-loc">
                      {activeScene
                        ? activeScene.locationName
                        : "역사 실록 엔딩 확인"}
                    </span>
                  </div>
                  <button
                    id="btn-toggle-hud-panel"
                    type="button"
                    className="aaa-obj-toggle"
                    aria-label={objectiveExpanded ? "목표 접기" : "목표 펼치기"}
                    onClick={() => setObjectiveExpanded((v) => !v)}
                  >
                    {objectiveExpanded ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    )}
                  </button>
                </div>

                {objectiveExpanded && (
                  <div className="aaa-objective-body">
                    <p className="aaa-objective-desc">
                      {activeScene
                        ? activeScene.objectiveSummary
                        : `${chapter.heroName} 챕터를 완수했습니다.`}
                    </p>
                    <div className="aaa-objective-chips">
                      <button
                        id="btn-hud-fast-travel"
                        type="button"
                        className="aaa-obj-chip"
                        onClick={handleFastTravelToObjective}
                      >
                        <Compass size={11} />
                        {activeScene ? "목표 이동" : "엔딩"}
                      </button>
                      <button
                        id="btn-hud-rift-track"
                        type="button"
                        className="aaa-obj-chip rift"
                        onClick={handleFastTravelToRift}
                      >
                        <Sparkles size={11} />
                        균열 {clearedRiftCount}/{chapterRifts.length}
                      </button>
                      {activeScene && (
                        <button
                          id="btn-hud-start-scene"
                          type="button"
                          className="aaa-obj-chip accent"
                          onClick={openCurrentStoryScene}
                        >
                          <BookMarked size={11} />
                          장면 진행
                        </button>
                      )}
                      <button
                        id="btn-hud-minigame"
                        type="button"
                        className="aaa-obj-chip arcade"
                        onClick={() => openMiniGame(selectedHeroId)}
                      >
                        <Gamepad2 size={11} />
                        미니게임
                        {miniGameRecords[selectedHeroId]
                          ? ` ${miniGameRecords[selectedHeroId]?.bestRank}`
                          : ""}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {showMinimap && <PalaceMinimap />}
            </div>
          </div>

          {/* 3. Minimalist Bottom Dock: Smoked-Glass D-Pad/Key Legend (Left) + Stacked Action Pills (Right) */}
          <div className="aaa-bottom-dock">
            <div className="aaa-bottom-left">
              <TouchDirectionPad />
              <div className="aaa-desktop-hint">
                <span>클릭 · WASD 이동</span>
                <span>드래그 시점</span>
                <span>1~5 계승 스킬</span>
              </div>
            </div>

            {activeDrawer === "none" && (
              <div className="aaa-action-stack hud-interactive">
                <button
                  id="btn-interact-prompt"
                  type="button"
                  className={`aaa-action-pill dark ${
                    nearbyInteractable ? "is-ready" : ""
                  }`}
                  onClick={handlePrimaryInteract}
                >
                  <span className="aaa-action-key">E</span>
                  <span className="aaa-action-label">
                    {nearbyInteractable
                      ? nearbyInteractable.label
                      : activeScene
                        ? "장면 대화"
                        : "엔딩 확인"}
                  </span>
                </button>

                <button
                  id="btn-cast-chrono-wave"
                  type="button"
                  className="aaa-action-pill crimson"
                  title="3D 시공 파동 발동 (단축키 F) — 주변 시간 균열 정화!"
                  onClick={() => {
                    soundEngine.unlock();
                    castChronoWave();
                  }}
                >
                  <span className="aaa-action-key crimson">F</span>
                  <span className="aaa-action-label">균열 정화</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
