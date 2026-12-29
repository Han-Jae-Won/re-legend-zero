"use client";

import React, { useState } from "react";
import { Gamepad2, Play, RotateCcw, Sparkles, X } from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import { assetUrl } from "@/lib/assetUrl";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";
import type { HeroId } from "@/types/game";

interface QuizOption {
  label: string;
  sub: string;
  weights: Partial<Record<HeroId, number>>;
}

interface QuizQuestion {
  id: number;
  kicker: string;
  prompt: string;
  options: QuizOption[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    kicker: "Q1 · 시간의 균열 앞에서의 첫 선택",
    prompt: "위기에 빠진 나라로 회귀한 첫날, 가장 먼저 손대고 싶은 일은?",
    options: [
      {
        label: "백성이 쉽게 배우고 쓸 새로운 지식·기술 체계를 만든다",
        sub: "근본적인 문화와 과학 혁신으로 시대를 바꾼다",
        weights: { sejong: 3, jeongjo: 2 },
      },
      {
        label: "지형과 병력을 분석해 완벽한 필승 방어 전략을 짠다",
        sub: "단 한 명의 손실도 줄이는 치밀한 전술 준비",
        weights: { yisunsin: 3, gwanggaeto: 1 },
      },
      {
        label: "기득권의 벽을 깨고 실력 있는 인재와 신도시를 세운다",
        sub: "과감한 제도 개혁과 공정한 사회 설계",
        weights: { jeongjo: 3, sejong: 1 },
      },
      {
        label: "직접 선두에 서서 사람들을 결집해 역사의 물줄기를 뒤집는다",
        sub: "두려움 없는 돌파력과 행동하는 용기",
        weights: { gwanggaeto: 3, yugwansun: 3 },
      },
    ],
  },
  {
    id: 2,
    kicker: "Q2 · 거센 반대와 압박에 맞서는 법",
    prompt: "당신의 신념에 모두가 불가능하다며 반대할 때, 당신의 태도는?",
    options: [
      {
        label: "끝까지 토론하고 증거로 설득해 모두가 납득하게 만든다",
        sub: "인내와 논리, 포용의 리더십",
        weights: { sejong: 3, jeongjo: 2 },
      },
      {
        label: "묵묵히 기록하고 준비해 실전 결과로 증명한다",
        sub: "말보다 행동, 흔들리지 않는 절제와 책임감",
        weights: { yisunsin: 3, jeongjo: 1 },
      },
      {
        label: "압도적인 기세와 추진력으로 장애물을 정면 돌파한다",
        sub: "광활한 비전과 결단력 있는 패기",
        weights: { gwanggaeto: 3, yisunsin: 1 },
      },
      {
        label: "어떤 억압 앞에서도 진실과 자유의 목소리를 굽히지 않는다",
        sub: "불의에 맞서는 순수하고 단단한 신념",
        weights: { yugwansun: 4, sejong: 1 },
      },
    ],
  },
  {
    id: 3,
    kicker: "Q3 · 가장 가슴 뛰는 플레이 스타일",
    prompt: "게임 속에서 가장 짜릿한 순간은 언제인가요?",
    options: [
      {
        label: "복잡한 퍼즐과 지식을 조합해 새로운 발명을 완성할 때",
        sub: "창조적 두뇌 플레이 & 훈민정음·천문 과학",
        weights: { sejong: 3, jeongjo: 2 },
      },
      {
        label: "거센 파도 위에서 적의 허점을 찔러 화포로 일격에 격침할 때",
        sub: "전략적 슈팅 액션 & 한산도 학익진",
        weights: { yisunsin: 4 },
      },
      {
        label: "정밀한 타이밍과 공정한 설계로 거대한 성곽을 쌓아 올릴 때",
        sub: "정교한 타이밍 액션 & 수원 화성 거중기",
        weights: { jeongjo: 4 },
      },
      {
        label: "전장을 가르며 돌격하거나 모두의 함성을 하나로 모을 때",
        sub: "스피드 러너 & 리듬 웨이브의 카타르시스",
        weights: { gwanggaeto: 3, yugwansun: 3 },
      },
    ],
  },
  {
    id: 4,
    kicker: "Q4 · 2026년 역사 실록에 남기고 싶은 단 한 줄",
    prompt: "후대의 사람들이 당신의 회귀를 어떻게 기억하길 바라나요?",
    options: [
      {
        label: "「가장 낮은 백성까지 빛을 누리게 한 따뜻한 성군」",
        sub: "언어와 과학으로 천 년을 비춘 지도자",
        weights: { sejong: 4 },
      },
      {
        label: "「절체절명의 위기에서 끝내 나라를 지켜낸 불패의 수호신」",
        sub: "신에게는 아직 열두 척의 배가 있사옵니다",
        weights: { yisunsin: 4 },
      },
      {
        label: "「실학과 개혁으로 시대의 벽을 허문 선구자」",
        sub: "공정과 지성으로 새 시대를 연 개혁가",
        weights: { jeongjo: 4 },
      },
      {
        label: "「대륙을 호령한 기상, 혹은 자유를 외친 영원한 불꽃」",
        sub: "한계를 뛰어넘은 개척자 · 독립의 상징",
        weights: { gwanggaeto: 3, yugwansun: 3 },
      },
    ],
  },
];

