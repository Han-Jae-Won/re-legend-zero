"use client";

import React, { useRef } from "react";
import {
  BookOpen,
  Box,
  Film,
  Gamepad2,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { getHeroChapter, HERO_LIST } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { soundEngine } from "@/lib/audio/soundEngine";
import { parseAndValidateSaveJson } from "@/lib/storage/jsonBackup";
import { useGameStore } from "@/store/gameStore";

export function TitleScreen() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const savedHeroSummary = useGameStore((s) => s.savedHeroSummary);
  const showIntro = useGameStore((s) => s.showIntro);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const hasSavedData = useGameStore((s) => s.hasSavedData);
  const isHydrated = useGameStore((s) => s.isHydrated);
  const currentAct = useGameStore((s) => s.currentAct);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);

  const selectHeroChapter = useGameStore((s) => s.selectHeroChapter);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const replayIntro = useGameStore((s) => s.replayIntro);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);
  const importSavePayload = useGameStore((s) => s.importSavePayload);
  const pushToast = useGameStore((s) => s.pushToast);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (showIntro || hasStarted) return null;

  const activeChapter = getHeroChapter(selectedHeroId);
  const formattedSavedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleString("ko-KR", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleJsonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = parseAndValidateSaveJson(text);
      await importSavePayload(payload);
    } catch (err) {
      pushToast(
        err instanceof Error
          ? err.message
          : "저장 파일을 불러오지 못했습니다."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <section className="title-overlay" aria-label="RE:LEGEND ZERO 메인 페이지">
      <div
        className="title-backdrop"
        style={{
          backgroundImage: `url("${assetUrl("/images/gyeongbokgung-title.jpg")}")`,
        }}
      />
      <div className="title-vignette" />

      <div className="title-content title-content-wide">
        <div className="title-seal-row">
          <span className="title-seal-line" />
          <span>KOREAN GREAT FIGURES · 5대 위인 3D 역사 RPG</span>
          <span className="title-seal-line" />
        </div>

        <div>
          <h1 className="title-heading">RE:LEGEND ZERO</h1>
          <p className="title-chapter">{activeChapter.chapterTitle}</p>
        </div>

        {/* 5 Playable Great Figures Compact Selector Strip */}
        <div
          className="hero-selector-strip"
          role="radiogroup"
          aria-label="플레이할 위인 선택"
        >
          {HERO_LIST.map((hero) => {
            const isSelected = hero.id === selectedHeroId;
            const savedInfo = savedHeroSummary[hero.id];
            return (
              <button
                key={hero.id}
                id={`btn-select-hero-${hero.id}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`hero-strip-card ${isSelected ? "selected" : ""}`}
                onClick={() => void selectHeroChapter(hero.id)}
              >
                <div className="hero-strip-portrait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(hero.heroPortrait)} alt={hero.heroName} />
                </div>
                <div className="hero-strip-name">
                  {hero.heroName.replace(/\s*\([^)]*\)/, "")}
                </div>
                <div className="hero-strip-era">
                  {hero.eraLabel.split(" · ")[1]?.trim() ?? hero.eraLabel}
                </div>
                {savedInfo && (
                  <span className="hero-strip-dot" title="저장 기록 있음" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Hero Spotlight Banner */}
        <div className="hero-spotlight-box">
          <div className="hero-spotlight-avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl(activeChapter.heroPortrait)}
              alt={activeChapter.heroName}
            />
          </div>
          <div className="hero-spotlight-copy">
            <div className="hero-spotlight-meta">
              <span>{activeChapter.eraLabel}</span>
              <span>·</span>
              <span>{activeChapter.locationLabel}</span>
            </div>
            <p className="hero-spotlight-desc">{activeChapter.summary}</p>
          </div>
        </div>

        <div className="title-actions">
          {isHydrated && hasSavedData && (
            <button
              id="btn-continue-game"
              type="button"
              className="btn-primary"
              onClick={() => {
                soundEngine.unlock();
                continueGame();
              }}
            >
              <Play size={16} />
              이어하기 (
              {currentAct >= 5 ? "엔딩 완료" : `제${currentAct}장`}
              {formattedSavedTime ? ` · ${formattedSavedTime}` : ""})
            </button>
          )}

          <button
            id="btn-start-new-game"
            type="button"
            className={hasSavedData ? "btn-secondary" : "btn-primary"}
            onClick={() => {
              soundEngine.unlock();
              void startNewGame();
            }}
          >
            {hasSavedData ? <RotateCcw size={15} /> : <BookOpen size={16} />}
            {hasSavedData
              ? "새 여정 시작"
              : `${activeChapter.heroName.replace(/\s*\([^)]*\)/, "")} 챕터 입장`}
          </button>

          <button
            id="btn-title-quiz"
            type="button"
            className="btn-secondary"
            style={{
              borderColor: "rgba(143, 224, 207, 0.45)",
              color: "#a8f0e0",
            }}
            onClick={() => {
              soundEngine.unlock();
              setActiveDrawer("quiz");
            }}
          >
            <Sparkles size={15} />
            나의 위인 찾기
          </button>

          <button
            id="btn-title-arcade"
            type="button"
            className="btn-secondary"
            style={{
              borderColor: "rgba(255, 184, 108, 0.48)",
              color: "#ffd199",
            }}
            onClick={() => {
              soundEngine.unlock();
              setActiveDrawer("arcade");
            }}
          >
            <Gamepad2 size={15} />
            미니게임 · 업적
          </button>

          <button
            id="btn-title-relic3d"
            type="button"
            className="btn-secondary"
            onClick={() => {
              soundEngine.unlock();
              setActiveDrawer("relic3d");
            }}
          >
            <Box size={15} />
            3D 유물실
          </button>

          <button
            id="btn-replay-intro"
            type="button"
            className="btn-secondary"
            onClick={() => {
              soundEngine.unlock();
              replayIntro();
            }}
          >
            <Film size={15} />
            인트로 영상
          </button>

          <button
            id="btn-title-import-json"
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            JSON 복원
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={(e) => void handleJsonUpload(e)}
          />
        </div>

        <div className="title-controls-strip">
          <span>
            <span className="kbd">5개 고유 3D 배경</span> 경복궁·남해 바다·수원 화성·고구려 설원·아우내 벚꽃 장터
          </span>
          <span>
            <span className="kbd">자동 저장</span> 위인별 IndexedDB + JSON 백업
          </span>
        </div>
      </div>
    </section>
  );
}
