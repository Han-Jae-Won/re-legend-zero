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
  chimaMap: THREE.CanvasTexture | null;
  taegeukgiMap: THREE.CanvasTexture | null;
  emblemMap: THREE.CanvasTexture | null;
  hatMap: THREE.CanvasTexture;
  hatBumpMap: THREE.CanvasTexture;
}

const bundleCache = new Map<CharacterArchetype, CharacterTextureBundle>();
let cachedTaegeukgi: THREE.CanvasTexture | null = null;
let cachedChima: THREE.CanvasTexture | null = null;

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
  grad.addColorStop(0.52, p.base);
  grad.addColorStop(1, p.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  if (p.mode === "armor") {
    // Joseon Dujeonggap & Goguryeo Lamellar Armor: quilted plates + brass studs + gold border inlay
    for (let row = 0; row < 16; row++) {
      const y0 = row * 32;
      const plateGrad = ctx.createLinearGradient(0, y0, 0, y0 + 32);
      plateGrad.addColorStop(0, "rgba(255, 244, 224, 0.14)");
      plateGrad.addColorStop(0.2, "rgba(255, 255, 255, 0.0)");
      plateGrad.addColorStop(0.84, "rgba(0, 0, 0, 0.12)");
      plateGrad.addColorStop(1, "rgba(10, 6, 4, 0.42)");
      ctx.fillStyle = plateGrad;
      ctx.fillRect(0, y0, 512, 32);

      const bGrad = bCtx.createLinearGradient(0, y0, 0, y0 + 32);
      bGrad.addColorStop(0, "#b4b4b4");
      bGrad.addColorStop(0.85, "#808080");
      bGrad.addColorStop(1, "#3c3c3c");
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(0, y0, 512, 32);
    }

    // Fine vertical stitched leather/fabric channels
    ctx.strokeStyle = "rgba(18, 10, 8, 0.24)";
    ctx.lineWidth = 1.6;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const sx = col * 32 + 16;
        const sy = row * 32 + 16;
        // Recessed shadow ring under brass stud
        ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
        ctx.beginPath();
        ctx.arc(sx + 1.4, sy + 2.2, 5.6, 0, Math.PI * 2);
        ctx.fill();

        // Dome-shaped antique brass stud
        const sg = ctx.createRadialGradient(sx - 1.8, sy - 1.8, 0.8, sx, sy, 5.2);
        sg.addColorStop(0, "#fff8d6");
        sg.addColorStop(0.45, p.studColor ?? "#d9b059");
        sg.addColorStop(0.85, "#9c7328");
        sg.addColorStop(1, "#553b0e");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 5.0, 0, Math.PI * 2);
        ctx.fill();

        // Raised bump rivet
        const bg = bCtx.createRadialGradient(sx, sy, 1, sx, sy, 5.4);
        bg.addColorStop(0, "#ffffff");
        bg.addColorStop(0.7, "#d6d6d6");
        bg.addColorStop(1, "#606060");
        bCtx.fillStyle = bg;
        bCtx.beginPath();
        bCtx.arc(sx, sy, 5.4, 0, Math.PI * 2);
        bCtx.fill();
      }
    }

    // Subtle gold brocade border trim along bottom hem
    ctx.fillStyle = "rgba(222, 180, 92, 0.36)";
    ctx.fillRect(0, 482, 512, 12);
    ctx.fillStyle = "rgba(255, 232, 168, 0.35)";
    ctx.fillRect(0, 476, 512, 3);
  } else {
    // Multi-harmonic organic vertical drapery folds (natural cloth pleats, not mechanical stripes)
    for (let x = 0; x < 512; x++) {
      const nx = (x / 512) * Math.PI * 2;
      const wave =
        Math.sin(nx * 7) * 0.55 +
        Math.sin(nx * 13 + 0.8) * 0.28 +
        Math.cos(nx * 3 - 0.4) * 0.17;
      const foldShade = wave * 17;
      ctx.fillStyle =
        foldShade > 0
          ? `rgba(255, 244, 228, ${(foldShade / 255) * 0.42})`
          : `rgba(12, 7, 5, ${(-foldShade / 255) * 0.58})`;
      ctx.fillRect(x, 0, 1, 512);

      const bumpVal = Math.round(128 + wave * 38);
      bCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      bCtx.fillRect(x, 0, 1, 512);
    }

    // Subtle cross-weave silk twill or raw hemp fibers
    const step = p.mode === "hemp" ? 4 : 3;
    for (let y = 0; y < 512; y += step) {
      ctx.fillStyle =
        p.mode === "hemp"
          ? "rgba(86, 72, 54, 0.06)"
          : "rgba(255, 250, 240, 0.032)";
      ctx.fillRect(0, y, 512, 1);
      bCtx.fillStyle =
        p.mode === "hemp"
          ? "rgba(215, 215, 215, 0.18)"
          : "rgba(204, 204, 204, 0.12)";
      bCtx.fillRect(0, y, 512, 1);
    }

    if (p.mode === "silk") {
      // Korean Unbomun (운보문) auspicious cloud & scroll damask weave
      ctx.strokeStyle = p.motif;
      ctx.lineWidth = 2.0;
      bCtx.strokeStyle = "rgba(220, 220, 220, 0.26)";
      bCtx.lineWidth = 1.8;

      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = col * 88 + (row % 2) * 44 + 18;
          const cy = row * 88 + 26;
          for (const target of [ctx, bCtx]) {
            target.beginPath();
            target.arc(cx, cy, 13, Math.PI * 0.85, Math.PI * 2.15);
            target.arc(cx + 14, cy - 3, 10, Math.PI * 1.0, Math.PI * 2.25);
            target.arc(cx - 13, cy + 2, 9.5, Math.PI * 0.72, Math.PI * 1.92);
            target.stroke();

            // Delicate trailing cloud tail
            target.beginPath();
            target.moveTo(cx - 18, cy + 11);
            target.quadraticCurveTo(cx, cy + 17, cx + 22, cy + 9);
            target.stroke();
          }
        }
      }

      // Subtle royal gold-thread hem trim for kings & senior officials
      if (archetype === "sejong" || archetype === "jeongjo") {
        ctx.fillStyle = "rgba(232, 192, 102, 0.28)";
        ctx.fillRect(0, 488, 512, 8);
        ctx.fillStyle = "rgba(255, 232, 168, 0.22)";
        ctx.fillRect(0, 482, 512, 2.5);
      }
    } else {
      for (let i = 0; i < 650; i++) {
        const rx = (i * 97) % 512;
        const ry = (i * 193) % 512;
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(96,82,64,0.08)" : "rgba(255,252,244,0.12)";
        ctx.fillRect(rx, ry, 5 + (i % 6), 1.4);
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

    // Rich crimson or royal navy satin base
    ctx.beginPath();
    ctx.arc(cx, cy, 244, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx, cy - 30, 30, cx, cy, 244);
    if (kind === "dragon-red") {
      bg.addColorStop(0, "#8f1916");
      bg.addColorStop(0.65, "#691011");
      bg.addColorStop(1, "#41090a");
    } else {
      bg.addColorStop(0, "#233c6e");
      bg.addColorStop(0.65, "#16284c");
      bg.addColorStop(1, "#0c172e");
    }
    ctx.fillStyle = bg;
    ctx.fill();

    // Multi-layered metallic gold embroidered borders (금사 테두리)
    ctx.strokeStyle = "#d4a13c";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#fae092";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 222, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#c48d2d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 206, 0, Math.PI * 2);
    ctx.stroke();

    // Intricate scalloped gold bead ring & auspicious cloud scrolls (운문)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? "#f4d176" : "#c89535";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 214, cy + Math.sin(a) * 214, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Auspicious golden wave & cloud scrolls around inner perimeter
    ctx.strokeStyle = "rgba(244, 206, 114, 0.72)";
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const rx = cx + Math.cos(a) * 168;
      const ry = cy + Math.sin(a) * 168;
      ctx.beginPath();
      ctx.arc(rx, ry, 18, a + 0.4, a + Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx + Math.cos(a + 0.5) * 14, ry + Math.sin(a + 0.5) * 14, 10, a, a + Math.PI * 1.3);
      ctx.stroke();
    }

    // Subtle concentric gold radial silk threads
    ctx.strokeStyle = "rgba(248, 218, 134, 0.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
      ctx.lineTo(cx + Math.cos(a) * 195, cy + Math.sin(a) * 195);
      ctx.stroke();
    }

    // Sinuous Coiled Imperial Five-Clawed Gold Dragon Body (오조룡)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Deep antique gold under-shadow
    ctx.strokeStyle = "#9d6c1e";
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(148, 350);
    ctx.bezierCurveTo(96, 265, 130, 146, 236, 134);
    ctx.bezierCurveTo(352, 122, 408, 224, 356, 326);
    ctx.bezierCurveTo(312, 404, 198, 396, 194, 314);
    ctx.bezierCurveTo(190, 260, 264, 244, 286, 284);
    ctx.stroke();

    // Bright gold thread coiled body
    const bodyGrad = ctx.createLinearGradient(120, 120, 390, 390);
    bodyGrad.addColorStop(0, "#fae298");
    bodyGrad.addColorStop(0.5, "#e0ae49");
    bodyGrad.addColorStop(1, "#f7d67a");
    ctx.strokeStyle = bodyGrad;
    ctx.lineWidth = 30;
    ctx.stroke();

    // Embroidered scale ridges along dragon spine
    ctx.strokeStyle = "#fff1bc";
    ctx.lineWidth = 6;
    ctx.setLineDash([8, 9]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Imperial Dragon Head (facing forward-majestic, classical Korean gold thread style)
    ctx.fillStyle = "#ebc05c";
    ctx.beginPath();
    ctx.ellipse(256, 196, 44, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5a14";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dragon Antlers / Horns & Mane Crest
    ctx.strokeStyle = "#f9de90";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(230, 168);
    ctx.quadraticCurveTo(202, 126, 222, 102);
    ctx.moveTo(282, 168);
    ctx.quadraticCurveTo(310, 126, 290, 102);
    ctx.stroke();

    // Flowing Imperial Whiskers (용수염)
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(222, 206);
    ctx.bezierCurveTo(176, 204, 156, 232, 134, 218);
    ctx.moveTo(290, 206);
    ctx.bezierCurveTo(336, 204, 356, 232, 378, 218);
    ctx.stroke();

    // Fierce narrow embroidered dragon eyes & brow ridge (authentic stylized gold embroidery)
    ctx.fillStyle = "#4d100c";
    ctx.beginPath();
    ctx.ellipse(239, 190, 9, 4.5, 0.22, 0, Math.PI * 2);
    ctx.ellipse(273, 190, 9, 4.5, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff5d2";
    ctx.beginPath();
    ctx.arc(240, 189, 2.6, 0, Math.PI * 2);
    ctx.arc(272, 189, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Flaming Sacred Pearl (여의주) below dragon jaws
    const pearlGrad = ctx.createRadialGradient(256, 266, 3, 256, 266, 20);
    pearlGrad.addColorStop(0, "#fff8d6");
    pearlGrad.addColorStop(0.6, "#f2bf49");
    pearlGrad.addColorStop(1, "#b86b18");
    ctx.fillStyle = pearlGrad;
    ctx.beginPath();
    ctx.arc(256, 266, 17, 0, Math.PI * 2);
    ctx.fill();

    // 4 Stylized Claw Clusters reaching around the medallion
    ctx.strokeStyle = "#f4cf72";
    ctx.lineWidth = 5;
    const claws: Array<[number, number, number]> = [
      [166, 224, -2.4],
      [346, 224, -0.7],
      [182, 336, 2.3],
      [330, 336, 0.8],
    ];
    for (const [x, y, ang] of claws) {
      for (let c = -2; c <= 2; c++) {
        const ca = ang + c * 0.24;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ca) * 20, y + Math.sin(ca) * 20);
        ctx.stroke();
      }
    }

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
  const isFemale = archetype === "yugwansun";
  const isModern =
    archetype === "kimgu" ||
    archetype === "ahnchangho" ||
    archetype === "yunbonggil";
  const isWarrior =
    archetype === "yisunsin" ||
    archetype === "kwonyul" ||
    archetype === "gwanggaeto" ||
    archetype === "goguryeo_general";

  // 1. Base skin tone with soft subsurface warmth & ambient occlusion
  ctx.fillStyle = s.base;
  ctx.fillRect(0, 0, 512, 512);

  // Warm central T-zone & cheekbone luminance
  const faceGlow = ctx.createRadialGradient(256, 250, 18, 256, 260, 188);
  faceGlow.addColorStop(0, "rgba(255, 240, 224, 0.24)");
  faceGlow.addColorStop(0.48, "rgba(255, 226, 204, 0.06)");
  faceGlow.addColorStop(0.82, "rgba(116, 70, 44, 0.14)");
  faceGlow.addColorStop(1, "rgba(82, 46, 28, 0.34)");
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle forehead highlight & under-chin ambient shadow
  const foreheadGlow = ctx.createRadialGradient(256, 196, 8, 256, 198, 62);
  foreheadGlow.addColorStop(0, "rgba(255, 244, 230, 0.2)");
  foreheadGlow.addColorStop(1, "rgba(255, 244, 230, 0)");
  ctx.fillStyle = foreheadGlow;
  ctx.fillRect(170, 140, 172, 100);

  const chinShadow = ctx.createLinearGradient(0, 352, 0, 445);
  chinShadow.addColorStop(0, "rgba(86, 50, 32, 0)");
  chinShadow.addColorStop(1, "rgba(74, 42, 26, 0.32)");
  ctx.fillStyle = chinShadow;
  ctx.fillRect(130, 352, 252, 100);

  // 2. Hairline, Sideburns, and Era-Accurate Manggeon / Center-Parted Hair
  ctx.fillStyle = s.hair;
  ctx.fillRect(0, 0, 512, 134);
  // Back & side hair wrapping behind ears
  ctx.fillRect(0, 120, 138, 330);
  ctx.fillRect(374, 120, 138, 330);

  if (isFemale) {
    // Yu Gwan-sun: graceful center-parted Korean hair framing forehead & temples (NO manggeon)
    ctx.fillStyle = s.hair;
    ctx.beginPath();
    ctx.moveTo(126, 130);
    ctx.quadraticCurveTo(188, 132, 254, 152);
    ctx.quadraticCurveTo(212, 172, 168, 206);
    ctx.quadraticCurveTo(148, 240, 144, 295);
    ctx.lineTo(126, 295);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(386, 130);
    ctx.quadraticCurveTo(324, 132, 258, 152);
    ctx.quadraticCurveTo(300, 172, 344, 206);
    ctx.quadraticCurveTo(364, 240, 368, 295);
    ctx.lineTo(386, 295);
    ctx.closePath();
    ctx.fill();

    // Fine hair sheen strands along parted sweep
    ctx.strokeStyle = "rgba(86, 76, 82, 0.35)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) {
      const off = i * 4.2;
      ctx.beginPath();
      ctx.moveTo(254 - off * 0.4, 146 + off * 0.15);
      ctx.quadraticCurveTo(195 - off * 0.6, 164 + off * 0.5, 148, 212 + off * 2.2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(258 + off * 0.4, 146 + off * 0.15);
      ctx.quadraticCurveTo(317 + off * 0.6, 164 + off * 0.5, 364, 212 + off * 2.2);
      ctx.stroke();
    }
  } else if (isModern) {
    // Clean 1920s hair sweep with subtle side-part
    ctx.fillStyle = s.hair;
    ctx.beginPath();
    ctx.moveTo(128, 130);
    ctx.quadraticCurveTo(200, 158, 256, 150);
    ctx.quadraticCurveTo(316, 158, 384, 130);
    ctx.lineTo(384, 185);
    ctx.quadraticCurveTo(364, 210, 360, 265);
    ctx.lineTo(384, 265);
    ctx.lineTo(384, 130);
    ctx.closePath();
    ctx.fill();

    // Soft sideburns
    for (const sx of [148, 364]) {
      ctx.fillStyle = s.hair;
      ctx.beginPath();
      ctx.ellipse(sx, 232, 11, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Joseon & Goguryeo: Natural hairline + finely woven horsehair Manggeon (망건)
    const mangGrad = ctx.createLinearGradient(0, 126, 0, 166);
    mangGrad.addColorStop(0, "#121010");
    mangGrad.addColorStop(0.55, "#1e1b1a");
    mangGrad.addColorStop(1, "#141212");
    ctx.fillStyle = mangGrad;
    ctx.fillRect(0, 126, 512, 38);

    // Subtle horsehair horizontal mesh lines on manggeon
    ctx.fillStyle = "rgba(255, 248, 236, 0.06)";
    for (let y = 130; y < 162; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Soft shadow beneath manggeon onto forehead
    const mShadow = ctx.createLinearGradient(0, 164, 0, 178);
    mShadow.addColorStop(0, "rgba(26, 16, 10, 0.36)");
    mShadow.addColorStop(1, "rgba(26, 16, 10, 0)");
    ctx.fillStyle = mShadow;
    ctx.fillRect(130, 164, 252, 14);

    // Natural feathered sideburns (구레나룻)
    for (const [sx, dir] of [
      [148, 1],
      [364, -1],
    ] as [number, number][]) {
      ctx.strokeStyle = s.hair;
      for (let i = 0; i < 18; i++) {
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - dir * (i % 5) * 2.4, 164 + i * 2.2);
        ctx.lineTo(sx + dir * (6 + (i % 4)), 228 + i * 3.8);
        ctx.stroke();
      }
    }
  }

  // 3. Soft Painterly Cheek Warmth, Jaw Contour & Eye-Socket Shading
  for (const cx of [204, 308]) {
    const blush = ctx.createRadialGradient(cx, 286, 4, cx, 288, 38);
    blush.addColorStop(0, s.cheek);
    blush.addColorStop(0.65, "rgba(205, 126, 108, 0.06)");
    blush.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, 288, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const ex of [219, 293]) {
    const sock = ctx.createRadialGradient(ex, 245, 6, ex, 247, 29);
    sock.addColorStop(0, s.shadow);
    sock.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(ex, 247, 29, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle nasolabial & maturity lines for dignified elders/kings
  if (s.ageLines) {
    ctx.strokeStyle = "rgba(104, 62, 40, 0.2)";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(234, 292);
    ctx.quadraticCurveTo(220, 312, 224, 330);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(278, 292);
    ctx.quadraticCurveTo(292, 312, 288, 330);
    ctx.stroke();

    // Gentle smile/wisdom crow's feet at outer eye corners
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(104, 62, 40, 0.16)";
    for (const [ox, dir] of [
      [198, -1],
      [314, 1],
    ] as [number, number][]) {
      ctx.beginPath();
      ctx.moveTo(ox, 248);
      ctx.lineTo(ox + dir * 9, 245);
      ctx.moveTo(ox, 252);
      ctx.lineTo(ox + dir * 8, 254);
      ctx.stroke();
    }
  }

  // 4. Feathered Expressive Korean Eyebrows
  const browTilt = isWarrior ? 3.5 : isFemale ? -1.5 : 0.8;
  const browThickness = isFemale ? 3.6 : isWarrior ? 6.2 : 5.2;
  ctx.lineCap = "round";

  for (const side of [-1, 1] as const) {
    const innerX = 256 + side * 14;
    const midX = 256 + side * 36;
    const outerX = 256 + side * 62;
    const innerY = 223 + browTilt;
    const midY = isFemale ? 216 : 215;
    const outerY = 223 - browTilt * 0.4;

    // Soft eyebrow shadow under hairs
    ctx.strokeStyle = "rgba(42, 28, 20, 0.24)";
    ctx.lineWidth = browThickness + 2.4;
    ctx.beginPath();
    ctx.moveTo(innerX, innerY + 1.5);
    ctx.quadraticCurveTo(midX, midY + 1.5, outerX, outerY + 1.5);
    ctx.stroke();

    // Layered individual brow strokes
    const strokeCount = isFemale ? 18 : 26;
    for (let i = 0; i < strokeCount; i++) {
      const t = i / (strokeCount - 1);
      const bx =
        (1 - t) * (1 - t) * innerX +
        2 * (1 - t) * t * midX +
        t * t * outerX;
      const by =
        (1 - t) * (1 - t) * innerY +
        2 * (1 - t) * t * midY +
        t * t * outerY;
      ctx.strokeStyle =
        s.silverStreaks && i % 4 === 0 ? "#a9a49c" : s.hair;
      ctx.lineWidth = (1 - Math.abs(t - 0.35) * 0.7) * (isFemale ? 1.5 : 2.1);
      ctx.beginPath();
      ctx.moveTo(bx - side * 2.5, by + 1.2);
      ctx.lineTo(bx + side * 3.5, by - 1.4);
      ctx.stroke();
    }
  }

  // 5. Lifelike Layered Korean Eyes (Almond Sclera, Chestnut Iris Gradient, Dual Catchlights, Eyelid Fold)
  for (const [ex, dir] of [
    [219, 1],
    [293, -1],
  ] as [number, number][]) {
    const eyeW = isFemale ? 16.5 : 16.0;
    const eyeH = isFemale ? 8.2 : 7.0;

    // Soft natural upper eyelid crease (속쌍꺼풀 / 눈꺼풀)
    ctx.strokeStyle = "rgba(92, 52, 34, 0.34)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ex - 16, 244);
    ctx.quadraticCurveTo(ex, 234 - (isFemale ? 1.2 : 0), ex + 16, 244);
    ctx.stroke();

    // Sclera clipped inside almond eye opening
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - eyeW, 249);
    ctx.quadraticCurveTo(ex, 249 - eyeH * 1.65, ex + eyeW, 248.5);
    ctx.quadraticCurveTo(ex, 249 + eyeH * 1.35, ex - eyeW, 249);
    ctx.closePath();
    ctx.clip();

    // Shaded natural sclera (never flat neon white)
    const scleraGrad = ctx.createRadialGradient(ex, 249, 2, ex, 249, eyeW + 2);
    scleraGrad.addColorStop(0, "#f5f1ea");
    scleraGrad.addColorStop(0.72, "#e8dfd5");
    scleraGrad.addColorStop(1, "#c9b3a3");
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(ex - eyeW - 2, 236, eyeW * 2 + 4, 26);

    // Subtle tear-duct pinkness at inner corner
    const innerCornerX = ex + dir * (eyeW - 2.5);
    ctx.fillStyle = "rgba(196, 114, 108, 0.45)";
    ctx.beginPath();
    ctx.arc(innerCornerX, 249, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Warm dark-chestnut Korean iris with radial depth
    const irisR = isFemale ? 7.6 : 6.9;
    const irisGrad = ctx.createRadialGradient(ex, 249.5, 1.5, ex, 248.5, irisR);
    irisGrad.addColorStop(0, "#120c09");
    irisGrad.addColorStop(0.52, "#3a251a");
    irisGrad.addColorStop(0.84, "#241610");
    irisGrad.addColorStop(1, "#120b08");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, 248.5, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#080605";
    ctx.beginPath();
    ctx.arc(ex, 248.5, irisR * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid cast shadow over top of sclera & iris
    const lidCast = ctx.createLinearGradient(0, 240, 0, 247);
    lidCast.addColorStop(0, "rgba(30, 18, 12, 0.46)");
    lidCast.addColorStop(1, "rgba(30, 18, 12, 0)");
    ctx.fillStyle = lidCast;
    ctx.fillRect(ex - eyeW, 240, eyeW * 2, 7);

    // Dual lively specular catchlights
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.beginPath();
    ctx.arc(ex - 2.4, 246.0, isFemale ? 2.1 : 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 248, 236, 0.65)";
    ctx.beginPath();
    ctx.arc(ex + 2.6, 250.6, 1.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Upper lash line (crisp, tapered)
    ctx.strokeStyle = "#1d130f";
    ctx.lineWidth = isFemale ? 3.2 : 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ex - eyeW - 0.5, 249);
    ctx.quadraticCurveTo(ex, 249 - eyeH * 1.65, ex + eyeW + 0.5, 248.5);
    ctx.stroke();

    // Subtle soft lower-lid definition
    ctx.strokeStyle = "rgba(96, 58, 42, 0.32)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ex - eyeW + 2, 250.5);
    ctx.quadraticCurveTo(ex, 250 + eyeH * 1.35, ex + eyeW - 2, 250);
    ctx.stroke();
  }

  // 6. Soft Painterly Nose Shading & Subtle Nostrils (no blocky white rectangle)
  const noseHighlight = ctx.createRadialGradient(256, 272, 2, 256, 274, 26);
  noseHighlight.addColorStop(0, "rgba(255, 244, 228, 0.28)");
  noseHighlight.addColorStop(1, "rgba(255, 244, 228, 0)");
  ctx.fillStyle = noseHighlight;
  ctx.beginPath();
  ctx.ellipse(256, 274, 9, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle nose-bridge side shadows & under-tip shadow
  for (const side of [-1, 1] as const) {
    const sideGrad = ctx.createRadialGradient(
      256 + side * 12,
      276,
      1,
      256 + side * 12,
      276,
      16
    );
    sideGrad.addColorStop(0, "rgba(104, 62, 40, 0.16)");
    sideGrad.addColorStop(1, "rgba(104, 62, 40, 0)");
    ctx.fillStyle = sideGrad;
    ctx.beginPath();
    ctx.ellipse(256 + side * 12, 276, 8, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const noseTipShadow = ctx.createRadialGradient(256, 297, 2, 256, 297, 16);
  noseTipShadow.addColorStop(0, "rgba(94, 54, 36, 0.28)");
  noseTipShadow.addColorStop(1, "rgba(94, 54, 36, 0)");
  ctx.fillStyle = noseTipShadow;
  ctx.beginPath();
  ctx.ellipse(256, 297, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(84, 46, 30, 0.36)";
  ctx.beginPath();
  ctx.ellipse(248, 296, 4.2, 2.3, 0.18, 0, Math.PI * 2);
  ctx.ellipse(264, 296, 4.2, 2.3, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Subtle philtrum dimple (인중)
  ctx.strokeStyle = "rgba(110, 68, 46, 0.16)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(256, 303);
  ctx.lineTo(256, 316);
  ctx.stroke();

  // 7. Natural Sculpted Lips (Upper Cupid's Bow, Soft Lower Lip & Gentle Dignity)
  const upperLipColor = isFemale ? "#be6c68" : "#9c5e52";
  const lowerLipColor = isFemale ? "#d2837e" : "#b06e60";

  // Upper lip
  ctx.fillStyle = upperLipColor;
  ctx.beginPath();
  ctx.moveTo(234, 326);
  ctx.quadraticCurveTo(246, 318, 256, 322);
  ctx.quadraticCurveTo(266, 318, 278, 326);
  ctx.quadraticCurveTo(256, 329, 234, 326);
  ctx.closePath();
  ctx.fill();

  // Lower lip
  ctx.fillStyle = lowerLipColor;
  ctx.beginPath();
  ctx.moveTo(236, 326.5);
  ctx.quadraticCurveTo(256, 328.5, 276, 326.5);
  ctx.quadraticCurveTo(256, 339.5, 236, 326.5);
  ctx.closePath();
  ctx.fill();

  // Mouth parting line & soft corner dimples
  ctx.strokeStyle = "rgba(74, 36, 28, 0.52)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(233, 326.2);
  ctx.quadraticCurveTo(256, 328.2, 279, 326.2);
  ctx.stroke();

  // Soft lower-lip highlight
  ctx.fillStyle = isFemale
    ? "rgba(255, 235, 230, 0.34)"
    : "rgba(255, 230, 215, 0.18)";
  ctx.beginPath();
  ctx.ellipse(256, 331.5, 9, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle shadow under lower lip
  const underLip = ctx.createRadialGradient(256, 342, 2, 256, 342, 16);
  underLip.addColorStop(0, "rgba(88, 50, 34, 0.25)");
  underLip.addColorStop(1, "rgba(88, 50, 34, 0)");
  ctx.fillStyle = underLip;
  ctx.beginPath();
  ctx.ellipse(256, 342, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 8. Layered Natural Mustache & Beard Hair Strokes (for bearded figures)
  if (s.beardDensity > 0) {
    const strands = Math.round(96 * s.beardDensity);
    for (let i = 0; i < strands; i++) {
      const t = i / (strands - 1);
      const x = 222 + t * 68;
      const centerDist = Math.abs(t - 0.5) * 2;
      const baseY = 313 + centerDist * 3.5;
      const sweep = (x < 256 ? -1 : 1) * (2.5 + centerDist * 6.5);
      ctx.strokeStyle =
        s.silverStreaks && i % 4 === 0 ? "#b8b4ae" : s.beard;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + sweep * 0.45, baseY + 6, x + sweep, baseY + 12 + (i % 4));
      ctx.stroke();
    }

    if (s.beardDensity >= 0.6) {
      const chinCount = Math.round(strands * 1.45);
      for (let i = 0; i < chinCount; i++) {
        const t = i / (chinCount - 1);
        const x = 214 + t * 84;
        const distFromCenter = Math.abs(x - 256) / 42;
        const startY = 340 + (1 - distFromCenter) * 4;
        const len = (1 - distFromCenter * 0.58) * 44 * s.beardDensity;
        ctx.strokeStyle =
          s.silverStreaks && i % 3 === 0 ? "#bebbb4" : s.beard;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.quadraticCurveTo(
          x + Math.sin(i * 0.7) * 2.2,
          startY + len * 0.55,
          x + Math.sin(i) * 3.0,
          startY + len
        );
        ctx.stroke();
      }
    }
  }

  return configureTexture(canvas, true);
}

/**
 * Generates an authentic Korean Taegeukgi flag texture (white field, red-over-blue Taegeuk, 4 trigrams).
 */
function createTaegeukgiTexture(): THREE.CanvasTexture {
  if (cachedTaegeukgi) return cachedTaegeukgi;
  const [canvas, ctx] = makeCanvas(512, 340);

  // Warm linen-white flag ground
  ctx.fillStyle = "#f7f4ec";
  ctx.fillRect(0, 0, 512, 340);

  // Subtle fabric ripples
  for (let x = 0; x < 512; x += 2) {
    const wave = Math.sin((x / 512) * Math.PI * 5);
    ctx.fillStyle =
      wave > 0
        ? `rgba(255,255,255,${wave * 0.08})`
        : `rgba(40,32,24,${-wave * 0.07})`;
    ctx.fillRect(x, 0, 2, 340);
  }

  const cx = 256;
  const cy = 170;
  const R = 76;

  // Classic rotated Taegeuk (red upper-left, blue lower-right)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.56);

  // Blue bottom semicircle
  ctx.fillStyle = "#184188";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Red top semicircle
  ctx.fillStyle = "#c92b30";
  ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();

  // Red left inner lobe
  ctx.fillStyle = "#c92b30";
  ctx.beginPath();
  ctx.arc(-R / 2, 0, R / 2, 0, Math.PI * 2);
  ctx.fill();

  // Blue right inner lobe
  ctx.fillStyle = "#184188";
  ctx.beginPath();
  ctx.arc(R / 2, 0, R / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Helper for the 4 trigrams (건, 곤, 감, 리)
  const drawTrigram = (
    angleRad: number,
    bars: [boolean, boolean, boolean] // true = solid, false = broken
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    ctx.fillStyle = "#1a191a";
    const startDist = R + 24;
    const barW = 72;
    const barH = 11;
    const gap = 17;
    bars.forEach((solid, idx) => {
      const y = -startDist - idx * gap;
      if (solid) {
        ctx.fillRect(-barW / 2, y - barH / 2, barW, barH);
      } else {
        ctx.fillRect(-barW / 2, y - barH / 2, barW * 0.45, barH);
        ctx.fillRect(barW * 0.05, y - barH / 2, barW * 0.45, barH);
      }
    });
    ctx.restore();
  };

  drawTrigram(-Math.PI * 0.31, [true, true, true]); // 건 (top-left)
  drawTrigram(Math.PI * 0.31, [false, true, false]); // 감 (top-right)
  drawTrigram(-Math.PI * 0.69, [true, false, true]); // 리 (bottom-left)
  drawTrigram(Math.PI * 0.69, [false, false, false]); // 곤 (bottom-right)

  cachedTaegeukgi = configureTexture(canvas, true);
  return cachedTaegeukgi;
}

/**
 * Generates finely pleated dark charcoal-black Korean Chima (치마) skirt fabric for Yu Gwan-sun.
 */
function createPleatedChimaTexture(): THREE.CanvasTexture {
  if (cachedChima) return cachedChima;
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#292b32");
  grad.addColorStop(0.55, "#1b1d23");
  grad.addColorStop(1, "#121318");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp fine vertical hanbok chima pleats (잔주름)
  for (let x = 0; x < 512; x++) {
    const p = Math.sin((x / 512) * Math.PI * 2 * 24);
    ctx.fillStyle =
      p > 0
        ? `rgba(210, 216, 232, ${p * 0.08})`
        : `rgba(0, 0, 0, ${-p * 0.26})`;
    ctx.fillRect(x, 0, 1, 512);
  }

  // Subtle woven cotton cross-grain
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  for (let y = 0; y < 512; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }

  cachedChima = configureTexture(canvas, true);
  return cachedChima;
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
    chimaMap: archetype === "yugwansun" ? createPleatedChimaTexture() : null,
    taegeukgiMap: archetype === "yugwansun" ? createTaegeukgiTexture() : null,
    emblemMap,
    hatMap: hat.map,
    hatBumpMap: hat.bumpMap,
  };

  bundleCache.set(archetype, bundle);
  return bundle;
}
