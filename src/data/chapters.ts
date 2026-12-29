import {
  EXTRA_GREAT_FIGURES,
  EXTRA_HERO_CHAPTERS,
} from "@/data/extraChapters";
import {
  evaluateEnding as evaluateSejongEnding,
  INITIAL_STATS as SEJONG_INITIAL_STATS,
  NPCS as SEJONG_NPCS,
  QUESTS as SEJONG_QUESTS,
  RELICS as SEJONG_RELICS,
  STORY_SCENES as SEJONG_SCENES,
} from "@/data/sejongChapter";
import type {
  EndingResult,
  GreatFigureProfile,
  HeroChapterDefinition,
  HeroId,
  KingdomStats,
  NpcDefinition,
  QuestDefinition,
  RelicDefinition,
  StoryScene,
} from "@/types/game";

// ============================================================================
// CHAPTER 2: 충무공 이순신 (1592 ~ 1597 · 한산도 통제영)
// ============================================================================

const YISUNSIN_SCENES: StoryScene[] = [
  {
    id: "yi-act-1-okpo",
    actNumber: 1,
    yearLabel: "선조 25년 (1592. 5)",
    title: "제1장 · 옥포 출정, 흔들리지 않는 첫 북소리",
    locationName: "통제영 남문 부두 광장",
    objectiveSummary:
      "남문 광장의 남해 어부(김서방)와 대화하여 왜군 함대의 동태와 백성의 소식을 들으십시오.",
    targetNpcId: "yi_fisherman",
    targetPosition: [-6.5, 0, 16.5],
    skyMood: "dawn",
    introLines: [
      {
        speaker: "남해 어부 김서방",
        role: "통영·옥포 앞바다 뱃사공",
        portrait: "/images/portraits/kim.jpg",
        text: "사또! 큰일이 났사옵니다! 왜군 대선단 수십 척이 부산을 넘어 옥포 앞바다까지 밀려와 마을을 불태우고 있사옵니다. 경상우수영은 이미 무너졌다 하옵니다!",
      },
      {
        speaker: "충무공 이순신",
        role: "전라좌수사 · 삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "침착하라. 바다의 물길과 조류는 이 땅 백성이 가장 잘 안다. 네가 본 적선의 숫자와 정박한 포구를 소상히 일러 다오.",
      },
      {
        speaker: "남해 어부 김서방",
        role: "통영·옥포 앞바다 뱃사공",
        portrait: "/images/portraits/kim.jpg",
        text: "적선 쉰여 척이 옥포 포구에 닻을 내리고 약탈 중이옵니다! 관할 밖이라 출전을 망설이는 장수들도 있다 들었사온데, 장군께서는 어찌하시겠사옵니까?",
      },
    ],
    choices: [
      {
        id: "yi1-immediate-sortie",
        label: "“경상도 또한 임금의 땅이다!” 전 함대 즉각 출정을 명한다",
        description:
          "관할을 따지지 않고 전라좌수영 정예 판옥선을 이끌고 옥포로 출격하여 첫 대승을 거둡니다.",
        effects: { people: 16, authority: 10, scholarship: 4 },
        historyShift: 15,
        chronicleEntry:
          "관할의 경계를 넘어 옥포로 출정해 적선 26척을 격파하니, 패색 짙던 조선에 첫 승전보가 울렸다.",
        epilogueNote: "주저 없는 결단으로 임진왜란 첫 해전 대승을 열었습니다.",
      },
      {
        id: "yi1-scout-tide",
        label: "어부들을 향도로 세워 물때와 화공 각도를 먼저 정밀 정찰한다",
        description:
          "바다 지리를 꿰뚫는 어민들과 협력하여 아군 피해 없는 완벽한 기습 전술을 설계합니다.",
        effects: { scholarship: 14, people: 10, science: 6 },
        historyShift: 10,
        chronicleEntry:
          "남해 어민을 길잡이로 삼아 조류와 지형을 면밀히 살핀 뒤 적진을 기습하여 아군 사상자 없이 승리했다.",
        epilogueNote: "치밀한 정보전과 민군 협력으로 완벽한 승리를 일궜습니다.",
      },
      {
        id: "yi1-fortify-discipline",
        label: "군율을 엄히 세워 도망병을 처단하고 방어 태세를 완비한 뒤 출정한다",
        description:
          "흔들리는 수군 기강을 단숨에 바로잡아 흔들리지 않는 강철 군대를 만듭니다.",
        effects: { authority: 18, science: 6, people: -4 },
        historyShift: -5,
        chronicleEntry:
          "엄격한 군법으로 수군의 기강을 다잡아 한 치의 흔들림 없는 전투 대오를 완성했다.",
        epilogueNote: "추상같은 군율로 조선 수군을 무적의 정예로 단련했습니다.",
      },
    ],
  },
  {
    id: "yi-act-2-turtleship",
    actNumber: 2,
    yearLabel: "선조 25년 (1592. 6)",
    title: "제2장 · 돌격선 거북선, 바다를 가르다",
    locationName: "동측 조선소 · 거북선 계류장",
    objectiveSummary:
      "동쪽 거북선 선창의 군관 나대용을 만나 거북선 화포와 철갑 지붕을 최종 점검하십시오.",
    targetNpcId: "yi_nadaeyong",
    targetPosition: [13.5, 0, -2],
    skyMood: "morning",
    introLines: [
      {
        speaker: "나대용",
        role: "조선 수군 군관 · 거북선 설계 총책",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "장군! 드디어 용두(龍頭)에서 유황 연기를 뿜고 등판에 송곳칼을 꽂은 귀선(거북선)의 진수가 끝났사옵니다. 적의 조총과 등선 백병전을 완벽히 막아낼 것이옵니다!",
      },
      {
        speaker: "충무공 이순신",
        role: "전라좌수사 · 삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "참으로 수고가 많았네. 적의 주력은 배에 올라타 칼을 휘두르는 등선전술이나, 우리에게는 천자·지자·현자총통이 있네. 거북선을 어떤 교리의 핵심으로 운용할까?",
      },
      {
        speaker: "나대용",
        role: "조선 수군 군관 · 거북선 설계 총책",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "선봉 돌격으로 적진을 붕괴시키는 방안, 화포 사격을 극대화하는 방안, 판옥선들과 연합 진형을 짜는 방안이 있사옵니다. 장군의 명을 내리시옵소서.",
      },
    ],
    choices: [
      {
        id: "yi2-vanguard-break",
        label: "거북선을 최선봉 돌격선으로 세우고 판옥선 화포 일제사격과 연계한다",
        description:
          "거북선이 적의 지휘선을 돌파해 진형을 흔들고, 뒤따르는 판옥선이 함포로 괴멸시키는 조선 수군 필승 교리를 완성합니다.",
        effects: { science: 18, scholarship: 10, people: 6 },
        historyShift: 15,
        chronicleEntry:
          "사천·당포 해전에서 거북선을 선봉 돌격선으로 투입해 적진을 단숨에 분쇄하니 왜군이 공포에 떨었다.",
        epilogueNote: "거북선과 판옥선 화포를 결합한 세계 해전사의 걸작 전술을 완성했습니다.",
      },
      {
        id: "yi2-firepower-upgrade",
        label: "대형 천자총통과 대장군전·비격진천뢰 화력 증강에 총력을 쏟는다",
        description:
          "원거리 함포 화력을 극대화해 적선이 접근조차 못 하게 제압하는 압도적 화력 우위를 구축합니다.",
        effects: { science: 22, authority: 8, people: -2 },
        historyShift: 5,
        chronicleEntry:
          "대형 화포와 신무기를 함대 전역에 확충하여 원거리 포격만으로 적선단을 침몰시켰다.",
        epilogueNote: "압도적인 함포 화력으로 남해 제해권을 완벽히 장악했습니다.",
      },
      {
        id: "yi2-mass-production",
        label: "백성·장인들을 보호하며 판옥선·거북선 보급 및 군량 자급 체제를 넓힌다",
        description:
          "둔전과 염전으로 군량을 스스로 조달해 장기전에도 지치지 않는 탄탄한 통제영을 세웁니다.",
        effects: { people: 14, science: 10, authority: 6 },
        historyShift: 10,
        chronicleEntry:
          "한산도에 둔전과 공방을 열어 피란민을 보살피고 군량과 무기를 자급자족하였다.",
        epilogueNote: "백성과 군대가 함께 살아남는 자립형 통제영의 기틀을 세웠습니다.",
      },
    ],
  },
  {
    id: "yi-act-3-hansando",
    actNumber: 3,
    yearLabel: "선조 25년 (1592. 7)",
    title: "제3장 · 한산도 대첩, 학의 날개를 펼쳐라",
    locationName: "통제영 앞마당 · 작전 군의장",
    objectiveSummary:
      "서쪽 제승당의 유성룡과 마당의 권율 도원수를 만나 한산도 결전과 육·해 합동 전략을 결단하십시오.",
    targetNpcId: "yi_kwonyul",
    targetPosition: [7.5, 0, 2.5],
    skyMood: "afternoon",
    introLines: [
      {
        speaker: "권율",
        role: "도원수 · 행주대첩의 명장",
        portrait: "/images/portraits/kwonyul.jpg",
        text: "이 통제사! 육지에서는 내가 행주와 전라도를 목숨 걸고 막아내겠소. 허나 왜장 와키자카의 정예 수군 73척이 견내량으로 밀려오고 있소. 바다 보급로를 끊지 못하면 조선의 숨통이 끊어지오!",
      },
      {
        speaker: "서애 유성룡",
        role: "영의정 · 도체찰사",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "여해(이순신의 자), 조정의 명운이 그대의 어깨에 달려 있소. 좁은 견내량은 암초가 많아 우리 판옥선이 움직이기 어렵소. 어떤 진법으로 적을 맞으려 하시오?",
      },
      {
        speaker: "충무공 이순신",
        role: "전라좌수사 · 삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "좁은 견내량에서 싸우지 않겠소. 소수 함선으로 적을 넓은 한산도 앞바다로 유인한 뒤, 학이 날개를 펼치듯 에워싸 단숨에 섬멸할 것이오.",
      },
    ],
    choices: [
      {
        id: "yi3-crane-wing",
        label: "견내량 유인 후 ‘학익진(鶴翼陣)’으로 포위해 일제 포격한다",
        description:
          "역사에 길이 남을 학익진 포위 섬멸전으로 와키자카 함대를 궤멸시키고 남해 제해권을 완전히 장악합니다.",
        effects: { scholarship: 20, science: 10, people: 10 },
        historyShift: 20,
        chronicleEntry:
          "견내량에서 적을 유인해 한산도 앞바다에서 학익진을 펼쳐 적선 59척을 격침하니, 세계 해전사의 대첩을 이루었다.",
        epilogueNote: "완벽한 학익진으로 왜군의 수륙병진 계획을 완전히 분쇄했습니다.",
      },
      {
        id: "yi3-joint-land-sea",
        label: "권율 도원수의 육군과 의병 보급망을 동시 지원하는 양동 작전을 편다",
        description:
          "수군의 제해권을 바탕으로 호남 곡창과 의병 보급로를 굳건히 지켜 전 국토의 반격 기반을 세웁니다.",
        effects: { people: 16, scholarship: 12, authority: 8 },
        historyShift: 10,
        chronicleEntry:
          "수군과 권율의 육군이 호응하여 호남 곡창과 남해 보급로를 완벽히 수호하였다.",
        epilogueNote: "육·해 합동 전략으로 전선의 균형을 조선 쪽으로 되돌렸습니다.",
      },
      {
        id: "yi3-night-raid",
        label: "정예 특공선으로 적 기함을 직접 노리는 기습 야간 돌격을 감행한다",
        description:
          "위험을 무릅쓰고 적 지휘부를 단숨에 무너뜨려 공포와 혼란을 극대화합니다.",
        effects: { authority: 18, science: 12, scholarship: -4 },
        historyShift: -10,
        chronicleEntry:
          "적 기함을 향해 정예 선단이 과감히 돌격해 지휘 체계를 마비시키고 대승을 거뒀다.",
        epilogueNote: "과감한 지휘부 타격으로 적의 전의를 완전히 꺾었습니다.",
      },
    ],
  },
  {
    id: "yi-act-4-myeongnyang",
    actNumber: 4,
    yearLabel: "선조 30년 (1597. 9)",
    title: "제4장 · 명량, 열두 척의 기적과 필사즉생",
    locationName: "제승당 월대 출정 제단",
    objectiveSummary:
      "북쪽 제승당 중앙 계단을 올라 출정 지휘대 앞에서 명량 대첩의 최후 결단을 내리십시오.",
    targetRelicId: "yi_relic_command_altar",
    targetPosition: [0, 2.0, -14.8],
    skyMood: "golden",
    introLines: [
      {
        speaker: "서애 유성룡",
        role: "영의정 · 도체찰사",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "통제사... 칠천량 패전 이후 조선 수군에 남은 배는 겨우 열두 척뿐이오. 조정에서는 수군을 폐지하고 육군에 합류하라는 교지가 내려왔소. 적선은 133척이 넘는다 하오...",
      },
      {
        speaker: "충무공 이순신",
        role: "삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "신에게는 아직 열두 척의 배가 남아 있사옵니다(今臣戰船 尙有十二). 신이 살아 있는 한, 적이 감히 우리 바다를 업신여기지 못할 것이옵니다.",
      },
      {
        speaker: "충무공 이순신",
        role: "삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "병법에 이르기를 ‘필사즉생 필생즉사(必死則生 必生則死)’라 하였다. 울돌목의 거센 물살을 등에 업고, 오늘 조선의 운명을 건 마지막 깃발을 올리겠노라!",
      },
    ],
    choices: [
      {
        id: "yi4-pilsa-jeuksa",
        label: "대장선이 홀로 최선봉에 서서 울돌목 조류를 역이용해 전군을 이끈다",
        description:
          "두려움에 떠는 장졸들 앞에서 장군 스스로 최선봉에 서고, 역조류를 활용해 133척 대함대를 기적처럼 격파합니다.",
        effects: { people: 18, scholarship: 14, authority: 14, science: 8 },
        historyShift: 20,
        chronicleEntry:
          "단 13척의 배로 133척 왜군 함대를 울돌목에서 격파하니, 필사즉생의 정신이 나라를 구했다.",
        epilogueNote: "불가능을 기적으로 바꾼 명량 대첩으로 불멸의 성웅이 되었습니다.",
      },
      {
        id: "yi4-iron-chain-trap",
        label: "울돌목 수로에 수중 함정과 화공·연속 포격 방어선을 구축한다",
        description:
          "지형과 과학적 조류 계산을 극한까지 활용하여 적은 병력으로 최대의 전과를 올립니다.",
        effects: { science: 18, scholarship: 16, authority: 8 },
        historyShift: 10,
        chronicleEntry:
          "울돌목의 조류 변화와 화포 사각을 정밀하게 계산해 적선단을 협수로에 가두고 섬멸했다.",
        epilogueNote: "치밀한 전술과 화력의 정수로 기적의 승리를 설계했습니다.",
      },
      {
        id: "yi4-people-militia",
        label: "피란선 백성들과 의병을 후방 성원진으로 세워 민관 일체의 결전을 치른다",
        description:
          "백성들의 함성과 의지가 수군을 다시 일으켜 세우는 거대한 민족 항전으로 승화시킵니다.",
        effects: { people: 22, authority: 10, scholarship: 8 },
        historyShift: 12,
        chronicleEntry:
          "남해 백성들의 피란선까지 한마음으로 기세를 올리니, 온 백성이 함께 명량의 기적을 일궈냈다.",
        epilogueNote: "군과 백성이 하나 되어 나라를 지켜낸 위대한 항전을 이뤘습니다.",
      },
    ],
  },
];

