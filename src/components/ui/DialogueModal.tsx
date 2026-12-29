"use client";

import React, { useEffect } from "react";
import {
  ChevronRight,
  Gamepad2,
  Lock,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import {
  CHRONO_RIFTS_BY_HERO,
  GOLDEN_LEGACY_CHOICES,
} from "@/data/chronoLegacy";
import { HERO_MINIGAMES } from "@/data/contestMeta";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";
import type { KingdomStats } from "@/types/game";
import { LivingHeroPortrait } from "./LivingHeroPortrait";

function resolvePortraitPath(
  speaker: string,
  explicitPortrait?: string
): string {
  if (explicitPortrait) return explicitPortrait;
  if (speaker.includes("세종")) return "/images/portraits/sejong.jpg";
  if (speaker.includes("이순신")) return "/images/portraits/yisunsin.jpg";
  if (speaker.includes("광개토")) return "/images/portraits/gwanggaeto.jpg";
  if (speaker.includes("유관순")) return "/images/portraits/yugwansun.jpg";
  if (speaker.includes("김구")) return "/images/portraits/kimgu.svg";
  if (speaker.includes("안창호")) return "/images/portraits/ahnchangho.svg";
  if (speaker.includes("나대용")) return "/images/portraits/nadaeyong.jpg";
  if (speaker.includes("권율")) return "/images/portraits/kwonyul.jpg";
  if (speaker.includes("유성룡")) return "/images/portraits/ryuseongryong.jpg";
  if (speaker.includes("정조")) return "/images/portraits/jeongjo.jpg";
  if (speaker.includes("정약용")) return "/images/portraits/jeongyakyong.jpg";
  if (speaker.includes("박제가")) return "/images/portraits/pakjega.jpg";
  if (speaker.includes("장영실")) return "/images/portraits/jang.jpg";
  if (speaker.includes("정인지")) return "/images/portraits/jeong.jpg";
  if (speaker.includes("최만리") || speaker.includes("노론")) {
    return "/images/portraits/choi.jpg";
  }
  if (speaker.includes("김서방") || speaker.includes("석수") || speaker.includes("어부")) {
    return "/images/portraits/kim.jpg";
  }
  return "/images/portraits/sejong.jpg";
}

export function DialogueModal() {
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const inspectedRelicIds = useGameStore((s) => s.inspectedRelicIds);
  const purifiedRiftIds = useGameStore((s) => s.purifiedRiftIds);
  const unlockedLegacyIds = useGameStore((s) => s.unlockedLegacyIds);
  const miniGameRecords = useGameStore((s) => s.miniGameRecords);

  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const closeDialogue = useGameStore((s) => s.closeDialogue);
  const selectStoryChoice = useGameStore((s) => s.selectStoryChoice);
  const toggleVoiceEnabled = useGameStore((s) => s.toggleVoiceEnabled);
  const openMiniGame = useGameStore((s) => s.openMiniGame);

  const currentLine = activeDialogue
    ? activeDialogue.lines[activeDialogue.lineIndex]
    : null;

  useEffect(() => {
    if (!currentLine || !voiceEnabled || audioMuted) {
      soundEngine.stopSpeech();
      return;
    }
    soundEngine.speakKorean(currentLine.text, currentLine.speaker);
    return () => {
      soundEngine.stopSpeech();
    };
  }, [
    activeDialogue?.title,
    activeDialogue?.lineIndex,
    currentLine,
    voiceEnabled,
    audioMuted,
  ]);

  if (!activeDialogue || !currentLine) return null;

  const chapter = getHeroChapter(selectedHeroId);
  const isLastLine =
    activeDialogue.lineIndex >= activeDialogue.lines.length - 1;
  const showChoices =
    isLastLine &&
    activeDialogue.onFinishAction === "open-choices" &&
    Boolean(activeDialogue.sceneChoiceMode);

  const scene = activeDialogue.sceneChoiceMode;
  const portraitSrc = resolvePortraitPath(
    currentLine.speaker,
    currentLine.portrait
  );

  const chapterClearedRifts = CHRONO_RIFTS_BY_HERO[selectedHeroId].filter((r) =>
    purifiedRiftIds.includes(r.id)
  ).length;
  const hasMiniGameClear = Boolean(miniGameRecords[selectedHeroId]);
  const goldenUnlocked =
    Boolean(scene && scene.actNumber >= 3) &&
    (inspectedRelicIds.length >= 2 ||
      chapterClearedRifts >= 2 ||
      unlockedLegacyIds.includes("sejong") ||
      hasMiniGameClear);
  const goldenChoice = GOLDEN_LEGACY_CHOICES[selectedHeroId];
  const heroMiniGame = HERO_MINIGAMES[selectedHeroId];

  return (
    <div
      className="dialogue-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeDialogue.title}
    >
      <div className="royal-panel-strong dialogue-box">
        <div className="dialogue-top-layout">
          <div className="dialogue-portrait-frame">
            <LivingHeroPortrait
              src={portraitSrc}
              alt={currentLine.speaker}
              heroId={selectedHeroId}
              variant="dialogue"
              isActive
            />
          </div>

          <div className="dialogue-main-col">
            <div className="dialogue-speaker-row">
              <div className="speaker-badge">
                <span className="speaker-name">{currentLine.speaker}</span>
                <span className="speaker-role">{currentLine.role}</span>
              </div>
              <div className="dialogue-speaker-actions">
                <button
                  id="btn-replay-voice"
                  type="button"
                  className="btn-ghost dialogue-voice-btn"
                  title="현재 대사 음성 다시 듣기"
                  aria-label="대사 음성 다시 듣기"
                  disabled={audioMuted}
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.speakKorean(
                      currentLine.text,
                      currentLine.speaker
                    );
                  }}
                >
                  <Volume2 size={14} />
                  <span>다시 듣기</span>
                </button>
                <button
                  id="btn-dialogue-toggle-voice"
                  type="button"
                  className={`btn-ghost dialogue-voice-btn ${voiceEnabled && !audioMuted ? "active" : ""}`}
                  title={voiceEnabled ? "캐릭터 음성 끄기" : "캐릭터 음성 켜기"}
                  aria-label={voiceEnabled ? "캐릭터 음성 끄기" : "캐릭터 음성 켜기"}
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
                  <span>{voiceEnabled && !audioMuted ? "음성 ON" : "음성 OFF"}</span>
                </button>
                <button
                  id="btn-close-dialogue"
                  type="button"
                  className="btn-ghost"
                  aria-label="대화 닫기"
                  onClick={() => {
                    soundEngine.stopSpeech();
                    closeDialogue();
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <p className="dialogue-text">{currentLine.text}</p>
          </div>
        </div>

        {showChoices && scene ? (
          <div>
            <div className="dialogue-choice-header-row">
              <div className="section-heading" style={{ marginBottom: 0 }}>
                역사의 결단 — 선택을 내리십시오
              </div>
              {(scene.actNumber === 2 || scene.actNumber === 3) && (
                <button
                  id="btn-dialogue-launch-minigame"
                  type="button"
                  className="dialogue-minigame-cta"
                  onClick={() => {
                    soundEngine.stopSpeech();
                    closeDialogue();
                    openMiniGame(selectedHeroId);
                  }}
                >
                  <Gamepad2 size={14} />
                  ⚔️ 시련 직접 돌파: {heroMiniGame.title}
                </button>
              )}
            </div>

            <div className="choices-list">
              {scene.choices.map((choice, idx) => (
                <button
                  key={choice.id}
                  id={`choice-btn-${choice.id}`}
                  type="button"
                  className="choice-card"
                  onClick={() => selectStoryChoice(scene, choice)}
                >
                  <div className="choice-title">
                    {idx + 1}. {choice.label}
                  </div>
                  <div className="choice-sub">{choice.description}</div>
                  <div className="choice-effects">
                    {(
                      Object.entries(choice.effects) as [
                        keyof KingdomStats,
                        number,
                      ][]
                    ).map(([statKey, delta]) => (
                      <span
                        key={statKey}
                        className={`effect-tag ${delta >= 0 ? "pos" : "neg"}`}
                      >
                        {chapter.statLabels[statKey]}{" "}
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    ))}
                    <span className="effect-tag">
                      {choice.historyShift >= 10
                        ? "정사(正史) 계승"
                        : choice.historyShift < 0
                          ? "개혁·강권 분기"
                          : "절충 분기"}
                    </span>
                  </div>
                </button>
              ))}

              {/* Exclusive Golden Chrono-Mastery 4th Choice (Act 3-4) */}
              {scene.actNumber >= 3 && goldenUnlocked && (
                <button
                  id={`choice-btn-${goldenChoice.id}`}
                  type="button"
                  className="choice-card golden-choice"
                  onClick={() => selectStoryChoice(scene, goldenChoice)}
                >
                  <div className="choice-title" style={{ color: "#ffe596" }}>
                    <Sparkles
                      size={14}
                      style={{ display: "inline", marginRight: "6px", verticalAlign: "middle" }}
                    />
                    {goldenChoice.label}
                  </div>
                  <div className="choice-sub" style={{ color: "#f6e7c6" }}>
                    {goldenChoice.description}
                  </div>
                  <div className="choice-effects">
                    {(
                      Object.entries(goldenChoice.effects) as [
                        keyof KingdomStats,
                        number,
                      ][]
                    ).map(([statKey, delta]) => (
                      <span key={statKey} className="effect-tag pos">
                        {chapter.statLabels[statKey]} +{delta}
                      </span>
                    ))}
                    <span className="effect-tag golden-tag">★ 시공 계승 진결단</span>
                  </div>
                </button>
              )}

              {scene.actNumber >= 3 && !goldenUnlocked && (
                <div className="golden-choice-hint">
                  <Lock size={13} />
                  <span>
                    3D 유물 단서 2개 조사({inspectedRelicIds.length}/2) · 3D 균열 2개 정화(
                    {chapterClearedRifts}/2) · 미니게임 돌파 · 세종 「훈민의 눈」 중 1개 달성 시{" "}
                    <strong>★ 시공 계승 진결단</strong> 개방!
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="dialogue-footer">
            <span className="dialogue-progress">
              {activeDialogue.title} · {activeDialogue.lineIndex + 1} /{" "}
              {activeDialogue.lines.length}
            </span>
            <button
              id="btn-advance-dialogue"
              type="button"
              className="btn-primary"
              style={{ padding: "9px 18px", fontSize: "13.5px" }}
              onClick={advanceDialogue}
            >
              {isLastLine ? "대화 마치기" : "다음 대사"}
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
