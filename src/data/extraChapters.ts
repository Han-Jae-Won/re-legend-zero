import type {
  EndingResult,
  GreatFigureProfile,
  HeroChapterDefinition,
  KingdomStats,
  NpcDefinition,
  QuestDefinition,
  RelicDefinition,
  StoryScene,
} from "@/types/game";

// ============================================================================
// CHAPTER 4: 광개토대왕 담덕 (391 ~ 412 · 고구려 국내성 & 북방 대초원)
// ============================================================================

const GWANGGAETO_SCENES: StoryScene[] = [
  {
    id: "gg-act-1-baekje",
    actNumber: 1,
    yearLabel: "영락 원년 (391)",
    title: "제1장 · 영락(永樂)의 서막, 천하를 호령하다",
    locationName: "국내성 남문 흑석 광장",
    objectiveSummary:
      "남문 광장의 고구려 대장장이와 대화하여 개마무사 철갑과 북방 정세를 확인하십시오.",
    targetNpcId: "gg_smith",
    targetPosition: [-6.5, 0, 16.5],
    skyMood: "dawn",
    introLines: [
      {
        speaker: "국내성 대장장이",
        role: "고구려 철갑 병기 장인",
        portrait: "/images/portraits/kim.jpg",
        text: "태왕 폐하! 요동의 찬바람에도 꺼지지 않는 용광로에서 개마무사 중장기병의 비늘갑옷과 철제 마갑을 모두 단조해 내었사옵니다!",
      },
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "잘해 주었노라. 고구려는 천손의 나라다. 백제와 후연이 우리 변경을 넘보는 지금, ‘영락(永樂)’의 독자 연호를 세우고 동북아의 패권을 되찾을 때가 왔다.",
      },
      {
        speaker: "국내성 대장장이",
        role: "고구려 철갑 병기 장인",
        portrait: "/images/portraits/kim.jpg",
        text: "남쪽 백제 58성을 먼저 제압할지, 서북쪽 거란·후연 전선을 먼저 다질지, 아니면 백성과 군사의 기틀을 먼저 세울지 태왕의 어명을 기다리옵니다.",
      },
    ],
    choices: [
      {
        id: "gg1-kaema-charge",
        label: "개마무사 중장기병을 편성해 남방 58성과 관미성을 단숨에 돌파한다",
        description:
          "철갑을 두른 고구려 정예 기병대로 난공불락 관미성을 함락하며 동북아 최강의 무위를 떨칩니다.",
        effects: { authority: 16, science: 12, people: 4 },
        historyShift: 15,
        chronicleEntry:
          "태왕이 친히 개마무사를 이끌고 관미성을 격파하니, 사방의 나라가 고구려의 기상에 떨었다.",
        epilogueNote: "압도적인 기동전으로 고구려 전성기의 서막을 열었습니다.",
      },
      {
        id: "gg1-northern-trade",
        label: "철기 공방과 북방 교역로를 정비해 부국강병의 보급선을 먼저 확충한다",
        description:
          "탄탄한 제철 기술과 군량 보급망으로 장거리 정복전에도 흔들리지 않는 제국 기반을 세웁니다.",
        effects: { science: 18, people: 10, scholarship: 4 },
        historyShift: 10,
        chronicleEntry:
          "요동과 압록강 유역의 제철·보급로를 정비해 장기 원정의 든든한 토대를 세웠다.",
        epilogueNote: "강력한 제철·보급력으로 대제국의 토대를 완성했습니다.",
      },
      {
        id: "gg1-people-relief",
        label: "변방 백성의 부역을 감면하고 정복지 포용책을 선포한다",
        description:
          "힘으로만 누르지 않고 정복지 백성까지 고구려의 백성으로 품는 대제국의 통치력을 보입니다.",
        effects: { people: 18, scholarship: 10, authority: 2 },
        historyShift: 12,
        chronicleEntry:
          "변방 백성의 조세를 덜어 주고 정복지의 민심을 아우르니 사방에서 귀순이 이어졌다.",
        epilogueNote: "포용의 리더십으로 다민족 대제국의 민심을 하나로 묶었습니다.",
      },
    ],
  },
  {
    id: "gg-act-2-stele",
    actNumber: 2,
    yearLabel: "영락 10년 (400)",
    title: "제2장 · 신라 구원군, 삼한의 패자가 되다",
    locationName: "동측 광개토대왕릉비 광장",
    objectiveSummary:
      "동쪽 비석 단 앞의 고구려 대장군 고무를 만나 신라 구원 5만 대군 파병을 결단하십시오.",
    targetNpcId: "gg_general",
    targetPosition: [13.5, 0, -2],
    skyMood: "morning",
    introLines: [
      {
        speaker: "대장군 고무",
        role: "고구려 북방·남방 총사령관",
        portrait: "/images/portraits/kwonyul.jpg",
        text: "태왕 폐하! 신라 내물마립간이 급사를 보내 왜구와 가야 연합군이 신라 성곽을 포위했다며 간절히 구원을 청하였사옵니다!",
      },
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "보병과 기병 5만 대군을 남하시켜 왜구를 몰아내라. 이는 신라를 돕는 일이자, 고구려가 동방 천하의 중심임을 만천하에 각인시키는 결단이다.",
      },
      {
        speaker: "대장군 고무",
        role: "고구려 북방·남방 총사령관",
        portrait: "/images/portraits/kwonyul.jpg",
        text: "명령만 내리시면 개마무사 선봉대가 금성으로 질주할 것이옵니다. 원정군의 작전 기조를 어찌 정하시겠사옵니까?",
      },
    ],
    choices: [
      {
        id: "gg2-five-myriad",
        label: "보병·기병 5만 정예군을 급파해 왜구를 낙동강 너머까지 격퇴한다",
        description:
          "역사에 기록된 5만 원정으로 신라를 구원하고 한반도 남부까지 고구려의 영향력을 확장합니다.",
        effects: { authority: 18, scholarship: 10, people: 10 },
        historyShift: 18,
        chronicleEntry:
          "영락 10년, 보병과 기병 5만을 보내 왜구를 격퇴하고 신라를 구원하니 삼한이 태왕을 우러렀다.",
        epilogueNote: "5만 대군 원정으로 동아시아 질서의 중심으로 우뚝 섰습니다.",
      },
      {
        id: "gg2-fortress-network",
        label: "남방 요충지에 고구려 산성 수비망과 봉수 통신 체계를 구축한다",
        description:
          "일회성 원정에 그치지 않고 장기적 군사 거점과 신속 통신망을 완성합니다.",
        effects: { science: 18, authority: 12, scholarship: 6 },
        historyShift: 8,
        chronicleEntry:
          "한강 이남 요충지에 산성과 봉수망을 세워 고구려의 남방 영향력을 반석에 올렸다.",
        epilogueNote: "견고한 산성 방어망으로 제국의 남방을 안정시켰습니다.",
      },
      {
        id: "gg2-cultural-alliance",
        label: "신라·가야에 불교와 고구려 선진 철기 문화를 전파해 문화 동맹을 맺는다",
        description:
          "군사력에 더해 문화적 위상으로 동방 문명의 지도국 지위를 굳건히 합니다.",
        effects: { scholarship: 18, people: 12, science: 6 },
        historyShift: 10,
        chronicleEntry:
          "신라에 호우명 그릇과 고구려 문물을 전하니, 무력과 문화가 함께 동방을 아울렀다.",
        epilogueNote: "무력과 문화 외교를 겸비한 동방의 패자로 자리매김했습니다.",
      },
    ],
  },
  {
    id: "gg-act-3-liaodong",
    actNumber: 3,
    yearLabel: "영락 14년 (404)",
    title: "제3장 · 요동 대격전, 만주 대륙을 품다",
    locationName: "국내성 중앙 군의 마당",
    objectiveSummary:
      "서쪽 태학의 박사와 마당의 선봉 장수를 만나 요동성 결전과 제국 통치 전략을 결단하십시오.",
    targetNpcId: "gg_vanguard",
    targetPosition: [7.5, 0, 2.5],
    skyMood: "afternoon",
    introLines: [
      {
        speaker: "요동 선봉장",
        role: "고구려 개마무사 선봉대장",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "태왕 폐하! 후연의 모용희가 대군을 이끌고 요동성을 침공해 왔사옵니다! 허나 요동의 겨울 폭설 속에서 우리 성벽은 굳건히 버티고 있사옵니다!",
      },
      {
        speaker: "태학 박사",
        role: "고구려 태학 · 사관",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "폐하, 요동은 고구려 백 년의 숙원이옵니다. 이번 결전에서 승리하면 만주 대륙 전체가 고구려의 천하가 될 것이옵니다.",
      },
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "추위와 폭설은 오히려 우리 고구려 무사들의 벗이다. 삼족오 깃발 아래 요동과 북방 초원의 새 역사를 쓰겠노라!",
      },
    ],
    choices: [
      {
        id: "gg3-liaodong-victory",
        label: "요동성 수비와 개마무사 측면 우회로 후연 대군을 대파하고 요동을 완전히 장악한다",
        description:
          "만주 대륙의 심장 요동을 완전히 수복해 동북아 최대 영토 제국을 건설합니다.",
        effects: { authority: 20, science: 10, people: 10 },
        historyShift: 18,
        chronicleEntry:
          "요동성 전투에서 후연 대군을 크게 무찌르고 만주 대륙을 고구려의 강역으로 편입하였다.",
        epilogueNote: "요동을 완전히 장악하며 만주 대륙의 주인이 되었습니다.",
      },
      {
        id: "gg3-taehak-laws",
        label: "정복 영토 전역에 율령과 태학 교육, 불교 사찰을 세워 제국 질서를 정비한다",
        description:
          "넓어진 영토를 체계적 행정과 학문·문화로 통합해 천년 제국의 기틀을 닦습니다.",
        effects: { scholarship: 20, people: 12, authority: 6 },
        historyShift: 12,
        chronicleEntry:
          "평양에 아홉 사찰을 세우고 율령과 태학을 진흥해 대제국의 정신적 기둥을 세웠다.",
        epilogueNote: "영토 확장과 내치·문화 통합을 완벽히 조화시켰습니다.",
      },
      {
        id: "gg3-steppe-push",
        label: "동부여와 숙신까지 북방 초원 전역으로 연쇄 원정을 단행한다",
        description:
          "멈추지 않는 정복 기세로 북방 유목 세력까지 모두 조공국으로 복속시킵니다.",
        effects: { authority: 22, science: 10, people: -4 },
        historyShift: -5,
        chronicleEntry:
          "동부여 64성과 북방 초원을 석권하니, 태왕의 위엄이 북녘 끝까지 미쳤다.",
        epilogueNote: "압도적인 정복전으로 대륙을 호령하는 제국을 세웠습니다.",
      },
    ],
  },
  {
    id: "gg-act-4-monument",
    actNumber: 4,
    yearLabel: "영락 22년 (412)",
    title: "제4장 · 천손의 나라, 광개토의 유업을 새기다",
    locationName: "국내성 태왕전 월대 제단",
    objectiveSummary:
      "북쪽 태왕전 중앙 계단을 올라 천손 제단 앞에서 고구려 대제국의 미래를 선포하십시오.",
    targetRelicId: "gg_relic_altar",
    targetPosition: [0, 2.0, -14.8],
    skyMood: "golden",
    introLines: [
      {
        speaker: "태학 박사",
        role: "고구려 태학 · 사관",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "태왕 폐하, 영락 22년 동안 64개 성, 1,400개 촌락을 평정하시고 백성이 태평성대를 누리고 있사옵니다. 후대에 전할 태왕의 마지막 천명을 내려 주시옵소서.",
      },
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "우리가 넓힌 것은 단지 땅의 경계가 아니라, 이 땅 백성이 스스로 당당히 살아갈 하늘의 넓이이다. 장수태자와 후손들에게 영원히 흔들리지 않을 고구려의 기상을 남기겠노라!",
      },
    ],
    choices: [
      {
        id: "gg4-eternal-empire",
        label: "독자 천하관과 백성 안정, 평양·국내성 양도 체제로 동방 대제국을 완성한다",
        description:
          "무위·민심·학문이 조화를 이룬 고구려 최고의 황금기를 완성해 장수왕의 남진과 번영으로 잇습니다.",
        effects: { people: 16, scholarship: 14, science: 10, authority: 14 },
        historyShift: 20,
        chronicleEntry:
          "국강상광개토경평안호태왕의 위업이 거대한 비석에 새겨져 천년토록 동방의 자랑이 되었다.",
        epilogueNote: "영토와 민생, 독자 천하관을 모두 이룩한 위대한 호태왕이 되었습니다.",
      },
      {
        id: "gg4-iron-legion",
        label: "개마무사 상비군과 철기 요새망을 제국 국경 전역에 영구 배치한다",
        description:
          "그 어떤 북방·중원 제국도 감히 넘볼 수 없는 난공불락의 군사 제국을 확립합니다.",
        effects: { authority: 20, science: 16, people: 6 },
        historyShift: 8,
        chronicleEntry:
          "압록강에서 요하까지 철벽 요새와 정예 기병을 배치해 흔들리지 않는 군사 대국을 세웠다.",
        epilogueNote: "천하 무적의 철갑 제국을 후대에 물려주었습니다.",
      },
      {
        id: "gg4-peace-prosperity",
        label: "전쟁을 멈추고 농사·교역·학문 부흥에 국력을 쏟아 태평성대를 연다",
        description:
          "정복 이후의 안정과 풍요에 집중해 백성 모두가 웃는 평안한 대제국을 건설합니다.",
        effects: { people: 22, scholarship: 14, science: 8 },
        historyShift: 12,
        chronicleEntry:
          "‘나라가 부강하고 백성이 은성하며 오곡이 풍성히 익었다’는 비문의 찬사가 현실이 되었다.",
        epilogueNote: "풍요와 평화가 가득한 태평성대 고구려를 완성했습니다.",
      },
    ],
  },
];