const YISUNSIN_NPCS: NpcDefinition[] = [
  {
    id: "yi_fisherman",
    archetype: "kim",
    portrait: "/images/portraits/kim.jpg",
    name: "남해 어부 김서방",
    title: "옥포·울돌목 뱃사공",
    position: [-6.5, 0, 16.5],
    rotationY: 0.55,
    robeColor: "#cfc1a8",
    trimColor: "#6e5c47",
    hatType: "paeraengi",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "남해 어부 김서방",
          role: "옥포·울돌목 뱃사공",
          portrait: "/images/portraits/kim.jpg",
          text: "장군님! 옥포 앞바다의 왜선 동태를 급히 아뢰러 왔사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "남해 어부 김서방",
        role: "옥포·울돌목 뱃사공",
        portrait: "/images/portraits/kim.jpg",
        text: "장군님께서 바다를 지켜 주시니 남해 백성들이 다시 살아갈 희망을 얻었사옵니다. 동쪽 선창에서 나대용 군관님이 거북선을 마무리하고 계시옵니다!",
      },
    ],
  },
  {
    id: "yi_nadaeyong",
    archetype: "nadaeyong",
    portrait: "/images/portraits/nadaeyong.jpg",
    name: "나대용",
    title: "군관 · 거북선 설계 총책",
    position: [13.5, 0, -2],
    rotationY: -1.45,
    robeColor: "#23354d",
    trimColor: "#b84539",
    hatType: "jeollip",
    actAvailable: 2,
    greetings: {
      1: [
        {
          speaker: "나대용",
          role: "군관 · 거북선 설계 총책",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "장군, 거북선의 철갑 지붕과 용두 화포 시험이 곧 끝납니다. 먼저 남문 광장의 어부에게 적선 정황을 확인해 주시옵소서!",
        },
      ],
      2: [
        {
          speaker: "나대용",
          role: "군관 · 거북선 설계 총책",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "장군, 거북선 출격 준비가 모두 완료되었사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "나대용",
        role: "군관 · 거북선 설계 총책",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "동쪽 계단 위 거북선 선창에 올라 용두와 화포 배치를 직접 친람해 보시옵소서!",
      },
    ],
  },
  {
    id: "yi_ryu",
    archetype: "ryuseongryong",
    portrait: "/images/portraits/ryuseongryong.jpg",
    name: "서애 유성룡",
    title: "영의정 · 도체찰사",
    position: [-14.2, 0, -1.5],
    rotationY: 1.5,
    robeColor: "#7e222a",
    trimColor: "#d5a956",
    hatType: "samo",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "서애 유성룡",
          role: "영의정 · 도체찰사",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "여해, 자네를 전라좌수사로 천거한 내 안목이 틀리지 않았음을 온 나라가 알게 될 것이네. 남문 광장에서 백성의 전언부터 듣게나.",
        },
      ],
      2: [
        {
          speaker: "서애 유성룡",
          role: "영의정 · 도체찰사",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "동쪽 선창에 나대용 군관이 거북선을 완성했다 하더군. 가서 직접 점검해 보게.",
        },
      ],
      3: [
        {
          speaker: "서애 유성룡",
          role: "영의정 · 도체찰사",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "권율 도원수가 마당에서 자네를 기다리고 있네. 한산도 앞바다의 결전을 함께 의논해 주게나.",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "서애 유성룡",
        role: "영의정 · 도체찰사",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "이 전란의 교훈을 훗날 《징비록》에 남기리라. 북쪽 제승당 월대에서 마지막 출정을 결단해 주게.",
      },
    ],
  },
  {
    id: "yi_kwonyul",
    archetype: "kwonyul",
    portrait: "/images/portraits/kwonyul.jpg",
    name: "권율 도원수",
    title: "도원수 · 행주대첩의 명장",
    position: [7.5, 0, 2.5],
    rotationY: -2.2,
    robeColor: "#262528",
    trimColor: "#d2a854",
    hatType: "jeollip",
    actAvailable: 3,
    greetings: {
      1: [
        {
          speaker: "권율 도원수",
          role: "도원수 · 행주대첩의 명장",
          portrait: "/images/portraits/kwonyul.jpg",
          text: "이순신 장군! 육지는 내가 막을 터이니 바다는 장군께 맡기겠소. 우선 남쪽의 적정부터 살피시오.",
        },
      ],
      2: [
        {
          speaker: "권율 도원수",
          role: "도원수 · 행주대첩의 명장",
          portrait: "/images/portraits/kwonyul.jpg",
          text: "새 돌격선 거북선이 완성됐다 들었소! 동쪽 선창의 나대용 군관을 만나보시오.",
        },
      ],
      3: [
        {
          speaker: "권율 도원수",
          role: "도원수 · 행주대첩의 명장",
          portrait: "/images/portraits/kwonyul.jpg",
          text: "장군, 와키자카의 대함대가 견내량에 나타났소! 지금 한산도 작전을 결단합시다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "권율 도원수",
        role: "도원수 · 행주대첩의 명장",
        portrait: "/images/portraits/kwonyul.jpg",
        text: "한산도의 대승으로 육지 왜군도 보급이 끊겼소! 이제 제승당 출정대에서 최후의 승리를 매듭지으시오!",
      },
    ],
  },
];

