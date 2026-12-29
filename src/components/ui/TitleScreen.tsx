"use client";

import React, { useRef } from "react";
import {
  BookOpen,
  Box,
  Film,
  Gamepad2,
  Globe,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { getHeroChapter, HERO_LIST } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { soundEngine } from "@/lib/audio/soundEngine";
import { HERO_EN_META, UI_COPY } from "@/lib/i18n";
import { parseAndValidateSaveJson } from "@/lib/storage/jsonBackup";
import { useGameStore } from "@/store/gameStore";
import { LivingHeroPortrait } from "./LivingHeroPortrait";

export function TitleScreen() {
  const locale = useGameStore((s) => s.locale);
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
  const toggleLocale = useGameStore((s) => s.toggleLocale);
  const importSavePayload = useGameStore((s) => s.importSavePayload);
  const pushToast = useGameStore((s) => s.pushToast);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (showIntro || hasStarted) return null;

  const t = UI_COPY[locale];
  const activeChapter = getHeroChapter(selectedHeroId);
  const activeEn = HERO_EN_META[selectedHeroId];
  const formattedSavedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleString(locale === "en" ? "en-US" : "ko-KR", {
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
        <div className="title-top-bar">
          <div className="title-seal-row" style={{ flex: 1 }}>
            <span className="title-seal-line" />
            <span>{t.kicker}</span>
            <span className="title-seal-line" />
          </div>
          <button
            id="btn-title-toggle-locale"
            type="button"
            className="intro-pill-btn locale-pill-btn"
            aria-label="언어 전환 (한국어 / English)"
            onClick={toggleLocale}
          >
            <Globe size={13} />
            {locale === "ko" ? "EN" : "한국어"}
          </button>
        </div>

        <div>
          <h1 className="title-heading">RE:LEGEND ZERO</h1>
          <p className="title-chapter">
            {locale === "en" ? activeEn.chapterTitle : activeChapter.chapterTitle}
          </p>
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
            const enHero = HERO_EN_META[hero.id];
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
                  <LivingHeroPortrait
                    src={hero.heroPortrait}
                    alt={hero.heroName}
                    heroId={hero.id}
                    variant="strip"
                    isActive={isSelected}
                  />
                </div>
                <div className="hero-strip-name">
                  {locale === "en"
                    ? enHero.shortName
                    : hero.heroName.replace(/\s*\([^)]*\)/, "")}
                </div>
                <div className="hero-strip-era">
                  {locale === "en"
                    ? enHero.era.split(" · ")[1] ?? enHero.era
                    : hero.eraLabel.split(" · ")[1]?.trim() ?? hero.eraLabel}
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
            <LivingHeroPortrait
              src={activeChapter.heroPortrait}
              alt={activeChapter.heroName}
              heroId={selectedHeroId}
              variant="spotlight"
              isActive
            />
          </div>
          <div className="hero-spotlight-copy">
            <div className="hero-spotlight-meta">
              <span>{locale === "en" ? activeEn.era : activeChapter.eraLabel}</span>
              <span>·</span>
              <span>
                {locale === "en" ? activeEn.location : activeChapter.locationLabel}
              </span>
            </div>
            <p className="hero-spotlight-desc">
              {locale === "en" ? activeEn.summary : activeChapter.summary}
            </p>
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
              {t.continueBtn} (
              {currentAct >= 5
                ? locale === "en"
                  ? "Cleared"
                  : "엔딩 완료"
                : locale === "en"
                  ? `Act ${currentAct}`
                  : `제${currentAct}장`}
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
              ? t.newJourney
              : locale === "en"
                ? `${activeEn.shortName} · ${t.enterChapterSuffix}`
                : `${activeChapter.heroName.replace(/\s*\([^)]*\)/, "")} ${t.enterChapterSuffix}`}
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
            {t.findHero}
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
            {t.arcadeBtn}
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
            {t.relic3dBtn}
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
            {t.introBtn}
          </button>

          <button
            id="btn-title-import-json"
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            {t.importJson}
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
            <span className="kbd">{t.featureBiomes}</span> {t.featureBiomesSub}
          </span>
          <span>
            <span className="kbd">{t.featureSave}</span> {t.featureSaveSub}
          </span>
        </div>
      </div>
    </section>
  );
}