const GWANGGAETO_NPCS: NpcDefinition[] = [
  {
    id: "gg_smith",
    archetype: "kim",
    portrait: "/images/portraits/kim.jpg",
    name: "국내성 대장장이",
    title: "고구려 개마무사 병기 장인",
    position: [-6.5, 0, 16.5],
    rotationY: 0.55,
    robeColor: "#786654",
    trimColor: "#3a3532",
    hatType: "none",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "국내성 대장장이",
          role: "고구려 개마무사 병기 장인",
          portrait: "/images/portraits/kim.jpg",
          text: "태왕 폐하! 개마무사 철갑과 강철 창검이 모두 준비되었사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "국내성 대장장이",
        role: "고구려 개마무사 병기 장인",
        portrait: "/images/portraits/kim.jpg",
        text: "요동의 쇠가 불처럼 단단해졌사옵니다. 동쪽 비석 광장의 고무 대장군께 가 보시옵소서!",
      },
    ],
  },
  {
    id: "gg_general",
    archetype: "goguryeo_general",
    portrait: "/images/portraits/kwonyul.jpg",
    name: "대장군 고무",
    title: "고구려 총사령관",
    position: [13.5, 0, -2],
    rotationY: -1.45,
    robeColor: "#2d2a2f",
    trimColor: "#d6a94e",
    hatType: "jougwan",
    actAvailable: 2,
    greetings: {
      1: [
        {
          speaker: "대장군 고무",
          role: "고구려 총사령관",
          portrait: "/images/portraits/kwonyul.jpg",
          text: "폐하, 먼저 남문 광장의 대장장이에게 개마무사 병기 현황을 점검해 주시옵소서!",
        },
      ],
      2: [
        {
          speaker: "대장군 고무",
          role: "고구려 총사령관",
          portrait: "/images/portraits/kwonyul.jpg",
          text: "신라의 급사가 도착했사옵니다! 5만 대군 파병을 결단해 주시옵소서!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "대장군 고무",
        role: "고구려 총사령관",
        portrait: "/images/portraits/kwonyul.jpg",
        text: "동쪽 단 위 거대한 능비에 폐하의 승전이 새겨질 것이옵니다!",
      },
    ],
  },
  {
    id: "gg_scholar",
    archetype: "goguryeo_scholar",
    portrait: "/images/portraits/ryuseongryong.jpg",
    name: "태학 박사",
    title: "고구려 태학 · 사관",
    position: [-14.2, 0, -1.5],
    rotationY: 1.5,
    robeColor: "#6e292b",
    trimColor: "#d5a956",
    hatType: "samo",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "태학 박사",
          role: "고구려 태학 · 사관",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "폐하, 영락 원년의 첫 장을 여실 때이옵니다. 남문 광장부터 둘러보시옵소서.",
        },
      ],
      2: [
        {
          speaker: "태학 박사",
          role: "고구려 태학 · 사관",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "동쪽 광장에서 고무 대장군이 신라 구원군 출정을 기다리고 있사옵니다.",
        },
      ],
      3: [
        {
          speaker: "태학 박사",
          role: "고구려 태학 · 사관",
          portrait: "/images/portraits/ryuseongryong.jpg",
          text: "중앙 마당의 요동 선봉장에게 후연 대군 격퇴 전략을 내려 주시옵소서!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "태학 박사",
        role: "고구려 태학 · 사관",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "이제 북쪽 태왕전 월대에서 대제국의 천명을 선포하실 때이옵니다!",
      },
    ],
  },
  {
    id: "gg_vanguard",
    archetype: "nadaeyong",
    portrait: "/images/portraits/nadaeyong.jpg",
    name: "요동 선봉장",
    title: "개마무사 선봉대장",
    position: [7.5, 0, 2.5],
    rotationY: -2.2,
    robeColor: "#243042",
    trimColor: "#d5a956",
    hatType: "jeollip",
    actAvailable: 3,
    greetings: {
      1: [
        {
          speaker: "요동 선봉장",
          role: "개마무사 선봉대장",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "폐하! 개마무사 3천 기병이 언제든 요동으로 달릴 준비가 되어 있사옵니다!",
        },
      ],
      2: [
        {
          speaker: "요동 선봉장",
          role: "개마무사 선봉대장",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "동쪽의 고무 대장군과 남방 원정을 먼저 논의해 주시옵소서.",
        },
      ],
      3: [
        {
          speaker: "요동 선봉장",
          role: "개마무사 선봉대장",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "후연 대군이 요동성 앞에 당도했사옵니다! 지금 결전을 명해 주시옵소서!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "요동 선봉장",
        role: "개마무사 선봉대장",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "요동 대륙이 고구려의 깃발 아래 통일되었사옵니다! 만세!",
      },
    ],
  },
];

