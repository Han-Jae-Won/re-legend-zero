"use client";

import { create } from "zustand";
import { getHeroChapter, HERO_LIST } from "@/data/chapters";
import {
  CHRONO_LEGACY_ORDER,
  CHRONO_LEGACY_SKILLS,
  CHRONO_RIFTS_BY_HERO,
} from "@/data/chronoLegacy";
import {
  ACHIEVEMENTS,
  HERO_MINIGAMES,
  type AchievementDefinition,
  type MiniGameRank,
  type MiniGameRecord,
} from "@/data/contestMeta";
import { soundEngine } from "@/lib/audio/soundEngine";
import type { Locale } from "@/lib/i18n";
import {
  AUTOSAVE_KEY,
  clearIndexedDb,
  loadFromIndexedDb,
  saveToIndexedDb,
} from "@/lib/storage/indexedDb";
import type {
  ChronicleRecord,
  DialogueLine,
  HeroId,
  KingdomStats,
  MissionFxEvent,
  NpcId,
  RelicId,
  SavePayloadV1,
  StoryChoice,
  StoryScene,
} from "@/types/game";

export type DrawerTab =
  | "none"
  | "quests"
  | "chronicle"
  | "storage"
  | "ending"
  | "heroes"
  | "arcade"
  | "quiz"
  | "relic3d";

const META_STORAGE_KEY = "re-legend-zero-meta-v1";
const LOCALE_STORAGE_KEY = "re-legend-zero-locale-v1";

interface PersistedMetaState {
  miniGameRecords: Partial<Record<HeroId, MiniGameRecord>>;
  unlockedAchievementIds: string[];
  clearedHeroIds: HeroId[];
  unlockedLegacyIds?: HeroId[];
}

