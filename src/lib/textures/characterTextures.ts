"use client";

import * as THREE from "three";
import type { CharacterArchetype } from "@/types/game";

export type { CharacterArchetype };

export interface FabricTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface CharacterTextureBundle {
  faceMap: THREE.CanvasTexture;
  robe: FabricTextureSet;
  emblemMap: THREE.CanvasTexture | null;
  hatMap: THREE.CanvasTexture;
  hatBumpMap: THREE.CanvasTexture;
}

const bundleCache = new Map<CharacterArchetype, CharacterTextureBundle>();

function makeCanvas(
  width: number,
  height: number
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeatX > 1 || repeatY > 1) {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-detail Korean silk damask, raw hemp, or studded Dujeonggap armor
 * albedo + bump textures.
 */
function createFabricTextures(archetype: CharacterArchetype): FabricTextureSet {
  const palette: Record<
    CharacterArchetype,
    {
      base: string;
      deep: string;
      highlight: string;
      motif: string;
      mode: "silk" | "hemp" | "armor";
      studColor?: string;
    }
  > = {
    sejong: {
      base: "#8e1d1e",
      deep: "#5e1012",
      highlight: "#ae2b2a",
      motif: "rgba(218, 174, 92, 0.14)",
      mode: "silk",
    },
    jang: {
      base: "#21574e",
      deep: "#133832",
      highlight: "#2f6e64",
      motif: "rgba(182, 224, 210, 0.11)",
      mode: "silk",
    },
    jeong: {
      base: "#20395a",
      deep: "#13233a",
      highlight: "#2f4e78",
      motif: "rgba(188, 206, 232, 0.11)",
      mode: "silk",
    },
    choi: {
      base: "#7a212a",
      deep: "#4e1218",
      highlight: "#963039",
      motif: "rgba(222, 182, 160, 0.11)",
      mode: "silk",
    },
    kim: {
      base: "#cfc1a8",
      deep: "#a99a80",
      highlight: "#ded3be",
      motif: "rgba(116, 100, 78, 0.14)",
      mode: "hemp",
    },
    yisunsin: {
      base: "#6e1c1f",
      deep: "#441013",
      highlight: "#8a282c",
      motif: "rgba(220, 176, 86, 0.25)",
      mode: "armor",
      studColor: "#d9b059",
    },
    kwonyul: {
      base: "#27272b",
      deep: "#151518",
      highlight: "#3c3c42",
      motif: "rgba(214, 178, 92, 0.25)",
      mode: "armor",
      studColor: "#cfa452",
    },
    nadaeyong: {
      base: "#22334b",
      deep: "#141f30",
      highlight: "#324968",
      motif: "rgba(180, 198, 220, 0.1)",
      mode: "silk",
    },
    ryuseongryong: {
      base: "#7c1e26",
      deep: "#4f1116",
      highlight: "#9b2a33",
      motif: "rgba(232, 192, 114, 0.14)",
      mode: "silk",
    },
    jeongjo: {
      base: "#1f3257",
      deep: "#121f38",
      highlight: "#2f4878",
      motif: "rgba(224, 188, 104, 0.16)",
      mode: "silk",
    },
    jeongyakyong: {
      base: "#5b8584",
      deep: "#3d5e5d",
      highlight: "#76a2a0",
      motif: "rgba(235, 245, 242, 0.12)",
      mode: "silk",
    },
    pakjega: {
      base: "#b58237",
      deep: "#80581e",
      highlight: "#ce9b4e",
      motif: "rgba(252, 232, 184, 0.13)",
      mode: "silk",
    },
    gwanggaeto: {
      base: "#2c2b30",
      deep: "#17161a",
      highlight: "#45434b",
      motif: "rgba(232, 192, 92, 0.3)",
      mode: "armor",
      studColor: "#e8bd5e",
    },
    goguryeo_general: {
      base: "#3d2624",
      deep: "#241514",
      highlight: "#573633",
      motif: "rgba(218, 178, 86, 0.25)",
      mode: "armor",
      studColor: "#cfa452",
    },
    goguryeo_scholar: {
      base: "#6e292b",
      deep: "#471719",
      highlight: "#8b393b",
      motif: "rgba(236, 198, 118, 0.15)",
      mode: "silk",
    },
    yugwansun: {
      base: "#f2ede4",
      deep: "#ddd5c7",
      highlight: "#ffffff",
      motif: "rgba(255, 255, 255, 0.15)",
      mode: "hemp",
    },
    kimgu: {
      base: "#333942",
      deep: "#1f2329",
      highlight: "#474f5b",
      motif: "rgba(210, 218, 230, 0.08)",
      mode: "silk",
    },
    ahnchangho: {
      base: "#242c38",
      deep: "#161b23",
      highlight: "#364254",
      motif: "rgba(200, 212, 228, 0.08)",
      mode: "silk",
    },
    yunbonggil: {
      base: "#384047",
      deep: "#23282d",
      highlight: "#4f5963",
      motif: "rgba(210, 218, 224, 0.08)",
      mode: "silk",
    },
  };

  const p = palette[archetype];
  const [albedoCanvas, ctx] = makeCanvas(512, 512);
  const [bumpCanvas, bCtx] = makeCanvas(512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, p.highlight);
  grad.addColorStop(0.55, p.base);
  grad.addColorStop(1, p.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  if (p.mode === "armor") {
    // Joseon Dujeonggap (두정갑): quilted lamellar plates + golden brass stud grid
    ctx.strokeStyle = "rgba(18, 10, 8, 0.42)";
    ctx.lineWidth = 3;
    bCtx.strokeStyle = "#404040";
    bCtx.lineWidth = 4;
    for (let y = 0; y < 512; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(512, y);
      bCtx.stroke();
    }
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const sx = col * 32 + 16;
        const sy = row * 32 + 16;
        // Shadow under brass stud
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath();
        ctx.arc(sx + 1.5, sy + 2, 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Brass stud
        const sg = ctx.createRadialGradient(sx - 1.5, sy - 1.5, 1, sx, sy, 5);
        sg.addColorStop(0, "#fff2be");
        sg.addColorStop(0.55, p.studColor ?? "#d9b059");
        sg.addColorStop(1, "#6b4c14");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.8, 0, Math.PI * 2);
        ctx.fill();

        // Raised bump rivet
        bCtx.fillStyle = "#f2f2f2";
        bCtx.beginPath();
        bCtx.arc(sx, sy, 5, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  } else {
    // Vertical drapery folds
    const folds = 10;
    for (let x = 0; x < 512; x++) {
      const wave = Math.sin((x / 512) * Math.PI * 2 * folds);
      const foldShade = wave * 18;
      ctx.fillStyle =
        foldShade > 0
          ? `rgba(255, 240, 220, ${(foldShade / 255) * 0.45})`
          : `rgba(10, 6, 4, ${(-foldShade / 255) * 0.65})`;
      ctx.fillRect(x, 0, 1, 512);

      const bumpVal = Math.round(128 + wave * 42);
      bCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      bCtx.fillRect(x, 0, 1, 512);
    }

    const step = p.mode === "hemp" ? 4 : 3;
    for (let y = 0; y < 512; y += step) {
      ctx.fillStyle =
        p.mode === "hemp"
          ? "rgba(80, 66, 48, 0.08)"
          : "rgba(255, 255, 255, 0.03)";
      ctx.fillRect(0, y, 512, 1);
      bCtx.fillStyle = "rgba(210, 210, 210, 0.14)";
      bCtx.fillRect(0, y, 512, 1);
    }

    if (p.mode === "silk") {
      ctx.strokeStyle = p.motif;
      ctx.lineWidth = 2.2;
      bCtx.strokeStyle = "rgba(215, 215, 215, 0.25)";
      bCtx.lineWidth = 2;

      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = col * 92 + (row % 2) * 46 + 16;
          const cy = row * 92 + 24;
          for (const target of [ctx, bCtx]) {
            target.beginPath();
            target.arc(cx, cy, 14, Math.PI * 0.9, Math.PI * 2.1);
            target.arc(cx + 15, cy - 4, 11, Math.PI * 1.0, Math.PI * 2.2);
            target.arc(cx - 14, cy + 2, 10, Math.PI * 0.7, Math.PI * 1.9);
            target.stroke();
          }
        }
      }
    } else {
      for (let i = 0; i < 600; i++) {
        const rx = (i * 97) % 512;
        const ry = (i * 193) % 512;
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(92,78,60,0.12)" : "rgba(248,242,230,0.12)";
        ctx.fillRect(rx, ry, 5 + (i % 6), 1.5);
      }
    }
  }

  return {
    map: configureTexture(albedoCanvas, true, 1, 1),
    bumpMap: configureTexture(bumpCanvas, false, 1, 1),
  };
}

function createEmblemTexture(
  kind: "dragon-red" | "dragon-navy" | "crane"
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  if (kind === "dragon-red" || kind === "dragon-navy") {
    const cx = 256;
    const cy = 256;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240);
    if (kind === "dragon-red") {
      bg.addColorStop(0, "#7c1518");
      bg.addColorStop(1, "#4a0b0d");
    } else {
      bg.addColorStop(0, "#1c335e");
      bg.addColorStop(1, "#0f1c36");
    }
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.strokeStyle = "#e8be63";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 228, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#f9de95";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 210, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#d9a94b";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * 184,
        cy + Math.sin(a) * 184,
        16,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.strokeStyle = "#efc76c";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(155, 340);
    ctx.bezierCurveTo(105, 250, 170, 150, 260, 165);
    ctx.bezierCurveTo(360, 180, 395, 285, 320, 355);
    ctx.bezierCurveTo(255, 405, 195, 355, 225, 285);
    ctx.stroke();

    ctx.strokeStyle = "#fff0ba";
    ctx.lineWidth = 10;
    ctx.setLineDash([12, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#f2cc72";
    ctx.beginPath();
    ctx.ellipse(256, 210, 56, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(236, 202, 9, 0, Math.PI * 2);
    ctx.arc(276, 202, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b1410";
    ctx.beginPath();
    ctx.arc(236, 202, 4.5, 0, Math.PI * 2);
    ctx.arc(276, 202, 4.5, 0, Math.PI * 2);
    ctx.fill();

    return configureTexture(canvas, true);
  }

  // Official Square Twin-Crane Rank Badge
  ctx.fillStyle = "#192d38";
  ctx.fillRect(16, 16, 480, 480);
  ctx.strokeStyle = "#d9af58";
  ctx.lineWidth = 16;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = "#f4db96";
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 428, 428);

  ctx.fillStyle = "#36697d";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(82 + i * 70, 442, 44, Math.PI, 0);
    ctx.fill();
  }

  ctx.fillStyle = "#f4efe2";
  ctx.beginPath();
  ctx.ellipse(256, 255, 58, 34, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(240, 245);
  ctx.quadraticCurveTo(155, 150, 96, 188);
  ctx.quadraticCurveTo(155, 255, 228, 265);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(270, 240);
  ctx.quadraticCurveTo(355, 145, 420, 195);
  ctx.quadraticCurveTo(355, 258, 285, 268);
  ctx.fill();

  return configureTexture(canvas, true);
}

function createFaceTexture(archetype: CharacterArchetype): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  const skinConfig: Record<
    CharacterArchetype,
    {
      base: string;
      cheek: string;
      shadow: string;
      hair: string;
      beard: string;
      beardDensity: number;
      ageLines: boolean;
      silverStreaks?: boolean;
    }
  > = {
    sejong: {
      base: "#deb28c",
      cheek: "rgba(196, 118, 92, 0.24)",
      shadow: "rgba(118, 74, 48, 0.25)",
      hair: "#1d1917",
      beard: "#221d1a",
      beardDensity: 1.0,
      ageLines: true,
    },
    jang: {
      base: "#d4a47c",
      cheek: "rgba(186, 110, 82, 0.24)",
      shadow: "rgba(110, 68, 44, 0.28)",
      hair: "#1b1816",
      beard: "#231e1a",
      beardDensity: 0.8,
      ageLines: false,
    },
    jeong: {
      base: "#e0b794",
      cheek: "rgba(196, 122, 98, 0.2)",
      shadow: "rgba(118, 76, 52, 0.22)",
      hair: "#1e1a18",
      beard: "#26211e",
      beardDensity: 0.9,
      ageLines: true,
    },
    choi: {
      base: "#d5a782",
      cheek: "rgba(176, 108, 86, 0.2)",
      shadow: "rgba(104, 68, 46, 0.3)",
      hair: "#4d4b4a",
      beard: "#6d6a66",
      beardDensity: 1.15,
      ageLines: true,
      silverStreaks: true,
    },
    kim: {
      base: "#c89268",
      cheek: "rgba(178, 96, 68, 0.28)",
      shadow: "rgba(96, 58, 36, 0.3)",
      hair: "#211d1a",
      beard: "#29231e",
      beardDensity: 0.65,
      ageLines: true,
    },
    yisunsin: {
      base: "#d19e75",
      cheek: "rgba(182, 102, 74, 0.24)",
      shadow: "rgba(98, 60, 38, 0.3)",
      hair: "#1b1817",
      beard: "#211d1a",
      beardDensity: 1.05,
      ageLines: true,
    },
    nadaeyong: {
      base: "#d3a27a",
      cheek: "rgba(186, 108, 80, 0.24)",
      shadow: "rgba(106, 66, 42, 0.26)",
      hair: "#1c1917",
      beard: "#231f1c",
      beardDensity: 0.8,
      ageLines: false,
    },
    kwonyul: {
      base: "#cf9e77",
      cheek: "rgba(176, 102, 78, 0.22)",
      shadow: "rgba(100, 62, 40, 0.3)",
      hair: "#3c3a39",
      beard: "#54514e",
      beardDensity: 1.05,
      ageLines: true,
      silverStreaks: true,
    },
    ryuseongryong: {
      base: "#dbb08c",
      cheek: "rgba(190, 118, 92, 0.22)",
      shadow: "rgba(112, 72, 48, 0.26)",
      hair: "#2d2a28",
      beard: "#403c39",
      beardDensity: 1.0,
      ageLines: true,
      silverStreaks: true,
    },
    jeongjo: {
      base: "#e2b996",
      cheek: "rgba(198, 124, 100, 0.22)",
      shadow: "rgba(116, 76, 52, 0.22)",
      hair: "#1c1816",
      beard: "#231e1b",
      beardDensity: 0.85,
      ageLines: false,
    },
    jeongyakyong: {
      base: "#e3bc9a",
      cheek: "rgba(196, 126, 104, 0.2)",
      shadow: "rgba(116, 78, 54, 0.2)",
      hair: "#1d1917",
      beard: "#25201d",
      beardDensity: 0.72,
      ageLines: false,
    },
    pakjega: {
      base: "#d9ab84",
      cheek: "rgba(188, 114, 88, 0.22)",
      shadow: "rgba(110, 70, 46, 0.24)",
      hair: "#1e1a18",
      beard: "#26211e",
      beardDensity: 0.85,
      ageLines: true,
    },
    gwanggaeto: {
      base: "#d5a27a",
      cheek: "rgba(184, 102, 76, 0.24)",
      shadow: "rgba(98, 60, 38, 0.3)",
      hair: "#1a1715",
      beard: "#211c19",
      beardDensity: 1.05,
      ageLines: true,
    },
    goguryeo_general: {
      base: "#cf9b74",
      cheek: "rgba(178, 98, 74, 0.24)",
      shadow: "rgba(96, 58, 38, 0.3)",
      hair: "#24201e",
      beard: "#2d2825",
      beardDensity: 1.0,
      ageLines: true,
    },
    goguryeo_scholar: {
      base: "#ddb28e",
      cheek: "rgba(190, 116, 92, 0.22)",
      shadow: "rgba(110, 72, 48, 0.24)",
      hair: "#2a2624",
      beard: "#3a3532",
      beardDensity: 0.9,
      ageLines: true,
    },
    yugwansun: {
      base: "#f0d2b8",
      cheek: "rgba(222, 138, 134, 0.26)",
      shadow: "rgba(146, 98, 76, 0.16)",
      hair: "#1c191a",
      beard: "#1c191a",
      beardDensity: 0,
      ageLines: false,
    },
    kimgu: {
      base: "#ddb18b",
      cheek: "rgba(186, 114, 90, 0.2)",
      shadow: "rgba(108, 70, 48, 0.26)",
      hair: "#3c3b3a",
      beard: "#3a3836",
      beardDensity: 0.4,
      ageLines: true,
      silverStreaks: true,
    },
    ahnchangho: {
      base: "#e0b590",
      cheek: "rgba(192, 118, 94, 0.2)",
      shadow: "rgba(110, 72, 48, 0.22)",
      hair: "#1f1c1a",
      beard: "#24201d",
      beardDensity: 0.45,
      ageLines: false,
    },
    yunbonggil: {
      base: "#e2b995",
      cheek: "rgba(198, 122, 98, 0.22)",
      shadow: "rgba(112, 74, 52, 0.2)",
      hair: "#1d1a18",
      beard: "#1d1a18",
      beardDensity: 0,
      ageLines: false,
    },
  };

  const s = skinConfig[archetype];
  ctx.fillStyle = s.base;
  ctx.fillRect(0, 0, 512, 512);

  const faceGlow = ctx.createRadialGradient(256, 245, 25, 256, 256, 180);
  faceGlow.addColorStop(0, "rgba(255, 236, 214, 0.22)");
  faceGlow.addColorStop(0.55, "rgba(255, 224, 198, 0.0)");
  faceGlow.addColorStop(1, "rgba(92, 54, 34, 0.28)");
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Hair & Manggeon
  ctx.fillStyle = s.hair;
  ctx.fillRect(0, 0, 512, 142);
  ctx.fillRect(0, 120, 144, 310);
  ctx.fillRect(368, 120, 144, 310);

  ctx.fillStyle = "#171514";
  ctx.fillRect(0, 122, 512, 42);

  // Cheek warmth & eye sockets
  for (const cx of [208, 304]) {
    const blush = ctx.createRadialGradient(cx, 294, 4, cx, 294, 34);
    blush.addColorStop(0, s.cheek);
    blush.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, 294, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const ex of [220, 292]) {
    const sock = ctx.createRadialGradient(ex, 246, 5, ex, 246, 26);
    sock.addColorStop(0, s.shadow);
    sock.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(ex, 246, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = s.hair;
  ctx.lineCap = "round";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(196, 224);
  ctx.quadraticCurveTo(222, 215, 243, 222);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(269, 222);
  ctx.quadraticCurveTo(290, 215, 316, 224);
  ctx.stroke();

  // Eyes
  for (const [ex, dir] of [
    [220, 1],
    [292, -1],
  ] as [number, number][]) {
    ctx.fillStyle = "#efe9e1";
    ctx.beginPath();
    ctx.ellipse(ex, 248, 16, 7.5, dir * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b1d16";
    ctx.beginPath();
    ctx.arc(ex, 248, 6.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0e0a08";
    ctx.beginPath();
    ctx.arc(ex, 248, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 2.2, 245.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#261914";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ex - 17, 249);
    ctx.quadraticCurveTo(ex, 238, ex + 17, 248);
    ctx.stroke();
  }

  // Nose & Lips
  ctx.fillStyle = "rgba(255, 242, 224, 0.25)";
  ctx.fillRect(252, 245, 8, 42);
  ctx.fillStyle = "rgba(92, 54, 34, 0.45)";
  ctx.beginPath();
  ctx.ellipse(247, 295, 5, 3, 0.2, 0, Math.PI * 2);
  ctx.ellipse(265, 295, 5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#a66353";
  ctx.beginPath();
  ctx.moveTo(234, 326);
  ctx.quadraticCurveTo(256, 320, 278, 326);
  ctx.quadraticCurveTo(256, 338, 234, 326);
  ctx.fill();

  // Mustache & Beard strands (skipped for Yu Gwan-sun & clean-shaven youth)
  if (s.beardDensity > 0) {
    const strands = Math.round(88 * s.beardDensity);
    ctx.strokeStyle = s.beard;
    for (let i = 0; i < strands; i++) {
      const t = i / strands;
      const x = 224 + t * 64;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, 314);
      ctx.lineTo(x + (x < 256 ? -4 : 4), 325 + (i % 4));
      ctx.stroke();
    }
    if (s.beardDensity >= 0.6) {
      for (let i = 0; i < strands * 1.4; i++) {
        const t = i / (strands * 1.4);
        const x = 212 + t * 88;
        const distFromCenter = Math.abs(x - 256) / 44;
        const startY = 338 + (1 - distFromCenter) * 4;
        const len = (1 - distFromCenter * 0.55) * 42 * s.beardDensity;
        ctx.strokeStyle =
          s.silverStreaks && i % 3 === 0 ? "#b8b5b0" : s.beard;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x + Math.sin(i) * 2.5, startY + len);
        ctx.stroke();
      }
    }
  }

  return configureTexture(canvas, true);
}

function createHatTextures(
  style: "horsehair" | "bamboo" | "steel"
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [canvas, ctx] = makeCanvas(256, 256);
  const [bump, bCtx] = makeCanvas(256, 256);

  if (style === "bamboo") {
    ctx.fillStyle = "#b8965d";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? "#c8a76c" : "#9c7c46";
      ctx.fillRect(0, y, 256, 3);
      bCtx.fillStyle = y % 12 === 0 ? "#c4c4c4" : "#555555";
      bCtx.fillRect(0, y, 256, 3);
    }
  } else if (style === "steel") {
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#464a50");
    g.addColorStop(0.5, "#2b2e33");
    g.addColorStop(1, "#3d3f44");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#b89249";
    bCtx.fillStyle = "#dadada";
    for (let x = 0; x < 256; x += 64) {
      ctx.fillRect(x, 0, 8, 256);
      bCtx.fillRect(x, 0, 8, 256);
    }
    ctx.fillRect(0, 210, 256, 16);
  } else {
    ctx.fillStyle = "#1a181c";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fillRect(0, y, 256, 1);
      bCtx.fillStyle = "#a8a8a8";
      bCtx.fillRect(0, y, 256, 1);
    }
  }

  return {
    map: configureTexture(canvas, true, 2, 2),
    bumpMap: configureTexture(bump, false, 2, 2),
  };
}

export function getCharacterTextures(
  archetype: CharacterArchetype
): CharacterTextureBundle {
  const existing = bundleCache.get(archetype);
  if (existing) return existing;

  const hatStyle =
    archetype === "kim"
      ? "bamboo"
      : archetype === "yisunsin" ||
          archetype === "gwanggaeto" ||
          archetype === "goguryeo_general"
        ? "steel"
        : "horsehair";
  const hat = createHatTextures(hatStyle);

  let emblemMap: THREE.CanvasTexture | null = null;
  if (archetype === "sejong") {
    emblemMap = createEmblemTexture("dragon-red");
  } else if (archetype === "jeongjo") {
    emblemMap = createEmblemTexture("dragon-navy");
  } else if (
    archetype === "jang" ||
    archetype === "jeong" ||
    archetype === "choi" ||
    archetype === "ryuseongryong"
  ) {
    emblemMap = createEmblemTexture("crane");
  }

  const bundle: CharacterTextureBundle = {
    faceMap: createFaceTexture(archetype),
    robe: createFabricTextures(archetype),
    emblemMap,
    hatMap: hat.map,
    hatBumpMap: hat.bumpMap,
  };

  bundleCache.set(archetype, bundle);
  return bundle;
}