const HERO_PROFILES: Record<
  HeroId,
  { archetype: string; traits: string[]; quote: string }
> = {
  sejong: {
    archetype: "백성을 품는 창조의 성군",
    traits: ["지식 혁신가", "따뜻한 포용력", "과학적 통찰"],
    quote: "“백성이 제 뜻을 쉬이 펴는 세상, 그것이 내가 여는 새 시대다.”",
  },
  yisunsin: {
    archetype: "불패의 전략 지휘관",
    traits: ["치밀한 전술가", "강철 같은 책임감", "위기 돌파력"],
    quote: "“죽고자 하면 살 것이요, 끝까지 바다를 지켜낼 것이다.”",
  },
  jeongjo: {
    archetype: "시대를 앞서간 실학 개혁가",
    traits: ["공정한 설계자", "지성적 추진력", "미래 지향적 비전"],
    quote: "“낡은 특권을 걷어내고, 실학과 공정으로 새 도시를 세우겠다.”",
  },
  gwanggaeto: {
    archetype: "대륙을 호령하는 영락의 패왕",
    traits: ["압도적 돌파력", "광활한 스케일", "선봉 리더십"],
    quote: "“주저하지 마라. 영락의 깃발 아래 천하의 길을 열겠다!”",
  },
  yugwansun: {
    archetype: "꺼지지 않는 자유의 불꽃",
    traits: ["불굴의 용기", "사람을 모으는 연대", "순수한 신념"],
    quote: "“작은 태극기 하나가 만 사람의 함성이 되어 시대를 깨울 것입니다!”",
  },
};

