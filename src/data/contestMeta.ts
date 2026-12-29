import type { HeroId, KingdomStats } from "@/types/game";

export type MiniGameRank = "S" | "A" | "B";

export interface MiniGameRecord {
  bestScore: number;
  bestRank: MiniGameRank;
  plays: number;
  clearedAt: string;
}

export interface HeroMiniGameMeta {
  heroId: HeroId;
  title: string;
  subtitle: string;
  genreTag: string;
  controlsHint: string;
  accentColor: string;
  sRankThreshold: number;
  aRankThreshold: number;
  rewardStat: keyof KingdomStats;
  rewardLabel: string;
}

export const HERO_MINIGAMES: Record<HeroId, HeroMiniGameMeta> = {
  sejong: {
    heroId: "sejong",
    title: "훈민정음 활자 조판",
    subtitle: "백성의 사연을 담은 핵심 어휘를 제한 시간 안에 빠르게 조판하십시오",
    genreTag: "퍼즐 · 타이밍",
    controlsHint: "키보드 1~9 / 방향키+Space / QWE·ASD·ZXC 또는 활자 클릭",
    accentColor: "#d5a956",
    sRankThreshold: 900,
    aRankThreshold: 550,
    rewardStat: "scholarship",
    rewardLabel: "학문·민심 대폭 상승",
  },
  yisunsin: {
    heroId: "yisunsin",
    title: "한산도 학익진 거북선 해전",
    subtitle: "밀려오는 왜군 전함을 거북선 천자총통으로 조준·격침하십시오",
    genreTag: "해전 슈팅 액션",
    controlsHint: "←/→(A/D) 조타 · Space/↑ 발포 · X/Shift 일제사격 (마우스 가능)",
    accentColor: "#46a6d8",
    sRankThreshold: 1100,
    aRankThreshold: 650,
    rewardStat: "authority",
    rewardLabel: "수군 위세·사기 대폭 상승",
  },
  jeongjo: {
    heroId: "jeongjo",
    title: "수원 화성 거중기 축성",
    subtitle: "흔들리는 거중기 도르래의 황금 타이밍에 맞춰 성돌을 완벽히 쌓으십시오",
    genreTag: "정밀 타이밍 액션",
    controlsHint: "중앙 정렬 순간 Space / ↓ / Enter 또는 화면 터치",
    accentColor: "#d9823c",
    sRankThreshold: 950,
    aRankThreshold: 580,
    rewardStat: "science",
    rewardLabel: "실학 기술·민심 대폭 상승",
  },
  gwanggaeto: {
    heroId: "gwanggaeto",
    title: "요동성 개마무사 기마 돌격",
    subtitle: "3차선 설원 전장을 질주하며 방책을 피하고 요동성 관문을 돌파하십시오",
    genreTag: "3레인 돌격 러너",
    controlsHint: "←/→(A/D) 또는 1·2·3 차선 이동 · Space/↑ 기마 가속 돌격",
    accentColor: "#8ecae6",
    sRankThreshold: 1050,
    aRankThreshold: 620,
    rewardStat: "authority",
    rewardLabel: "기마 위세·영토 확장",
  },
  yugwansun: {
    heroId: "yugwansun",
    title: "아우내 장터 만세 웨이브",
    subtitle: "박자에 맞춰 태극기 4패드를 눌러 아우내 장터에 독립의 함성을 퍼뜨리십시오",
    genreTag: "리듬 · 콤보 액션",
    controlsHint: "원이 겹칠 때 D·F·J·K / 1·2·3·4 / 방향키 또는 패드 터치",
    accentColor: "#e65c6b",
    sRankThreshold: 1050,
    aRankThreshold: 620,
    rewardStat: "people",
    rewardLabel: "독립 열기·민족 연대 상승",
  },
};

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: "bronze" | "silver" | "gold";
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first_regression",
    title: "첫 회귀의 발걸음",
    description: "역사 속 위인의 몸으로 첫 챕터에 입장했습니다.",
    icon: "⏳",
    tier: "bronze",
  },
  {
    id: "first_choice",
    title: "역사의 첫 결단",
    description: "스토리 분기에서 첫 번째 역사적 결정을 내렸습니다.",
    icon: "📜",
    tier: "bronze",
  },
  {
    id: "relic_hunter",
    title: "국보 탐구자",
    description: "3D 월드에서 역사 유물 또는 장소를 2회 이상 조사했습니다.",
    icon: "🏺",
    tier: "bronze",
  },
  {
    id: "minigame_sejong",
    title: "훈민정음 명조판사",
    description: "세종대왕 시그니처 미니게임 [훈민정음 활자 조판]을 클리어했습니다.",
    icon: "🖋️",
    tier: "silver",
  },
  {
    id: "minigame_yisunsin",
    title: "한산도 명사수",
    description: "이순신 시그니처 미니게임 [한산도 거북선 해전]을 클리어했습니다.",
    icon: "🐢",
    tier: "silver",
  },
  {
    id: "minigame_jeongjo",
    title: "화성 축성의 거장",
    description: "정조대왕 시그니처 미니게임 [거중기 축성]을 클리어했습니다.",
    icon: "🏯",
    tier: "silver",
  },
  {
    id: "minigame_gwanggaeto",
    title: "요동 평정의 선봉",
    description: "광개토대왕 시그니처 미니게임 [개마무사 돌격]을 클리어했습니다.",
    icon: "⚔️",
    tier: "silver",
  },
  {
    id: "minigame_yugwansun",
    title: "아우내의 불꽃",
    description: "유관순 열사 시그니처 미니게임 [만세 웨이브]를 클리어했습니다.",
    icon: "🇰🇷",
    tier: "silver",
  },
  {
    id: "arcade_s_rank",
    title: "시대를 초월한 S등급",
    description: "시그니처 미니게임 중 하나 이상에서 최고 등급(S)을 달성했습니다.",
    icon: "👑",
    tier: "gold",
  },
  {
    id: "butterfly_reformer",
    title: "나비효과의 설계자",
    description: "정사를 비트는 개혁·대체역사 분기로 챕터 엔딩을 열었습니다.",
    icon: "🦋",
    tier: "gold",
  },
  {
    id: "arcade_master_3",
    title: "전설의 아케이드 마스터",
    description: "서로 다른 3명 이상의 위인 시그니처 미니게임을 클리어했습니다.",
    icon: "🎮",
    tier: "gold",
  },
  {
    id: "all_five_legends",
    title: "진정한 역사의 계승자",
    description: "5대 위인의 챕터 또는 시그니처 시련을 모두 완수했습니다.",
    icon: "🌟",
    tier: "gold",
  },
];

