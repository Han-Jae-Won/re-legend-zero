"use client";

import React from "react";
import { ChevronRight, X } from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { useGameStore } from "@/store/gameStore";
import type { KingdomStats } from "@/types/game";

function resolvePortraitPath(
  speaker: string,
  explicitPortrait?: string
): string {
  if (explicitPortrait) return explicitPortrait;
  if (speaker.includes("세종")) return "/images/portraits/sejong.jpg";
  if (speaker.includes("이순신")) return "/images/portraits/yisunsin.jpg";
  if (speaker.includes("광개토")) return "/images/portraits/gwanggaeto.svg";
  if (speaker.includes("유관순")) return "/images/portraits/yugwansun.svg";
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
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const closeDialogue = useGameStore((s) => s.closeDialogue);
  const selectStoryChoice = useGameStore((s) => s.selectStoryChoice);

  if (!activeDialogue) return null;

  const chapter = getHeroChapter(selectedHeroId);
  const currentLine = activeDialogue.lines[activeDialogue.lineIndex];
  const isLastLine =
    activeDialogue.lineIndex >= activeDialogue.lines.length - 1;
  const showChoices =
    isLastLine &&
    activeDialogue.onFinishAction === "open-choices" &&
    Boolean(activeDialogue.sceneChoiceMode);

  const scene = activeDialogue.sceneChoiceMode;
  const portraitSrc = assetUrl(
    resolvePortraitPath(currentLine.speaker, currentLine.portrait)
  );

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
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitSrc}
              alt={currentLine.speaker}
              className="dialogue-portrait-img"
            />
          </div>

          <div className="dialogue-main-col">
            <div className="dialogue-speaker-row">
              <div className="speaker-badge">
                <span className="speaker-name">{currentLine.speaker}</span>
                <span className="speaker-role">{currentLine.role}</span>
              </div>
              <button
                id="btn-close-dialogue"
                type="button"
                className="btn-ghost"
                aria-label="대화 닫기"
                onClick={closeDialogue}
              >
                <X size={15} />
              </button>
            </div>

            <p className="dialogue-text">{currentLine.text}</p>
          </div>
        </div>

        {showChoices && scene ? (
          <div>
            <div className="section-heading" style={{ marginTop: "4px" }}>
              역사의 결단 — 선택을 내리십시오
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