const GWANGGAETO_RELICS: RelicDefinition[] = [
  {
    id: "gg_relic_samjoko",
    name: "삼족오 금동 군기",
    subtitle: "태양과 천손의 나라 고구려의 상징",
    position: [-5.2, 0, 5],
    questId: "gg-side-samjoko",
    inspectLines: [
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "태양 속 세 발 달린 까마귀 삼족오... 추모성왕께서 세우신 천손의 기상이 이 깃발에 살아 숨 쉰다.",
      },
    ],
    rewardStats: { authority: 6, people: 4 },
  },
  {
    id: "gg_relic_stele",
    name: "광개토대왕릉비 석단",
    subtitle: "6.39m 거대 화강암에 새겨진 동방 제국의 서사",
    position: [22, 1.2, -2],
    questId: "gg-side-stele",
    inspectLines: [
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "64성 1,400촌의 기록보다 값진 것은 ‘나라가 부강하고 백성이 은성했다’는 그 한 줄의 평가일 것이다.",
      },
    ],
    rewardStats: { scholarship: 7, authority: 4 },
  },
  {
    id: "gg_relic_armor",
    name: "개마무사 찰갑 · 철기 도면",
    subtitle: "말과 기사 모두를 강철로 감싼 고구려 중장기병 비기",
    position: [-16.2, 0, 4.2],
    questId: "gg-side-kaema",
    inspectLines: [
      {
        speaker: "광개토대왕 (담덕)",
        role: "고구려 제19대 태왕",
        portrait: "/images/portraits/gwanggaeto.jpg",
        text: "가볍고도 화살을 뚫지 못하게 엮은 비늘갑옷과 등자! 고구려의 제철 기술이 대륙의 전장을 바꾸어 놓았다.",
      },
    ],
    rewardStats: { science: 8, authority: 3 },
  },
  {
    id: "gg_relic_altar",
    name: "국내성 태왕전 천손 제단",
    subtitle: "영락 대제국의 유업 선포 제단",
    position: [0, 2.0, -14.8],
    isMainTrigger: true,
    inspectLines: [
      {
        speaker: "태학 박사",
        role: "고구려 태왕전",
        portrait: "/images/portraits/ryuseongryong.jpg",
        text: "폐하, 먼저 제1장~제3장의 정복과 내치 결단을 완수하신 뒤 이곳에서 대제국의 천명을 선포해 주시옵소서.",
      },
    ],
    rewardStats: {},
  },
];

