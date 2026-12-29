import type { HeroId, SavePayloadV1 } from "@/types/game";

function clampStat(value: unknown, fallback: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

const VALID_HEROES = new Set<HeroId>([
  "sejong",
  "yisunsin",
  "jeongjo",
  "gwanggaeto",
  "yugwansun",
]);

export function downloadSaveJson(payload: SavePayloadV1): void {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    "-",
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
  ].join("");

  const heroSlug = payload.heroId ?? "sejong";
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `re-legend-zero-${heroSlug}-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseAndValidateSaveJson(rawText: string): SavePayloadV1 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("올바른 JSON 형식이 아닙니다.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("저장 파일 데이터가 비어 있습니다.");
  }

  const data = parsed as Record<string, unknown>;
  if (data.schemaVersion !== 1) {
    throw new Error("지원하지 않는 저장 파일 버전입니다.");
  }

  const pos = Array.isArray(data.playerPosition)
    ? data.playerPosition
    : [0, 0, 20];
  const playerPosition: [number, number, number] = [
    typeof pos[0] === "number" && Number.isFinite(pos[0]) ? pos[0] : 0,
    typeof pos[1] === "number" && Number.isFinite(pos[1]) ? pos[1] : 0,
    typeof pos[2] === "number" && Number.isFinite(pos[2]) ? pos[2] : 20,
  ];

  const statsRaw =
    data.stats && typeof data.stats === "object"
      ? (data.stats as Record<string, unknown>)
      : {};

  const heroId: HeroId =
    typeof data.heroId === "string" && VALID_HEROES.has(data.heroId as HeroId)
      ? (data.heroId as HeroId)
      : "sejong";

  return {
    schemaVersion: 1,
    heroId,
    savedAt:
      typeof data.savedAt === "string" ? data.savedAt : new Date().toISOString(),
    playerPosition,
    playerRotationY:
      typeof data.playerRotationY === "number" &&
      Number.isFinite(data.playerRotationY)
        ? data.playerRotationY
        : Math.PI,
    currentAct:
      typeof data.currentAct === "number" &&
      data.currentAct >= 1 &&
      data.currentAct <= 5
        ? Math.floor(data.currentAct)
        : 1,
    stats: {
      people: clampStat(statsRaw.people, 55),
      scholarship: clampStat(statsRaw.scholarship, 55),
      science: clampStat(statsRaw.science, 50),
      authority: clampStat(statsRaw.authority, 55),
    },
    historyAlignment:
      typeof data.historyAlignment === "number" &&
      Number.isFinite(data.historyAlignment)
        ? data.historyAlignment
        : 0,
    completedSceneIds: Array.isArray(data.completedSceneIds)
      ? data.completedSceneIds.filter((v): v is string => typeof v === "string")
      : [],
    talkedNpcIds: Array.isArray(data.talkedNpcIds)
      ? data.talkedNpcIds.filter((v): v is string => typeof v === "string")
      : [],
    inspectedRelicIds: Array.isArray(data.inspectedRelicIds)
      ? data.inspectedRelicIds.filter((v): v is string => typeof v === "string")
      : [],
    completedQuestIds: Array.isArray(data.completedQuestIds)
      ? data.completedQuestIds.filter((v): v is string => typeof v === "string")
      : [],
    chronicle: Array.isArray(data.chronicle)
      ? (data.chronicle as SavePayloadV1["chronicle"])
      : [],
    endingSeen: Boolean(data.endingSeen),
    audioMuted: Boolean(data.audioMuted),
  };
}
