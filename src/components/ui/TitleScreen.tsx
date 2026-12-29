"use client";

import React, { useRef } from "react";
import { BookOpen, Play, RotateCcw, Upload } from "lucide-react";
import { getHeroChapter, HERO_LIST } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { parseAndValidateSaveJson } from "@/lib/storage/jsonBackup";
import { useGameStore } from "@/store/gameStore";

export function TitleScreen() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const savedHeroSummary = useGameStore((s) => s.savedHeroSummary);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const hasSavedData = useGameStore((s) => s.hasSavedData);
  const isHydrated = useGameStore((s) => s.isHydrated);
  const currentAct = useGameStore((s) => s.currentAct);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);

  const selectHeroChapter = useGameStore((s) => s.selectHeroChapter);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const importSavePayload = useGameStore((s) => s.importSavePayload);
  const pushToast = useGameStore((s) => s.pushToast);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (hasStarted) return null;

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
    <section className="title-overlay" aria-label="RE:LEGEND ZERO 타이틀 화면">
      <div
        className="title-backdrop"
        style={{
          backgroundImage: `url("${assetUrl("/images/gyeongbokgung-title.jpg")}")`,
        }}
      />
      <div className="title-vignette" />

      <div className="title-content" style={{ maxWidth: "880px" }}>
        <div className="title-seal-row">
          <span className="title-seal-line" />
          <span>JOSEON GREAT FIGURES · INTERACTIVE 3D CHRONICLE</span>
          <span className="title-seal-line" />
        </div>

        <div>
          <h1 className="title-heading">RE:LEGEND ZERO</h1>
          <p className="title-chapter">{activeChapter.chapterTitle}</p>
        </div>

        {/* Playable Great Figures Selector Grid */}
        <div className="hero-selector-grid" role="radiogroup" aria-label="플레이할 위인 선택">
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
                className={`hero-select-card ${isSelected ? "selected" : ""}`}
                onClick={() => void selectHeroChapter(hero.id)}
              >
                <div className="hero-select-portrait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(hero.heroPortrait)} alt={hero.heroName} />
                </div>
                <div className="hero-select-meta">
                  <div className="hero-select-era">{hero.eraLabel}</div>
                  <div className="hero-select-name">{hero.heroName}</div>
                  <div className="hero-select-sub">{hero.locationLabel}</div>
                  {savedInfo && (
                    <span className="hero-saved-pill">
                      {savedInfo.currentAct >= 5
                        ? "엔딩 완료"
                        : `제${savedInfo.currentAct}장 저장됨`}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="title-desc">{activeChapter.summary}</p>

        <div className="title-actions">
          {isHydrated && hasSavedData && (
            <button
              id="btn-continue-game"
              type="button"
              className="btn-primary"
              onClick={continueGame}
            >
              <Play size={17} />
              이어하기 (
              {currentAct >= 5 ? "엔딩 완료" : `제${currentAct}장`}
              {formattedSavedTime ? ` · ${formattedSavedTime}` : ""})
            </button>
          )}

          <button
            id="btn-start-new-game"
            type="button"
            className={hasSavedData ? "btn-secondary" : "btn-primary"}
            onClick={() => void startNewGame()}
          >
            {hasSavedData ? <RotateCcw size={16} /> : <BookOpen size={17} />}
            {hasSavedData
              ? `${activeChapter.heroName.split(" ")[0]} 새 여정 시작`
              : `${activeChapter.heroName.split(" ")[0]} 챕터 시작하기`}
          </button>

          <button
            id="btn-title-import-json"
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            JSON 백업 불러오기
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
            <span className="kbd">WASD / 방향키</span> 이동
          </span>
          <span>
            <span className="kbd">마우스 드래그</span> 시점 회전
          </span>
          <span>
            <span className="kbd">E / Space</span> 대화 · 유물 조사
          </span>
          <span>
            <span className="kbd">3대 위인 · 11인 도감</span> 세종대왕 · 이순신 · 정조대왕
          </span>
        </div>
      </div>
    </section>
  );
}