const GWANGGAETO_QUESTS: QuestDefinition[] = [
  {
    id: "main-act-1",
    type: "main",
    actRequired: 1,
    title: "영락의 서막과 개마무사",
    description: "남문 광장의 국내성 대장장이와 대화하여 첫 출정 방향을 결정하세요.",
    hint: "남서쪽 광장의 대장장이와 대화하세요.",
    targetLabel: "국내성 대장장이",
    targetPosition: [-6.5, 0, 16.5],
    rewardSummary: "제2장 해금 · 위엄/제철 상승",
  },
  {
    id: "main-act-2",
    type: "main",
    actRequired: 2,
    title: "신라 구원 5만 대군",
    description: "동쪽 광장의 고무 대장군과 함께 신라 구원군 파병을 결단하세요.",
    hint: "동쪽 능비 광장 앞의 대장군 고무와 대화하세요.",
    targetLabel: "대장군 고무",
    targetPosition: [13.5, 0, -2],
    rewardSummary: "제3장 해금 · 위엄/학문 상승",
  },
  {
    id: "main-act-3",
    type: "main",
    actRequired: 3,
    title: "요동 대격전과 만주 평정",
    description: "마당의 요동 선봉장, 태학 박사와 함께 후연 대군 격퇴를 결단하세요.",
    hint: "중앙 마당 동측의 요동 선봉장과 대화하세요.",
    targetLabel: "요동 선봉장",
    targetPosition: [7.5, 0, 2.5],
    rewardSummary: "제4장 해금 · 위엄/민심 상승",
  },
  {
    id: "main-act-4",
    type: "main",
    actRequired: 4,
    title: "천손의 나라, 광개토의 유업",
    description: "북쪽 태왕전 월대 제단에서 고구려 대제국의 미래를 선포하세요.",
    hint: "북쪽 계단을 올라 천손 제단 앞에서 상호작용하세요.",
    targetLabel: "태왕전 천손 제단",
    targetPosition: [0, 2.0, -14.8],
    rewardSummary: "호태왕 비문 엔딩 평가 해금",
  },
  {
    id: "gg-side-samjoko",
    type: "side",
    actRequired: 1,
    title: "[서브] 삼족오 금동 군기 순찰",
    description: "중앙 흑석 통로 서편의 삼족오 군기를 점검하세요.",
    hint: "중앙 통로 서편(X:-5, Z:5)을 조사하세요.",
    targetLabel: "삼족오 금동 군기",
    targetPosition: [-5.2, 0, 5],
    rewardSummary: "위엄 +6 · 민심 +4",
  },
  {
    id: "gg-side-stele",
    type: "side",
    actRequired: 1,
    title: "[서브] 광개토대왕릉비 친람",
    description: "동쪽 돌계단을 올라 거대한 능비 석단을 살펴보세요.",
    hint: "동쪽 능비 단 위(X:22, Z:-2)를 조사하세요.",
    targetLabel: "광개토대왕릉비",
    targetPosition: [22, 1.2, -2],
    rewardSummary: "문물 +7 · 위엄 +4",
  },
  {
    id: "gg-side-kaema",
    type: "side",
    actRequired: 1,
    title: "[서브] 개마무사 찰갑 도면 확인",
    description: "서쪽 태학 툇마루의 중장기병 철갑 도면을 살펴보세요.",
    hint: "서쪽 태학 툇마루(X:-16, Z:4)를 조사하세요.",
    targetLabel: "개마무사 찰갑 도면",
    targetPosition: [-16.2, 0, 4.2],
    rewardSummary: "제철 +8 · 위엄 +3",
  },
];

function evaluateGwanggaetoEnding(
  stats: KingdomStats,
  historyAlignment: number,
  completedQuestCount: number
): EndingResult {
  const avg =
    (stats.people + stats.scholarship + stats.science + stats.authority) / 4;
  const totalScore = Math.round(
    stats.people * 1.05 +
      stats.scholarship * 1.05 +
      stats.science * 1.1 +
      stats.authority * 1.2 +
      completedQuestCount * 12
  );

  if (stats.authority >= 78 && stats.people >= 70 && historyAlignment >= 35) {
    return {
      id: "gg-ending-true",
      rank: "S",
      title: "영락대제 · 동방 천하의 호태왕",
      subtitle: "정사 진엔딩 — 만주와 삼한을 아우른 불멸의 제국",
      historyBranch: "정사 계승 (광개토대왕릉비 최고 평점)",
      summary:
        "요동에서 한강 유역까지 광활한 영토를 평정하면서도 백성의 평안과 태학·불교 문화를 함께 융성시켰습니다. 고구려는 동아시아 세계 질서의 당당한 중심으로 우뚝 섰습니다.",
      verdictQuote:
        "“은택이 하늘에 닿고 위엄이 사해에 떨치니, 나라가 부강하고 백성이 평안하였다.”",
      totalScore,
    };
  }

  return {
    id: "gg-ending-conqueror",
    rank: avg >= 68 ? "A" : "B",
    title: "대륙의 철갑 제국",
    subtitle: "개마무사 정복 엔딩 — 천하 무적의 기상",
    historyBranch: "북방 대제국 분기",
    summary:
      "강력한 제철 기술과 개마무사 군단으로 동북아 전장을 석권하며 천년 역사의 가장 웅장한 기상을 남겼습니다.",
    verdictQuote:
      "“삼족오 깃발이 지나는 곳마다 만주 대륙이 고구려의 하늘이 되었다.”",
    totalScore,
  };
}

// ============================================================================
// CHAPTER 5: 유관순 열사 (1919 · 천안 아우내 장터 3·1 독립 만세 광장)
// ============================================================================

