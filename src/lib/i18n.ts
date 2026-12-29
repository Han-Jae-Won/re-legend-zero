import type { HeroId } from "@/types/game";

export type Locale = "ko" | "en";

export const HERO_EN_META: Record<
  HeroId,
  {
    name: string;
    shortName: string;
    era: string;
    location: string;
    chapterTitle: string;
    summary: string;
    miniGameTitle: string;
    miniGameGenre: string;
  }
> = {
  sejong: {
    name: "King Sejong the Great",
    shortName: "Sejong",
    era: "Joseon · 1430–1446",
    location: "Gyeongbokgung Palace",
    chapterTitle: "Chapter 1 · King Sejong & The Creation of Hangul",
    summary:
      "Regress into King Sejong at Gyeongbokgung Palace. Invent Hangul, champion Jang Yeong-sil's astronomy, and reshape the destiny of the people.",
    miniGameTitle: "Hangul Movable-Type Press",
    miniGameGenre: "Puzzle · Timing",
  },
  yisunsin: {
    name: "Admiral Yi Sun-sin",
    shortName: "Yi Sun-sin",
    era: "Joseon · 1592",
    location: "Hansando Sea & Turtle Ship",
    chapterTitle: "Chapter 2 · Admiral Yi Sun-sin & The Battle of Hansando",
    summary:
      "Command the armored Turtle Ship across the Namhae Sea, deploy the Crane-Wing formation, and defend Joseon against overwhelming odds.",
    miniGameTitle: "Hansando Turtle Ship Artillery",
    miniGameGenre: "Naval Shooter",
  },
  jeongjo: {
    name: "King Jeongjo",
    shortName: "Jeongjo",
    era: "Joseon · 1776–1796",
    location: "Autumn Suwon Hwaseong",
    chapterTitle: "Chapter 3 · King Jeongjo & Suwon Hwaseong Fortress",
    summary:
      "Unite Silhak scholars like Jeong Yak-yong, hoist fortress stones with the Geojunggi crane, and build a fair new city of reform.",
    miniGameTitle: "Hwaseong Geojunggi Crane Stack",
    miniGameGenre: "Precision Timing",
  },
  gwanggaeto: {
    name: "Gwanggaeto the Great",
    shortName: "Gwanggaeto",
    era: "Goguryeo · 391–413",
    location: "Snowy Gungnae Fortress",
    chapterTitle: "Chapter 4 · Gwanggaeto & The Northern Empire",
    summary:
      "Lead Goguryeo's armored cavalry across the snowy northern frontier, unite 64 fortresses, and proclaim the independent Yeongnak era.",
    miniGameTitle: "Liaodong Armored Cavalry Charge",
    miniGameGenre: "3-Lane Runner",
  },
  yugwansun: {
    name: "Yu Gwan-sun",
    shortName: "Yu Gwan-sun",
    era: "1919 · March 1st Movement",
    location: "Aunae Cherry-Blossom Market",
    chapterTitle: "Chapter 5 · Yu Gwan-sun & The Flame of Independence",
    summary:
      "Distribute hand-crafted Taegeukgi flags beneath spring cherry blossoms at Aunae Market and ignite a nationwide peaceful cry for freedom.",
    miniGameTitle: "Aunae Market Manse Rhythm Wave",
    miniGameGenre: "Rhythm Action",
  },
};

export const INTRO_EN_SCENES = [
  {
    tag: "SCENE 01 · 2026 → 391",
    headline: "A Rift in Time Opens Before You",
    subtitle:
      "One day, a swirling vortex of Korean history opens in front of you in modern 2026.",
  },
  {
    tag: "SCENE 02 · THE CALL OF DESTINY",
    headline: "Five Defining Moments of History",
    subtitle:
      "King Sejong, Admiral Yi Sun-sin, King Jeongjo, Gwanggaeto, and Yu Gwan-sun — five eras call your name.",
  },
  {
    tag: "SCENE 03 · REGRESSION",
    headline: "You Regress as a Great Historical Hero",
    subtitle:
      "Every footstep and every fateful choice you make rewrites the chronicles of Korea.",
  },
  {
    tag: "RE:LEGEND ZERO",
    headline: "You Become History Itself",
    subtitle: "Step through the gate of time and begin your legend.",
  },
];

export const UI_COPY = {
  ko: {
    kicker: "KOREAN GREAT FIGURES · 5대 위인 3D 역사 RPG",
    continueBtn: "이어하기",
    newJourney: "새 여정 시작",
    enterChapterSuffix: "챕터 입장",
    findHero: "나의 위인 찾기",
    arcadeBtn: "미니게임 · 업적",
    relic3dBtn: "3D 유물실",
    introBtn: "인트로 영상",
    importJson: "JSON 복원",
    featureBiomes: "5개 고유 3D 배경",
    featureBiomesSub: "경복궁·남해 바다·수원 화성·고구려 설원·아우내 벚꽃 장터",
    featureSave: "자동 저장 & PWA",
    featureSaveSub: "위인별 IndexedDB · 오프라인 플레이 · 147 신경망 성우 음성",
    introUnlock: "음향·음성 켜기",
    introSkip: "건너뛰기",
    introEnterMain: "메인 페이지 입장하기",
    hudMain: "메인",
    hudHeroes: "위인 도감",
    hudTrophies: "업적",
    hudQuests: "퀘스트",
    hudChronicle: "실록",
    hudStorage: "저장/백업",
    hudVoice: "음성",
    hudFastTravel: "목표 이동",
    hudStory: "스토리 진행",
    hudMiniGame: "미니게임",
    dashOn: "질주 ON",
    dashOff: "질주",
    dpadTalk: "대화",
    dpadMove: "이동",
    demoTitle: "⚡ 공모전 3분 심사 시연 · 핵심 기능 원클릭 퀵 점프",
  },
  en: {
    kicker: "KOREAN GREAT FIGURES · 5-HERO 3D HISTORICAL RPG",
    continueBtn: "Continue",
    newJourney: "New Journey",
    enterChapterSuffix: "Enter Chapter",
    findHero: "Hero Quiz",
    arcadeBtn: "Mini-Games & Trophies",
    relic3dBtn: "3D Relics",
    introBtn: "Intro Film",
    importJson: "Import JSON",
    featureBiomes: "5 Unique 3D Worlds",
    featureBiomesSub: "Palace · Namhae Sea · Autumn Fortress · Snowy Steppe · Cherry-Blossom Market",
    featureSave: "Offline PWA & Voice",
    featureSaveSub: "Per-Hero IndexedDB · 147 Neural Korean Voices · Zero Server Cost",
    introUnlock: "Enable Audio & Voice",
    introSkip: "Skip",
    introEnterMain: "Enter Main Screen",
    hudMain: "Main",
    hudHeroes: "Heroes",
    hudTrophies: "Trophies",
    hudQuests: "Quests",
    hudChronicle: "Chronicle",
    hudStorage: "Save/GLB",
    hudVoice: "Voice",
    hudFastTravel: "Go to Goal",
    hudStory: "Story",
    hudMiniGame: "Mini-Game",
    dashOn: "DASH ON",
    dashOff: "DASH",
    dpadTalk: "Talk",
    dpadMove: "Move",
    demoTitle: "⚡ 3-Min Contest Demo Showcase · One-Click Quick Jump",
  },
} as const;
