import type {
  EndingResult,
  KingdomStats,
  NpcDefinition,
  QuestDefinition,
  RelicDefinition,
  StoryScene,
} from "@/types/game";

export const INITIAL_STATS: KingdomStats = {
  people: 55,
  scholarship: 55,
  science: 50,
  authority: 55,
};

export const STAT_META: Record<
  keyof KingdomStats,
  { label: string; colorClass: string }
> = {
  people: { label: "민심", colorClass: "people" },
  scholarship: { label: "학문", colorClass: "scholarship" },
  science: { label: "과학", colorClass: "science" },
  authority: { label: "왕권", colorClass: "authority" },
};

export const STORY_SCENES: StoryScene[] = [
  {
    id: "act-1-people",
    actNumber: 1,
    yearLabel: "세종 12년 (1430)",
    title: "제1장 · 백성의 눈물과 첫 발걸음",
    locationName: "흥례문 남문 광장",
    objectiveSummary: "남문 광장의 목공 김서방과 대화하여 백성의 고충을 들으십시오.",
    targetNpcId: "kim",
    targetPosition: [-6.5, 0, 16.5],
    skyMood: "dawn",
    introLines: [
      {
        speaker: "목공 김서방",
        role: "경복궁 영선 목공 · 백성 대표",
        text: "전하, 송구하옵니다! 소인이 어찌 감히 용안을 뵈오리까마는, 관아 방에 붙은 세법 고시를 읽지 못해 억울하게 곤장을 맞은 이웃이 한둘이 아니옵니다.",
      },
      {
        speaker: "세종대왕 (이도)",
        role: "조선 제4대 국왕",
        text: "말을 다 하여라. 어찌하여 이 나라 백성이 제 땅의 법도를 알지 못해 벌을 받아야 한단 말이냐.",
      },
      {
        speaker: "목공 김서방",
        role: "경복궁 영선 목공 · 백성 대표",
        text: "한자는 양반 나리들께서 평생을 배워야 깨우치는 글이옵니다. 밭 갈고 대패질하는 백성도 쉽게 익혀 제 뜻을 적을 수만 있다면, 이보다 큰 은혜가 없겠사옵니다.",
      },
    ],
    choices: [
      {
        id: "act1-listen-all",
        label: "팔도 백성의 여론을 직접 조사하라 명한다 (공법 여론조사)",
        description:
          "전국 17만 백성의 목소리를 듣는 전례 없는 여론조사를 실시하여 민심을 국정의 근본으로 삼습니다.",
        effects: { people: 16, scholarship: 6, authority: -4 },
        historyShift: 15,
        chronicleEntry:
          "전국의 백성과 관리에게 세법과 문자 교육의 고충을 직접 물으니, 애민의 정치가 뿌리를 내렸다.",
        epilogueNote: "백성의 뜻을 먼저 물은 애민 군주의 기틀을 세웠습니다.",
      },
      {
        id: "act1-scholar-review",
        label: "집현전 학자들에게 문자 교육 실태 보고서를 올리게 한다",
        description:
          "체계적인 학술 조사와 제도적 준비를 통해 조정 내부의 공감대를 먼저 형성합니다.",
        effects: { scholarship: 14, people: 6, authority: 4 },
        historyShift: 5,
        chronicleEntry:
          "집현전에 명하여 백성의 식자 실태와 이두의 한계를 학술적으로 정리하게 하였다.",
        epilogueNote: "학술적 근거와 제도를 토대로 차분히 개혁을 준비했습니다.",
      },
      {
        id: "act1-royal-edict",
        label: "왕명으로 즉시 율령 해설과 한글 연구 비밀 어명을 내린다",
        description:
          "대신들의 반대를 차단하고 국왕 직속의 신속한 개혁 추진력을 확보합니다.",
        effects: { authority: 15, people: 8, scholarship: -3 },
        historyShift: -10,
        chronicleEntry:
          "국왕의 결단으로 율령 해설을 반포하고 비밀리에 새 문자 연구의 초석을 놓았다.",
        epilogueNote: "강력한 왕권으로 개혁의 속도를 앞당겼습니다.",
      },
    ],
  },
  {
    id: "act-2-science",
    actNumber: 2,
    yearLabel: "세종 15년 (1433)",
    title: "제2장 · 하늘의 시간을 열다",
    locationName: "동측 간의대 천문 관측소",
    objectiveSummary: "동쪽 간의대의 장영실을 만나 혼천의와 천문 관측을 점검하십시오.",
    targetNpcId: "jang",
    targetPosition: [13.5, 0, -2],
    skyMood: "morning",
    introLines: [
      {
        speaker: "장영실",
        role: "호군 · 간의대 천문기구 제작 총책",
        text: "전하! 드디어 한양의 위도에 맞춘 혼천의와 앙부일구의 시제품이 완성되었사옵니다. 이제 명나라의 역법에 기대지 않고도 조선의 절기와 시각을 정확히 잴 수 있사옵니다.",
      },
      {
        speaker: "세종대왕 (이도)",
        role: "조선 제4대 국왕",
        text: "노비 출신이라 하여 조정의 눈총이 매웠을 텐데, 참으로 장하구나. 하늘의 이치가 곧 백성의 농사요, 농사가 곧 나라의 근본이니라.",
      },
      {
        speaker: "장영실",
        role: "호군 · 간의대 천문기구 제작 총책",
        text: "허나 종친과 사대부들께서 천문은 천자의 권한이라며 반발이 거세옵니다. 간의대 사업을 어느 방향으로 이끌어야 하겠사옵니까?",
      },
    ],
    choices: [
      {
        id: "act2-public-clocks",
        label: "혜정교와 종로에 앙부일구를 세우고 측우기를 전국에 보급한다",
        description:
          "천문과 기상 과학을 궁궐 안에 두지 않고, 백성 누구나 시간을 읽고 농사를 짓도록 개방합니다.",
        effects: { science: 16, people: 12, authority: -2 },
        historyShift: 15,
        chronicleEntry:
          "앙부일구를 저잣거리에 세우고 측우기를 팔도에 내려, 과학과 농정이 하나로 이어졌다.",
        epilogueNote: "백성의 일상을 바꾸는 조선 고유의 과학 문명을 꽃피웠습니다.",
      },
      {
        id: "act2-deep-astronomy",
        label: "칠정산 편찬에 총력을 기울여 독자 역법 체계를 완성한다",
        description:
          "최고 수준의 천문 계산과 수리 과학에 투자하여 동아시아 최고의 과학 강국을 지향합니다.",
        effects: { science: 20, scholarship: 10, people: -2 },
        historyShift: 8,
        chronicleEntry:
          "칠정산 내외편을 편찬하여 한양 기준의 독자적 역법을 확립하니 천하가 놀랐다.",
        epilogueNote: "독자적인 천문 역법으로 조선 과학의 정점을 세웠습니다.",
      },
      {
        id: "act2-diplomatic-balance",
        label: "궁중 관측소에 한정 운용하여 명과의 외교 마찰을 최소화한다",
        description:
          "보수 대신들과 외교적 명분을 배려하면서 실리를 지키는 신중한 노선을 택합니다.",
        effects: { authority: 10, science: 8, scholarship: 6 },
        historyShift: -8,
        chronicleEntry:
          "천문 기구를 궁중에 배치하고 외교적 분쟁을 피하며 내실 있게 관측을 이어갔다.",
        epilogueNote: "외교적 안정과 실리 사이에서 균형을 유지했습니다.",
      },
    ],
  },
  {
    id: "act-3-debate",
    actNumber: 3,
    yearLabel: "세종 26년 (1444)",
    title: "제3장 · 집현전의 논쟁, 반대의 상소",
    locationName: "집현전 앞마당 · 근정전 품계석",
    objectiveSummary:
      "서쪽 집현전의 정인지와 마당의 최만리를 만나 훈민정음 창제 논쟁을 결단하십시오.",
    targetNpcId: "choi",
    targetPosition: [7.5, 0, 2.5],
    skyMood: "afternoon",
    introLines: [
      {
        speaker: "최만리",
        role: "집현전 부제학",
        text: "전하, 통촉하여 주시옵소서! 어찌 오랑캐의 글자처럼 따로 언문을 만들어 수천 년 이어온 중화의 문명과 예법을 스스로 저버리려 하시옵니까!",
      },
      {
        speaker: "정인지",
        role: "집현전 대제학",
        text: "부제학의 염려도 뜻은 알겠으나, 새 문자는 발음 기관과 천지인의 이치를 본뜬 지극히 정교한 음운 체계이옵니다. 사대부만의 학문을 넘어 만백성을 교화하는 길이옵니다.",
      },
      {
        speaker: "세종대왕 (이도)",
        role: "조선 제4대 국왕",
        text: "부제학은 들으라. 설총의 이두 또한 백성을 편하게 하려 만든 것이거늘, 백성을 가엾이 여겨 더 쉬운 글자를 만드는 것이 어찌 도리에 어긋난단 말이냐!",
      },
    ],
    choices: [
      {
        id: "act3-persuade-with-haerye",
        label: "훈민정음 해례본을 편찬해 음운학적 원리로 끝까지 설득한다",
        description:
          "집현전 소장 학자들과 함께 창제 원리를 논리적으로 증명하여 후대에도 흔들리지 않을 권위를 세웁니다.",
        effects: { scholarship: 18, people: 10, science: 6 },
        historyShift: 15,
        chronicleEntry:
          "반대 상소에 논리로 답하고 훈민정음 해례본을 편찬하여 스물여덟 자의 원리를 만세에 남겼다.",
        epilogueNote: "과학적 음운 이론과 인문 정신을 결합한 해례본을 완성했습니다.",
      },
      {
        id: "act3-strict-authority",
        label: "반대파의 상소를 단호히 꾸짖고 의금부에 하옥해 국론을 통일한다",
        description:
          "흔들림 없는 왕권으로 개혁을 저지하는 세력을 제압하고 즉시 보급에 착수합니다.",
        effects: { authority: 18, people: 8, scholarship: -8 },
        historyShift: -12,
        chronicleEntry:
          "반대 상소를 올린 신료들을 엄히 문책하고 왕명으로 훈민정음 사업을 일사천리로 밀어붙였다.",
        epilogueNote: "단호한 왕명으로 저항을 돌파하고 개혁을 관철했습니다.",
      },
      {
        id: "act3-compromise-gradual",
        label: "공문서는 한자를 유지하되 민간의 농서·의서부터 단계 보급한다",
        description:
          "유학자들의 체면을 세워주며 백성들에게 꼭 필요한 실용 서적부터 점진적으로 확산합니다.",
        effects: { scholarship: 12, authority: 8, people: 6 },
        historyShift: 0,
        chronicleEntry:
          "조정의 갈등을 누그러뜨리며 농서와 율령 해설부터 새 문자를 점진적으로 보급하기로 하였다.",
        epilogueNote: "조정의 화합을 지키며 실용적인 점진 개혁을 이끌었습니다.",
      },
    ],
  },
  {
    id: "act-4-proclamation",
    actNumber: 4,
    yearLabel: "세종 28년 (1446)",
    title: "제4장 · 훈민정음 반포, 어전의 결단",
    locationName: "근정전 월대 어전 반포대",
    objectiveSummary:
      "근정전 중앙 계단을 올라 어전 반포대 앞에서 훈민정음을 천하에 반포하십시오.",
    targetRelicId: "relic_proclamation_altar",
    targetPosition: [0, 2.0, -14.8],
    skyMood: "golden",
    introLines: [
      {
        speaker: "세종대왕 (이도)",
        role: "조선 제4대 국왕",
        text: "나랏말싸미 듕귁에 달아 문자와로 서르 사맛디 아니할쎄, 이런 젼차로 어린 백셩이 니르고져 홀 배 이셔도 마참내 제 뜨들 시러 펴디 못할 노미 하니라.",
      },
      {
        speaker: "정인지",
        role: "집현전 대제학",
        text: "전하, 드디어 스물여덟 자의 훈민정음과 해례본이 모두 어전에 준비되었사옵니다. 지혜로운 자는 아침을 마치기 전에 깨우치고, 어리석은 자도 열흘이면 배울 것이옵니다.",
      },
      {
        speaker: "세종대왕 (이도)",
        role: "조선 제4대 국왕",
        text: "내 이를 어여삐 여겨 새로 스물여덟 자를 맹가노니, 사람마다 해여 수비 니겨 날로 쑤메 편안케 하고져 할 따름이니라. 이제 마지막 어명을 내리겠노라.",
      },
    ],
    choices: [
      {
        id: "act4-universal-literacy",
        label: "만백성 교육과 과거 시험 채택, 용비어천가·의서 간행을 함께 선포한다",
        description:
          "애민·학문·과학을 아우르는 전면 반포로 훈민정음을 조선 문명의 영원한 등불로 삼습니다.",
        effects: { people: 16, scholarship: 14, science: 8, authority: 6 },
        historyShift: 20,
        chronicleEntry:
          "세종 28년 가을, 훈민정음을 천하에 반포하고 백성 교육과 서적 간행을 명하니 천년의 빛이 열렸다.",
        epilogueNote: "만백성의 문자와 찬란한 문화 부흥을 동시에 이룩했습니다.",
      },
      {
        id: "act4-science-printing",
        label: "갑인자 활판 인쇄와 과학·농학 서적 대량 보급에 집중한다",
        description:
          "금속활자 인쇄술과 새 문자를 결합해 지식과 기술의 혁명을 일으킵니다.",
        effects: { science: 18, scholarship: 12, people: 10 },
        historyShift: 10,
        chronicleEntry:
          "금속활자 인쇄술과 훈민정음을 결합해 농서와 천문·의학서를 대량 간행하니 실학의 기틀이 앞당겨졌다.",
        epilogueNote: "문자와 인쇄 과학의 결합으로 지식 혁명을 앞당겼습니다.",
      },
      {
        id: "act4-royal-legacy",
        label: "왕실 직속 언문청을 상설 기구로 격상해 강력한 개혁을 지속한다",
        description:
          "후대 왕조에서도 새 문자가 흔들리지 않도록 제도적·권력적 방벽을 굳건히 구축합니다.",
        effects: { authority: 18, people: 10, scholarship: 6 },
        historyShift: -5,
        chronicleEntry:
          "언문청을 상설 관청으로 삼아 왕실이 직접 문자 보급과 번역 사업을 관장하게 하였다.",
        epilogueNote: "흔들리지 않는 제도적 기반 위에 개혁의 유산을 세웠습니다.",
      },
    ],
  },
];