const YUGWANSUN_SCENES: StoryScene[] = [
  {
    id: "yg-act-1-march1",
    actNumber: 1,
    yearLabel: "1919년 3월",
    title: "제1장 · 봄바람에 퍼진 독립선언서",
    locationName: "아우내 장터 남쪽 진입로",
    objectiveSummary:
      "남쪽 장터의 아우내 상인(김서방)과 대화하여 고향 사람들의 소식과 만세 시위 준비를 시작하십시오.",
    targetNpcId: "yg_merchant",
    targetPosition: [-6.5, 0, 16.5],
    skyMood: "dawn",
    introLines: [
      {
        speaker: "아우내 장터 상인",
        role: "천안 병천 장터 백성",
        portrait: "/images/portraits/kim.jpg",
        text: "관순 학생! 경성에서 학교가 휴교령을 맞고 내려왔다 들었소. 탑골공원에서 온 백성이 대한독립 만세를 외쳤다는데, 우리 아우내 장터도 가만히 있을 수 없지 않소!",
      },
      {
        speaker: "유관순 열사",
        role: "이화학당 학생 · 아우내 만세운동 주역",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "어르신, 제가 경성에서 몰래 품고 온 독립선언서가 여기 있습니다. 4월 1일 아우내 장날, 온 고을 백성이 함께 태극기를 들고 평화로운 만세의 함성을 올려야 합니다!",
      },
      {
        speaker: "아우내 장터 상인",
        role: "천안 병천 장터 백성",
        portrait: "/images/portraits/kim.jpg",
        text: "일본 헌병대의 감시가 삼엄하오. 어떤 방식으로 장날 만세운동을 준비하면 좋겠소?",
      },
    ],
    choices: [
      {
        id: "yg1-torch-signal",
        label: "전날 밤 매봉산 봉화(횃불)를 약속 신호로 정해 인근 19개 마을을 모두 깨운다",
        description:
          "아우내 장날 전야에 산봉우리마다 횃불을 밝혀 3천여 군중이 한마음으로 모이게 합니다.",
        effects: { people: 18, authority: 10, scholarship: 6 },
        historyShift: 18,
        chronicleEntry:
          "매봉산 정상에 독립의 횃불을 밝히니, 천안과 청주·진천의 백성 수천 명이 한마음으로 아우내 장터로 모여들었다.",
        epilogueNote: "매봉산의 횃불로 온 고을의 독립 의지를 하나로 묶었습니다.",
      },
      {
        id: "yg1-taegeukgi-print",
        label: "밤새 목판으로 태극기와 독립선언서를 등사해 마을마다 은밀히 배포한다",
        description:
          "체계적인 조직과 기록 배포로 만세운동의 취지와 평화 원칙을 정확히 알립니다.",
        effects: { scholarship: 16, science: 10, people: 8 },
        historyShift: 12,
        chronicleEntry:
          "손수 만든 태극기와 선언서를 집집마다 나누며 평화롭고 당당한 독립의 뜻을 전했다.",
        epilogueNote: "정교한 준비와 평화 정신으로 만세운동의 품격을 높였습니다.",
      },
      {
        id: "yg1-youth-network",
        label: "학생·청년 연락망을 먼저 조직해 헌병대 동태를 감시하며 치밀히 움직인다",
        description:
          "청년들의 기동력과 연대로 탄압 속에서도 시위 대오를 지켜낼 방어선을 마련합니다.",
        effects: { authority: 16, science: 10, people: 6 },
        historyShift: 5,
        chronicleEntry:
          "청년과 학생 연락망이 촘촘히 움직여 삼엄한 감시망을 뚫고 장터 거사를 성사시켰다.",
        epilogueNote: "청년 세대의 단단한 연대로 독립운동의 불씨를 지켰습니다.",
      },
    ],
  },
  {
    id: "yg-act-2-dosan",
    actNumber: 2,
    yearLabel: "1919년 3월 말",
    title: "제2장 · 힘과 교육, 그리고 임시정부의 씨앗",
    locationName: "동측 태극기 광장 · 교육 단상",
    objectiveSummary:
      "동쪽 태극기 광장 앞의 도산 안창호 선생을 만나 독립운동의 비폭력·실력 양성 정신을 나누십시오.",
    targetNpcId: "yg_ahn",
    targetPosition: [13.5, 0, -2],
    skyMood: "morning",
    introLines: [
      {
        speaker: "도산 안창호",
        role: "독립운동가 · 흥사단 설립자",
        portrait: "/images/portraits/ahnchangho.svg",
        text: "관순 동지, 어린 나이에 이토록 큰 용기를 내다니 참으로 고맙고 대견하오. 우리가 외치는 독립은 단지 오늘의 함성이 아니라, 온 국민이 주인이 되는 민주공화국의 시작이오.",
      },
      {
        speaker: "유관순 열사",
        role: "이화학당 학생 · 아우내 만세운동 주역",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "선생님, 나라를 잃은 슬픔을 딛고 백성 모두가 깨어나야 합니다. 우리가 이번 거사에서 세상에 가장 분명히 보여 주어야 할 가치는 무엇일까요?",
      },
      {
        speaker: "도산 안창호",
        role: "독립운동가 · 흥사단 설립자",
        portrait: "/images/portraits/ahnchangho.svg",
        text: "무실역행(務實力行)의 정신으로 스스로 힘을 기르고, 비폭력 평화 만세로 세계 만방에 조선의 독립 의지를 알리는 것이오. 동지의 뜻을 정해 보시오.",
      },
    ],
    choices: [
      {
        id: "yg2-peaceful-republic",
        label: "비폭력 평화 만세와 ‘대한민국 임시정부’ 수립의 염원을 함께 선포한다",
        description:
          "폭력이 아닌 정의와 평화의 함성으로 전 세계에 한국의 독립 정당성과 공화국 이상을 알립니다.",
        effects: { scholarship: 18, people: 14, authority: 6 },
        historyShift: 18,
        chronicleEntry:
          "평화로운 만세의 물결이 상해 대한민국 임시정부 수립의 거대한 동력이 되었다.",
        epilogueNote: "비폭력 평화와 민주공화정의 빛나는 토대를 세웠습니다.",
      },
      {
        id: "yg2-education-awakening",
        label: "장터와 야학을 통해 여성·농민 누구나 글을 읽고 주권을 깨닫게 한다",
        description:
          "교육과 계몽으로 흔들리지 않는 시민 역량을 뿌리내립니다.",
        effects: { scholarship: 20, science: 10, people: 8 },
        historyShift: 12,
        chronicleEntry:
          "배움과 계몽의 불씨가 시골 장터마다 번져 스스로 일어서는 시민의 힘을 길렀다.",
        epilogueNote: "교육과 각성으로 영원히 꺼지지 않는 민족 역량을 키웠습니다.",
      },
      {
        id: "yg2-global-press",
        label: "외신 기자와 해외 동포 사회에 일제의 탄압과 독립 선언을 영문으로 타전한다",
        description:
          "국제 여론을 움직여 세계가 한국의 독립 의지를 주목하게 만듭니다.",
        effects: { science: 18, scholarship: 12, authority: 6 },
        historyShift: 10,
        chronicleEntry:
          "아우내와 한반도 전역의 만세 함성이 외신을 타고 세계 곳곳으로 퍼져 나갔다.",
        epilogueNote: "세계 여론에 한국 독립의 정당성을 당당히 각인시켰습니다.",
      },
    ],
  },
  {
    id: "yg-act-3-kimgu",
    actNumber: 3,
    yearLabel: "1919년 4월 1일 오전",
    title: "제3장 · 문화 강국의 꿈, 꺼지지 않는 불꽃",
    locationName: "아우내 장터 중앙 광장",
    objectiveSummary:
      "서쪽 회관과 중앙 광장의 백범 김구 선생을 만나 탄압을 이겨낼 불굴의 독립 의지를 결단하십시오.",
    targetNpcId: "yg_kimgu",
    targetPosition: [7.5, 0, 2.5],
    skyMood: "afternoon",
    introLines: [
      {
        speaker: "백범 김구",
        role: "대한민국 임시정부 주석 · 독립운동가",
        portrait: "/images/portraits/kimgu.svg",
        text: "관순 동지, 이제 곧 아우내 장날 정오가 다가오오. 일제 헌병대가 총검으로 위협할 터인데 두렵지 않소?",
      },
      {
        speaker: "유관순 열사",
        role: "이화학당 학생 · 아우내 만세운동 주역",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "내 손톱이 빠져 나가고 내 귀와 코가 잘리고 내 손과 다리가 부러져도 그 고통은 이길 수 있사오나, 나라를 잃어버린 그 고통만은 견딜 수가 없습니다.",
      },
      {
        speaker: "백범 김구",
        role: "대한민국 임시정부 주석 · 독립운동가",
        portrait: "/images/portraits/kimgu.svg",
        text: "참으로 거룩한 기개요! 내가 원하는 우리나라도 오직 한없이 가지고 싶은 높은 문화의 힘으로 남을 행복하게 하는 자주독립국이오. 오늘의 만세를 어떻게 이끌겠소?",
      },
    ],
    choices: [
      {
        id: "yg3-frontline-flag",
        label: "태극기를 높이 들고 맨 앞줄에서 3천 군중과 함께 대한독립 만세를 외친다",
        description:
          "두려움 없이 선두에 서서 온 백성의 용기를 하나로 폭발시키는 불멸의 상징이 됩니다.",
        effects: { people: 20, authority: 16, scholarship: 8 },
        historyShift: 20,
        chronicleEntry:
          "4월 1일 아우내 장터, 3천 군중이 태극기 물결을 이루며 천지를 뒤흔드는 대한독립 만세를 외쳤다.",
        epilogueNote: "불굴의 용기로 3·1 독립정신의 영원한 상징이 되었습니다.",
      },
      {
        id: "yg3-protect-citizens",
        label: "어린이와 노약자를 보호하는 질서 대오를 편성해 끝까지 평화 시위를 지킨다",
        description:
          "단 한 명의 희생도 줄이려는 애민과 절제로 숭고한 시민 행진을 완수합니다.",
        effects: { people: 18, scholarship: 12, science: 8 },
        historyShift: 12,
        chronicleEntry:
          "서로의 손을 맞잡고 이웃을 지키며 끝까지 질서 정연한 평화 만세 행진을 이어갔다.",
        epilogueNote: "이웃을 지키는 따뜻한 연대로 만세의 숭고함을 증명했습니다.",
      },
      {
        id: "yg3-continue-underground",
        label: "후속 독립군과 임시정부로 이어질 비밀 연락 조직을 사전에 분산 보존한다",
        description:
          "만세 이후에도 독립운동의 맥이 끊어지지 않도록 지속 가능한 항일 기반을 구축합니다.",
        effects: { authority: 14, science: 16, scholarship: 10 },
        historyShift: 10,
        chronicleEntry:
          "아우내의 함성이 전국과 상해 임시정부의 항일 조직으로 끊어지지 않고 이어졌다.",
        epilogueNote: "끝까지 이어지는 불굴의 독립운동 토대를 지켜냈습니다.",
      },
    ],
  },
  {
    id: "yg-act-4-declaration",
    actNumber: 4,
    yearLabel: "1919년 4월 1일 정오",
    title: "제4장 · 대한독립 만세, 천년을 울리는 외침",
    locationName: "3·1 독립선언 연단",
    objectiveSummary:
      "북쪽 연단 계단을 올라 3·1 독립선언 연단 앞에서 대한독립 만세를 선포하십시오.",
    targetRelicId: "yg_relic_stage",
    targetPosition: [0, 2.0, -14.8],
    skyMood: "golden",
    introLines: [
      {
        speaker: "유관순 열사",
        role: "이화학당 학생 · 아우내 만세운동 주역",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "“오등은 자에 아 조선의 독립국임과 조선인의 자주민임을 선언하노라!” 벚꽃이 흩날리는 이 봄날, 우리가 올린 태극기는 결코 내려오지 않을 것입니다.",
      },
      {
        speaker: "백범 김구",
        role: "대한민국 임시정부 주석 · 독립운동가",
        portrait: "/images/portraits/kimgu.svg",
        text: "오늘 아우내 장터에서 울려 퍼진 이 함성은 훗날 반드시 광복의 아침으로 되돌아올 것이오. 이제 마지막 독립의 염원을 하늘에 외치시오!",
      },
    ],
    choices: [
      {
        id: "yg4-eternal-manse",
        label: "“대한독립 만세!” 자유·평화·자주의 대한민국 정신을 후세에 영원히 전한다",
        description:
          "민족의 자유와 평화, 문화 강국의 꿈이 하나로 모여 광복과 현대 대한민국의 뿌리가 됩니다.",
        effects: { people: 20, scholarship: 14, authority: 14, science: 8 },
        historyShift: 20,
        chronicleEntry:
          "아우내 장터에 울려 퍼진 대한독립 만세는 대한민국 임시정부와 광복의 영원한 등불이 되었다.",
        epilogueNote: "꺼지지 않는 자유와 독립의 불꽃으로 역사에 영원히 남았습니다.",
      },
      {
        id: "yg4-culture-nation",
        label: "백범의 뜻과 함께 평화롭고 아름다운 문화 강국 대한민국의 비전을 선포한다",
        description:
          "독립 너머 인류 평화와 문화적 번영을 지향하는 높은 이상을 천명합니다.",
        effects: { scholarship: 20, people: 14, science: 10 },
        historyShift: 15,
        chronicleEntry:
          "무력이 아닌 높은 문화의 힘으로 세계를 밝히는 자주독립국의 꿈을 장터에 새겼다.",
        epilogueNote: "아름다운 문화 강국의 이상을 민족의 가슴에 심었습니다.",
      },
      {
        id: "yg4-unbroken-will",
        label: "“나라에 바칠 목숨이 오직 하나뿐” 불굴의 저항 정신으로 끝까지 맞선다",
        description:
          "어떠한 억압에도 굴복하지 않는 꺾이지 않는 자주 정신을 역사의 이정표로 세웁니다.",
        effects: { authority: 22, people: 14, scholarship: 8 },
        historyShift: 12,
        chronicleEntry:
          "꺾이지 않는 자주와 저항의 기개가 온 겨레의 가슴마다 깊은 울림으로 남았다.",
        epilogueNote: "어둠을 뚫고 빛을 연 불굴의 독립 정신을 완성했습니다.",
      },
    ],
  },
];