export interface ButterflyEffectReport {
  paperEdition: string;
  headline2026: string;
  subhead2026: string;
  article2026: string;
  realHistoryCitation: string;
  realHistorySummary: string;
  timelineLabel: "정사 계승 타임라인" | "개혁 나비효과 타임라인" | "강권 대체역사 타임라인";
  divergencePercent: number;
}

export function getButterflyEffectReport(
  heroId: HeroId,
  historyAlignment: number,
  stats: KingdomStats,
  miniGameBestRank?: MiniGameRank
): ButterflyEffectReport {
  const isOrthodox = historyAlignment >= 20;
  const isRadical = historyAlignment < 0;
  const rankBonus =
    miniGameBestRank === "S"
      ? " (시그니처 시련 S등급 보정)"
      : miniGameBestRank === "A"
        ? " (시그니처 시련 A등급 보정)"
        : "";

  const divergencePercent = isOrthodox
    ? 8
    : isRadical
      ? Math.min(96, 62 + Math.abs(historyAlignment))
      : 34;

  const timelineLabel: ButterflyEffectReport["timelineLabel"] = isOrthodox
    ? "정사 계승 타임라인"
    : isRadical
      ? "강권 대체역사 타임라인"
      : "개혁 나비효과 타임라인";

  if (heroId === "sejong") {
    return {
      paperEdition: "2026년 10월 9일 · 대한 회귀 특보 제1446호",
      timelineLabel,
      divergencePercent,
      realHistoryCitation: "《세종실록》 28년 9월 29일조",
      realHistorySummary:
        "실제 역사에서 세종은 1443년 훈민정음을 창제하고 3년간 검증을 거쳐 1446년 해례본을 반포했습니다.",
      headline2026: isRadical
        ? "「한글 세계 공용 문자 채택 40주년」… 1444년 조기 금속활자 보급이 580년 앞당긴 문명"
        : isOrthodox
          ? "「한글·자주 천문학 유네스코 통합 등재」… 세종 르네상스가 빚은 2026 AI 언어 강국"
          : "「조선 실용 과학·언문 합작 580년」… 2026년 대한민국, 세계 디지털 문해력 1위 수성",
      subhead2026: `회귀자 세종의 결단으로 민심 ${stats.people} · 과학 ${stats.science} 달성${rankBonus}`,
      article2026: isRadical
        ? "집현전 반대를 단호히 돌파하고 전국 향교에 한글 금속활자를 조기 보급한 당신의 회귀 결단은 동아시아 지식 혁명을 200년 앞당겼습니다. 2026년 서울은 세계 언어 인공지능과 오픈 과학의 심장부로 자리매김했습니다."
        : "백성의 목소리를 끝까지 경청하며 훈민정음과 혼천의·측우기를 완성한 성군의 유산이 오늘날까지 이어져, 2026년 대한민국은 인문학과 첨단 과학이 조화를 이룬 문화 대국으로 찬사받고 있습니다.",
    };
  }

  if (heroId === "yisunsin") {
    return {
      paperEdition: "2026년 8월 14일 · 남해 회귀 특보 제1592호",
      timelineLabel,
      divergencePercent,
      realHistoryCitation: "《난중일기》 임진년 7월 8일 한산도 대첩",
      realHistorySummary:
        "실제 역사에서 이순신은 학익진과 거북선으로 왜선 59척을 격침하며 남해 제해권을 완전히 장악했습니다.",
      headline2026: isRadical
        ? "「동아시아 해양 평화 협정 430주년」… 한산도 대승 직후 쓰시마 봉쇄가 바꾼 근대사"
        : "「대한민국 친환경 스마트 거북선 세계 점유율 1위」… 충무공 조선공학의 현대적 부활",
      subhead2026: `한산도 수군 위세 ${stats.authority} · 전략 기술 ${stats.science}${rankBonus}`,
      article2026: isRadical
        ? "한산도에서 적의 보급로를 단숨에 끊고 철갑 거북선 선단을 조기 양산한 당신의 결단은 임진왜란을 2년 만에 종결시켰습니다. 2026년 남해안은 세계 최대의 해양 과학·평화 항로로 번영하고 있습니다."
        : "한 척의 배와 한 명의 수군도 헛되이 잃지 않았던 충무공의 치밀한 전략과 조선술이 430년을 넘어 2026년 대한민국을 세계 최고의 해양·조선 기술 강국으로 이끌었습니다.",
    };
  }

  if (heroId === "jeongjo") {
    return {
      paperEdition: "2026년 9월 10일 · 화성 회귀 특보 제1796호",
      timelineLabel,
      divergencePercent,
      realHistoryCitation: "《화성성역의궤》 정조 20년 준공 기록",
      realHistorySummary:
        "실제 역사에서 정조는 정약용의 거중기와 임금 노동 제도를 도입해 2년 9개월 만에 수원 화성을 완공했습니다.",
      headline2026: isRadical
        ? "「수원 신도시 수도 이전 230주년」… 18세기 실학 산업혁명이 만든 동북아 상업 허브"
        : "「수원 화성 스마트 헤리티지 도시」… 정조의 공정 임금·실학 건축이 2026년 표준이 되다",
      subhead2026: `규장각 학문 ${stats.scholarship} · 실학 공학 ${stats.science}${rankBonus}`,
      article2026: isRadical
        ? "노론 기득권을 넘어 신해통공과 화성 상업 특구를 전면 개방한 회귀 개혁으로 조선은 18세기 말 이미 독자적 산업화를 시작했습니다. 2026년 수원은 전통 성곽과 최첨단 연구단지가 공존하는 세계적 계획도시입니다."
        : "백성에게 정당한 품삯을 지급하고 거중기로 땀을 덜어준 정조와 다산 정약용의 정신이 2026년 대한민국의 공정 경제와 친환경 건축 공학의 뿌리로 빛나고 있습니다.",
    };
  }

  if (heroId === "gwanggaeto") {
    return {
      paperEdition: "2026년 5월 20일 · 영락 회귀 특보 제391호",
      timelineLabel,
      divergencePercent,
      realHistoryCitation: "《광개토대왕릉비》 영락 연호 정복 기록",
      realHistorySummary:
        "실제 역사에서 광개토대왕은 독자 연호 '영락'을 선포하고 64성 1,400촌을 개척하며 동북아 패권을 세웠습니다.",
      headline2026: isRadical
        ? "「유라시아 고속철도 영락 회랑 개통」… 요동·만주 대통합이 열어젖힌 대륙 실크로드"
        : "「고구려 영락 천년 문화권 엑스포 성황」… 기상과 포용의 대제국 유산, 2026년을 잇다",
      subhead2026: `기마 위세 ${stats.authority} · 제국 민심 ${stats.people}${rankBonus}`,
      article2026: isRadical
        ? "요동 평정 직후 태학과 북방 교역망을 대대적으로 확충한 당신의 회귀 전략은 한반도와 대륙을 잇는 거대한 문화 경제권을 구축했습니다. 2026년 서울에서 출발한 고속열차가 고구려 옛 길을 따라 대륙으로 뻗어갑니다."
        : "강력한 개마무사의 기상 위에 피정복민까지 품는 포용의 정치를 펼친 영락대왕의 리더십은 2026년 오늘날까지도 한민족의 당당한 자주 정신으로 계승되고 있습니다.",
    };
  }

  return {
    paperEdition: "2026년 3월 1일 · 독립 회귀 특보 제1919호",
    timelineLabel,
    divergencePercent,
    realHistoryCitation: "1919년 4월 1일 아우내 장터 독립만세운동 공판 기록",
    realHistorySummary:
      "실제 역사에서 18세 유관순 열사는 아우내 장터에서 수천 군중과 태극기를 흔들며 3·1 독립 정신을 전국으로 확산시켰습니다.",
    headline2026: isRadical
      ? "「1919 비폭력 시민연대 국제 인권상」… 아우내의 외침이 앞당긴 한반도 자주독립과 민주헌정"
      : "「3·1 독립선언 107주년」… 아우내 장터의 작은 태극기가 피워낸 2026년 자유 민주 대한민국",
    subhead2026: `민족 연대 ${stats.people} · 독립 정신 ${stats.authority}${rankBonus}`,
    article2026: isRadical
      ? "아우내 장터의 만세 물결을 상하이 임시정부와 국제 외교망까지 즉각 연결한 당신의 회귀 결단은 전 세계 식민지 해방 운동의 등불이 되었습니다. 2026년 대한민국은 아시아 민주주의와 인권의 상징으로 존경받고 있습니다."
      : "어떠한 탄압 앞에서도 꺾이지 않았던 유관순 열사와 청년 동지들의 용기가 107년의 세월을 넘어 2026년 오늘, 우리가 누리는 자유와 당당한 주권의 토대가 되었습니다.",
  };
}
