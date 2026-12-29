export type HeroId =
  | "sejong"
  | "yisunsin"
  | "jeongjo"
  | "gwanggaeto"
  | "yugwansun";

export type CharacterArchetype =
  | "sejong"
  | "jang"
  | "jeong"
  | "choi"
  | "kim"
  | "yisunsin"
  | "nadaeyong"
  | "kwonyul"
  | "ryuseongryong"
  | "jeongjo"
  | "jeongyakyong"
  | "pakjega"
  | "gwanggaeto"
  | "goguryeo_general"
  | "goguryeo_scholar"
  | "yugwansun"
  | "kimgu"
  | "ahnchangho"
  | "yunbonggil";

export type StatKey = "people" | "scholarship" | "science" | "authority";

export interface KingdomStats {
  people: number;
  scholarship: number;
  science: number;
  authority: number;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export type NpcId = string;
export type RelicId = string;

export interface DialogueLine {
  speaker: string;
  role: string;
  text: string;
  portrait?: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  description: string;
  effects: Partial<KingdomStats>;
  historyShift: number;
  chronicleEntry: string;
  epilogueNote: string;
}

export interface StoryScene {
  id: string;
  actNumber: 1 | 2 | 3 | 4;
  yearLabel: string;
  title: string;
  locationName: string;
  objectiveSummary: string;
  targetNpcId?: NpcId;
  targetRelicId?: RelicId;
  targetPosition: [number, number, number];
  skyMood: "dawn" | "morning" | "afternoon" | "golden";
  introLines: DialogueLine[];
  choices: StoryChoice[];
}

export interface NpcDefinition {
  id: NpcId;
  archetype?: CharacterArchetype;
  portrait?: string;
  name: string;
  title: string;
  position: [number, number, number];
  rotationY: number;
  robeColor: string;
  trimColor: string;
  hatType:
    | "samo"
    | "gat"
    | "paeraengi"
    | "jeollip"
    | "tugu"
    | "jougwan"
    | "modern"
    | "none";
  actAvailable: number;
  greetings: Record<number, DialogueLine[]>;
  afterActLines: DialogueLine[];
}

export interface RelicDefinition {
  id: RelicId;
  name: string;
  subtitle: string;
  position: [number, number, number];
  questId?: string;
  isMainTrigger?: boolean;
  inspectLines: DialogueLine[];
  rewardStats: Partial<KingdomStats>;
}

export interface QuestDefinition {
  id: string;
  type: "main" | "side";
  actRequired: number;
  title: string;
  description: string;
  hint: string;
  targetLabel: string;
  targetPosition: [number, number, number];
  rewardSummary: string;
}

export interface ChronicleRecord {
  sceneId: string;
  actNumber: number;
  yearLabel: string;
  sceneTitle: string;
  choiceId: string;
  choiceLabel: string;
  chronicleEntry: string;
  timestamp: string;
}

export interface EndingResult {
  id: string;
  rank: "S" | "A" | "B" | "C";
  title: string;
  subtitle: string;
  historyBranch: string;
  summary: string;
  verdictQuote: string;
  totalScore: number;
}

export interface HeroChapterDefinition {
  id: HeroId;
  heroName: string;
  heroTitle: string;
  eraLabel: string;
  locationLabel: string;
  chapterTitle: string;
  chapterSubtitle: string;
  summary: string;
  heroPortrait: string;
  heroArchetype: CharacterArchetype;
  themeColor: string;
  statLabels: Record<StatKey, string>;
  initialStats: KingdomStats;
  mapLabels: {
    north: string;
    west: string;
    east: string;
  };
  scenes: StoryScene[];
  npcs: NpcDefinition[];
  relics: RelicDefinition[];
  quests: QuestDefinition[];
  evaluateEnding: (
    stats: KingdomStats,
    historyAlignment: number,
    completedQuestCount: number
  ) => EndingResult;
}

export interface GreatFigureProfile {
  id: string;
  name: string;
  title: string;
  era: string;
  chapterId: HeroId;
  playable: boolean;
  portrait: string;
  bio: string;
  quote: string;
}

export interface MissionFxEvent {
  id: number;
  kind: "choice" | "mission-start" | "quest-complete";
  title: string;
  subtitle: string;
  stampText: string;
  accentColor: string;
  statDeltas: { label: string; delta: number }[];
}

export interface SavePayloadV1 {
  schemaVersion: 1;
  heroId?: HeroId;
  savedAt: string;
  playerPosition: [number, number, number];
  playerRotationY: number;
  currentAct: number;
  stats: KingdomStats;
  historyAlignment: number;
  completedSceneIds: string[];
  talkedNpcIds: NpcId[];
  inspectedRelicIds: RelicId[];
  completedQuestIds: string[];
  chronicle: ChronicleRecord[];
  endingSeen: boolean;
  audioMuted: boolean;
}