export function HeroQuizModal() {
  const activeDrawer = useGameStore((s) => s.activeDrawer);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);
  const selectHeroChapter = useGameStore((s) => s.selectHeroChapter);
  const openMiniGame = useGameStore((s) => s.openMiniGame);

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<HeroId, number>>({
    sejong: 0,
    yisunsin: 0,
    jeongjo: 0,
    gwanggaeto: 0,
    yugwansun: 0,
  });

  if (activeDrawer !== "quiz") return null;

  const isDone = step >= QUIZ_QUESTIONS.length;
  const currentQ = QUIZ_QUESTIONS[step];

  const handleSelectOption = (option: QuizOption) => {
    soundEngine.unlock();
    soundEngine.playHit();
    setScores((prev) => {
      const next = { ...prev };
      (Object.entries(option.weights) as [HeroId, number][]).forEach(
        ([heroId, w]) => {
          next[heroId] = (next[heroId] ?? 0) + w;
        }
      );
      return next;
    });
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= QUIZ_QUESTIONS.length) {
      soundEngine.playMissionBurst();
    }
  };

  const resetQuiz = () => {
    soundEngine.playClick();
    setStep(0);
    setScores({
      sejong: 0,
      yisunsin: 0,
      jeongjo: 0,
      gwanggaeto: 0,
      yugwansun: 0,
    });
  };

  // Determine top matched hero
  const sortedHeroes = (Object.entries(scores) as [HeroId, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const matchedHeroId: HeroId = sortedHeroes[0]?.[0] ?? "sejong";
  const topScore = sortedHeroes[0]?.[1] ?? 10;
  const matchPercent = Math.min(98, Math.max(84, 78 + topScore * 2));
  const matchedChapter = getHeroChapter(matchedHeroId);
  const profile = HERO_PROFILES[matchedHeroId];

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="나와 닮은 역사 위인 성향 테스트"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveDrawer("none");
      }}
    >
      <div className="royal-panel-strong modal-card" style={{ maxWidth: "600px" }}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={18} />
            나의 회귀 위인 성향 테스트
          </h2>
          <button
            id="btn-close-quiz"
            type="button"
            className="btn-ghost"
            aria-label="테스트 닫기"
            onClick={() => setActiveDrawer("none")}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!isDone && currentQ ? (
            <div className="quiz-stage">
              <div className="quiz-progress-row">
                <span className="section-heading" style={{ marginBottom: 0 }}>
                  {currentQ.kicker}
                </span>
                <span style={{ fontSize: "12px", color: "var(--royal-gold)" }}>
                  {step + 1} / {QUIZ_QUESTIONS.length}
                </span>
              </div>
              <div className="minigame-timer-bar">
                <div
                  className="minigame-timer-fill"
                  style={{
                    width: `${((step + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              <h3 className="quiz-question-title">{currentQ.prompt}</h3>

              <div className="choices-list">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={idx}
                    id={`btn-quiz-opt-${idx}`}
                    type="button"
                    className="choice-card"
                    onClick={() => handleSelectOption(opt)}
                  >
                    <div className="choice-title">{opt.label}</div>
                    <div className="choice-sub">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="quiz-result-stage">
              <div className="quiz-match-badge">
                운명의 회귀 위인 · 싱크로율 {matchPercent}%
              </div>

              <div className="quiz-result-portrait">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetUrl(matchedChapter.heroPortrait)}
                  alt={matchedChapter.heroName}
                />
              </div>

              <div>
                <div style={{ fontSize: "12px", color: "var(--royal-gold)", fontWeight: 700 }}>
                  {profile.archetype}
                </div>
                <h3 className="ending-title" style={{ marginTop: "3px" }}>
                  {matchedChapter.heroName}
                </h3>
                <div style={{ fontSize: "12.5px", color: "var(--hanji-muted)" }}>
                  {matchedChapter.eraLabel} · {matchedChapter.locationLabel}
                </div>
              </div>

              <div className="quiz-traits-row">
                {profile.traits.map((t) => (
                  <span key={t} className="quiz-trait-pill">
                    #{t}
                  </span>
                ))}
              </div>

              <p className="quiz-result-quote">{profile.quote}</p>
              <p className="minigame-ready-desc" style={{ fontSize: "13px" }}>
                {matchedChapter.summary}
              </p>

              <div className="quiz-result-actions">
                <button
                  id="btn-quiz-enter-hero"
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    soundEngine.unlock();
                    void selectHeroChapter(matchedHeroId, { startPlaying: true });
                  }}
                >
                  <Play size={15} />
                  이 위인으로 즉시 회귀하기
                </button>
                <button
                  id="btn-quiz-play-minigame"
                  type="button"
                  className="btn-secondary"
                  onClick={() => openMiniGame(matchedHeroId)}
                >
                  <Gamepad2 size={15} />
                  시그니처 미니게임 체험
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={resetQuiz}
                >
                  <RotateCcw size={14} />
                  다시 테스트
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
