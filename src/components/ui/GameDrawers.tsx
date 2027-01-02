"use client";

import React, { useRef } from "react";
import {
  Compass,
  Download,
  Gamepad2,
  ImageDown,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import {
  getHeroChapter,
  GREAT_FIGURES_CATALOG,
  HERO_LIST,
} from "@/data/chapters";
import {
  ACHIEVEMENTS,
  getButterflyEffectReport,
  HERO_MINIGAMES,
} from "@/data/contestMeta";
import { assetUrl } from "@/lib/assetUrl";
import { downloadRoyalCertificatePng } from "@/lib/export/certificatePng";
import {
  downloadSaveJson,
  parseAndValidateSaveJson,
} from "@/lib/storage/jsonBackup";
import { useGameStore } from "@/store/gameStore";
import type { KingdomStats } from "@/types/game";

const STAT_CLASSES: Record<keyof KingdomStats, string> = {
  people: "people",
  scholarship: "scholarship",
  science: "science",
  authority: "authority",
};

export function GameDrawers() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const savedHeroSummary = useGameStore((s) => s.savedHeroSummary);
  const activeDrawer = useGameStore((s) => s.activeDrawer);
  const currentAct = useGameStore((s) => s.currentAct);
  const stats = useGameStore((s) => s.stats);
  const historyAlignment = useGameStore((s) => s.historyAlignment);
  const completedQuestIds = useGameStore((s) => s.completedQuestIds);
  const chronicle = useGameStore((s) => s.chronicle);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const miniGameRecords = useGameStore((s) => s.miniGameRecords);
  const clearedHeroIds = useGameStore((s) => s.clearedHeroIds);
  const unlockedAchievementIds = useGameStore((s) => s.unlockedAchievementIds);

  const selectHeroChapter = useGameStore((s) => s.selectHeroChapter);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);
  const openMiniGame = useGameStore((s) => s.openMiniGame);
  const teleportPlayer = useGameStore((s) => s.teleportPlayer);
  const exportSavePayload = useGameStore((s) => s.exportSavePayload);
  const persistNow = useGameStore((s) => s.persistNow);
  const importSavePayload = useGameStore((s) => s.importSavePayload);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);
  const pushToast = useGameStore((s) => s.pushToast);
  const lightingMode = useGameStore((s) => s.lightingMode);
  const weatherMode = useGameStore((s) => s.weatherMode);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setLightingMode = useGameStore((s) => s.setLightingMode);
  const setWeatherMode = useGameStore((s) => s.setWeatherMode);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const triggerHistoricalCutscene = useGameStore(
    (s) => s.triggerHistoricalCutscene
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (
    activeDrawer === "none" ||
    activeDrawer === "quiz" ||
    activeDrawer === "relic3d"
  ) {
    return null;
  }

  const chapter = getHeroChapter(selectedHeroId);

  const handleDownloadJson = () => {
    const payload = exportSavePayload();
    downloadSaveJson(payload);
    pushToast("JSON 저장 파일 다운로드를 시작했습니다.");
  };

  const handleUploadJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = parseAndValidateSaveJson(text);
      await importSavePayload(payload);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "JSON 파일을 불러올 수 없습니다."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleManualSave = async () => {
    await persistNow();
    pushToast(
      `브라우저 IndexedDB에 ${chapter.heroName} 진행 상태를 저장했습니다.`
    );
  };

  const ending = chapter.evaluateEnding(
    stats,
    historyAlignment,
    completedQuestIds.length
  );

  const butterflyReport = getButterflyEffectReport(
    selectedHeroId,
    historyAlignment,
    stats,
    miniGameRecords[selectedHeroId]?.bestRank
  );

  const allFiveCleared = HERO_LIST.every(
    (h) => clearedHeroIds.includes(h.id) || Boolean(miniGameRecords[h.id])
  );
  const completionPct = Math.round(
    (unlockedAchievementIds.length / ACHIEVEMENTS.length) * 100
  );

  const handleDownloadCertificate = async () => {
    await downloadRoyalCertificatePng({
      heroId: selectedHeroId,
      stats,
      historyAlignment,
      ending,
      miniGameRank: miniGameRecords[selectedHeroId]?.bestRank,
    });
    pushToast("「내 회귀 실록」 옥새 인증서 PNG 저장을 시작했습니다!");
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveDrawer("none");
      }}
    >
      <div
        className="royal-panel-strong modal-card"
        style={
          activeDrawer === "heroes" || activeDrawer === "arcade"
            ? { maxWidth: "860px" }
            : undefined
        }
      >
        <div className="modal-header">
          <h2 className="modal-title">
            {activeDrawer === "heroes" &&
              "역사 위인 도감 · 플레이어 위인 전환"}
            {activeDrawer === "arcade" &&
              "시그니처 미니게임 5종 · 업적 · 시연 퀵패널"}
            {activeDrawer === "quests" &&
              `${chapter.heroName} · 퀘스트 일지`}
            {activeDrawer === "chronicle" &&
              `${chapter.heroName} · 실록 분기 연대기`}
            {activeDrawer === "storage" && "저장 데이터 · JSON 백업 · GLB 모델"}
            {activeDrawer === "ending" &&
              `${chapter.heroName} · 실록 최종 평가서`}
          </h2>
          <button
            id="btn-close-drawer"
            type="button"
            className="btn-ghost"
            aria-label="창 닫기"
            onClick={() => setActiveDrawer("none")}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {/* ARCADE MINI-GAMES, 3-MIN DEMO SHOWCASE & 12 ACHIEVEMENTS TAB */}
          {activeDrawer === "arcade" && (
            <>
              <div className="demo-showcase-card">
                <div className="section-heading" style={{ marginBottom: "6px" }}>
                  ⚡ 공모전 3분 심사 시연 · 핵심 기능 원클릭 퀵 점프
                </div>
                <div className="demo-showcase-grid">
                  <button
                    id="btn-demo-yisunsin-world"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() =>
                      void selectHeroChapter("yisunsin", { startPlaying: true })
                    }
                  >
                    🌊 남해 거북선 3D
                  </button>
                  <button
                    id="btn-demo-gwanggaeto-world"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() =>
                      void selectHeroChapter("gwanggaeto", { startPlaying: true })
                    }
                  >
                    ❄️ 고구려 설원 3D
                  </button>
                  <button
                    id="btn-demo-yugwansun-world"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() =>
                      void selectHeroChapter("yugwansun", { startPlaying: true })
                    }
                  >
                    🌸 1919 벚꽃 장터
                  </button>
                  <button
                    id="btn-demo-relic3d"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() => setActiveDrawer("relic3d")}
                  >
                    🏺 3D 국보 유물실
                  </button>
                  <button
                    id="btn-demo-quiz"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() => setActiveDrawer("quiz")}
                  >
                    ✨ 나의 위인 테스트
                  </button>
                  <button
                    id="btn-demo-ending-preview"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    onClick={() => setActiveDrawer("ending")}
                  >
                    📰 2026 나비효과 엔딩
                  </button>
                  <button
                    id="btn-demo-unlock-legacy"
                    type="button"
                    className="btn-secondary demo-jump-btn"
                    style={{
                      gridColumn: "1 / -1",
                      borderColor: "rgba(245, 204, 102, 0.58)",
                      color: "#ffe49a",
                      background: "rgba(213, 169, 86, 0.14)",
                    }}
                    onClick={() => {
                      useGameStore.getState().unlockAllLegacyDemo();
                      setActiveDrawer("none");
                    }}
                  >
                    ✨ 5대 시대 계승 능력 전체 체험 해금 (1~5 스킬 즉시 발동)
                  </button>
                </div>

                {/* 2.5D + Low-Spec 3D + Cinematic Cutscene + Lighting & 4-Type Weather Studio */}
                <div className="atmosphere-studio-card">
                  <div
                    className="section-heading"
                    style={{ marginBottom: "2px", color: "#8fe0cf" }}
                  >
                    🎬 2.5D + 저사양 3D + 시네마틱 연출 · 조명 · 날씨 실시간 시연
                  </div>

                  <div className="atmosphere-row">
                    <span className="atmosphere-row-label">조명 연출</span>
                    {(
                      [
                        ["auto", "시대 자동"],
                        ["dawn", "🌅 새벽 햇살"],
                        ["day", "☀️ 낮"],
                        ["sunset", "🌇 노을"],
                        ["night", "🕯️ 야간 촛불"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        id={`btn-light-${id}`}
                        type="button"
                        className={`atmosphere-chip ${lightingMode === id ? "active" : ""}`}
                        onClick={() => setLightingMode(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="atmosphere-row">
                    <span className="atmosphere-row-label">날씨 효과</span>
                    {(
                      [
                        ["auto", "시대 기본"],
                        ["rain", "🌧️ 비"],
                        ["snow", "❄️ 눈"],
                        ["fog", "🌫️ 안개"],
                        ["wind", "🍃 바람"],
                        ["clear", "☀️ 맑음"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        id={`btn-weather-${id}`}
                        type="button"
                        className={`atmosphere-chip ${weatherMode === id ? "active" : ""}`}
                        onClick={() => setWeatherMode(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="atmosphere-row">
                    <span className="atmosphere-row-label">그래픽·컷신</span>
                    <button
                      id="btn-gfx-low"
                      type="button"
                      className={`atmosphere-chip ${graphicsQuality === "low" ? "active" : ""}`}
                      onClick={() => setGraphicsQuality("low")}
                    >
                      ⚡ 저사양 3D 모드
                    </button>
                    <button
                      id="btn-gfx-high"
                      type="button"
                      className={`atmosphere-chip ${graphicsQuality === "high" ? "active" : ""}`}
                      onClick={() => setGraphicsQuality("high")}
                    >
                      ✨ 고화질 3D
                    </button>
                    <button
                      id="btn-demo-cutscene"
                      type="button"
                      className="atmosphere-chip"
                      style={{
                        borderColor: "rgba(245, 204, 102, 0.6)",
                        color: "#ffe49a",
                        background: "rgba(213, 169, 86, 0.16)",
                      }}
                      onClick={() => triggerHistoricalCutscene(selectedHeroId)}
                    >
                      🎬 역사 사건 시네마 컷신 재생
                    </button>
                  </div>
                </div>
              </div>
              <div className="arcade-progress-banner">
                <div>
                  <div className="section-heading" style={{ marginBottom: "2px" }}>
                    회귀 마스터리 진행도
                  </div>
                  <div style={{ fontSize: "13.5px", color: "var(--hanji-light)" }}>
                    해금 업적 <strong>{unlockedAchievementIds.length}</strong> /{" "}
                    {ACHIEVEMENTS.length} ({completionPct}%) · 시그니처 시련{" "}
                    <strong>{Object.keys(miniGameRecords).length}</strong> / 5종
                  </div>
                </div>
                <div className="arcade-pct-ring">{completionPct}%</div>
              </div>

              {allFiveCleared && (
                <div className="hidden-finale-card">
                  <div className="section-heading" style={{ color: "#ffe296" }}>
                    <Sparkles size={13} style={{ display: "inline", marginRight: "5px" }} />
                    히든 엔딩 해금 · 5대 위인 통합 회귀 완료
                  </div>
                  <h3 className="ending-title" style={{ fontSize: "20px" }}>
                    진정한 역사의 계승자 (TRUE LEGEND ZERO)
                  </h3>
                  <p style={{ fontSize: "13px", lineHeight: 1.65, color: "var(--hanji-soft)" }}>
                    고구려 광개토대왕에서 1919년 유관순 열사까지 1,500년의 시간 균열을 모두 관통하셨습니다.
                    다섯 위인의 결단과 용기가 하나로 합쳐져, 2026년 대한민국의 빛나는 미래를 완성했습니다.
                  </p>
                </div>
              )}

              <div>
                <div className="section-heading">
                  5대 위인 시그니처 액션 미니게임 (클리어 시 챕터 능력치 영구 보너스)
                </div>
                <div className="arcade-games-grid">
                  {HERO_LIST.map((hero) => {
                    const mg = HERO_MINIGAMES[hero.id];
                    const rec = miniGameRecords[hero.id];
                    return (
                      <div key={hero.id} className="arcade-game-card">
                        <div className="arcade-game-top">
                          <div className="encyclopedia-avatar" style={{ width: "52px", height: "52px" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={assetUrl(hero.heroPortrait)} alt={hero.heroName} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: "11px",
                                color: mg.accentColor,
                                fontWeight: 700,
                              }}
                            >
                              {mg.genreTag}
                            </div>
                            <div className="encyclopedia-name" style={{ fontSize: "14.5px" }}>
                              {mg.title}
                            </div>
                            <div style={{ fontSize: "11px", color: "var(--hanji-muted)" }}>
                              {rec
                                ? `최고 ${rec.bestScore.toLocaleString()}점 · ${rec.bestRank}등급`
                                : "미도전 · S등급에 도전하세요"}
                            </div>
                          </div>
                        </div>
                        <p className="encyclopedia-bio" style={{ fontSize: "12px" }}>
                          {mg.subtitle}
                        </p>
                        <button
                          id={`btn-launch-minigame-${hero.id}`}
                          type="button"
                          className="btn-primary"
                          style={{
                            padding: "8px 12px",
                            fontSize: "12.5px",
                            justifyContent: "center",
                          }}
                          onClick={() => openMiniGame(hero.id)}
                        >
                          <Gamepad2 size={14} />
                          {rec ? "기록 경신 도전" : "지금 플레이"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="section-heading">
                  실록 업적 트로피 ({unlockedAchievementIds.length} / {ACHIEVEMENTS.length})
                </div>
                <div className="trophy-grid">
                  {ACHIEVEMENTS.map((ach) => {
                    const unlocked = unlockedAchievementIds.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`trophy-card ${unlocked ? `unlocked tier-${ach.tier}` : "locked"}`}
                      >
                        <div className="trophy-icon">{ach.icon}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="trophy-title">
                            {ach.title}
                            {unlocked && (
                              <span className="badge-status done" style={{ marginLeft: "6px" }}>
                                해금
                              </span>
                            )}
                          </div>
                          <div className="trophy-desc">{ach.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
          {/* HEROES ENCYCLOPEDIA & CHAPTER SWITCHER TAB */}
          {activeDrawer === "heroes" && (
            <>
              <div>
                <div className="section-heading">
                  플레이 가능한 주역 위인 (5대 챕터 — 카드를 클릭하면 바로 전환)
                </div>
                <div className="hero-selector-grid">
                  {HERO_LIST.map((hero) => {
                    const isCurrent = hero.id === selectedHeroId;
                    const saved = savedHeroSummary[hero.id];
                    return (
                      <button
                        key={hero.id}
                        id={`btn-switch-hero-${hero.id}`}
                        type="button"
                        className={`hero-select-card ${isCurrent ? "selected" : ""}`}
                        onClick={() => {
                          if (isCurrent) {
                            setActiveDrawer("none");
                          } else {
                            void selectHeroChapter(hero.id, {
                              startPlaying: true,
                            });
                          }
                        }}
                      >
                        <div className="hero-select-portrait">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={assetUrl(hero.heroPortrait)}
                            alt={hero.heroName}
                          />
                        </div>
                        <div className="hero-select-meta">
                          <div className="hero-select-era">{hero.eraLabel}</div>
                          <div className="hero-select-name">{hero.heroName}</div>
                          <div className="hero-select-sub">
                            {hero.locationLabel}
                          </div>
                          <div style={{ marginTop: "8px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            {isCurrent ? (
                              <span className="badge-status done">
                                현재 플레이 중
                              </span>
                            ) : (
                              <span
                                className="btn-primary"
                                style={{
                                  padding: "5px 11px",
                                  fontSize: "12px",
                                }}
                              >
                                <Play size={12} />
                                {saved ? "이어하기" : "이 위인으로 플레이"}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="section-heading">
                  역사 위인 도감 ({GREAT_FIGURES_CATALOG.length}인)
                </div>
                <div className="encyclopedia-grid">
                  {GREAT_FIGURES_CATALOG.map((fig) => {
                    const targetChap = getHeroChapter(fig.chapterId);
                    return (
                      <div key={fig.id} className="encyclopedia-card">
                        <div className="encyclopedia-top">
                          <div className="encyclopedia-avatar">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={assetUrl(fig.portrait)} alt={fig.name} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="encyclopedia-name">{fig.name}</div>
                            <div className="encyclopedia-role">
                              {fig.title} · {fig.era}
                            </div>
                            <span
                              className={`badge-status ${
                                fig.playable ? "active" : "done"
                              }`}
                              style={{ marginTop: "4px", display: "inline-block" }}
                            >
                              {fig.playable
                                ? "플레이어 위인"
                                : `${targetChap.heroName.split(" ")[0]} 챕터 등장`}
                            </span>
                          </div>
                        </div>
                        <p className="encyclopedia-bio">{fig.bio}</p>
                        <p className="encyclopedia-quote">{fig.quote}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* QUESTS TAB */}
          {activeDrawer === "quests" && (
            <>
              <div>
                <div className="section-heading">본편 메인 퀘스트 (4장)</div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {chapter.quests
                    .filter((q) => q.type === "main")
                    .map((q) => {
                      const done = completedQuestIds.includes(q.id);
                      const locked = !done && currentAct < q.actRequired;
                      const active = !done && currentAct === q.actRequired;

                      return (
                        <div
                          key={q.id}
                          className={`list-card ${done ? "completed" : ""}`}
                        >
                          <div className="list-card-top">
                            <strong style={{ fontSize: "14.5px" }}>
                              {q.title}
                            </strong>
                            <span
                              className={`badge-status ${
                                done ? "done" : active ? "active" : "locked"
                              }`}
                            >
                              {done
                                ? "완료"
                                : active
                                  ? "진행 중"
                                  : `제${q.actRequired}장 해금`}
                            </span>
                          </div>
                          <p
                            style={{
                              fontSize: "13px",
                              color: "var(--hanji-soft)",
                              lineHeight: 1.55,
                            }}
                          >
                            {q.description}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              fontSize: "12px",
                              color: "var(--hanji-muted)",
                              marginTop: "2px",
                            }}
                          >
                            <span>보상: {q.rewardSummary}</span>
                            {!locked && !done && (
                              <button
                                type="button"
                                className="quest-action-link"
                                onClick={() => {
                                  useGameStore.getState().triggerMissionFx({
                                    kind: "mission-start",
                                    title: q.title,
                                    subtitle: `${q.targetLabel}로 이동합니다`,
                                    stampText: "임무",
                                    accentColor: chapter.themeColor,
                                    statDeltas: [],
                                  });
                                  teleportPlayer([
                                    q.targetPosition[0],
                                    q.targetPosition[1],
                                    q.targetPosition[2] + 2.0,
                                  ]);
                                }}
                              >
                                <Compass size={13} />
                                {q.targetLabel}로 이동
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div>
                <div className="section-heading">탐색 서브 퀘스트 (3종)</div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {chapter.quests
                    .filter((q) => q.type === "side")
                    .map((q) => {
                      const done = completedQuestIds.includes(q.id);
                      return (
                        <div
                          key={q.id}
                          className={`list-card ${done ? "completed" : ""}`}
                        >
                          <div className="list-card-top">
                            <strong style={{ fontSize: "14.5px" }}>
                              {q.title}
                            </strong>
                            <span
                              className={`badge-status ${done ? "done" : "active"}`}
                            >
                              {done ? "완료" : "탐색 가능"}
                            </span>
                          </div>
                          <p
                            style={{
                              fontSize: "13px",
                              color: "var(--hanji-soft)",
                              lineHeight: 1.55,
                            }}
                          >
                            {q.description}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              fontSize: "12px",
                              color: "var(--hanji-muted)",
                            }}
                          >
                            <span>보상: {q.rewardSummary}</span>
                            {!done && (
                              <button
                                type="button"
                                className="quest-action-link"
                                onClick={() =>
                                  teleportPlayer([
                                    q.targetPosition[0],
                                    q.targetPosition[1],
                                    q.targetPosition[2] + 1.8,
                                  ])
                                }
                              >
                                <Compass size={13} />
                                위치로 이동
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </>
          )}

          {/* CHRONICLE TAB */}
          {activeDrawer === "chronicle" && (
            <>
              <div className="list-card">
                <div className="list-card-top">
                  <strong style={{ color: "var(--royal-gold)" }}>
                    역사 분기 성향 지수:{" "}
                    {historyAlignment >= 0
                      ? `+${historyAlignment}`
                      : historyAlignment}
                  </strong>
                  <span className="badge-status active">
                    {historyAlignment >= 25
                      ? "정사(正史) 계승"
                      : historyAlignment <= -5
                        ? "개혁·강권 분기"
                        : "균형 절충 분기"}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: "13px",
                    color: "var(--hanji-muted)",
                    lineHeight: 1.6,
                  }}
                >
                  각 장의 결단이 {chapter.heroName} 실록에 기록되며, 제4장 완료
                  시 멀티 엔딩과 실록 등급(S/A/B/C)에 직접 반영됩니다.
                </p>
              </div>

              {chronicle.length === 0 ? (
                <div
                  className="list-card"
                  style={{ textAlign: "center", padding: "28px" }}
                >
                  <p style={{ fontSize: "14px", color: "var(--hanji-muted)" }}>
                    아직 실록에 기록된 결단이 없습니다. 첫 번째 목표 인물을
                    찾아가 대화를 시작해 보세요.
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {chronicle.map((entry) => (
                    <div key={entry.sceneId} className="list-card completed">
                      <div className="list-card-top">
                        <strong
                          style={{
                            fontFamily: "var(--font-serif)",
                            fontSize: "15px",
                          }}
                        >
                          {entry.sceneTitle}
                        </strong>
                        <span
                          style={{ fontSize: "12px", color: "var(--royal-gold)" }}
                        >
                          {entry.yearLabel}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#8fe0cf",
                          fontWeight: 600,
                        }}
                      >
                        선택: {entry.choiceLabel}
                      </div>
                      <p
                        style={{
                          fontSize: "13px",
                          color: "var(--hanji-soft)",
                          lineHeight: 1.6,
                        }}
                      >
                        “{entry.chronicleEntry}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* STORAGE & JSON BACKUP TAB */}
          {activeDrawer === "storage" && (
            <>
              <div className="list-card">
                <div className="list-card-top">
                  <strong>
                    브라우저 자동 저장 (IndexedDB · {chapter.heroName})
                  </strong>
                  <span className="badge-status done">활성</span>
                </div>
                <p
                  style={{
                    fontSize: "13px",
                    color: "var(--hanji-muted)",
                    lineHeight: 1.6,
                  }}
                >
                  세종대왕·이순신·정조대왕 각 챕터는 브라우저 IndexedDB에
                  독립 슬롯으로 자동 저장됩니다. 마지막 저장 시각:{" "}
                  {lastSavedAt
                    ? new Date(lastSavedAt).toLocaleString("ko-KR")
                    : "저장 대기 중"}
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginTop: "6px",
                  }}
                >
                  <button
                    id="btn-manual-save"
                    type="button"
                    className="btn-secondary"
                    onClick={() => void handleManualSave()}
                  >
                    <Save size={15} />
                    지금 즉시 저장
                  </button>
                  <button
                    id="btn-download-json"
                    type="button"
                    className="btn-primary"
                    style={{ padding: "10px 18px", fontSize: "13.5px" }}
                    onClick={handleDownloadJson}
                  >
                    <Download size={15} />
                    JSON 백업 다운로드
                  </button>
                  <button
                    id="btn-upload-json"
                    type="button"
                    className="btn-secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    JSON 백업 복원
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    style={{ display: "none" }}
                    onChange={(e) => void handleUploadJson(e)}
                  />
                </div>
              </div>

              <div className="list-card">
                <div className="list-card-top">
                  <strong>커스텀 GLB 3D 캐릭터 실시간 교체</strong>
                  <span className="badge-status active">즉시 미리보기</span>
                </div>
                <p
                  style={{
                    fontSize: "12.5px",
                    color: "var(--hanji-muted)",
                    lineHeight: 1.6,
                  }}
                >
                  외부에서 다운로드한 <code>.glb</code> 인체 모델을 선택하면
                  현재 플레이어 캐릭터에 즉시 적용됩니다.
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginTop: "4px",
                  }}
                >
                  <label className="btn-secondary" style={{ cursor: "pointer" }}>
                    <Upload size={14} />
                    커스텀 GLB 모델 불러오기
                    <input
                      type="file"
                      accept=".glb,.gltf"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const blobUrl = URL.createObjectURL(file);
                        useGameStore
                          .getState()
                          .setCustomGlbUrl("sejong", blobUrl);
                        pushToast(`커스텀 GLB 적용됨: ${file.name}`);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      useGameStore.getState().setCustomGlbUrl("sejong", null);
                      pushToast("기본 사실적 3D 캐릭터 모델로 복원했습니다.");
                    }}
                  >
                    기본 모델 복원
                  </button>
                </div>
              </div>

              <div
                className="list-card"
                style={{ borderColor: "rgba(185,58,46,0.4)" }}
              >
                <strong style={{ color: "#f4a49c" }}>
                  현재 챕터 진행 초기화
                </strong>
                <p style={{ fontSize: "12.5px", color: "var(--hanji-muted)" }}>
                  {chapter.heroName} 챕터의 진행도와 저장 데이터를 초기화합니다.
                </p>
                <div>
                  <button
                    id="btn-reset-progress"
                    type="button"
                    className="btn-ghost"
                    style={{
                      color: "#f4a49c",
                      borderColor: "rgba(185,58,46,0.45)",
                    }}
                    onClick={() => void resetAllProgress()}
                  >
                    <RotateCcw size={14} />
                    처음부터 다시 시작
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ENDING EVALUATION TAB */}
          {activeDrawer === "ending" && (
            <>
              <div
                className="ending-banner"
                style={{
                  backgroundImage: `linear-gradient(135deg, rgba(185, 58, 46, 0.32), rgba(20, 17, 15, 0.92)), url("${assetUrl("/images/gyeongbokgung-title.jpg")}")`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div className="dialogue-portrait-frame" style={{ width: "80px", height: "80px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetUrl(chapter.heroPortrait)}
                      alt={chapter.heroName}
                      className="dialogue-portrait-img"
                    />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "11.5px",
                        color: "var(--royal-gold)",
                        letterSpacing: "0.08em",
                        marginBottom: "4px",
                      }}
                    >
                      {ending.historyBranch} · 종합 점수 {ending.totalScore}점
                    </div>
                    <h3 className="ending-title">{ending.title}</h3>
                    <div className="ending-subtitle">{ending.subtitle}</div>
                  </div>
                </div>
                <div className="ending-rank-stamp">
                  <span className="ending-rank-letter">{ending.rank}</span>
                  <span className="ending-rank-caption">실록 등급</span>
                </div>
              </div>

              <div className="list-card">
                <p
                  style={{
                    fontSize: "14.5px",
                    lineHeight: 1.75,
                    color: "var(--hanji-light)",
                  }}
                >
                  {ending.summary}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "14px",
                    color: "var(--royal-gold)",
                    marginTop: "6px",
                    lineHeight: 1.65,
                  }}
                >
                  {ending.verdictQuote}
                </p>
              </div>

              {/* 2026 Butterfly-Effect Modern Korea Newspaper */}
              <div className="butterfly-paper-card">
                <div className="butterfly-paper-masthead">
                  <span>🦋 {butterflyReport.paperEdition}</span>
                  <span className="butterfly-divergence-pill">
                    {butterflyReport.timelineLabel} · 변곡{" "}
                    {butterflyReport.divergencePercent}%
                  </span>
                </div>
                <h4 className="butterfly-headline">
                  {butterflyReport.headline2026}
                </h4>
                <div className="butterfly-subhead">
                  {butterflyReport.subhead2026}
                </div>
                <p className="butterfly-article">
                  {butterflyReport.article2026}
                </p>
                <div className="butterfly-citation-box">
                  <strong>실제 정사 사료 ({butterflyReport.realHistoryCitation})</strong>
                  <p>{butterflyReport.realHistorySummary}</p>
                </div>
              </div>

              <div className="list-card">
                <div className="section-heading">최종 지표</div>
                <div className="stats-grid">
                  {(Object.keys(STAT_CLASSES) as (keyof KingdomStats)[]).map(
                    (key) => (
                      <div key={key} className="stat-item">
                        <div className="stat-label-row">
                          <span>{chapter.statLabels[key]}</span>
                          <span className="stat-value">{stats[key]} / 100</span>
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
              </div>

              {chronicle.length > 0 && (
                <div className="list-card">
                  <div className="section-heading">
                    선택한 역사의 발자취 ({chronicle.length}장)
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {chronicle.map((c) => (
                      <div
                        key={c.sceneId}
                        style={{
                          fontSize: "12.5px",
                          color: "var(--hanji-soft)",
                          lineHeight: 1.55,
                          borderLeft: "2px solid var(--royal-gold)",
                          paddingLeft: "10px",
                        }}
                      >
                        <strong style={{ color: "var(--royal-gold)" }}>
                          {c.yearLabel}
                        </strong>{" "}
                        — {c.chronicleEntry}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="modal-footer" style={{ flexWrap: "wrap" }}>
          {activeDrawer === "ending" ? (
            <>
              <button
                id="btn-download-certificate-png"
                type="button"
                className="btn-primary"
                style={{ padding: "9px 15px", fontSize: "13px" }}
                onClick={() => void handleDownloadCertificate()}
              >
                <ImageDown size={15} />
                옥새 인증서 PNG 저장
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveDrawer("arcade")}
              >
                <Trophy size={15} />
                업적 · 미니게임
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveDrawer("heroes")}
              >
                다른 위인 플레이
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleDownloadJson}
              >
                <Download size={15} />
                실록 JSON
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveDrawer("none")}
              >
                자유 탐색 계속
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveDrawer("none")}
            >
              닫기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