const YUGWANSUN_NPCS: NpcDefinition[] = [
  {
    id: "yg_merchant",
    archetype: "kim",
    portrait: "/images/portraits/kim.jpg",
    name: "아우내 장터 상인",
    title: "천안 병천 장터 백성",
    position: [-6.5, 0, 16.5],
    rotationY: 0.55,
    robeColor: "#d6cab6",
    trimColor: "#756552",
    hatType: "paeraengi",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "아우내 장터 상인",
          role: "천안 병천 장터 백성",
          portrait: "/images/portraits/kim.jpg",
          text: "관순 학생! 마을 사람들이 모두 장날 만세 소식을 기다리고 있소!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "아우내 장터 상인",
        role: "천안 병천 장터 백성",
        portrait: "/images/portraits/kim.jpg",
        text: "동쪽 태극기 광장에 도산 안창호 선생께서 와 계시니 어서 뵈러 가 보시게!",
      },
    ],
  },
  {
    id: "yg_ahn",
    archetype: "ahnchangho",
    portrait: "/images/portraits/ahnchangho.svg",
    name: "도산 안창호",
    title: "독립운동가 · 흥사단 설립자",
    position: [13.5, 0, -2],
    rotationY: -1.45,
    robeColor: "#262e3a",
    trimColor: "#8f2929",
    hatType: "modern",
    actAvailable: 2,
    greetings: {
      1: [
        {
          speaker: "도산 안창호",
          role: "독립운동가 · 흥사단 설립자",
          portrait: "/images/portraits/ahnchangho.svg",
          text: "관순 동지, 먼저 남쪽 장터 어르신께 마을 소식부터 들어 보시오.",
        },
      ],
      2: [
        {
          speaker: "도산 안창호",
          role: "독립운동가 · 흥사단 설립자",
          portrait: "/images/portraits/ahnchangho.svg",
          text: "관순 동지, 자주독립과 민주공화국의 뜻을 함께 다집시다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "도산 안창호",
        role: "독립운동가 · 흥사단 설립자",
        portrait: "/images/portraits/ahnchangho.svg",
        text: "중앙 광장에 백범 김구 선생께서 기다리고 계시오. 동쪽 단 위의 태극기 기념단도 살펴보시오.",
      },
    ],
  },
  {
    id: "yg_yun",
    archetype: "yunbonggil",
    portrait: "/images/portraits/nadaeyong.jpg",
    name: "청년 독립군 동지",
    title: "3·1 청년 연락단",
    position: [-14.2, 0, -1.5],
    rotationY: 1.5,
    robeColor: "#333942",
    trimColor: "#c93636",
    hatType: "modern",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "청년 독립군 동지",
          role: "3·1 청년 연락단",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "관순 동지! 독립선언서 등사 준비가 끝났습니다. 남쪽 장터 상인분부터 만나 보시죠!",
        },
      ],
      2: [
        {
          speaker: "청년 독립군 동지",
          role: "3·1 청년 연락단",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "동쪽 태극기 광장에 도산 안창호 선생님께서 도착하셨습니다!",
        },
      ],
      3: [
        {
          speaker: "청년 독립군 동지",
          role: "3·1 청년 연락단",
          portrait: "/images/portraits/nadaeyong.jpg",
          text: "중앙 광장의 백범 김구 선생님과 마지막 거사를 의논해 주십시오!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "청년 독립군 동지",
        role: "3·1 청년 연락단",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "북쪽 3·1 독립선언 연단에서 대한독립 만세를 외칠 시간입니다!",
      },
    ],
  },
  {
    id: "yg_kimgu",
    archetype: "kimgu",
    portrait: "/images/portraits/kimgu.svg",
    name: "백범 김구",
    title: "대한민국 임시정부 주석",
    position: [7.5, 0, 2.5],
    rotationY: -2.2,
    robeColor: "#2d333b",
    trimColor: "#ebe4d6",
    hatType: "none",
    actAvailable: 3,
    greetings: {
      1: [
        {
          speaker: "백범 김구",
          role: "대한민국 임시정부 주석",
          portrait: "/images/portraits/kimgu.svg",
          text: "관순 동지, 장터 백성들의 마음이 하나로 모이고 있소. 남쪽부터 살펴보시오.",
        },
      ],
      2: [
        {
          speaker: "백범 김구",
          role: "대한민국 임시정부 주석",
          portrait: "/images/portraits/kimgu.svg",
          text: "동쪽 광장의 도산 선생과 먼저 뜻을 나누고 오시오.",
        },
      ],
      3: [
        {
          speaker: "백범 김구",
          role: "대한민국 임시정부 주석",
          portrait: "/images/portraits/kimgu.svg",
          text: "이제 곧 아우내 장날 정오요! 우리의 굳은 독립 의지를 결단합시다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "백범 김구",
        role: "대한민국 임시정부 주석",
        portrait: "/images/portraits/kimgu.svg",
        text: "북쪽 연단에 올라 온 겨레와 함께 대한독립 만세를 선포하시오!",
      },
    ],
  },
];