const YISUNSIN_RELICS: RelicDefinition[] = [
  {
    id: "yi_relic_diary",
    name: "난중일기 초고",
    subtitle: "전장의 밤마다 기록한 충무공의 진중 일지",
    position: [-5.2, 0, 5],
    questId: "yi-side-diary",
    inspectLines: [
      {
        speaker: "충무공 이순신",
        role: "삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "“한산섬 달 밝은 밤에 수루에 홀로 앉아 큰 칼 옆에 차고 깊은 시름 하는 차에...” 장수의 흔들림 없는 기록이 곧 백성과의 약속이다.",
      },
    ],
    rewardStats: { scholarship: 6, authority: 4 },
  },
  {
    id: "yi_relic_turtleship",
    name: "거북선 용두·화포대",
    subtitle: "철갑 송곳 지붕과 천자총통을 갖춘 돌격선",
    position: [22, 1.2, -2],
    questId: "yi-side-turtleship",
    inspectLines: [
      {
        speaker: "충무공 이순신",
        role: "삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "앞에는 용머리를 세워 유황 연기를 뿜고, 사방 포구에서 천자·지자총통이 불을 뿜는다. 왜선이 감히 기어오르지 못할 것이다.",
      },
    ],
    rewardStats: { science: 8, authority: 3 },
  },
  {
    id: "yi_relic_signal_flags",
    name: "수군 신호연 · 전술 해류도",
    subtitle: "울돌목과 한산도 물때를 기록한 군령 기호",
    position: [-16.2, 0, 4.2],
    questId: "yi-side-signals",
    inspectLines: [
      {
        speaker: "충무공 이순신",
        role: "삼도수군통제사",
        portrait: "/images/portraits/yisunsin.jpg",
        text: "연의 색과 문양만으로 수십 척 함선이 일사불란하게 학익진을 펼친다. 이 해류도와 신호 체계가 곧 수군의 눈과 귀다.",
      },
    ],
    rewardStats: { scholarship: 6, people: 4 },
  },
  {
    id: "yi_relic_command_altar",
    name: "제승당 출정 지휘대",
    subtitle: "명량 대첩 최후의 출정령 선포대",
    position: [0, 2.0, -14.8],
    isMainTrigger: true,
    inspectLines: [
      {
        speaker: "수군 기수",
        role: "통제영 제승당",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "장군, 아직 제1장~제3장의 군사 준비가 완료되지 않았사옵니다. 옥포 출정, 거북선 점검, 한산도 군의를 먼저 마친 뒤 명량 출정령을 내려 주시옵소서.",
      },
    ],
    rewardStats: {},
  },
];

const YISUNSIN_QUESTS: QuestDefinition[] = [
  {
    id: "main-act-1",
    type: "main",
    actRequired: 1,
    title: "옥포 앞바다의 첫 북소리",
    description: "남문 광장의 남해 어부 김서방에게 적선 동태를 듣고 출정을 결단하세요.",
    hint: "남서쪽 광장의 남해 어부와 대화하세요.",
    targetLabel: "남해 어부 김서방",
    targetPosition: [-6.5, 0, 16.5],
    rewardSummary: "제2장 해금 · 군심/기강 상승",
  },
  {
    id: "main-act-2",
    type: "main",
    actRequired: 2,
    title: "거북선 진수와 화포 교리",
    description: "동쪽 선창의 나대용 군관과 거북선 실전 운용 방침을 결정하세요.",
    hint: "동쪽 거북선 선창 앞의 나대용과 대화하세요.",
    targetLabel: "나대용 군관 (동쪽 선창)",
    targetPosition: [13.5, 0, -2],
    rewardSummary: "제3장 해금 · 화력/전술 상승",
  },
  {
    id: "main-act-3",
    type: "main",
    actRequired: 3,
    title: "한산도 대첩과 학익진",
    description: "마당의 권율 도원수, 서애 유성룡과 함께 한산도 결전 전략을 세우세요.",
    hint: "중앙 마당 동측의 권율 도원수와 대화하세요.",
    targetLabel: "권율 도원수 (작전 마당)",
    targetPosition: [7.5, 0, 2.5],
    rewardSummary: "제4장 해금 · 전술/군심 상승",
  },
  {
    id: "main-act-4",
    type: "main",
    actRequired: 4,
    title: "명량, 열두 척의 기적",
    description: "제승당 중앙 계단을 올라 출정 지휘대에서 명량 대첩을 결단하세요.",
    hint: "북쪽 제승당 월대 출정 지휘대 앞에서 상호작용하세요.",
    targetLabel: "출정 지휘대 (제승당 월대)",
    targetPosition: [0, 2.0, -14.8],
    rewardSummary: "충무공 전승 실록 엔딩 해금",
  },
  {
    id: "yi-side-diary",
    type: "side",
    actRequired: 1,
    title: "[서브] 난중일기 초고 점검",
    description: "중앙 군영로 서편에 보관된 난중일기 진중 기록을 살펴보세요.",
    hint: "중앙 통로 서편(X:-5, Z:5)의 빛나는 표식을 조사하세요.",
    targetLabel: "난중일기 초고",
    targetPosition: [-5.2, 0, 5],
    rewardSummary: "전술 +6 · 기강 +4",
  },
  {
    id: "yi-side-turtleship",
    type: "side",
    actRequired: 1,
    title: "[서브] 거북선 용두·화포 친람",
    description: "동쪽 선창 계단을 올라 거북선의 철갑과 화포를 직접 확인하세요.",
    hint: "동쪽 선창 단 위(X:22, Z:-2)를 조사하세요.",
    targetLabel: "거북선 화포대",
    targetPosition: [22, 1.2, -2],
    rewardSummary: "화력 +8 · 기강 +3",
  },
  {
    id: "yi-side-signals",
    type: "side",
    actRequired: 1,
    title: "[서브] 수군 신호연과 해류도",
    description: "서쪽 제승당 툇마루의 해류도와 신호연 체계를 점검하세요.",
    hint: "서쪽 건물 툇마루(X:-16, Z:4)를 조사하세요.",
    targetLabel: "신호연·해류도",
    targetPosition: [-16.2, 0, 4.2],
    rewardSummary: "전술 +6 · 군심 +4",
  },
];

