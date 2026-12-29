import { getHeroChapter } from "@/data/chapters";
import {
  getButterflyEffectReport,
  type MiniGameRank,
} from "@/data/contestMeta";
import { assetUrl } from "@/lib/assetUrl";
import type { EndingResult, HeroId, KingdomStats } from "@/types/game";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const chars = [...text];
  let line = "";
  let curY = y;
  let count = 0;

  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = chars[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadRoyalCertificatePng(params: {
  heroId: HeroId;
  stats: KingdomStats;
  historyAlignment: number;
  ending: EndingResult;
  miniGameRank?: MiniGameRank;
}) {
  const { heroId, stats, historyAlignment, ending, miniGameRank } = params;
  const chapter = getHeroChapter(heroId);
  const report = getButterflyEffectReport(
    heroId,
    historyAlignment,
    stats,
    miniGameRank
  );

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background royal parchment dark obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c1512");
  bg.addColorStop(0.5, "#14100e");
  bg.addColorStop(1, "#1e1411");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Double gold ceremonial border
  ctx.strokeStyle = "#d5a956";
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.strokeStyle = "rgba(213, 169, 86, 0.42)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // Top Header Banner
  ctx.fillStyle = "#d5a956";
  ctx.font = "bold 22px serif";
  ctx.textAlign = "center";
  ctx.fillText("RE:LEGEND ZERO · 위인 회귀 실록 인증서", W / 2, 102);

  ctx.fillStyle = "#f6efe2";
  ctx.font = "bold 52px serif";
  ctx.fillText(ending.title, W / 2, 174);

  ctx.fillStyle = "#e6bc69";
  ctx.font = "24px sans-serif";
  ctx.fillText(
    `${chapter.heroName} · ${ending.historyBranch} · 종합 ${ending.totalScore}점`,
    W / 2,
    218
  );

  // Hero Portrait Circle + Rank Stamp
  const portrait = await loadImage(assetUrl(chapter.heroPortrait));
  ctx.save();
  ctx.beginPath();
  ctx.arc(210, 380, 106, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (portrait) {
    ctx.drawImage(portrait, 104, 274, 212, 212);
  } else {
    ctx.fillStyle = "#2b201b";
    ctx.fillRect(104, 274, 212, 212);
  }
  ctx.restore();
  ctx.strokeStyle = "#d5a956";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(210, 380, 108, 0, Math.PI * 2);
  ctx.stroke();

  // 4-Axis Diamond Radar Chart (Center: 640, 385)
  const rx = 640;
  const ry = 385;
  const maxR = 115;
  const statKeys: (keyof KingdomStats)[] = [
    "people",
    "scholarship",
    "science",
    "authority",
  ];
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  // Concentric radar web
  for (let ring = 1; ring <= 4; ring++) {
    const r = (maxR * ring) / 4;
    ctx.strokeStyle = "rgba(213, 169, 86, 0.22)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    angles.forEach((a, idx) => {
      const px = rx + Math.cos(a) * r;
      const py = ry + Math.sin(a) * r;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.stroke();
  }

  // Stat Polygon
  ctx.fillStyle = "rgba(213, 169, 86, 0.32)";
  ctx.strokeStyle = "#f2c66d";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  statKeys.forEach((k, idx) => {
    const ratio = Math.max(0.15, stats[k] / 100);
    const px = rx + Math.cos(angles[idx]) * maxR * ratio;
    const py = ry + Math.sin(angles[idx]) * maxR * ratio;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stat labels around radar
  ctx.fillStyle = "#f6efe2";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${chapter.statLabels.people} ${stats.people}`, rx, ry - maxR - 18);
  ctx.fillText(`${chapter.statLabels.science} ${stats.science}`, rx, ry + maxR + 30);
  ctx.textAlign = "left";
  ctx.fillText(`${chapter.statLabels.scholarship} ${stats.scholarship}`, rx + maxR + 18, ry + 7);
  ctx.textAlign = "right";
  ctx.fillText(`${chapter.statLabels.authority} ${stats.authority}`, rx - maxR - 18, ry + 7);

  // Rank Badge Stamp on top-right
  ctx.save();
  ctx.translate(925, 315);
  ctx.rotate(-0.08);
  ctx.fillStyle = "rgba(185, 58, 46, 0.25)";
  ctx.strokeStyle = "#e04c3e";
  ctx.lineWidth = 5;
  ctx.fillRect(-62, -62, 124, 124);
  ctx.strokeRect(-62, -62, 124, 124);
  ctx.fillStyle = "#ffe2dc";
  ctx.font = "bold 62px serif";
  ctx.textAlign = "center";
  ctx.fillText(ending.rank, 0, 14);
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("실록 등급", 0, 44);
  ctx.restore();

  // 2026 Butterfly-Effect Newspaper Section
  ctx.fillStyle = "rgba(246, 239, 226, 0.06)";
  ctx.strokeStyle = "rgba(213, 169, 86, 0.45)";
  ctx.lineWidth = 2;
  ctx.fillRect(78, 560, W - 156, 430);
  ctx.strokeRect(78, 560, W - 156, 430);

  ctx.fillStyle = "#e6bc69";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    `🦋 ${report.paperEdition} · ${report.timelineLabel} (역사 변곡 ${report.divergencePercent}%)`,
    112,
    608
  );

  ctx.fillStyle = "#fff8eb";
  ctx.font = "bold 32px serif";
  const nextY = wrapText(ctx, report.headline2026, 112, 660, W - 224, 44, 3);

  ctx.fillStyle = "#d9c8ae";
  ctx.font = "22px sans-serif";
  const afterArticleY = wrapText(
    ctx,
    report.article2026,
    112,
    nextY + 18,
    W - 224,
    34,
    5
  );

  ctx.fillStyle = "#8fe0cf";
  ctx.font = "19px sans-serif";
  wrapText(
    ctx,
    `[실제 사료] ${report.realHistoryCitation}: ${report.realHistorySummary}`,
    112,
    Math.min(930, afterArticleY + 24),
    W - 224,
    28,
    2
  );

  // Verdict Quote
  ctx.fillStyle = "#f2c66d";
  ctx.font = "italic 25px serif";
  ctx.textAlign = "center";
  wrapText(ctx, ending.verdictQuote, W / 2, 1068, W - 180, 38, 2);

  // Footer & Crimson Royal Seal (어보)
  ctx.fillStyle = "rgba(246, 239, 226, 0.58)";
  ctx.font = "20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    `발급일: ${new Date().toLocaleDateString("ko-KR")} · 시그니처 시련: ${miniGameRank ? `${miniGameRank}등급` : "도전 가능"}`,
    84,
    1256
  );

  ctx.save();
  ctx.translate(930, 1220);
  ctx.rotate(-0.06);
  ctx.strokeStyle = "#d93d32";
  ctx.lineWidth = 4;
  ctx.strokeRect(-54, -54, 108, 108);
  ctx.fillStyle = "#e85449";
  ctx.font = "bold 28px serif";
  ctx.textAlign = "center";
  ctx.fillText("회귀", 0, -6);
  ctx.fillText("실록", 0, 32);
  ctx.restore();

  // Trigger download
  const link = document.createElement("a");
  link.download = `RE-LEGEND-ZERO_${heroId}_실록인증서.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