const YUGWANSUN_RELICS: RelicDefinition[] = [
  {
    id: "yg_relic_declaration",
    name: "기미독립선언서 원고",
    subtitle: "1919년 3월 1일 민족대표 33인의 독립 선언",
    position: [-5.2, 0, 5],
    questId: "yg-side-declaration",
    inspectLines: [
      {
        speaker: "유관순 열사",
        role: "이화학당 학생",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "“오등은 자에 아 조선의 독립국임과 조선인의 자주민임을 선언하노라.” 한 글자 한 글자에 겨레의 숨결이 담겨 있습니다.",
      },
    ],
    rewardStats: { scholarship: 7, people: 4 },
  },
  {
    id: "yg_relic_taegeukgi",
    name: "목판 태극기 · 매봉산 봉화대",
    subtitle: "아우내 장터 만세의 신호를 올린 태극기 단상",
    position: [22, 1.2, -2],
    questId: "yg-side-taegeukgi",
    inspectLines: [
      {
        speaker: "유관순 열사",
        role: "이화학당 학생",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "밤새 손으로 찍어 낸 태극기가 봄바람에 펄럭입니다. 매봉산의 횃불처럼 이 빛은 결코 꺼지지 않을 것입니다.",
      },
    ],
    rewardStats: { people: 6, authority: 5 },
  },
  {
    id: "yg_relic_newspaper",
    name: "독립신문 · 등사기",
    subtitle: "만세운동의 진실을 국내외에 알린 비밀 인쇄기",
    position: [-16.2, 0, 4.2],
    questId: "yg-side-press",
    inspectLines: [
      {
        speaker: "유관순 열사",
        role: "이화학당 학생",
        portrait: "/images/portraits/yugwansun.jpg",
        text: "잉크 묻은 손으로 찍어 낸 소식지가 경성에서 천안, 그리고 상해 임시정부까지 이어지고 있습니다.",
      },
    ],
    rewardStats: { science: 7, scholarship: 4 },
  },
  {
    id: "yg_relic_stage",
    name: "3·1 독립선언 연단",
    subtitle: "아우내 장터 대한독립 만세 선포 연단",
    position: [0, 2.0, -14.8],
    isMainTrigger: true,
    inspectLines: [
      {
        speaker: "청년 독립군 동지",
        role: "아우내 장터 광장",
        portrait: "/images/portraits/nadaeyong.jpg",
        text: "관순 동지, 먼저 장터 백성과 도산 안창호·백범 김구 선생님과 뜻을 모은 뒤 연단에 올라 만세를 선포해 주십시오!",
      },
    ],
    rewardStats: {},
  },
];

const YUGWANSUN_QUESTS: QuestDefinition[] = [
  {
    id: "main-act-1",
    type: "main",
    actRequired: 1,
    title: "봄바람에 퍼진 독립선언서",
    description: "남쪽 장터의 아우내 상인과 대화하여 4월 1일 거사 준비를 시작하세요.",
    hint: "남서쪽 장터 상인과 대화하세요.",
    targetLabel: "아우내 장터 상인",
    targetPosition: [-6.5, 0, 16.5],
    rewardSummary: "제2장 해금 · 민족의지 상승",
  },
  {
    id: "main-act-2",
    type: "main",
    actRequired: 2,
    title: "도산 안창호와 민주공화정의 꿈",
    description: "동쪽 태극기 광장 앞의 도산 안창호 선생과 평화·교육 정신을 결단하세요.",
    hint: "동쪽 태극기 광장의 도산 안창호 선생과 대화하세요.",
    targetLabel: "도산 안창호",
    targetPosition: [13.5, 0, -2],
    rewardSummary: "제3장 해금 · 깨달음/연대 상승",
  },
  {
    id: "main-act-3",
    type: "main",
    actRequired: 3,
    title: "백범 김구와 문화 강국의 불꽃",
    description: "중앙 광장의 백범 김구 선생과 만나 아우내 만세 대오를 결단하세요.",
    hint: "중앙 광장 동측의 백범 김구 선생과 대화하세요.",
    targetLabel: "백범 김구",
    targetPosition: [7.5, 0, 2.5],
    rewardSummary: "제4장 해금 · 기개/연대 상승",
  },
  {
    id: "main-act-4",
    type: "main",
    actRequired: 4,
    title: "대한독립 만세, 천년의 외침",
    description: "북쪽 3·1 독립선언 연단에 올라 대한독립 만세를 천하에 선포하세요.",
    hint: "북쪽 연단 계단을 올라 연단 앞에서 상호작용하세요.",
    targetLabel: "3·1 독립선언 연단",
    targetPosition: [0, 2.0, -14.8],
    rewardSummary: "3·1 독립운동 실록 엔딩 해금",
  },
  {
    id: "yg-side-declaration",
    type: "side",
    actRequired: 1,
    title: "[서브] 기미독립선언서 확인",
    description: "광장 중앙 통로 서편의 기미독립선언서 원고를 읽어 보세요.",
    hint: "중앙 통로 서편(X:-5, Z:5)을 조사하세요.",
    targetLabel: "기미독립선언서",
    targetPosition: [-5.2, 0, 5],
    rewardSummary: "깨달음 +7 · 연대 +4",
  },
  {
    id: "yg-side-taegeukgi",
    type: "side",
    actRequired: 1,
    title: "[서브] 태극기·매봉산 봉화대 점검",
    description: "동쪽 돌계단을 올라 목판 태극기와 봉화대를 살펴보세요.",
    hint: "동쪽 태극기 광장 단 위(X:22, Z:-2)를 조사하세요.",
    targetLabel: "태극기 봉화대",
    targetPosition: [22, 1.2, -2],
    rewardSummary: "연대 +6 · 기개 +5",
  },
  {
    id: "yg-side-press",
    type: "side",
    actRequired: 1,
    title: "[서브] 독립신문 등사기 확인",
    description: "서쪽 회관 툇마루의 독립신문 비밀 등사기를 살펴보세요.",
    hint: "서쪽 회관 툇마루(X:-16, Z:4)를 조사하세요.",
    targetLabel: "독립신문 등사기",
    targetPosition: [-16.2, 0, 4.2],
    rewardSummary: "전파 +7 · 깨달음 +4",
  },
];