function evaluateYiSunSinEnding(
  stats: KingdomStats,
  historyAlignment: number,
  completedQuestCount: number
): EndingResult {
  const avg =
    (stats.people + stats.scholarship + stats.science + stats.authority) / 4;
  const totalScore = Math.round(
    stats.people * 1.1 +
      stats.scholarship * 1.15 +
      stats.science * 1.1 +
      stats.authority * 1.0 +
      completedQuestCount * 12
  );

  if (
    stats.people >= 74 &&
    stats.scholarship >= 72 &&
    stats.science >= 70 &&
    historyAlignment >= 35
  ) {
    return {
      id: "yi-ending-immortal",
      rank: "S",
      title: "불멸의 성웅 · 충무공 이순신",
      subtitle: "정사 진엔딩 — 23전 23승, 나라를 구한 바다의 수호신",
      historyBranch: "정사 완승 (충무공 실록 최고 평점)",
      summary:
        "옥포에서 한산도, 그리고 열두 척의 명량까지 단 한 번의 패배 없이 남해를 지켜냈습니다. 백성을 향한 충정과 치밀한 전술, 거북선 화력이 어우러져 조선의 운명을 구해냈습니다.",
      verdictQuote:
        "“사관이 평하길, 필사즉생의 기개로 만백성을 품고 바다를 지킨 성웅은 천추에 빛나리라.”",
      totalScore,
    };
  }

  if (stats.science >= 76) {
    return {
      id: "yi-ending-ironclad",
      rank: avg >= 70 ? "A" : "B",
      title: "거북선과 화포의 신화",
      subtitle: "해군 혁신 엔딩 — 동아시아 최강 수군 함대",
      historyBranch: "화력 혁신 분기",
      summary:
        "거북선과 천자총통·화포 전술을 극한까지 발전시켜 어떤 외세도 넘볼 수 없는 압도적 해상 강국의 기틀을 닦았습니다.",
      verdictQuote:
        "“철갑의 용두가 파도를 가르고 화포가 천둥처럼 울리니, 남해가 영원히 평온하였다.”",
      totalScore,
    };
  }

  if (stats.people >= 78) {
    return {
      id: "yi-ending-people-sea",
      rank: avg >= 68 ? "A" : "B",
      title: "백성의 바다, 통제영의 등불",
      subtitle: "애민 항전 엔딩 — 민관이 하나 된 승리",
      historyBranch: "민군 일체 분기",
      summary:
        "전란 속 피란민과 어민들을 끝까지 품고 둔전을 일구며, 군사와 백성이 한마음으로 싸워 기적의 승리를 만들어 냈습니다.",
      verdictQuote:
        "“장군이 백성을 아끼니 백성이 기꺼이 노를 저어 나라의 바다를 지켜냈다.”",
      totalScore,
    };
  }

  return {
    id: "yi-ending-steel-commander",
    rank: avg >= 66 ? "A" : avg >= 58 ? "B" : "C",
    title: "강철의 삼도수군통제사",
    subtitle: "군율·결단 엔딩 — 흔들리지 않는 바다의 방패",
    historyBranch: "강철 군율 분기",
    summary:
      "추상같은 군기와 단호한 지휘력으로 흩어진 수군을 결집시키고 끝내 남해의 제해권을 수호해 냈습니다.",
    verdictQuote:
      "“거센 풍랑과 절망 속에서도 꺾이지 않는 칼끝으로 조선의 바다를 지켰다.”",
    totalScore,
  };
}

// ============================================================================
// CHAPTER 3: 정조대왕 (1776 ~ 1796 · 수원 화성 & 규장각)
// ============================================================================