function loadMetaFromStorage(): PersistedMetaState {
  if (typeof window === "undefined") {
    return {
      miniGameRecords: {},
      unlockedAchievementIds: [],
      clearedHeroIds: [],
      unlockedLegacyIds: [],
    };
  }
  try {
    const raw = window.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) {
      return {
        miniGameRecords: {},
        unlockedAchievementIds: [],
        clearedHeroIds: [],
        unlockedLegacyIds: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedMetaState>;
    return {
      miniGameRecords: parsed.miniGameRecords ?? {},
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : [],
      clearedHeroIds: Array.isArray(parsed.clearedHeroIds)
        ? parsed.clearedHeroIds
        : [],
      unlockedLegacyIds: Array.isArray(parsed.unlockedLegacyIds)
        ? parsed.unlockedLegacyIds
        : [],
    };
  } catch {
    return {
      miniGameRecords: {},
      unlockedAchievementIds: [],
      clearedHeroIds: [],
      unlockedLegacyIds: [],
    };
  }
}

function saveMetaToStorage(meta: PersistedMetaState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

const RANK_ORDER: Record<MiniGameRank, number> = { B: 1, A: 2, S: 3 };

export interface NearbyInteractable {
  kind: "npc" | "relic";
  id: NpcId | RelicId;
  label: string;
  subtitle: string;
  distance: number;
}

export interface ActiveDialogue {
  title: string;
  lines: DialogueLine[];
  lineIndex: number;
  sceneChoiceMode?: StoryScene | null;
  onFinishAction?: "open-choices" | "none";
}

export interface ToastMessage {
  id: string;
  text: string;
}

export interface SkillPulseEvent {
  id: number;
  heroId: HeroId;
  name: string;
  color: string;
  effectText: string;
}

interface GameStoreState {
  // Active Hero Chapter
  selectedHeroId: HeroId;
  savedHeroSummary: Partial<
    Record<HeroId, { currentAct: number; savedAt: string }>
  >;

  // Lifecycle & Locale
  locale: Locale;
  showIntro: boolean;
  hasStarted: boolean;
  hasSavedData: boolean;
  isHydrated: boolean;
  lastSavedAt: string | null;
  onboardingDismissed: boolean;

  // Player transform
  playerPosition: [number, number, number];
  playerRotationY: number;
  teleportNonce: number;

  // Story & Progression (for active hero)
  currentAct: number; // 1..4, 5 = chapter complete
  stats: KingdomStats;
  historyAlignment: number;
  completedSceneIds: string[];
  talkedNpcIds: NpcId[];
  inspectedRelicIds: RelicId[];
  completedQuestIds: string[];
  chronicle: ChronicleRecord[];
  endingSeen: boolean;

  // Interactive runtime state
  nearbyInteractable: NearbyInteractable | null;
  activeDialogue: ActiveDialogue | null;
  activeDrawer: DrawerTab;
  activeMissionFx: MissionFxEvent | null;
  toasts: ToastMessage[];
  audioMuted: boolean;
  voiceEnabled: boolean;

  // Contest Game Features: Mini-Games, Achievements, 3D Chrono-Rifts & Cross-Era Legacy
  activeMiniGame: HeroId | null;
  miniGameRecords: Partial<Record<HeroId, MiniGameRecord>>;
  clearedHeroIds: HeroId[];
  unlockedLegacyIds: HeroId[];
  purifiedRiftIds: string[];
  activeSkillPulse: SkillPulseEvent | null;
  surgeUntilMs: number;
  lastSkillCastMs: number;
  unlockedAchievementIds: string[];
  achievementBanner: AchievementDefinition | null;

  // Touch / Mobile directional input & dash
  touchMove: { x: number; z: number };
  touchSprint: boolean;

  // Runtime custom GLB overrides
  customGlbUrls: Record<string, string>;

  // Actions
  hydrateFromStorage: () => Promise<void>;
  toggleLocale: () => void;
  finishIntro: () => void;
  quickStartPlay: () => void;
  replayIntro: () => void;
  dismissOnboarding: () => void;
  selectHeroChapter: (
    heroId: HeroId,
    options?: { startPlaying?: boolean; forceNew?: boolean }
  ) => Promise<void>;
  startNewGame: () => Promise<void>;
  continueGame: () => void;
  returnToTitle: () => void;
  setPlayerTransform: (pos: [number, number, number], rotY: number) => void;
  teleportPlayer: (pos: [number, number, number], rotY?: number) => void;
  setNearbyInteractable: (target: NearbyInteractable | null) => void;
  setTouchMove: (x: number, z: number) => void;
  setTouchSprint: (active: boolean) => void;
  setCustomGlbUrl: (assetKey: string, url: string | null) => void;
  setActiveDrawer: (drawer: DrawerTab) => void;
  toggleAudioMuted: () => void;
  toggleVoiceEnabled: () => void;
  pushToast: (text: string) => void;
  triggerMissionFx: (fx: Omit<MissionFxEvent, "id">) => void;

  // Mini-Games, 3D Chrono-Rift Combat, Chrono-Legacy Skills & Achievements
  openMiniGame: (heroId?: HeroId) => void;
  closeMiniGame: () => void;
  completeMiniGame: (heroId: HeroId, score: number, rank: MiniGameRank) => void;
  unlockLegacySkill: (heroId: HeroId) => void;
  unlockAllLegacyDemo: () => void;
  castLegacySkill: (heroId: HeroId) => void;
  castChronoWave: () => void;
  purifyNearbyRifts: (origin?: [number, number, number], radius?: number) => number;
  respawnChapterRifts: () => void;
  unlockAchievement: (achievementId: string) => void;

  // Interactions & Story
  triggerNearbyInteraction: () => void;
  interactWithNpc: (npcId: NpcId) => void;
  interactWithRelic: (relicId: RelicId) => void;
  openCurrentStoryScene: () => void;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  selectStoryChoice: (scene: StoryScene, choice: StoryChoice) => void;

  // Persistence
  exportSavePayload: () => SavePayloadV1;
  persistNow: () => Promise<void>;
  importSavePayload: (payload: SavePayloadV1) => Promise<void>;
  resetAllProgress: () => Promise<void>;
}

const DEFAULT_SPAWN: [number, number, number] = [0, 0, 20];
const DEFAULT_ROT_Y = Math.PI;

function slotKeyForHero(heroId: HeroId): string {
  return heroId === "sejong" ? AUTOSAVE_KEY : `${heroId}-autosave`;
}

function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function applyStatDelta(
  base: KingdomStats,
  delta: Partial<KingdomStats>
): KingdomStats {
  return {
    people: clampStat(base.people + (delta.people ?? 0)),
    scholarship: clampStat(base.scholarship + (delta.scholarship ?? 0)),
    science: clampStat(base.science + (delta.science ?? 0)),
    authority: clampStat(base.authority + (delta.authority ?? 0)),
  };
}

let toastCounter = 0;
let heroSelectSeq = 0;

export const useGameStore = create<GameStoreState>((set, get) => ({
  selectedHeroId: "sejong",
  savedHeroSummary: {},

  locale: "ko",
  showIntro: true,
  hasStarted: false,
  hasSavedData: false,
  isHydrated: false,
  lastSavedAt: null,
  onboardingDismissed: false,

  playerPosition: [...DEFAULT_SPAWN],
  playerRotationY: DEFAULT_ROT_Y,
  teleportNonce: 0,

  currentAct: 1,
  stats: { ...getHeroChapter("sejong").initialStats },
  historyAlignment: 0,
  completedSceneIds: [],
  talkedNpcIds: [],
  inspectedRelicIds: [],
  completedQuestIds: [],
  chronicle: [],
  endingSeen: false,

  nearbyInteractable: null,
  activeDialogue: null,
  activeDrawer: "none",
  activeMissionFx: null,
  toasts: [],
  audioMuted: false,
  voiceEnabled: true,

  activeMiniGame: null,
  miniGameRecords: {},
  clearedHeroIds: [],
  unlockedLegacyIds: [],
  purifiedRiftIds: [],
  activeSkillPulse: null,
  surgeUntilMs: 0,
  lastSkillCastMs: 0,
  unlockedAchievementIds: [],
  achievementBanner: null,

  touchMove: { x: 0, z: 0 },
  touchSprint: false,
  customGlbUrls: {},

  hydrateFromStorage: async () => {
    const summary: Partial<
      Record<HeroId, { currentAct: number; savedAt: string }>
    > = {};
    const loadedSaves: Partial<Record<HeroId, SavePayloadV1>> = {};
    const meta = loadMetaFromStorage();
    const clearedSet = new Set<HeroId>(meta.clearedHeroIds);
    const legacySet = new Set<HeroId>(meta.unlockedLegacyIds ?? []);

    // Any hero whose mini-game was cleared automatically grants their Chrono-Legacy skill
    for (const hId of Object.keys(meta.miniGameRecords) as HeroId[]) {
      legacySet.add(hId);
    }

    let savedLocale: Locale = "ko";
    if (typeof window !== "undefined") {
      try {
        const rawLoc = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (rawLoc === "en" || rawLoc === "ko") savedLocale = rawLoc;
      } catch {
        // Ignore storage error
      }
    }

    for (const hero of HERO_LIST) {
      const saved = await loadFromIndexedDb(slotKeyForHero(hero.id));
      if (saved && saved.schemaVersion === 1) {
        loadedSaves[hero.id] = saved;
        summary[hero.id] = {
          currentAct: saved.currentAct,
          savedAt: saved.savedAt,
        };
        if (saved.currentAct >= 3) {
          legacySet.add(hero.id);
        }
        if (saved.currentAct >= 5) {
          clearedSet.add(hero.id);
        }
      }
    }

    const clearedHeroIds = [...clearedSet];
    const unlockedLegacyIds = [...legacySet];
    const activeId = get().selectedHeroId;
    const activeSave = loadedSaves[activeId];

    if (activeSave) {
      soundEngine.setMuted(activeSave.audioMuted);
      set({
        locale: savedLocale,
        savedHeroSummary: summary,
        miniGameRecords: meta.miniGameRecords,
        unlockedAchievementIds: meta.unlockedAchievementIds,
        clearedHeroIds,
        unlockedLegacyIds,
        hasSavedData: true,
        isHydrated: true,
        lastSavedAt: activeSave.savedAt,
        playerPosition: activeSave.playerPosition,
        playerRotationY: activeSave.playerRotationY,
        currentAct: activeSave.currentAct,
        stats: activeSave.stats,
        historyAlignment: activeSave.historyAlignment,
        completedSceneIds: activeSave.completedSceneIds,
        talkedNpcIds: activeSave.talkedNpcIds,
        inspectedRelicIds: activeSave.inspectedRelicIds,
        completedQuestIds: activeSave.completedQuestIds,
        chronicle: activeSave.chronicle,
        endingSeen: activeSave.endingSeen,
        audioMuted: activeSave.audioMuted,
        teleportNonce: get().teleportNonce + 1,
      });
    } else {
      set({
        locale: savedLocale,
        savedHeroSummary: summary,
        miniGameRecords: meta.miniGameRecords,
        unlockedAchievementIds: meta.unlockedAchievementIds,
        clearedHeroIds,
        unlockedLegacyIds,
        isHydrated: true,
        hasSavedData: false,
      });
    }
  },

  toggleLocale: () => {
    const next: Locale = get().locale === "ko" ? "en" : "ko";
    soundEngine.playClick();
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
    }
    set({ locale: next });
    get().pushToast(
      next === "en"
        ? "Global Mode: English UI & Subtitles Enabled"
        : "한국어 모드로 전환되었습니다."
    );
  },

  finishIntro: () => {
    soundEngine.stopSpeech();
    set({ showIntro: false });
  },

  quickStartPlay: () => {
    soundEngine.stopSpeech();
    soundEngine.unlock();
    const state = get();
    set({ showIntro: false });
    if (state.hasSavedData) {
      get().continueGame();
    } else {
      void get().startNewGame();
    }
  },

  dismissOnboarding: () => {
    set({ onboardingDismissed: true });
  },

  replayIntro: () => {
    soundEngine.stopAmbience();
    soundEngine.stopSpeech();
    set({
      showIntro: true,
      hasStarted: false,
      activeDialogue: null,
      activeDrawer: "none",
    });
  },

  selectHeroChapter: async (heroId, options) => {
    const seq = ++heroSelectSeq;
    const state = get();
    const prevHeroId = state.selectedHeroId;

    // Immediately reflect card selection in UI so clicks never feel lagged or dropped
    if (prevHeroId !== heroId) {
      set({ selectedHeroId: heroId });
    }

    // Save previous hero before switching if already playing
    if (state.hasStarted && prevHeroId !== heroId) {
      await state.persistNow();
    }

    const chapter = getHeroChapter(heroId);
    const saved = options?.forceNew
      ? null
      : await loadFromIndexedDb(slotKeyForHero(heroId));

    // Bail if user clicked another hero card while IndexedDB was loading
    if (seq !== heroSelectSeq) return;

    soundEngine.playClick();

    if (saved && saved.schemaVersion === 1) {
      soundEngine.setMuted(saved.audioMuted);
      set({
        selectedHeroId: heroId,
        hasStarted: options?.startPlaying ? true : get().hasStarted,
        hasSavedData: true,
        lastSavedAt: saved.savedAt,
        playerPosition: saved.playerPosition,
        playerRotationY: saved.playerRotationY,
        teleportNonce: get().teleportNonce + 1,
        currentAct: saved.currentAct,
        stats: saved.stats,
        historyAlignment: saved.historyAlignment,
        completedSceneIds: saved.completedSceneIds,
        talkedNpcIds: saved.talkedNpcIds,
        inspectedRelicIds: saved.inspectedRelicIds,
        completedQuestIds: saved.completedQuestIds,
        chronicle: saved.chronicle,
        endingSeen: saved.endingSeen,
        activeDialogue: null,
        activeDrawer: "none",
        nearbyInteractable: null,
      });
    } else {
      if (options?.forceNew) {
        await clearIndexedDb(slotKeyForHero(heroId));
        if (seq !== heroSelectSeq) return;
      }
      set({
        selectedHeroId: heroId,
        hasStarted: options?.startPlaying ? true : get().hasStarted,
        hasSavedData: Boolean(options?.startPlaying),
        lastSavedAt: null,
        playerPosition: [...DEFAULT_SPAWN],
        playerRotationY: DEFAULT_ROT_Y,
        teleportNonce: get().teleportNonce + 1,
        currentAct: 1,
        stats: { ...chapter.initialStats },
        historyAlignment: 0,
        completedSceneIds: [],
        talkedNpcIds: [],
        inspectedRelicIds: [],
        completedQuestIds: [],
        chronicle: [],
        endingSeen: false,
        activeDialogue: null,
        activeDrawer: "none",
        nearbyInteractable: null,
      });
    }

    if (options?.startPlaying) {
      await get().persistNow();
      get().unlockAchievement("first_regression");
      get().pushToast(
        `${chapter.heroName} 챕터 시작 · ${chapter.locationLabel}`
      );
    }
  },

  startNewGame: async () => {
    soundEngine.playChoice();
    const heroId = get().selectedHeroId;
    await get().selectHeroChapter(heroId, {
      startPlaying: true,
      forceNew: true,
    });
  },

  continueGame: () => {
    soundEngine.playClick();
    const chapter = getHeroChapter(get().selectedHeroId);
    set({ hasStarted: true, activeDrawer: "none" });
    get().unlockAchievement("first_regression");
    get().pushToast(`${chapter.heroName}의 저장된 여정을 이어갑니다.`);
  },

  returnToTitle: () => {
    soundEngine.playClick();
    void get().persistNow();
    set({
      hasStarted: false,
      activeDialogue: null,
      activeDrawer: "none",
      activeMiniGame: null,
      nearbyInteractable: null,
    });
  },

  setPlayerTransform: (pos, rotY) => {
    set({ playerPosition: pos, playerRotationY: rotY });
  },

  teleportPlayer: (pos, rotY = Math.PI) => {
    soundEngine.playClick();
    set({
      playerPosition: pos,
      playerRotationY: rotY,
      teleportNonce: get().teleportNonce + 1,
      activeDrawer: "none",
    });
  },

  setNearbyInteractable: (target) => {
    const prev = get().nearbyInteractable;
    if (
      prev?.id === target?.id &&
      prev?.kind === target?.kind &&
      Math.abs((prev?.distance ?? 0) - (target?.distance ?? 0)) < 0.2
    ) {
      return;
    }
    set({ nearbyInteractable: target });
  },

  setTouchMove: (x, z) => {
    set({ touchMove: { x, z } });
  },

  setTouchSprint: (active) => {
    set({ touchSprint: active });
  },

  openMiniGame: (heroId) => {
    const targetHero = heroId ?? get().selectedHeroId;
    soundEngine.unlock();
    soundEngine.stopSpeech();
    soundEngine.playChoice();
    set({
      activeMiniGame: targetHero,
      activeDialogue: null,
      activeDrawer: "none",
    });
  },

  closeMiniGame: () => {
    soundEngine.playClick();
    set({ activeMiniGame: null });
  },

  completeMiniGame: (heroId, score, rank) => {
    const state = get();
    const meta = HERO_MINIGAMES[heroId];
    const chapter = getHeroChapter(heroId);
    const prev = state.miniGameRecords[heroId];
    const nextRecord: MiniGameRecord = {
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      bestRank:
        prev && RANK_ORDER[prev.bestRank] > RANK_ORDER[rank]
          ? prev.bestRank
          : rank,
      plays: (prev?.plays ?? 0) + 1,
      clearedAt: new Date().toISOString(),
    };

    const nextRecords: Partial<Record<HeroId, MiniGameRecord>> = {
      ...state.miniGameRecords,
      [heroId]: nextRecord,
    };

    const bonus = rank === "S" ? 10 : rank === "A" ? 7 : 4;
    const bonusDelta: Partial<KingdomStats> = {
      [meta.rewardStat]: bonus,
      people: Math.ceil(bonus / 2),
    };

    const applyToCurrent = state.selectedHeroId === heroId;
    const nextStats = applyToCurrent
      ? applyStatDelta(state.stats, bonusDelta)
      : state.stats;

    const prevLegacy = get().unlockedLegacyIds;
    const newlyUnlockedLegacy = !prevLegacy.includes(heroId);
    const nextLegacyIds = newlyUnlockedLegacy
      ? [...prevLegacy, heroId]
      : prevLegacy;

    set({
      miniGameRecords: nextRecords,
      stats: nextStats,
      unlockedLegacyIds: nextLegacyIds,
    });

    saveMetaToStorage({
      miniGameRecords: nextRecords,
      unlockedAchievementIds: get().unlockedAchievementIds,
      clearedHeroIds: get().clearedHeroIds,
      unlockedLegacyIds: nextLegacyIds,
    });

    soundEngine.playMissionBurst();
    const legacyDef = CHRONO_LEGACY_SKILLS[heroId];
    get().triggerMissionFx({
      kind: "quest-complete",
      title: `${meta.title} · ${rank}등급 달성!`,
      subtitle: newlyUnlockedLegacy
        ? `${score.toLocaleString()}점 · ✨ 계승 능력 「${legacyDef.name}」 해금!`
        : `${score.toLocaleString()}점 기록 · ${meta.rewardLabel}`,
      stampText: `${rank}급`,
      accentColor: meta.accentColor,
      statDeltas: applyToCurrent
        ? Object.entries(bonusDelta).map(([k, v]) => ({
            label: chapter.statLabels[k as keyof KingdomStats],
            delta: v ?? 0,
          }))
        : [],
    });

    if (newlyUnlockedLegacy) {
      get().pushToast(
        `✨ 시공 계승 능력 「${legacyDef.name}」 해금! (${legacyDef.shortEffect})`
      );
    }

    // Unlock mini-game achievements
    get().unlockAchievement(`minigame_${heroId}`);
    if (rank === "S") {
      get().unlockAchievement("arcade_s_rank");
    }
    const clearedMiniGameCount = Object.keys(nextRecords).length;
    if (clearedMiniGameCount >= 3) {
      get().unlockAchievement("arcade_master_3");
    }
    const allFiveCompleted = HERO_LIST.every(
      (h) =>
        Boolean(nextRecords[h.id]) || get().clearedHeroIds.includes(h.id)
    );
    if (allFiveCompleted) {
      get().unlockAchievement("all_five_legends");
    }

    if (applyToCurrent && state.hasStarted) {
      void get().persistNow();
    }
  },

  unlockLegacySkill: (heroId) => {
    const state = get();
    if (state.unlockedLegacyIds.includes(heroId)) return;
    const nextLegacyIds = [...state.unlockedLegacyIds, heroId];
    set({ unlockedLegacyIds: nextLegacyIds });
    saveMetaToStorage({
      miniGameRecords: state.miniGameRecords,
      unlockedAchievementIds: state.unlockedAchievementIds,
      clearedHeroIds: state.clearedHeroIds,
      unlockedLegacyIds: nextLegacyIds,
    });
    const def = CHRONO_LEGACY_SKILLS[heroId];
    get().pushToast(
      `✨ 시대 계승 능력 「${def.name}」 해금! (${def.shortEffect})`
    );
  },

  unlockAllLegacyDemo: () => {
    const state = get();
    const allIds: HeroId[] = [...CHRONO_LEGACY_ORDER];
    set({ unlockedLegacyIds: allIds });
    saveMetaToStorage({
      miniGameRecords: state.miniGameRecords,
      unlockedAchievementIds: state.unlockedAchievementIds,
      clearedHeroIds: state.clearedHeroIds,
      unlockedLegacyIds: allIds,
    });
    soundEngine.playTrophyUnlock();
    get().pushToast(
      "✨ 5대 위인 시공 계승 능력이 모두 해금되었습니다! (1~5 키 또는 하단 스킬 바로 발동)"
    );
  },

  castLegacySkill: (heroId) => {
    const state = get();
    const def = CHRONO_LEGACY_SKILLS[heroId];
    if (!state.unlockedLegacyIds.includes(heroId)) {
      get().pushToast(`🔒 「${def.name}」 미해금 — ${def.unlockHint}`);
      return;
    }
    const now = Date.now();
    if (now - state.lastSkillCastMs < 4000) {
      const waitSec = Math.ceil((4000 - (now - state.lastSkillCastMs)) / 1000);
      get().pushToast(`⏳ 시공 계승 스킬 재사용 대기 (${waitSec}초)`);
      return;
    }

    const pulseId = now;
    const surgeMs =
      heroId === "yisunsin" || heroId === "gwanggaeto" ? now + 6500 : now + 4500;

    set({
      activeSkillPulse: {
        id: pulseId,
        heroId,
        name: def.name,
        color: def.color,
        effectText: def.worldEffect,
      },
      surgeUntilMs: surgeMs,
      lastSkillCastMs: now,
    });

    soundEngine.playMissionBurst();

    // Sejong's Eye of Hunmin actively reveals nearest uninspected 3D clue/relic!
    const purgedCount = get().purifyNearbyRifts(state.playerPosition, 8.5);
    if (purgedCount === 0) {
      if (heroId === "sejong") {
        const chapter = getHeroChapter(state.selectedHeroId);
        const nextRelic = chapter.relics.find(
          (r) => !state.inspectedRelicIds.includes(r.id)
        );
        if (nextRelic) {
          get().pushToast(
            `👁️ 훈민의 눈 발동! 미조사 단서 감지: 「${nextRelic.name}」 (${nextRelic.subtitle})`
          );
        } else {
          get().pushToast(
            `👁️ 훈민의 눈 발동! 이 시대의 모든 유물 단서가 해독되었습니다.`
          );
        }
      } else {
        get().pushToast(`${def.icon} 「${def.name}」 발동! ${def.worldEffect}`);
      }
    }

    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((s) =>
          s.activeSkillPulse?.id === pulseId ? { activeSkillPulse: null } : s
        );
      }, 2400);
    }
  },

  castChronoWave: () => {
    const state = get();
    if (!state.hasStarted || state.activeDialogue || state.activeMiniGame) return;
    const now = Date.now();
    if (now - state.lastSkillCastMs < 1100) return;

    const chapter = getHeroChapter(state.selectedHeroId);
    const def = CHRONO_LEGACY_SKILLS[state.selectedHeroId];
    const pulseId = now;

    set({
      activeSkillPulse: {
        id: pulseId,
        heroId: state.selectedHeroId,
        name: `${chapter.heroName.replace(/\s*\([^)]*\)/, "")} 시공 파동`,
        color: def.color,
        effectText: "주변 시간 균열 정화 파동",
      },
      surgeUntilMs: Math.max(state.surgeUntilMs, now + 2200),
      lastSkillCastMs: now,
    });

    soundEngine.playChoice();
    const purgedCount = get().purifyNearbyRifts(state.playerPosition, 7.2);
    if (purgedCount === 0) {
      const rifts = CHRONO_RIFTS_BY_HERO[state.selectedHeroId];
      const remaining = rifts.filter((r) => !state.purifiedRiftIds.includes(r.id));
      if (remaining.length > 0) {
        const nearest = remaining.reduce((best, cur) => {
          const dCur = Math.hypot(
            cur.position[0] - state.playerPosition[0],
            cur.position[2] - state.playerPosition[2]
          );
          const dBest = Math.hypot(
            best.position[0] - state.playerPosition[0],
            best.position[2] - state.playerPosition[2]
          );
          return dCur < dBest ? cur : best;
        }, remaining[0]);
        const dist = Math.round(
          Math.hypot(
            nearest.position[0] - state.playerPosition[0],
            nearest.position[2] - state.playerPosition[2]
          )
        );
        get().pushToast(
          `⚡ 시공 파동 발동! 가장 가까운 균열 「${nearest.name}」까지 ${dist}m`
        );
      } else {
        get().pushToast("✨ 이 시대의 모든 3D 시간 균열이 정화되었습니다!");
      }
    }

    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((s) =>
          s.activeSkillPulse?.id === pulseId ? { activeSkillPulse: null } : s
        );
      }, 1700);
    }
  },

  purifyNearbyRifts: (origin, radius = 7.2) => {
    const state = get();
    const pos = origin ?? state.playerPosition;
    const chapter = getHeroChapter(state.selectedHeroId);
    const chapterRifts = CHRONO_RIFTS_BY_HERO[state.selectedHeroId];
    const hitRifts = chapterRifts.filter((rift) => {
      if (state.purifiedRiftIds.includes(rift.id)) return false;
      const dist = Math.hypot(rift.position[0] - pos[0], rift.position[2] - pos[2]);
      return dist <= radius;
    });

    if (hitRifts.length === 0) return 0;

    let nextStats = { ...state.stats };
    const mergedDelta: Partial<KingdomStats> = {};
    for (const r of hitRifts) {
      nextStats = applyStatDelta(nextStats, r.rewardStats);
      (Object.entries(r.rewardStats) as [keyof KingdomStats, number][]).forEach(
        ([k, v]) => {
          mergedDelta[k] = (mergedDelta[k] ?? 0) + (v ?? 0);
        }
      );
    }

    const nextPurified = [
      ...state.purifiedRiftIds,
      ...hitRifts.map((r) => r.id),
    ];
    const chapterDoneCount = chapterRifts.filter((r) =>
      nextPurified.includes(r.id)
    ).length;

    set({
      stats: nextStats,
      purifiedRiftIds: nextPurified,
    });

    soundEngine.playMissionBurst();
    const allDone = chapterDoneCount >= chapterRifts.length;

    get().triggerMissionFx({
      kind: "quest-complete",
      title: allDone
        ? `${chapter.heroName.replace(/\s*\([^)]*\)/, "")} 3D 시공 균열 완전 정화!`
        : `${hitRifts[0].name} 정화! (${chapterDoneCount}/${chapterRifts.length})`,
      subtitle: allDone
        ? "모든 시간 왜곡체가 소멸하고 시대 계승 능력이 각성했습니다!"
        : hitRifts[0].subtitle,
      stampText: allDone ? "정화" : "격파",
      accentColor: allDone ? "#f5cc66" : chapter.themeColor,
      statDeltas: Object.entries(mergedDelta).map(([k, v]) => ({
        label: chapter.statLabels[k as keyof KingdomStats],
        delta: v ?? 0,
      })),
    });

    if (allDone) {
      get().unlockLegacySkill(state.selectedHeroId);
    }
    void get().persistNow();
    return hitRifts.length;
  },

  respawnChapterRifts: () => {
    const state = get();
    const chapterIds = new Set(
      CHRONO_RIFTS_BY_HERO[state.selectedHeroId].map((r) => r.id)
    );
    set({
      purifiedRiftIds: state.purifiedRiftIds.filter((id) => !chapterIds.has(id)),
    });
    soundEngine.playChoice();
    get().pushToast("🌀 이 시대의 3D 시간 균열 3개가 다시 출현했습니다!");
  },

  unlockAchievement: (achievementId) => {
    const state = get();
    if (state.unlockedAchievementIds.includes(achievementId)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!def) return;

    const nextIds = [...state.unlockedAchievementIds, achievementId];
    set({
      unlockedAchievementIds: nextIds,
      achievementBanner: def,
    });
    saveMetaToStorage({
      miniGameRecords: state.miniGameRecords,
      unlockedAchievementIds: nextIds,
      clearedHeroIds: state.clearedHeroIds,
      unlockedLegacyIds: state.unlockedLegacyIds,
    });
    soundEngine.playTrophyUnlock();

    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((s) =>
          s.achievementBanner?.id === def.id ? { achievementBanner: null } : s
        );
      }, 3600);
    }
  },

  setCustomGlbUrl: (assetKey, url) => {
    const prev = get().customGlbUrls[assetKey];
    if (prev && prev.startsWith("blob:")) {
      URL.revokeObjectURL(prev);
    }
    const next = { ...get().customGlbUrls };
    if (url) {
      next[assetKey] = url;
    } else {
      delete next[assetKey];
    }
    set({ customGlbUrls: next });
  },

  setActiveDrawer: (drawer) => {
    soundEngine.playClick();
    set({ activeDrawer: drawer });
  },

  toggleAudioMuted: () => {
    const next = !get().audioMuted;
    soundEngine.setMuted(next);
    set({ audioMuted: next });
    void get().persistNow();
  },

  toggleVoiceEnabled: () => {
    const next = !get().voiceEnabled;
    soundEngine.setVoiceEnabled(next);
    set({ voiceEnabled: next });
    get().pushToast(next ? "한국어 캐릭터 음성 켜짐" : "캐릭터 음성 꺼짐");
  },

  pushToast: (text) => {
    const id = `toast-${++toastCounter}`;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 3600);
    }
  },

  triggerMissionFx: (fx) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    set({ activeMissionFx: { ...fx, id } });
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((s) =>
          s.activeMissionFx?.id === id ? { activeMissionFx: null } : s
        );
      }, 2600);
    }
  },

  triggerNearbyInteraction: () => {
    const { nearbyInteractable, activeDialogue, activeDrawer } = get();
    if (activeDialogue || activeDrawer !== "none" || !nearbyInteractable) {
      return;
    }
    if (nearbyInteractable.kind === "npc") {
      get().interactWithNpc(nearbyInteractable.id);
    } else {
      get().interactWithRelic(nearbyInteractable.id);
    }
  },

  interactWithNpc: (npcId) => {
    const state = get();
    const chapter = getHeroChapter(state.selectedHeroId);
    const npc = chapter.npcs.find((n) => n.id === npcId);
    if (!npc) return;

    soundEngine.playDialogue();
    const talked = state.talkedNpcIds.includes(npcId)
      ? state.talkedNpcIds
      : [...state.talkedNpcIds, npcId];
    set({ talkedNpcIds: talked });

    const activeScene = chapter.scenes.find(
      (sc) =>
        sc.actNumber === state.currentAct &&
        sc.targetNpcId === npcId &&
        !state.completedSceneIds.includes(sc.id)
    );

    if (activeScene) {
      set({
        activeDialogue: {
          title: activeScene.title,
          lines: activeScene.introLines,
          lineIndex: 0,
          sceneChoiceMode: activeScene,
          onFinishAction: "open-choices",
        },
      });
      return;
    }

    const isPastNpcAct = state.currentAct > npc.actAvailable;
    const lines = isPastNpcAct
      ? npc.afterActLines
      : (npc.greetings[state.currentAct] ?? npc.afterActLines);

    set({
      activeDialogue: {
        title: `${npc.name} · ${npc.title}`,
        lines,
        lineIndex: 0,
        sceneChoiceMode: null,
        onFinishAction: "none",
      },
    });
    void get().persistNow();
  },

  interactWithRelic: (relicId) => {
    const state = get();
    const chapter = getHeroChapter(state.selectedHeroId);
    const relic = chapter.relics.find((r) => r.id === relicId);
    if (!relic) return;

    soundEngine.playDialogue();

    if (relic.isMainTrigger) {
      const act4 = chapter.scenes.find((s) => s.actNumber === 4);
      if (
        state.currentAct === 4 &&
        act4 &&
        !state.completedSceneIds.includes(act4.id)
      ) {
        set({
          activeDialogue: {
            title: act4.title,
            lines: act4.introLines,
            lineIndex: 0,
            sceneChoiceMode: act4,
            onFinishAction: "open-choices",
          },
        });
        return;
      }

      if (state.currentAct >= 5) {
        set({ activeDrawer: "ending" });
        return;
      }
    }

    const alreadyInspected = state.inspectedRelicIds.includes(relicId);
    if (!alreadyInspected && relic.questId) {
      const nextStats = applyStatDelta(state.stats, relic.rewardStats);
      const nextInspected = [...state.inspectedRelicIds, relicId];
      const nextCompletedQuests = state.completedQuestIds.includes(
        relic.questId
      )
        ? state.completedQuestIds
        : [...state.completedQuestIds, relic.questId];

      set({
        stats: nextStats,
        inspectedRelicIds: nextInspected,
        completedQuestIds: nextCompletedQuests,
      });
      soundEngine.playMissionBurst();
      get().triggerMissionFx({
        kind: "quest-complete",
        title: `${relic.name} 조사 완료`,
        subtitle: relic.subtitle,
        stampText: "완수",
        accentColor: chapter.themeColor,
        statDeltas: Object.entries(relic.rewardStats).map(([k, v]) => ({
          label: chapter.statLabels[k as keyof KingdomStats],
          delta: v ?? 0,
        })),
      });
      if (nextInspected.length >= 2) {
        get().unlockAchievement("relic_hunter");
      }
      void get().persistNow();
    }

    set({
      activeDialogue: {
        title: `${relic.name} · ${relic.subtitle}`,
        lines: relic.inspectLines,
        lineIndex: 0,
        sceneChoiceMode: null,
        onFinishAction: "none",
      },
    });
  },

  openCurrentStoryScene: () => {
    const state = get();
    if (state.currentAct >= 5) {
      set({ activeDrawer: "ending" });
      return;
    }
    const chapter = getHeroChapter(state.selectedHeroId);
    const scene = chapter.scenes.find((s) => s.actNumber === state.currentAct);
    if (!scene) return;
    soundEngine.playMissionBurst();
    get().triggerMissionFx({
      kind: "mission-start",
      title: scene.title,
      subtitle: `${scene.yearLabel} · ${scene.locationName}`,
      stampText: "임무",
      accentColor: chapter.themeColor,
      statDeltas: [],
    });
    set({
      activeDrawer: "none",
      activeDialogue: {
        title: scene.title,
        lines: scene.introLines,
        lineIndex: 0,
        sceneChoiceMode: scene,
        onFinishAction: "open-choices",
      },
    });
  },

  advanceDialogue: () => {
    const active = get().activeDialogue;
    if (!active) return;

    if (active.lineIndex < active.lines.length - 1) {
      soundEngine.playClick();
      set({
        activeDialogue: {
          ...active,
          lineIndex: active.lineIndex + 1,
        },
      });
      return;
    }

    if (active.onFinishAction === "open-choices" && active.sceneChoiceMode) {
      return;
    }

    soundEngine.playClick();
    set({ activeDialogue: null });
  },

  closeDialogue: () => {
    soundEngine.playClick();
    set({ activeDialogue: null });
  },

  selectStoryChoice: (scene, choice) => {
    const state = get();
    const chapter = getHeroChapter(state.selectedHeroId);
    soundEngine.playMissionBurst();

    const effectiveEffects: Partial<KingdomStats> = { ...choice.effects };
    if (state.unlockedLegacyIds.includes("yugwansun")) {
      effectiveEffects.people = (effectiveEffects.people ?? 0) + 6;
    }

    const nextStats = applyStatDelta(state.stats, effectiveEffects);
    const mainQuestId = `main-act-${scene.actNumber}`;
    const nextCompletedScenes = state.completedSceneIds.includes(scene.id)
      ? state.completedSceneIds
      : [...state.completedSceneIds, scene.id];
    const nextCompletedQuests = state.completedQuestIds.includes(mainQuestId)
      ? state.completedQuestIds
      : [...state.completedQuestIds, mainQuestId];

    const record: ChronicleRecord = {
      sceneId: scene.id,
      actNumber: scene.actNumber,
      yearLabel: scene.yearLabel,
      sceneTitle: scene.title,
      choiceId: choice.id,
      choiceLabel: choice.label,
      chronicleEntry: choice.chronicleEntry,
      timestamp: new Date().toISOString(),
    };

    const nextAct = Math.min(5, scene.actNumber + 1);
    const finishedChapter = nextAct >= 5;
    const nextAlignment = state.historyAlignment + choice.historyShift;
    const nextClearedHeroIds =
      finishedChapter && !state.clearedHeroIds.includes(state.selectedHeroId)
        ? [...state.clearedHeroIds, state.selectedHeroId]
        : state.clearedHeroIds;

    set({
      stats: nextStats,
      historyAlignment: nextAlignment,
      completedSceneIds: nextCompletedScenes,
      completedQuestIds: nextCompletedQuests,
      chronicle: [...state.chronicle, record],
      currentAct: nextAct,
      activeDialogue: null,
      endingSeen: finishedChapter ? true : state.endingSeen,
      activeDrawer: finishedChapter ? "ending" : "none",
      clearedHeroIds: nextClearedHeroIds,
    });

    get().unlockAchievement("first_choice");
    if (scene.actNumber >= 2) {
      get().unlockLegacySkill(state.selectedHeroId);
    }

    if (finishedChapter) {
      saveMetaToStorage({
        miniGameRecords: get().miniGameRecords,
        unlockedAchievementIds: get().unlockedAchievementIds,
        clearedHeroIds: nextClearedHeroIds,
        unlockedLegacyIds: get().unlockedLegacyIds,
      });
      if (nextAlignment < 15) {
        get().unlockAchievement("butterfly_reformer");
      }
      const allFive = HERO_LIST.every(
        (h) =>
          nextClearedHeroIds.includes(h.id) ||
          Boolean(get().miniGameRecords[h.id])
      );
      if (allFive) {
        get().unlockAchievement("all_five_legends");
      }
    }

    const isGolden = choice.id.startsWith("golden_");
    get().triggerMissionFx({
      kind: "choice",
      title: `${scene.title} 결단`,
      subtitle: choice.epilogueNote,
      stampText: finishedChapter ? "완결" : isGolden ? "진결단" : "결단",
      accentColor: isGolden ? "#f5cc66" : chapter.themeColor,
      statDeltas: Object.entries(effectiveEffects).map(([k, v]) => ({
        label: chapter.statLabels[k as keyof KingdomStats],
        delta: v ?? 0,
      })),
    });

    if (finishedChapter) {
      get().pushToast(
        `${chapter.heroName} 챕터 완료! 실록 엔딩 평가서가 열렸습니다.`
      );
    } else {
      const nextScene = chapter.scenes.find((s) => s.actNumber === nextAct);
      get().pushToast(
        `${scene.title} 완료! 다음 목표: ${nextScene?.locationName ?? chapter.locationLabel}`
      );
    }

    void get().persistNow();
  },

  exportSavePayload: () => {
    const s = get();
    return {
      schemaVersion: 1,
      heroId: s.selectedHeroId,
      savedAt: new Date().toISOString(),
      playerPosition: s.playerPosition,
      playerRotationY: s.playerRotationY,
      currentAct: s.currentAct,
      stats: s.stats,
      historyAlignment: s.historyAlignment,
      completedSceneIds: s.completedSceneIds,
      talkedNpcIds: s.talkedNpcIds,
      inspectedRelicIds: s.inspectedRelicIds,
      completedQuestIds: s.completedQuestIds,
      chronicle: s.chronicle,
      endingSeen: s.endingSeen,
      audioMuted: s.audioMuted,
    };
  },

  persistNow: async () => {
    const payload = get().exportSavePayload();
    const heroId = get().selectedHeroId;
    await saveToIndexedDb(payload, slotKeyForHero(heroId));
    set((s) => ({
      lastSavedAt: payload.savedAt,
      hasSavedData: true,
      savedHeroSummary: {
        ...s.savedHeroSummary,
        [heroId]: { currentAct: payload.currentAct, savedAt: payload.savedAt },
      },
    }));
  },

  importSavePayload: async (payload) => {
    const heroId: HeroId = payload.heroId ?? "sejong";
    soundEngine.setMuted(payload.audioMuted);
    await saveToIndexedDb(payload, slotKeyForHero(heroId));
    set((s) => ({
      selectedHeroId: heroId,
      hasStarted: true,
      hasSavedData: true,
      lastSavedAt: payload.savedAt,
      savedHeroSummary: {
        ...s.savedHeroSummary,
        [heroId]: { currentAct: payload.currentAct, savedAt: payload.savedAt },
      },
      playerPosition: payload.playerPosition,
      playerRotationY: payload.playerRotationY,
      teleportNonce: s.teleportNonce + 1,
      currentAct: payload.currentAct,
      stats: payload.stats,
      historyAlignment: payload.historyAlignment,
      completedSceneIds: payload.completedSceneIds,
      talkedNpcIds: payload.talkedNpcIds,
      inspectedRelicIds: payload.inspectedRelicIds,
      completedQuestIds: payload.completedQuestIds,
      chronicle: payload.chronicle,
      endingSeen: payload.endingSeen,
      audioMuted: payload.audioMuted,
      activeDialogue: null,
      activeDrawer: "none",
    }));
    get().pushToast(
      `${getHeroChapter(heroId).heroName} JSON 백업 데이터를 불러왔습니다.`
    );
  },

  resetAllProgress: async () => {
    await get().startNewGame();
  },
}));
