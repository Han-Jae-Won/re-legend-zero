import type { HeroId, StoryChoice } from "@/types/game";

export interface ChronoLegacySkill {
  heroId: HeroId;
  keyNum: 1 | 2 | 3 | 4 | 5;
  name: string;
  enName: string;
  icon: string;
  color: string;
  glowColor: string;
  shortEffect: string;
  miniGameEffect: string;
  worldEffect: string;
  unlockHint: string;
}

export const CHRONO_LEGACY_ORDER: HeroId[] = [
  "sejong",
  "yisunsin",
  "jeongjo",
  "gwanggaeto",
  "yugwansun",
];

export const CHRONO_LEGACY_SKILLS: Record<HeroId, ChronoLegacySkill> = {
  sejong: {
    heroId: "sejong",
    keyNum: 1,
    name: "훈민의 눈",
    enName: "Eye of Hunmin",
    icon: "👁️",
    color: "#e8be63",
    glowColor: "#ffe494",
    shortEffect: "미니게임 +4초 · 황금 해독 분기 해금",
    miniGameEffect: "모든 미니게임 제한시간 +4초 연장",
    worldEffect: "황금 훈민 파동 발동 · 주변 숨겨진 역사 단서 감지 & 황금 선택지 해금",
    unlockHint: "세종 2장 돌파 또는 훈민정음 미니게임 클리어",
  },
  yisunsin: {
    heroId: "yisunsin",
    keyNum: 2,
    name: "학익진의 기개",
    enName: "Crane-Wing Resolve",
    icon: "🛡️",
    color: "#4db8e8",
    glowColor: "#9ee2ff",
    shortEffect: "미니게임 방어막 1회 · 3D 질주 파동",
    miniGameEffect: "미니게임 첫 실수/충돌 1회 자동 방어 (콤보 유지!)",
    worldEffect: "남해 학익진 파동 발동 · 6초간 고속 질주 가속",
    unlockHint: "이순신 2장 돌파 또는 거북선 해전 미니게임 클리어",
  },
  jeongjo: {
    heroId: "jeongjo",
    keyNum: 3,
    name: "실학의 정밀",
    enName: "Silhak Precision",
    icon: "⚙️",
    color: "#e89248",
    glowColor: "#ffc48a",
    shortEffect: "PERFECT 판정 +35% 확대",
    miniGameEffect: "거중기·만세 리듬 PERFECT 판정 및 화포 명중 반경 +35% 확대",
    worldEffect: "화성 실학 공명 파동 · 정밀 탐색 시야 확장",
    unlockHint: "정조 2장 돌파 또는 거중기 축성 미니게임 클리어",
  },
  gwanggaeto: {
    heroId: "gwanggaeto",
    keyNum: 4,
    name: "영락의 기상",
    enName: "Yeongnak Charge",
    icon: "🐎",
    color: "#d95b48",
    glowColor: "#ff9b85",
    shortEffect: "3D 이동속도 +18% · 콤보 점수 +25%",
    miniGameEffect: "모든 미니게임 콤보 가산점 +25% 증폭",
    worldEffect: "고구려 개마 돌격 파동 · 상시 이동 속도 +18% 강화",
    unlockHint: "광개토 2장 돌파 또는 개마무사 돌격 미니게임 클리어",
  },
  yugwansun: {
    heroId: "yugwansun",
    keyNum: 5,
    name: "만세의 연대",
    enName: "Manse Unity",
    icon: "🌸",
    color: "#f07596",
    glowColor: "#ffc2d4",
    shortEffect: "미니게임 최종점수 +15% · 진엔딩 가속",
    miniGameEffect: "모든 미니게임 최종 점수 +15% 연대 보너스",
    worldEffect: "3·1 벚꽃 연대 파동 · 스토리 결단 시 민심/연대 +6 추가 획득",
    unlockHint: "유관순 2장 돌파 또는 만세 웨이브 미니게임 클리어",
  },
};

/**
 * Exclusive Golden Chrono-Mastery Choice unlocked in Act 3 & Act 4 when the player
 * actively investigates >= 2 3D clues, clears the chapter mini-game, or wields Eye of Hunmin.
 */