const JEONGJO_SCENES: StoryScene[] = [
  {
    id: "jj-act-1-kyujanggak",
    actNumber: 1,
    yearLabel: "정조 즉위년 (1776)",
    title: "제1장 · 규장각 개혁, 인재를 천하에서 구하다",
    locationName: "화성행궁 남문 광장",
    objectiveSummary:
      "남문 광장의 화성 석수 장인(김서방)과 대화하여 백성들이 바라는 새 조선의 개혁을 들으십시오.",
    targetNpcId: "jj_mason",
    targetPosition: [-6.5, 0, 16.5],
    skyMood: "dawn",
    introLines: [
      {
        speaker: "화성 석수 김서방",
        role: "수원 화성 축성 도편수",
        portrait: "/images/portraits/kim.jpg",
        text: "전하! 화성 축성 소식에 팔도 장인들이 모여들었사옵니다. 허나 옛 부역처럼 품삯 없이 백성을 부리면 굶주림과 원망이 하늘을 찌를까 두렵사옵니다.",
      },
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "걱정하지 말라. 과인은 백성의 피눈물 위에 성을 쌓지 않을 것이다. 모든 장인에게 공정한 품삯을 지급하고, 더위와 추위에는 약재와 쉼을 내릴 것이다.",
      },
      {
        speaker: "화성 석수 김서방",
        role: "수원 화성 축성 도편수",
        portrait: "/images/portraits/kim.jpg",
        text: "성은이 망극하옵니다! 게다가 도성 시전의 금난전권 때문에 소상인들의 숨통이 막혀 있사온데, 새 시대의 첫 어명을 어디에 두시겠사옵니까?",
      },
    ],
    choices: [
      {
        id: "jj1-fair-wage-sinhae",
        label: "유급 고용제와 신해통공(금난전권 폐지)을 천명해 민생과 상업을 연다",
        description:
          "강제 노역을 폐지하고 자유로운 상거래를 보장하여 백성과 장인들의 뜨거운 지지를 얻습니다.",
        effects: { people: 18, science: 6, authority: -2 },
        historyShift: 15,
        chronicleEntry:
          "장인들에게 정당한 품삯을 지급하고 시전의 독점을 혁파하니, 장터와 공사장마다 활기가 넘쳤다.",
        epilogueNote: "민생을 살리는 실용적 경제 개혁의 신호탄을 쏘아 올렸습니다.",
      },
      {
        id: "jj1-kyujanggak-scholars",
        label: "규장각에 서얼 출신 검서관을 대거 등용해 개혁 인재 풀을 넓힌다",
        description:
          "신분의 벽을 허물고 실력 있는 실학자들을 국정 핵심으로 발탁합니다.",
        effects: { scholarship: 16, people: 8, authority: 4 },
        historyShift: 12,
        chronicleEntry:
          "규장각을 열고 신분을 가리지 않고 박제가·이덕무 등 준재들을 등용해 문예 부흥을 열었다.",
        epilogueNote: "신분을 넘어선 인재 등용으로 조선 후기 문예 부흥을 이끌었습니다.",
      },
      {
        id: "jj1-jangyongyeong",
        label: "친위 부대 장용영을 먼저 창설해 흔들리지 않는 왕권의 방패를 세운다",
        description:
          "노론 벽파의 견제를 차단하고 강력한 개혁 추진 동력을 선제적으로 확보합니다.",
        effects: { authority: 18, science: 6, people: 2 },
        historyShift: -5,
        chronicleEntry:
          "국왕 친위군 장용영을 설치하여 정국의 기강을 세우고 개혁의 방패로 삼았다.",
        epilogueNote: "강력한 친위 권력으로 개혁의 저항을 단호히 억제했습니다.",
      },
    ],
  },
  {
    id: "jj-act-2-geojunggi",
    actNumber: 2,
    yearLabel: "정조 18년 (1794)",
    title: "제2장 · 정약용의 거중기, 돌을 하늘로 들어 올리다",
    locationName: "동측 화성 축성 광장 · 거중기",
    objectiveSummary:
      "동쪽 거중기 단 앞의 다산 정약용을 만나 도르래 기계와 화성 축성 공법을 결단하십시오.",
    targetNpcId: "jj_dasan",
    targetPosition: [13.5, 0, -2],
    skyMood: "morning",
    introLines: [
      {
        speaker: "다산 정약용",
        role: "규장각 학사 · 화성 설계자",
        portrait: "/images/portraits/jeongyakyong.jpg",
        text: "전하! 전하께서 내려주신 《기기도설》을 연구해 도르래 여덟 개를 엮은 ‘거중기(擧重機)’와 수레 ‘유형거’를 완성하였사옵니다. 스무 장정이 매달릴 거석을 단 몇 사람의 힘으로 들어 올릴 수 있사옵니다!",
      },
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "역시 그대구나, 약용! 백성의 수고를 덜어 주는 기술이야말로 참된 실학(實學)이 아니겠느냐. 10년 걸릴 성곽 공사를 어찌 이끌어 가겠는가?",
      },
      {
        speaker: "다산 정약용",
        role: "규장각 학사 · 화성 설계자",
        portrait: "/images/portraits/jeongyakyong.jpg",
        text: "거중기와 벽돌 가마를 대대적으로 보급해 2년 반 만에 완공하는 방안, 모든 설계와 인건비를 의궤에 투명 기록하는 방안 등이 있사옵니다. 전하의 명을 내리시옵소서.",
      },
    ],
    choices: [
      {
        id: "jj2-geojunggi-record",
        label: "거중기를 전면 도입하고 모든 공정과 장인의 이름을 《화성성역의궤》에 기록한다",
        description:
          "첨단 기계 공학으로 백성의 노고를 덜고, 실명제 투명 기록으로 부실 공사와 부정부패를 원천 차단합니다.",
        effects: { science: 18, scholarship: 12, people: 10 },
        historyShift: 18,
        chronicleEntry:
          "거중기로 4만 냥의 국고를 절감하고 《화성성역의궤》에 모든 장인의 이름과 품삯을 투명히 남겼다.",
        epilogueNote: "과학 기술과 투명 행정의 결정체인 수원 화성을 완성했습니다.",
      },
      {
        id: "jj2-brick-fortress",
        label: "벽돌 축성법과 공심돈·포루를 강화해 난공불락의 신식 방어 도시를 세운다",
        description:
          "조선 성곽 기술의 정점을 찍는 신식 화포 방어 체계를 구축합니다.",
        effects: { science: 20, authority: 10, people: 2 },
        historyShift: 8,
        chronicleEntry:
          "신식 벽돌 가마와 공심돈을 도입해 아름다움과 방어력을 겸비한 근대적 성곽을 완성했다.",
        epilogueNote: "동아시아 최고 수준의 근대적 축성 과학을 선보였습니다.",
      },
      {
        id: "jj2-welfare-site",
        label: "공사 기간 중 백성 의료 지원과 야간 쉼터·포상 제도를 대폭 확충한다",
        description:
          "속도보다 장인과 백성의 안전·복지를 최우선으로 챙기는 애민의 모범을 보입니다.",
        effects: { people: 18, authority: 6, science: 8 },
        historyShift: 10,
        chronicleEntry:
          "더위에는 척서단을 내리고 추위에는 솜옷을 나누어 주니 백성들이 자발적으로 축성에 힘썼다.",
        epilogueNote: "사람을 존중하는 따뜻한 국정 운영의 전범을 세웠습니다.",
      },
    ],
  },
  {
    id: "jj-act-3-bukhak",
    actNumber: 3,
    yearLabel: "정조 19년 (1795)",
    title: "제3장 · 규장각의 격론, 이용후생과 탕평",
    locationName: "규장각 앞마당 · 조정 의정장",
    objectiveSummary:
      "서쪽 규장각의 초정 박제가와 마당의 원로 대신을 만나 실학 통상 개혁과 탕평의 길을 결단하십시오.",
    targetNpcId: "jj_elder",
    targetPosition: [7.5, 0, 2.5],
    skyMood: "afternoon",
    introLines: [
      {
        speaker: "초정 박제가",
        role: "규장각 검서관 · 북학파 실학자",
        portrait: "/images/portraits/pakjega.jpg",
        text: "전하! 재물은 우물물과 같아서 퍼 쓸수록 새로 솟아나는 법이옵니다. 수레와 선박을 널리 쓰고 청과 해외 문물을 받아들여 백성의 삶을 윤택하게 해야 하옵니다!",
      },
      {
        speaker: "노론 원로 대신",
        role: "조정 원로 · 보수 사림 대표",
        portrait: "/images/portraits/choi.jpg",
        text: "전하, 불가하옵니다! 사치와 상업을 조장하면 농본주의의 근간과 성리학적 예법이 무너질 것이옵니다. 규장각 소장파들의 급진적 상소를 제어하여 주시옵소서!",
      },
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "경들의 뜻은 모두 나라를 걱정함에서 비롯되었다. 허나 시대가 변하는데 법도가 어찌 한 자리에 머무를 수 있겠는가. 과인이 탕평의 저울 위에 개혁의 방향을 정하겠노라.",
      },
    ],
    choices: [
      {
        id: "jj3-tangpyeong-silhak",
        label: "준론 탕평으로 정파를 아우르되, 수레·상업·농서 개혁을 흔들림 없이 추진한다",
        description:
          "시비곡직을 분명히 가리는 정조식 준론 탕평으로 조정의 균형을 잡으며 실학 개혁을 제도화합니다.",
        effects: { scholarship: 18, people: 12, science: 8, authority: 6 },
        historyShift: 18,
        chronicleEntry:
          "준론 탕평으로 인재를 고루 등용하고 《북학의》의 이용후생 정신을 정책에 반영하였다.",
        epilogueNote: "탕평의 포용과 실학의 혁신을 조화롭게 이끌었습니다.",
      },
      {
        id: "jj3-bold-trade",
        label: "박제가의 통상론을 전폭 수용해 수원 화성을 국제 상업 신도시로 육성한다",
        description:
          "보수파의 반대를 넘어 상공업과 교역 중심의 과감한 근대화 노선을 선택합니다.",
        effects: { science: 16, people: 14, scholarship: 10, authority: -6 },
        historyShift: -5,
        chronicleEntry:
          "수원 화성에 전국 상인과 물산을 모아 상공업과 교역이 번성하는 혁신 신도시를 열었다.",
        epilogueNote: "조선의 근대 상업 혁명을 한 세기 앞당긴 파격 개혁을 단행했습니다.",
      },
      {
        id: "jj3-royal-authority",
        label: "군사·인사권을 국왕 직속으로 집중해 보수 붕당의 저항을 단호히 정리한다",
        description:
          "강력한 군주 주도의 위로부터의 개혁으로 정국을 일사불란하게 장악합니다.",
        effects: { authority: 20, scholarship: 8, people: 4 },
        historyShift: -10,
        chronicleEntry:
          "국왕 중심의 친정 체제를 확립해 붕당의 폐단을 일소하고 개혁 어명을 관철하였다.",
        epilogueNote: "흔들리지 않는 강력한 왕권으로 개혁을 밀어붙였습니다.",
      },
    ],
  },
  {
    id: "jj-act-4-hwaseong",
    actNumber: 4,
    yearLabel: "정조 20년 (1796)",
    title: "제4장 · 화성 낙성연, 만백성과 함께 여는 새 조선",
    locationName: "화성행궁 정전 월대 어전",
    objectiveSummary:
      "북쪽 정전 중앙 계단을 올라 어전 선포대 앞에서 수원 화성 완공과 개혁 조선의 미래를 선포하십시오.",
    targetRelicId: "jj_relic_royal_altar",
    targetPosition: [0, 2.0, -14.8],
    skyMood: "golden",
    introLines: [
      {
        speaker: "다산 정약용",
        role: "규장각 학사 · 화성 설계자",
        portrait: "/images/portraits/jeongyakyong.jpg",
        text: "전하! 드디어 2년 9개월 만에 수원 화성이 한 치의 허물도 없이 완공되었사옵니다. 성문 밖마다 만백성이 모여 전하의 어가를 우러르고 있사옵니다.",
      },
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "백성의 원망 없이 지은 이 성은 아버님의 한을 푸는 효의 터전이자, 장차 조선이 새롭게 도약할 개혁의 도읍이 될 것이다.",
      },
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "오늘 성문을 활짝 열고 백성과 함께 낙성연을 베풀리라. 후대에 남길 마지막 개혁 어명을 선포하겠노라!",
      },
    ],
    choices: [
      {
        id: "jj4-renaissance-charter",
        label: "화성 신도시·규장각 학문·상업 자유·백성 상언(격쟁)을 영구 국시로 선포한다",
        description:
          "애민·실학·축성 과학·탕평이 하나로 어우러진 조선 르네상스의 정점을 완성합니다.",
        effects: { people: 16, scholarship: 14, science: 10, authority: 8 },
        historyShift: 20,
        chronicleEntry:
          "화성 낙성연에서 백성의 상언을 직접 듣고 학문과 상업의 자유를 천명하니 조선 르네상스가 만개했다.",
        epilogueNote: "효와 실학, 애민이 어우러진 찬란한 조선 문예 부흥을 완성했습니다.",
      },
      {
        id: "jj4-engineering-academy",
        label: "정약용·박제가 중심의 실학 기술원을 설립해 근대 과학·기계를 전국 보급한다",
        description:
          "거중기와 농기계, 의학 지식을 전국 고을에 보급하는 과학 실학 대국을 엽니다.",
        effects: { science: 20, scholarship: 14, people: 8 },
        historyShift: 12,
        chronicleEntry:
          "실학 기술원을 세워 거중기와 신식 농법을 팔도에 보급하니 백성의 살림이 비약적으로 넉넉해졌다.",
        epilogueNote: "실학 과학의 전국 확산으로 조선 근대화의 초석을 놓았습니다.",
      },
      {
        id: "jj4-new-capital",
        label: "화성으로의 천도와 장용영 상시 주둔을 명해 새로운 왕조 개혁 시대를 연다",
        description:
          "기득권의 근거지인 한양을 넘어 개혁 세력 중심의 새 도읍 체제를 과감히 선언합니다.",
        effects: { authority: 20, people: 12, science: 6 },
        historyShift: -5,
        chronicleEntry:
          "수원 화성을 개혁의 새 중심으로 선포하고 신진 세력과 함께 새 시대의 대문을 열어젖혔다.",
        epilogueNote: "기득권을 뛰어넘는 과감한 신도시 개혁 정치를 실현했습니다.",
      },
    ],
  },
];