export const NPCS: NpcDefinition[] = [
  {
    id: "kim",
    name: "목공 김서방",
    title: "경복궁 영선 목공",
    position: [-6.5, 0, 16.5],
    rotationY: 0.55,
    robeColor: "#d6cab6",
    trimColor: "#756552",
    hatType: "paeraengi",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "목공 김서방",
          role: "경복궁 영선 목공",
          text: "전하! 이 누추한 자리까지 친히 행차해 주시어 황공하옵니다. 백성들의 간절한 청원을 들어주시겠사옵니까?",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "목공 김서방",
        role: "경복궁 영선 목공",
        text: "전하께서 저희의 작은 목소리까지 귀 기울여 주시니, 온 도성 백성들의 마음에 봄바람이 불고 있사옵니다. 동쪽 간의대의 장영실 나리께서도 전하를 기다리신다 들었사옵니다.",
      },
    ],
  },
  {
    id: "jang",
    name: "장영실",
    title: "호군 · 천문기구 제작 총책",
    position: [13.5, 0, -2],
    rotationY: -1.45,
    robeColor: "#2d6a63",
    trimColor: "#c99d4a",
    hatType: "samo",
    actAvailable: 2,
    greetings: {
      1: [
        {
          speaker: "장영실",
          role: "호군 · 천문기구 제작 총책",
          text: "전하, 간의대 위 혼천의의 톱니와 눈금을 최종 점검 중이옵니다. 먼저 남문 광장의 백성들을 살피신 뒤 이쪽으로 행차해 주시옵소서!",
        },
      ],
      2: [
        {
          speaker: "장영실",
          role: "호군 · 천문기구 제작 총책",
          text: "전하, 마침내 혼천의와 앙부일구의 조율이 끝났사옵니다. 조선의 하늘을 스스로 측정할 때가 왔사옵니다!",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "장영실",
        role: "호군 · 천문기구 제작 총책",
        text: "전하의 믿음 덕분에 천문 기구들이 차질 없이 작동하고 있사옵니다. 간의대 돌계단 위에 올라 혼천의의 각도도 직접 살펴보시옵소서.",
      },
    ],
  },
  {
    id: "jeong",
    name: "정인지",
    title: "집현전 대제학",
    position: [-14.2, 0, -1.5],
    rotationY: 1.5,
    robeColor: "#2f5373",
    trimColor: "#d5a956",
    hatType: "samo",
    actAvailable: 1,
    greetings: {
      1: [
        {
          speaker: "정인지",
          role: "집현전 대제학",
          text: "전하, 집현전 학사들이 밤낮으로 성운학과 백성의 말소리를 연구하고 있사옵니다. 남문 광장에서 백성들의 고충을 먼저 들으시면 큰 뜻이 서실 것이옵니다.",
        },
      ],
      2: [
        {
          speaker: "정인지",
          role: "집현전 대제학",
          text: "동쪽 간의대의 장영실 호군이 새로운 천문 기구를 완성했다 들었사옵니다. 하늘의 이치를 밝히는 일은 글자의 음운을 밝히는 일과도 닿아 있사옵니다.",
        },
      ],
      3: [
        {
          speaker: "정인지",
          role: "집현전 대제학",
          text: "전하! 최만리 부제학이 근정전 품계석 앞마당에서 훈민정음 반대 상소를 준비하고 있사옵니다. 제가 정리한 음운 원리를 지니고 가시어 단호히 논변해 주시옵소서.",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "정인지",
        role: "집현전 대제학",
        text: "스물여덟 자의 해례가 완성되어 가고 있사옵니다. 근정전 월대 위 어전 반포대에서 백성들에게 반포하실 날이 머지않았사옵니다!",
      },
    ],
  },
  {
    id: "choi",
    name: "최만리",
    title: "집현전 부제학",
    position: [7.5, 0, 2.5],
    rotationY: -2.2,
    robeColor: "#8c2f34",
    trimColor: "#d8b46d",
    hatType: "samo",
    actAvailable: 3,
    greetings: {
      1: [
        {
          speaker: "최만리",
          role: "집현전 부제학",
          text: "전하, 나라의 기강은 유교의 예법과 선왕의 문물에서 비롯되옵니다. 성급한 변화는 도리어 조정을 어지럽힐까 염려되옵니다.",
        },
      ],
      2: [
        {
          speaker: "최만리",
          role: "집현전 부제학",
          text: "간의대 공사가 한창이라 들었사옵니다. 부디 사대의 예와 선왕의 도리를 잊지 마시옵소서.",
        },
      ],
      3: [
        {
          speaker: "최만리",
          role: "집현전 부제학",
          text: "전하, 신 최만리 죽음을 무릅쓰고 상소를 올리옵니다! 새 문자의 창제에 대해 소신의 고언을 들어주시옵소서.",
        },
      ],
    },
    afterActLines: [
      {
        speaker: "최만리",
        role: "집현전 부제학",
        text: "전하의 애민의 뜻이 이토록 깊고 논리가 정연하시니, 소신 또한 더는 막기 어렵사옵니다. 부디 후대에 아름다운 결실을 맺기를 바라옵니다.",
      },
    ],
  },
];

export const RELICS: RelicDefinition[] = [
  {
    id: "relic_pumgyeseok",
    name: "정1품 품계석",
    subtitle: "근정전 조정 질서의 상징",
    position: [-5.2, 0, 5],
    questId: "side-rank-stones",
    inspectLines: [
      {
        speaker: "세종대왕 (이도)",
        role: "근정전 어도 순찰",
        text: "정1품부터 종9품까지 늘어선 품계석이로구나. 문무백관이 제 자리에 서서 나라를 받들 듯, 임금과 신하, 백성이 서로의 뜻을 통할 수 있어야 참된 조정이 되리라.",
      },
    ],
    rewardStats: { authority: 5, people: 3 },
  },
  {
    id: "relic_honcheoni",
    name: "간의대 혼천의",
    subtitle: "한양 위도에 맞춘 조선의 천문기구",
    position: [22, 1.2, -2],
    questId: "side-armillary",
    inspectLines: [
      {
        speaker: "세종대왕 (이도)",
        role: "천문 기구 친람",
        text: "황도와 적도의 각도가 한 치의 오차도 없이 맞물려 돌아가는구나. 장영실과 이천의 노고가 이 놋쇠 고리마다 서려 있도다.",
      },
    ],
    rewardStats: { science: 7, scholarship: 3 },
  },
  {
    id: "relic_hunmin_draft",
    name: "집현전 음운 초고",
    subtitle: "발음 기관을 본뜬 자음·모음 연구 기록",
    position: [-16.2, 0, 4.2],
    questId: "side-manuscript",
    inspectLines: [
      {
        speaker: "세종대왕 (이도)",
        role: "집현전 툇마루",
        text: "어금닛소리 ㄱ, 혓소리 ㄴ, 입술소리 ㅁ, 잇소리 ㅅ, 목구멍소리 ㅇ... 그리고 하늘·땅·사람의 세 가지 기본 획. 이 단순한 이치로 천하의 모든 소리를 적을 수 있구나!",
      },
    ],
    rewardStats: { scholarship: 7, people: 4 },
  },
  {
    id: "relic_proclamation_altar",
    name: "근정전 어전 반포대",
    subtitle: "훈민정음 반포 의식 제단",
    position: [0, 2.0, -14.8],
    isMainTrigger: true,
    inspectLines: [
      {
        speaker: "어전 내관",
        role: "근정전 월대",
        text: "전하, 아직 제1장~제3장의 국정 현안이 모두 마무리되지 않았사옵니다. 남문 광장, 간의대, 집현전 논쟁을 먼저 완수하신 뒤 이곳에서 훈민정음을 반포하시옵소서.",
      },
    ],
    rewardStats: {},
  },
];

export const QUESTS: QuestDefinition[] = [
  {
    id: "main-act-1",
    type: "main",
    actRequired: 1,
    title: "백성의 목소리를 듣다",
    description: "흥례문 남문 광장에 서 있는 목공 김서방과 대화하고 첫 국정 방침을 결정하세요.",
    hint: "남서쪽 광장(목공 김서방)으로 이동해 E 키 또는 대화 버튼을 누르세요.",
    targetLabel: "목공 김서방 (남문 광장)",
    targetPosition: [-6.5, 0, 16.5],
    rewardSummary: "제2장 해금 · 능력치 상승",
  },
  {
    id: "main-act-2",
    type: "main",
    actRequired: 2,
    title: "하늘의 시간을 열다",
    description: "동쪽 간의대 앞에서 장영실과 대화하여 조선의 독자 천문 기구 정책을 결정하세요.",
    hint: "동쪽 간의대(장영실)로 이동해 대화를 시작하세요.",
    targetLabel: "장영실 (동쪽 간의대)",
    targetPosition: [13.5, 0, -2],
    rewardSummary: "제3장 해금 · 과학/민심 상승",
  },
  {
    id: "main-act-3",
    type: "main",
    actRequired: 3,
    title: "집현전의 논쟁과 결단",
    description: "근정전 마당의 최만리 부제학과 훈민정음 창제를 두고 역사적 논변을 펼치세요.",
    hint: "근정전 앞마당 동측(최만리)으로 이동해 논쟁을 진행하세요.",
    targetLabel: "최만리 (근정전 마당)",
    targetPosition: [7.5, 0, 2.5],
    rewardSummary: "제4장 해금 · 학문/왕권 상승",
  },
  {
    id: "main-act-4",
    type: "main",
    actRequired: 4,
    title: "훈민정음, 천하에 반포하다",
    description: "근정전 중앙 계단을 올라 어전 반포대에서 훈민정음을 반포하고 챕터를 완수하세요.",
    hint: "북쪽 근정전 계단을 올라 황금 반포대 앞에서 상호작용하세요.",
    targetLabel: "어전 반포대 (근정전 월대)",
    targetPosition: [0, 2.0, -14.8],
    rewardSummary: "조선왕조실록 엔딩 평가 해금",
  },
  {
    id: "side-rank-stones",
    type: "side",
    actRequired: 1,
    title: "[서브] 어도와 품계석 순찰",
    description: "근정전으로 이어지는 어도의 정1품 품계석을 점검하여 조정의 기강을 살피세요.",
    hint: "중앙 어도 서편에 빛나는 품계석(좌표 X:-5, Z:5)을 조사하세요.",
    targetLabel: "정1품 품계석",
    targetPosition: [-5.2, 0, 5],
    rewardSummary: "왕권 +5 · 민심 +3",
  },
  {
    id: "side-armillary",
    type: "side",
    actRequired: 1,
    title: "[서브] 혼천의 각도 친람",
    description: "동쪽 간의대 돌계단을 올라 회전하는 혼천의의 천문 눈금을 직접 확인하세요.",
    hint: "동쪽 간의대 계단을 올라 혼천의(좌표 X:22, Z:-2)를 조사하세요.",
    targetLabel: "간의대 혼천의",
    targetPosition: [22, 1.2, -2],
    rewardSummary: "과학 +7 · 학문 +3",
  },
  {
    id: "side-manuscript",
    type: "side",
    actRequired: 1,
    title: "[서브] 집현전 음운 초고 확인",
    description: "서쪽 집현전 툇마루에 놓인 스물여덟 자 음운 연구 초고를 살펴보세요.",
    hint: "서쪽 집현전 남측 툇마루(좌표 X:-16, Z:4)의 두루마리를 조사하세요.",
    targetLabel: "집현전 음운 초고",
    targetPosition: [-16.2, 0, 4.2],
    rewardSummary: "학문 +7 · 민심 +4",
  },
];

export function evaluateEnding(
  stats: KingdomStats,
  historyAlignment: number,
  completedQuestCount: number
): EndingResult {
  const avg =
    (stats.people + stats.scholarship + stats.science + stats.authority) / 4;
  const totalScore = Math.round(
    stats.people * 1.15 +
      stats.scholarship * 1.1 +
      stats.science * 1.1 +
      stats.authority * 0.95 +
      completedQuestCount * 12
  );

  // S-rank true historical ending: balanced excellence & strong orthodox alignment
  if (
    stats.people >= 75 &&
    stats.scholarship >= 72 &&
    stats.science >= 68 &&
    historyAlignment >= 35
  ) {
    return {
      id: "ending-true-sejong",
      rank: "S",
      title: "성군 세종 · 천년의 빛",
      subtitle: "정사 진엔딩 — 애민·학문·과학의 황금기",
      historyBranch: "정사 계승 (실록 최고 평점)",
      summary:
        "백성을 향한 깊은 연민과 집현전의 학문, 간의대의 과학이 하나로 어우러졌습니다. 반포된 훈민정음은 신분과 시대를 넘어 조선과 한반도 천년의 문명을 밝히는 영원한 등불이 되었습니다.",
      verdictQuote:
        "“사관이 평하길, 동방에 이토록 백성을 사랑하고 하늘의 이치를 밝힌 성군은 전무후무하였다.”",
      totalScore,
    };
  }

  // Science-led ending
  if (stats.science >= stats.people && stats.science >= 76) {
    return {
      id: "ending-science-dawn",
      rank: avg >= 70 ? "A" : "B",
      title: "과학조선의 여명",
      subtitle: "기술 혁신 엔딩 — 하늘과 활자의 혁명",
      historyBranch: "과학 실학 분기",
      summary:
        "혼천의와 측우기, 칠정산과 금속활자 인쇄술이 훈민정음과 결합하여 조선은 동아시아 최고의 과학 기술 국가로 도약했습니다. 농학과 의학 지식이 빠르게 퍼져 백성의 삶이 풍요로워졌습니다.",
      verdictQuote:
        "“하늘의 별을 헤아리고 빗물을 재며, 스물여덟 자로 만물의 이치를 기록한 혁신의 치세였다.”",
      totalScore,
    };
  }

  // People-first ending
  if (stats.people >= 78) {
    return {
      id: "ending-people-father",
      rank: avg >= 68 ? "A" : "B",
      title: "만백성의 어버이",
      subtitle: "애민 개혁 엔딩 — 백성이 곧 하늘이다",
      historyBranch: "애민 중심 분기",
      summary:
        "조정의 오랜 관습보다 백성의 눈물을 먼저 닦아 주었습니다. 전국 방방곡곡에 새 글자가 빠르게 퍼져 억울한 송사가 크게 줄고, 백성들의 노래가 경복궁 담장 너머까지 울려 퍼졌습니다.",
      verdictQuote:
        "“임금이 백성의 소리에 귀를 여니, 백성이 임금의 뜻을 대대로 기렸다.”",
      totalScore,
    };
  }

  // Authority-focused ending
  if (stats.authority >= 76 && historyAlignment < 15) {
    return {
      id: "ending-iron-reform",
      rank: "B",
      title: "격동의 개혁군주",
      subtitle: "강권 개혁 엔딩 — 흔들리지 않는 왕명",
      historyBranch: "파격 강권 분기",
      summary:
        "보수 사대부들의 거센 저항을 강력한 왕권으로 돌파하며 훈민정음과 제도 개혁을 일사천리로 완수했습니다. 조정 내 긴장은 남았으나, 개혁의 속도와 추진력만큼은 역사의 물줄기를 단숨에 바꾸었습니다.",
      verdictQuote:
        "“거센 풍랑 속에서도 꺾이지 않는 어명으로 새 시대의 문을 억세게 열어젖혔다.”",
      totalScore,
    };
  }

  // Scholarship / balanced compromise ending
  return {
    id: "ending-jiphyeonjeon-harmony",
    rank: avg >= 66 ? "A" : avg >= 58 ? "B" : "C",
    title: "집현전 대유학의 시대",
    subtitle: "학문 조화 엔딩 — 전통과 혁신의 균형",
    historyBranch: "조화 절충 분기",
    summary:
      "집현전 학자들과 보수 대신들의 목소리를 두루 아우르며 점진적이고 안정적인 개혁을 이루었습니다. 훈민정음은 학문과 실용의 다리가 되어 조용하지만 단단하게 조선 사회에 뿌리내렸습니다.",
    verdictQuote:
      "“지혜와 절제로 조정을 아우르니, 학문의 향기가 궁궐과 고을마다 은은히 퍼졌다.”",
    totalScore,
  };
}