function evaluateYuGwanSunEnding(
  stats: KingdomStats,
  historyAlignment: number,
  completedQuestCount: number
): EndingResult {
  const avg =
    (stats.people + stats.scholarship + stats.science + stats.authority) / 4;
  const totalScore = Math.round(
    stats.people * 1.2 +
      stats.scholarship * 1.1 +
      stats.science * 1.0 +
      stats.authority * 1.1 +
      completedQuestCount * 12
  );

  if (stats.people >= 76 && stats.authority >= 68 && historyAlignment >= 35) {
    return {
      id: "yg-ending-true",
      rank: "S",
      title: "꺼지지 않는 자유의 횃불 · 유관순",
      subtitle: "정사 진엔딩 — 아우내의 만세가 대한민국을 열다",
      historyBranch: "정사 계승 (3·1 독립정신 최고 평점)",
      summary:
        "봄날 아우내 장터에 울려 퍼진 평화로운 대한독립 만세는 대한민국 임시정부 수립과 광복, 그리고 자유로운 민주공화국의 뿌리가 되어 영원히 빛납니다.",
      verdictQuote:
        "“나라에 바칠 목숨이 오직 하나밖에 없는 것만이 소녀의 유일한 슬픔입니다.”",
      totalScore,
    };
  }

  return {
    id: "yg-ending-republic",
    rank: avg >= 68 ? "A" : "B",
    title: "아름다운 문화 강국의 여명",
    subtitle: "자주·평화 엔딩 — 깨어난 시민이 여는 새 아침",
    historyBranch: "문화 공화국 분기",
    summary:
      "교육과 연대, 세계를 향한 외침이 어우러져 어떤 어둠도 삼킬 수 없는 자주독립의 아침을 앞당겼습니다.",
    verdictQuote:
      "“봄바람에 흩날린 태극기의 뜻이 온 겨레의 내일을 밝혔다.”",
    totalScore,
  };
}

export const EXTRA_HERO_CHAPTERS: Record<
  "gwanggaeto" | "yugwansun",
  HeroChapterDefinition
> = {
  gwanggaeto: {
    id: "gwanggaeto",
    heroName: "광개토대왕 (담덕)",
    heroTitle: "고구려 제19대 태왕 · 동방 대제국의 호태왕",
    eraLabel: "391 — 412 · 고구려",
    locationLabel: "국내성 흑석 성채 · 광개토대왕릉비",
    chapterTitle: "광개토대왕 챕터 · 영락의 대제국",
    chapterSubtitle: "개마무사와 삼족오 깃발 아래 만주 대륙을 호령하다",
    summary:
      "설산이 감싼 고구려 국내성에서 개마무사·고무 대장군·태학 박사와 함께 신라 구원과 요동 평정의 대서사를 씁니다.",
    heroPortrait: "/images/portraits/gwanggaeto.jpg",
    heroArchetype: "gwanggaeto",
    themeColor: "#c95b3b",
    statLabels: {
      people: "민심",
      scholarship: "문물",
      science: "제철",
      authority: "위엄",
    },
    initialStats: { people: 54, scholarship: 52, science: 58, authority: 64 },
    mapLabels: { north: "태왕전", west: "태학", east: "능비단" },
    scenes: GWANGGAETO_SCENES,
    npcs: GWANGGAETO_NPCS,
    relics: GWANGGAETO_RELICS,
    quests: GWANGGAETO_QUESTS,
    evaluateEnding: evaluateGwanggaetoEnding,
  },
  yugwansun: {
    id: "yugwansun",
    heroName: "유관순 열사",
    heroTitle: "3·1 독립운동의 상징 · 아우내 만세 주역",
    eraLabel: "1919 · 3·1 독립운동",
    locationLabel: "천안 아우내 장터 · 벚꽃 만세 광장",
    chapterTitle: "유관순 챕터 · 봄날의 대한독립 만세",
    chapterSubtitle: "태극기와 매봉산 횃불로 자유와 독립의 아침을 열다",
    summary:
      "벚꽃이 흩날리는 1919년 아우내 장터에서 도산 안창호·백범 김구·장터 백성들과 함께 대한독립 만세를 외칩니다.",
    heroPortrait: "/images/portraits/yugwansun.jpg",
    heroArchetype: "yugwansun",
    themeColor: "#d97a96",
    statLabels: {
      people: "연대",
      scholarship: "깨달음",
      science: "전파",
      authority: "기개",
    },
    initialStats: { people: 60, scholarship: 56, science: 50, authority: 60 },
    mapLabels: { north: "선언연단", west: "독립회관", east: "태극기단" },
    scenes: YUGWANSUN_SCENES,
    npcs: YUGWANSUN_NPCS,
    relics: YUGWANSUN_RELICS,
    quests: YUGWANSUN_QUESTS,
    evaluateEnding: evaluateYuGwanSunEnding,
  },
};

export const EXTRA_GREAT_FIGURES: GreatFigureProfile[] = [
  {
    id: "gwanggaeto",
    name: "광개토대왕 (담덕)",
    title: "고구려 제19대 태왕",
    era: "374 — 412",
    chapterId: "gwanggaeto",
    playable: true,
    portrait: "/images/portraits/gwanggaeto.jpg",
    bio: "영락 연호를 선포하고 개마무사 중장기병으로 요동과 만주 대륙을 석권해 동북아 최대 제국을 건설한 고구려의 태왕입니다.",
    quote: "“우리가 넓힌 것은 땅이 아니라 백성이 살아갈 하늘의 넓이다.”",
  },
  {
    id: "yugwansun",
    name: "유관순 열사",
    title: "3·1 독립운동가",
    era: "1902 — 1920",
    chapterId: "yugwansun",
    playable: true,
    portrait: "/images/portraits/yugwansun.jpg",
    bio: "1919년 천안 아우내 장터 3천 군중 만세운동을 주도하며 불굴의 자주독립 정신을 세계에 알린 겨레의 상징입니다.",
    quote: "“대한독립 만세! 나라를 잃어버린 고통만은 견딜 수 없습니다.”",
  },
  {
    id: "kimgu",
    name: "백범 김구",
    title: "대한민국 임시정부 주석",
    era: "1876 — 1949",
    chapterId: "yugwansun",
    playable: false,
    portrait: "/images/portraits/kimgu.svg",
    bio: "대한민국 임시정부를 이끌며 조국 광복과 자주통일, 그리고 높은 문화의 힘을 지닌 나라를 꿈꾼 민족의 지도자입니다.",
    quote: "“내가 원하는 우리나라는 오직 높은 문화의 힘을 가진 나라다.”",
  },
  {
    id: "ahnchangho",
    name: "도산 안창호",
    title: "독립운동가 · 교육가",
    era: "1878 — 1938",
    chapterId: "yugwansun",
    playable: false,
    portrait: "/images/portraits/ahnchangho.svg",
    bio: "신민회와 흥사단을 창립하고 무실역행의 교육·실력 양성으로 민주공화정 대한민국의 기틀을 닦았습니다.",
    quote: "“낙망은 청년의 죽음이요, 청년이 죽으면 민족이 죽는다.”",
  },
];