const JEONGJO_NPCS: NpcDefinition[] = [
  {
    id: "jj_mason",
    archetype: "kim",
    portrait: "/images/portraits/kim.jpg",
    name: "화성 석수 김서방",
    title: "수원 화성 축성 도편수",
    position: [-6.5, 0, 16.5],
    rotationY: 0.55,
    robeColor: "#cfc1a8",
    trimColor: "#6e5c47",
    hatType: "paeraengi",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "화성 석수 김서방",
          role: "수원 화성 축성 도편수",
          portrait: "/images/portraits/kim.jpg",
          text: "전하! 팔도에서 모인 석수들과 소상인들의 간절한 뜻을 아뢰고자 기다렸사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "화성 석수 김서방",
        role: "수원 화성 축성 도편수",
        portrait: "/images/portraits/kim.jpg",
        text: "품삯을 제때 내려 주시니 장인들의 망치 소리에 신명이 나옵니다! 동쪽 축성 광장에서 정약용 나리께서 새 기계 거중기를 시험하고 계시옵니다.",
      },
    ],
  },
  {
    id: "jj_dasan",
    archetype: "jeongyakyong",
    portrait: "/images/portraits/jeongyakyong.jpg",
    name: "다산 정약용",
    title: "규장각 학사 · 거중기 발명가",
    position: [13.5, 0, -2],
    rotationY: -1.45,
    robeColor: "#5c8886",
    trimColor: "#253e59",
    hatType: "gat",
    actAvailable: 2,
    greetings: {
      1: [
        {
          speaker: "다산 정약용",
          role: "규장각 학사 · 거중기 발명가",
          portrait: "/images/portraits/jeongyakyong.jpg",
          text: "전하, 거중기 도르래의 장력을 최종 점검 중이옵니다. 남문 광장의 석수 장인과 백성들을 먼저 살피신 뒤 이쪽으로 오시옵소서.",
        },
      ],
      2: [
        {
          speaker: "다산 정약용",
          role: "규장각 학사 · 거중기 발명가",
          portrait: "/images/portraits/jeongyakyong.jpg",
          text: "전하! 거중기가 거대한 화강암을 들어 올릴 준비가 끝났사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "다산 정약용",
        role: "규장각 학사 · 거중기 발명가",
        portrait: "/images/portraits/jeongyakyong.jpg",
        text: "동쪽 돌계단 위에 올라 실제 작동 중인 거중기 도르래도 직접 살펴보시옵소서.",
      },
    ],
  },
  {
    id: "jj_pakjega",
    archetype: "pakjega",
    portrait: "/images/portraits/pakjega.jpg",
    name: "초정 박제가",
    title: "규장각 검서관 · 북학파 실학자",
    position: [-14.2, 0, -1.5],
    rotationY: 1.5,
    robeColor: "#b58237",
    trimColor: "#233657",
    hatType: "gat",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "초정 박제가",
          role: "규장각 검서관 · 북학파 실학자",
          portrait: "/images/portraits/pakjega.jpg",
          text: "전하, 서얼 출신인 소신을 규장각 검서관으로 불러 주신 은혜를 잊지 않겠사옵니다. 남문 광장의 장인들과 먼저 대화를 나누어 보시옵소서.",
        },
      ],
      2: [
        {
          speaker: "초정 박제가",
          role: "규장각 검서관 · 북학파 실학자",
          portrait: "/images/portraits/pakjega.jpg",
          text: "동쪽 광장의 정약용 학사가 놀라운 도르래 기계 거중기를 완성했다 하옵니다. 어서 가 보시옵소서!",
        },
      ],
      3: [
        {
          speaker: "초정 박제가",
          role: "규장각 검서관 · 북학파 실학자",
          portrait: "/images/portraits/pakjega.jpg",
          text: "전하! 마당의 원로 대신께서 상업·통상 개혁에 반대 상소를 준비 중이옵니다. 저와 함께 이용후생의 뜻을 펼쳐 주시옵소서!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "초정 박제가",
        role: "규장각 검서관 · 북학파 실학자",
        portrait: "/images/portraits/pakjega.jpg",
        text: "수레가 달리고 상업이 꽃피는 조선이 눈앞에 다가왔사옵니다. 북쪽 정전 월대에서 화성 낙성연을 선포해 주시옵소서!",
      },
    ],
  },
  {
    id: "jj_elder",
    archetype: "choi",
    portrait: "/images/portraits/choi.jpg",
    name: "노론 원로 대신",
    title: "조정 원로 · 사림 대표",
    position: [7.5, 0, 2.5],
    rotationY: -2.2,
    robeColor: "#7a212a",
    trimColor: "#d5a956",
    hatType: "samo",
    actAvailable: 3,
    greetings: {
      1: [
        {
          speaker: "노론 원로 대신",
          role: "조정 원로 · 사림 대표",
          portrait: "/images/portraits/choi.jpg",
          text: "전하, 선왕의 법도와 성리학적 질서를 함부로 바꾸는 것은 심히 염려되옵니다.",
        },
      ],
      2: [
        {
          speaker: "노론 원로 대신",
          role: "조정 원로 · 사림 대표",
          portrait: "/images/portraits/choi.jpg",
          text: "서양의 기이한 기계로 성을 쌓는다 들었사옵니다만, 나라의 근본은 예법에 있사옵니다.",
        },
      ],
      3: [
        {
          speaker: "노론 원로 대신",
          role: "조정 원로 · 사림 대표",
          portrait: "/images/portraits/choi.jpg",
          text: "전하! 규장각 소장파의 급진 개혁에 대해 소신이 직언을 올리겠사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "노론 원로 대신",
        role: "조정 원로 · 사림 대표",
        portrait: "/images/portraits/choi.jpg",
        text: "전하의 탕평의 뜻이 이토록 공명정대하시니, 조정 또한 뜻을 모아 화성 완공을 경하드리겠사옵니다.",
      },
    ],
  },
];

const JEONGJO_RELICS: RelicDefinition[] = [
  {
    id: "jj_relic_uigwe",
    name: "화성성역의궤 초고",
    subtitle: "장인 실명과 회계를 투명 기록한 축성 보고서",
    position: [-5.2, 0, 5],
    questId: "jj-side-uigwe",
    inspectLines: [
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "벽돌 한 장, 품삯 한 푼, 석수 한 사람의 이름까지 빠짐없이 기록하였구나. 이 투명함이 천년 가는 성곽을 만들 것이다.",
      },
    ],
    rewardStats: { scholarship: 6, authority: 4 },
  },
  {
    id: "jj_relic_geojunggi",
    name: "다산의 거중기",
    subtitle: "여덟 개 도르래로 거석을 들어 올리는 실학 기계",
    position: [22, 1.2, -2],
    questId: "jj-side-geojunggi",
    inspectLines: [
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "도르래의 이치가 수천 근의 화강암을 깃털처럼 들어 올리는구나. 백성의 땀을 아끼는 이 기계야말로 진정한 왕도의 도구다.",
      },
    ],
    rewardStats: { science: 8, people: 4 },
  },
  {
    id: "jj_relic_bukhakui",
    name: "규장각 《북학의》 초고",
    subtitle: "이용후생과 상공업 진흥을 담은 실학 명저",
    position: [-16.2, 0, 4.2],
    questId: "jj-side-bukhak",
    inspectLines: [
      {
        speaker: "정조대왕 (이산)",
        role: "조선 제22대 국왕",
        portrait: "/images/portraits/jeongjo.jpg",
        text: "“재물은 우물과 같아 퍼낼수록 가득 찬다.” 박제가의 안목이 조선의 닫힌 창문을 활짝 열어젖히는구나.",
      },
    ],
    rewardStats: { scholarship: 7, people: 3 },
  },
  {
    id: "jj_relic_royal_altar",
    name: "화성행궁 정전 선포대",
    subtitle: "수원 화성 낙성연 및 개혁 어명 선포대",
    position: [0, 2.0, -14.8],
    isMainTrigger: true,
    inspectLines: [
      {
        speaker: "규장각 사관",
        role: "화성행궁 정전",
        portrait: "/images/portraits/jeongyakyong.jpg",
        text: "전하, 아직 제1장~제3장의 개혁 논의가 끝나지 않았사옵니다. 석수 장인, 정약용의 거중기, 규장각 격론을 먼저 완수하신 뒤 낙성연을 선포하시옵소서.",
      },
    ],
    rewardStats: {},
  },
];