export const GOLDEN_LEGACY_CHOICES: Record<HeroId, StoryChoice> = {
  sejong: {
    id: "golden_sejong_legacy",
    label: "★ [시공 계승 진결단] 훈민정음·혼천의·측우기를 하나로 묶어 만백성 개방 과학문명을 열다",
    description: "수집한 역사 단서와 시련의 성취를 결합해 집현전·장영실·백성이 함께하는 황금 역사를 엽니다.",
    effects: { people: 14, scholarship: 14, science: 14, authority: 12 },
    historyShift: 20,
    chronicleEntry: "세종께서 훈민정음과 과학 발명을 만백성에게 개방하여 황금 르네상스를 열었다.",
    epilogueNote: "시공의 지혜가 결합되어 조선은 문자와 과학을 만백성에게 개방한 황금 르네상스를 이루었다.",
  },
  yisunsin: {
    id: "golden_yisunsin_legacy",
    label: "★ [시공 계승 진결단] 학익진과 개량 거북선, 민관 합동 보급망으로 남해를 완벽히 수호하다",
    description: "단서 조사와 해전 시련의 전술을 총동원해 한산도에서 명량까지 단 한 척의 손실도 막아냅니다.",
    effects: { people: 14, scholarship: 12, science: 14, authority: 15 },
    historyShift: 20,
    chronicleEntry: "충무공이 학익진과 개량 거북선으로 남해를 완전 제압하여 불패의 전설을 세웠다.",
    epilogueNote: "학익진의 기개와 민관 연대가 결합해 임진왜란의 전세를 압도적으로 뒤집었다.",
  },
  jeongjo: {
    id: "golden_jeongjo_legacy",
    label: "★ [시공 계승 진결단] 거중기·규장각·신해통공을 하나로 잇는 조선 근대 개혁 대헌장을 반포하다",
    description: "수원 화성의 실학 기술과 상업 개혁을 제도화해 백성이 주도하는 근대 도시를 완성합니다.",
    effects: { people: 14, scholarship: 14, science: 15, authority: 12 },
    historyShift: 20,
    chronicleEntry: "정조께서 실학과 신해통공을 제도화하여 수원 화성을 근대 계획 도시로 완성하였다.",
    epilogueNote: "실학의 정밀함이 제도로 뿌리내려 수원 화성은 동아시아 최고의 계획 신도시로 도약했다.",
  },
  gwanggaeto: {
    id: "golden_gwanggaeto_legacy",
    label: "★ [시공 계승 진결단] 개마무사의 무위와 태학의 문치를 겸비해 동북아 평화 제국을 세우다",
    description: "요동 평정과 신라 구원을 넘어 정복이 아닌 공존과 번영의 영락 대제국을 완성합니다.",
    effects: { people: 14, scholarship: 12, science: 13, authority: 16 },
    historyShift: 20,
    chronicleEntry: "광개토대왕이 개마무사의 무위와 태학의 문치로 영락 평화 대제국을 수립하였다.",
    epilogueNote: "영락의 기상 아래 백성이 은성하고 국력이 융성한 고구려 황금 시대가 만주 벌판에 기록되었다.",
  },
  yugwansun: {
    id: "golden_yugwansun_legacy",
    label: "★ [시공 계승 진결단] 아우내의 횃불과 5대 위인의 시공 연대로 2026년 자유 대한민국을 밝히다",
    description: "비폭력 평화 만세의 정신을 시대를 초월한 연대로 승화시켜 꺼지지 않는 독립의 등불을 올립니다.",
    effects: { people: 16, scholarship: 14, science: 12, authority: 14 },
    historyShift: 20,
    chronicleEntry: "아우내 장터의 태극기 함성이 5대 위인의 유산과 하나 되어 자유 대한민국의 초석이 되었다.",
    epilogueNote: "1919년 봄날의 태극기 물결이 5대 위인의 유산과 만나 2026년 오늘까지 빛나는 자유의 역사가 되었다.",
  },
};

export interface ChronoRiftNode {
  id: string;
  name: string;
  subtitle: string;
  position: [number, number, number];
  rewardStats: Partial<{
    people: number;
    scholarship: number;
    science: number;
    authority: number;
  }>;
}

/**
 * 3D Field Action RPG Anomalies ("시간 균열") spawned on open walkable ground in every era.
 * Players move near them in 3D and unleash Space / F / 1-5 Chrono-Wave skills to shatter them!
 */