const JEONGJO_QUESTS: QuestDefinition[] = [
  {
    id: "main-act-1",
    type: "main",
    actRequired: 1,
    title: "장인의 품삯과 새 개혁",
    description: "남문 광장의 화성 석수 김서방과 대화하여 민생·인재 개혁의 첫 발을 내디디세요.",
    hint: "남서쪽 광장의 화성 석수와 대화하세요.",
    targetLabel: "화성 석수 김서방",
    targetPosition: [-6.5, 0, 16.5],
    rewardSummary: "제2장 해금 · 애민/실학 상승",
  },
  {
    id: "main-act-2",
    type: "main",
    actRequired: 2,
    title: "거중기와 수원 화성 축성",
    description: "동쪽 축성 광장에서 다산 정약용을 만나 거중기 도입과 축성 방침을 결정하세요.",
    hint: "동쪽 거중기 단 앞의 다산 정약용과 대화하세요.",
    targetLabel: "다산 정약용 (동쪽 축성단)",
    targetPosition: [13.5, 0, -2],
    rewardSummary: "제3장 해금 · 축성/실학 상승",
  },
  {
    id: "main-act-3",
    type: "main",
    actRequired: 3,
    title: "규장각의 이용후생 격론",
    description: "마당의 원로 대신과 초정 박제가 사이의 실학·탕평 논쟁을 결단하세요.",
    hint: "중앙 마당 동측의 노론 원로 대신과 대화하세요.",
    targetLabel: "노론 원로 대신 (의정 마당)",
    targetPosition: [7.5, 0, 2.5],
    rewardSummary: "제4장 해금 · 실학/탕평 상승",
  },
  {
    id: "main-act-4",
    type: "main",
    actRequired: 4,
    title: "화성 낙성연, 새 조선의 서막",
    description: "북쪽 정전 계단을 올라 어전 선포대에서 수원 화성 완공과 개혁 국시를 선포하세요.",
    hint: "북쪽 정전 월대 선포대 앞에서 상호작용하세요.",
    targetLabel: "어전 선포대 (화성행궁 정전)",
    targetPosition: [0, 2.0, -14.8],
    rewardSummary: "정조실록 엔딩 평가 해금",
  },
  {
    id: "jj-side-uigwe",
    type: "side",
    actRequired: 1,
    title: "[서브] 화성성역의궤 점검",
    description: "중앙 어도 서편에 놓인 축성 실명 회계 기록을 확인하세요.",
    hint: "중앙 어도 서편(X:-5, Z:5)을 조사하세요.",
    targetLabel: "화성성역의궤 초고",
    targetPosition: [-5.2, 0, 5],
    rewardSummary: "실학 +6 · 탕평 +4",
  },
  {
    id: "jj-side-geojunggi",
    type: "side",
    actRequired: 1,
    title: "[서브] 다산 거중기 도르래 친람",
    description: "동쪽 돌계단을 올라 움직이는 거중기의 도르래 구조를 살펴보세요.",
    hint: "동쪽 축성단 위(X:22, Z:-2)를 조사하세요.",
    targetLabel: "다산의 거중기",
    targetPosition: [22, 1.2, -2],
    rewardSummary: "축성 +8 · 애민 +4",
  },
  {
    id: "jj-side-bukhak",
    type: "side",
    actRequired: 1,
    title: "[서브] 규장각 《북학의》 열람",
    description: "서쪽 규장각 툇마루에 놓인 박제가의 《북학의》 초고를 살펴보세요.",
    hint: "서쪽 규장각 툇마루(X:-16, Z:4)를 조사하세요.",
    targetLabel: "《북학의》 초고",
    targetPosition: [-16.2, 0, 4.2],
    rewardSummary: "실학 +7 · 애민 +3",
  },
];

function evaluateJeongjoEnding(
  stats: KingdomStats,
  historyAlignment: number,
  completedQuestCount: number
): EndingResult {
  const avg =
    (stats.people + stats.scholarship + stats.science + stats.authority) / 4;
  const totalScore = Math.round(
    stats.people * 1.12 +
      stats.scholarship * 1.15 +
      stats.science * 1.1 +
      stats.authority * 0.98 +
      completedQuestCount * 12
  );

  if (
    stats.people >= 74 &&
    stats.scholarship >= 72 &&
    stats.science >= 70 &&
    historyAlignment >= 35
  ) {
    return {
      id: "jj-ending-renaissance",
      rank: "S",
      title: "조선 르네상스 · 개혁성군 정조",
      subtitle: "정사 진엔딩 — 규장각 문예 부흥과 수원 화성의 기적",
      historyBranch: "정사 계승 (정조실록 최고 평점)",
      summary:
        "규장각의 실학과 다산의 거중기, 장인 유급제와 준론 탕평이 하나로 어우러졌습니다. 수원 화성은 효와 과학, 애민이 공존하는 조선 후기 문예 부흥의 찬란한 상징이 되었습니다.",
      verdictQuote:
        "“사관이 평하길, 학문으로 조정을 밝히고 실학으로 백성을 품으니 진실로 조선의 두 번째 황금기였다.”",
      totalScore,
    };
  }

  if (stats.science >= 76) {
    return {
      id: "jj-ending-silhak-tech",
      rank: avg >= 70 ? "A" : "B",
      title: "실학 부국강병의 여명",
      subtitle: "근대 과학 엔딩 — 거중기와 수레가 바꾼 조선",
      historyBranch: "실학 과학 분기",
      summary:
        "정약용과 박제가의 실학 기술이 전국에 퍼져 축성·농업·상업이 비약적으로 발전하며 조선의 근대화를 크게 앞당겼습니다.",
      verdictQuote:
        "“도르래가 거석을 들어 올리고 수레가 팔도를 잇으니, 이용후생의 빛이 천하에 퍼졌다.”",
      totalScore,
    };
  }

  if (stats.people >= 78) {
    return {
      id: "jj-ending-people-hwaseong",
      rank: avg >= 68 ? "A" : "B",
      title: "만백성의 도읍, 화성",
      subtitle: "애민 개혁 엔딩 — 백성의 품삯과 자유를 지켜낸 임금",
      historyBranch: "애민 상공 분기",
      summary:
        "강제 노역을 없애고 시전의 독점을 풀어 백성과 상인들이 자유롭게 살아가는 따뜻한 개혁 도읍을 세웠습니다.",
      verdictQuote:
        "“백성이 울지 않고 웃으며 쌓은 성곽은 그 어떤 요새보다도 굳건하였다.”",
      totalScore,
    };
  }

  return {
    id: "jj-ending-tangpyeong",
    rank: avg >= 66 ? "A" : avg >= 58 ? "B" : "C",
    title: "준론 탕평의 개혁군주",
    subtitle: "왕권·균형 엔딩 — 흔들리지 않는 친정 체제",
    historyBranch: "친정 탕평 분기",
    summary:
      "강력한 친위 권력과 탕평의 저울로 조정의 갈등을 다스리며 실용적 개혁의 씨앗을 굳건히 뿌렸습니다.",
    verdictQuote:
      "“지혜와 단호함으로 붕당의 파도를 잠재우고 새 시대의 문을 열었다.”",
    totalScore,
  };
}

// ============================================================================
// UNIFIED HERO CHAPTERS REGISTRY & GREAT FIGURES ENCYCLOPEDIA (위인 도감)
// ============================================================================

export const HERO_CHAPTERS: Record<HeroId, HeroChapterDefinition> = {
  sejong: {
    id: "sejong",
    heroName: "세종대왕 (이도)",
    heroTitle: "조선 제4대 국왕 · 애민과 창제의 성군",
    eraLabel: "1430 — 1446 · 조선 전기",
    locationLabel: "경복궁 근정전 · 집현전 · 간의대",
    chapterTitle: "세종대왕 챕터 · 훈민정음의 새벽",
    chapterSubtitle: "만백성의 문자와 조선 과학의 황금기를 열다",
    summary:
      "경복궁을 거닐며 목공 김서방·장영실·정인지·최만리와 대화하고, 혼천의와 훈민정음 창제의 역사적 결단을 내립니다.",
    heroPortrait: "/images/portraits/sejong.jpg",
    heroArchetype: "sejong",
    themeColor: "#d5a956",
    statLabels: {
      people: "민심",
      scholarship: "학문",
      science: "과학",
      authority: "왕권",
    },
    initialStats: SEJONG_INITIAL_STATS,
    mapLabels: { north: "근정전", west: "집현전", east: "간의대" },
    scenes: SEJONG_SCENES,
    npcs: SEJONG_NPCS.map((n) => ({
      ...n,
      archetype: n.id as HeroChapterDefinition["heroArchetype"],
      portrait: `/images/portraits/${n.id}.jpg`,
    })),
    relics: SEJONG_RELICS,
    quests: SEJONG_QUESTS,
    evaluateEnding: evaluateSejongEnding,
  },
  yisunsin: {
    id: "yisunsin",
    heroName: "충무공 이순신",
    heroTitle: "삼도수군통제사 · 불멸의 성웅",
    eraLabel: "1592 — 1597 · 임진왜란",
    locationLabel: "한산도 통제영 · 남해 바다 · 거북선",
    chapterTitle: "이순신 챕터 · 필사즉생의 바다",
    chapterSubtitle: "거북선과 학익진, 열두 척의 기적으로 나라를 구하다",
    summary:
      "푸른 남해 바다 위의 한산도 통제영에서 나대용·서애 유성룡·권율 도원수와 함께 옥포·한산도·명량 해전을 지휘합니다.",
    heroPortrait: "/images/portraits/yisunsin.jpg",
    heroArchetype: "yisunsin",
    themeColor: "#4f94c4",
    statLabels: {
      people: "군심",
      scholarship: "전술",
      science: "화력",
      authority: "기강",
    },
    initialStats: { people: 55, scholarship: 60, science: 55, authority: 60 },
    mapLabels: { north: "제승당", west: "군령청", east: "거북선" },
    scenes: YISUNSIN_SCENES,
    npcs: YISUNSIN_NPCS,
    relics: YISUNSIN_RELICS,
    quests: YISUNSIN_QUESTS,
    evaluateEnding: evaluateYiSunSinEnding,
  },
  jeongjo: {
    id: "jeongjo",
    heroName: "정조대왕 (이산)",
    heroTitle: "조선 제22대 국왕 · 조선 르네상스의 개혁군주",
    eraLabel: "1776 — 1796 · 조선 후기",
    locationLabel: "수원 화성 성곽 · 규장각 · 거중기",
    chapterTitle: "정조대왕 챕터 · 화성과 실학의 빛",
    chapterSubtitle: "정약용의 거중기, 박제가의 북학으로 새 조선을 설계하다",
    summary:
      "단풍 든 수원 화성 성곽과 규장각에서 다산 정약용·초정 박제가와 함께 탕평과 이용후생의 개혁 조선을 열어 갑니다.",
    heroPortrait: "/images/portraits/jeongjo.jpg",
    heroArchetype: "jeongjo",
    themeColor: "#d9894a",
    statLabels: {
      people: "애민",
      scholarship: "실학",
      science: "축성",
      authority: "탕평",
    },
    initialStats: { people: 55, scholarship: 60, science: 52, authority: 55 },
    mapLabels: { north: "화성행궁", west: "규장각", east: "거중기" },
    scenes: JEONGJO_SCENES,
    npcs: JEONGJO_NPCS,
    relics: JEONGJO_RELICS,
    quests: JEONGJO_QUESTS,
    evaluateEnding: evaluateJeongjoEnding,
  },
  ...EXTRA_HERO_CHAPTERS,
};

export const HERO_LIST: HeroChapterDefinition[] = [
  HERO_CHAPTERS.sejong,
  HERO_CHAPTERS.yisunsin,
  HERO_CHAPTERS.jeongjo,
  HERO_CHAPTERS.gwanggaeto,
  HERO_CHAPTERS.yugwansun,
];

export function getHeroChapter(heroId: HeroId): HeroChapterDefinition {
  return HERO_CHAPTERS[heroId] ?? HERO_CHAPTERS.sejong;
}

export const GREAT_FIGURES_CATALOG: GreatFigureProfile[] = [
  ...EXTRA_GREAT_FIGURES.slice(0, 2),
  {
    id: "sejong",
    name: "세종대왕 (이도)",
    title: "조선 제4대 국왕",
    era: "1397 — 1450",
    chapterId: "sejong",
    playable: true,
    portrait: "/images/portraits/sejong.jpg",
    bio: "훈민정음을 창제하고 집현전과 간의대를 통해 조선의 학문·과학·애민 정치의 황금기를 이룩한 성군입니다.",
    quote: "“백성이 어여삐 여겨 새로 스물여덟 자를 만드노라.”",
  },
  {
    id: "yisunsin",
    name: "충무공 이순신",
    title: "삼도수군통제사",
    era: "1545 — 1598",
    chapterId: "yisunsin",
    playable: true,
    portrait: "/images/portraits/yisunsin.jpg",
    bio: "임진왜란에서 거북선과 학익진, 명량 대첩 등 23전 전승의 신화를 쓰며 조선의 바다와 민족을 지켜낸 성웅입니다.",
    quote: "“신에게는 아직 열두 척의 배가 남아 있사옵니다.”",
  },
  {
    id: "jeongjo",
    name: "정조대왕 (이산)",
    title: "조선 제22대 국왕",
    era: "1752 — 1800",
    chapterId: "jeongjo",
    playable: true,
    portrait: "/images/portraits/jeongjo.jpg",
    bio: "규장각 설치, 신해통공, 수원 화성 축성으로 조선 후기 문예 부흥과 실학 개혁을 이끈 개혁군주입니다.",
    quote: "“백성의 눈물 없이, 공정한 품삯과 실학으로 새 도읍을 열리라.”",
  },
  {
    id: "jang",
    name: "장영실",
    title: "호군 · 조선 최고의 과학자",
    era: "1390경 — 1442 이후",
    chapterId: "sejong",
    playable: false,
    portrait: "/images/portraits/jang.jpg",
    bio: "관노 출신의 한계를 딛고 혼천의, 자격루, 앙부일구, 측우기 등 세계적 천문·기상 기구를 발명했습니다.",
    quote: "“하늘의 시간을 조선의 손으로 헤아리겠사옵니다.”",
  },
  {
    id: "jeong",
    name: "정인지",
    title: "집현전 대제학",
    era: "1396 — 1478",
    chapterId: "sejong",
    playable: false,
    portrait: "/images/portraits/jeong.jpg",
    bio: "《훈민정음 해례본》 서문을 집필하며 한글의 과학적 음운 원리를 체계화한 집현전 핵심 학자입니다.",
    quote: "“슬기로운 자는 아침을 마치기 전에 깨우치리라.”",
  },
  {
    id: "nadaeyong",
    name: "나대용",
    title: "수군 군관 · 거북선 설계자",
    era: "1556 — 1612",
    chapterId: "yisunsin",
    playable: false,
    portrait: "/images/portraits/nadaeyong.jpg",
    bio: "충무공 이순신과 함께 돌격선 거북선의 설계와 건조를 주도하며 조선 수군 필승의 무기를 완성했습니다.",
    quote: "“적의 조총과 칼날을 막아낼 철갑 돌격선이 완성되었사옵니다.”",
  },
  {
    id: "ryuseongryong",
    name: "서애 유성룡",
    title: "영의정 · 《징비록》 저자",
    era: "1542 — 1607",
    chapterId: "yisunsin",
    playable: false,
    portrait: "/images/portraits/ryuseongryong.jpg",
    bio: "이순신과 권율을 천거해 임진왜란 국난 극복을 지휘하고, 훗날 전쟁의 교훈을 《징비록》에 남겼습니다.",
    quote: "“지난 잘못을 징계하여 훗날의 환난을 경계하노라.”",
  },
  {
    id: "kwonyul",
    name: "권율 도원수",
    title: "조선군 도원수",
    era: "1537 — 1599",
    chapterId: "yisunsin",
    playable: false,
    portrait: "/images/portraits/kwonyul.jpg",
    bio: "이치 전투와 행주대첩에서 압도적 열세를 딛고 승리하며 이순신과 함께 임진왜란 3대 대첩을 일궜습니다.",
    quote: "“육지는 내가 막을 터이니, 바다는 통제사께 맡기겠소.”",
  },
  {
    id: "jeongyakyong",
    name: "다산 정약용",
    title: "실학 집대성자 · 화성 설계자",
    era: "1762 — 1836",
    chapterId: "jeongjo",
    playable: false,
    portrait: "/images/portraits/jeongyakyong.jpg",
    bio: "거중기를 발명해 수원 화성 축성에 혁신을 일으키고 《목민심서》 등 500여 권의 실학 저서를 남겼습니다.",
    quote: "“백성의 노고를 덜어 주는 기술이야말로 참된 학문이옵니다.”",
  },
  {
    id: "pakjega",
    name: "초정 박제가",
    title: "규장각 검서관 · 북학파",
    era: "1750 — 1805",
    chapterId: "jeongjo",
    playable: false,
    portrait: "/images/portraits/pakjega.jpg",
    bio: "《북학의》를 통해 소비와 교역, 수레와 선박의 중요성을 역설하며 조선의 근대 경제 사상을 선도했습니다.",
    quote: "“재물은 우물물과 같아 퍼 쓸수록 새로 솟아나는 법이옵니다.”",
  },
  {
    id: "choi",
    name: "최만리",
    title: "집현전 부제학",
    era: "미상 — 1445",
    chapterId: "sejong",
    playable: false,
    portrait: "/images/portraits/choi.jpg",
    bio: "훈민정음 창제에 반대 상소를 올려 세종과 역사적 논변을 벌이며 문자 창제의 논리적 정당성을 더욱 깊게 만들었습니다.",
    quote: "“전하, 통촉하시어 선왕의 문물과 예법을 살피시옵소서.”",
  },
  ...EXTRA_GREAT_FIGURES.slice(2),
];