export const CHRONO_RIFTS_BY_HERO: Record<HeroId, ChronoRiftNode[]> = {
  sejong: [
    {
      id: "rift-sejong-1",
      name: "왜곡된 훈민 초고 균열",
      subtitle: "근정전 남마당 좌측 · 어둠의 먹구름",
      position: [-6.2, 0, 12.8],
      rewardStats: { people: 4, scholarship: 5 },
    },
    {
      id: "rift-sejong-2",
      name: "멈춘 혼천의 시계 균열",
      subtitle: "근정전 남마당 우측 · 시간 정지체",
      position: [6.4, 0, 10.6],
      rewardStats: { science: 6, authority: 3 },
    },
    {
      id: "rift-sejong-3",
      name: "어좌 앞 침묵의 균열",
      subtitle: "근정전 월대 서쪽 계단 · 역사 망각 파동",
      position: [-6.8, 0, -2.5],
      rewardStats: { people: 5, scholarship: 4, science: 4 },
    },
  ],
  yisunsin: [
    {
      id: "rift-yisunsin-1",
      name: "남해 안개 왜곡 균열",
      subtitle: "통제영 선착장 좌측 · 해무 소용돌이",
      position: [-6.5, 0, 12.5],
      rewardStats: { authority: 5, people: 4 },
    },
    {
      id: "rift-yisunsin-2",
      name: "화포 불발 시간 균열",
      subtitle: "통제영 훈련장 우측 · 잔향 파편",
      position: [6.5, 0, 10.2],
      rewardStats: { science: 5, authority: 4 },
    },
    {
      id: "rift-yisunsin-3",
      name: "학익진 붕괴 환상 균열",
      subtitle: "제승당 앞 중앙 광장 · 적선 망령",
      position: [0.0, 0, 5.0],
      rewardStats: { authority: 6, people: 4, science: 3 },
    },
  ],
  jeongjo: [
    {
      id: "rift-jeongjo-1",
      name: "정체된 상업 특권 균열",
      subtitle: "행궁 남광장 좌측 · 구습의 그림자",
      position: [-6.2, 0, 12.6],
      rewardStats: { people: 5, authority: 4 },
    },
    {
      id: "rift-jeongjo-2",
      name: "거중기 설계 유실 균열",
      subtitle: "행궁 남광장 우측 · 톱니 왜곡체",
      position: [6.2, 0, 10.4],
      rewardStats: { science: 6, scholarship: 4 },
    },
    {
      id: "rift-jeongjo-3",
      name: "화성 축성 지연 균열",
      subtitle: "봉수당 앞 중앙 어도 · 시간 균열핵",
      position: [0.0, 0, 5.0],
      rewardStats: { scholarship: 5, science: 5, people: 3 },
    },
  ],
  gwanggaeto: [
    {
      id: "rift-gwanggaeto-1",
      name: "요동 한파 왜곡 균열",
      subtitle: "국내성 연병장 좌측 · 설원 균열핵",
      position: [-6.4, 0, 12.8],
      rewardStats: { authority: 6, people: 3 },
    },
    {
      id: "rift-gwanggaeto-2",
      name: "부러진 삼족오 기치 균열",
      subtitle: "국내성 연병장 우측 · 전장 망령",
      position: [6.4, 0, 10.5],
      rewardStats: { science: 5, authority: 5 },
    },
    {
      id: "rift-gwanggaeto-3",
      name: "영락 비문 망각 균열",
      subtitle: "국내성 대전 앞 중앙 · 시공 파편",
      position: [0.0, 0, 5.2],
      rewardStats: { authority: 6, scholarship: 4, people: 4 },
    },
  ],
  yugwansun: [
    {
      id: "rift-yugwansun-1",
      name: "침묵의 감시 균열",
      subtitle: "아우내 장터 입구 좌측 · 억압의 장막",
      position: [-6.0, 0, 12.6],
      rewardStats: { people: 6, authority: 4 },
    },
    {
      id: "rift-yugwansun-2",
      name: "찢긴 태극기 시간 균열",
      subtitle: "아우내 장터 우측 · 기억 침식체",
      position: [6.2, 0, 10.4],
      rewardStats: { scholarship: 5, people: 5 },
    },
    {
      id: "rift-yugwansun-3",
      name: "꺼져가는 봉화 균열",
      subtitle: "만세 광장 중앙 · 거대 시공 왜곡",
      position: [0.0, 0, 5.0],
      rewardStats: { people: 6, scholarship: 4, authority: 4 },
    },
  ],
};

