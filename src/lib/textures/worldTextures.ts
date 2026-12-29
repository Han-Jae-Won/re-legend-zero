import * as THREE from "three";

export interface WorldTextureBundle {
  graniteGround: THREE.CanvasTexture;
  graniteBump: THREE.CanvasTexture;
  granitePath: THREE.CanvasTexture;
  woodDeck: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  stoneWallBump: THREE.CanvasTexture;
  giwaRoof: THREE.CanvasTexture;
  giwaBump: THREE.CanvasTexture;
  dancheongEave: THREE.CanvasTexture;
  hanjiWindow: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
}

let cachedBundle: WorldTextureBundle | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function toTiledTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getWorldTextures(): WorldTextureBundle {
  if (cachedBundle) return cachedBundle;

  const rand = seededRand(1446);

  // 1. Natural Joseon Granite Courtyard Slabs (Color + Bump)
  const [gCol, gCtx] = makeCanvas(512, 512);
  const [gBmp, gBCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = "#e6e1d6";
  gCtx.fillRect(0, 0, 512, 512);
  gBCtx.fillStyle = "#c8c8c8";
  gBCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const rw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (rw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * rw + offset;
      const y = r * rh;
      const shade = 216 + Math.floor((rand() - 0.5) * 26);
      const warm = Math.floor((rand() - 0.4) * 10);
      gCtx.fillStyle = `rgb(${shade + warm}, ${shade - 2}, ${shade - 10})`;
      gCtx.fillRect(x + 2, y + 2, rw - 4, rh - 4);

      // Subtle weathered mottling inside each slab
      for (let m = 0; m < 18; m++) {
        const mx = x + 4 + rand() * (rw - 8);
        const my = y + 4 + rand() * (rh - 8);
        const mr = 2 + rand() * 8;
        gCtx.fillStyle =
          rand() > 0.5
            ? "rgba(95, 86, 74, 0.06)"
            : "rgba(255, 250, 240, 0.08)";
        gCtx.beginPath();
        gCtx.arc(mx, my, mr, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Mortar seams in diffuse and bump
      gCtx.strokeStyle = "rgba(82, 74, 65, 0.34)";
      gCtx.lineWidth = 3;
      gCtx.strokeRect(x + 1.5, y + 1.5, rw - 3, rh - 3);

      gBCtx.fillStyle = `rgb(${185 + Math.floor(rand() * 35)}, ${185 + Math.floor(rand() * 35)}, ${185 + Math.floor(rand() * 35)})`;
      gBCtx.fillRect(x + 3, y + 3, rw - 6, rh - 6);
      gBCtx.strokeStyle = "#404040";
      gBCtx.lineWidth = 4;
      gBCtx.strokeRect(x + 1.5, y + 1.5, rw - 3, rh - 3);
    }
  }
  // Fine granite grain speckles
  for (let i = 0; i < 2400; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    gCtx.fillStyle =
      rand() > 0.5 ? "rgba(60, 55, 48, 0.09)" : "rgba(255, 255, 255, 0.09)";
    gCtx.fillRect(px, py, 2, 2);
  }

  // 2. Royal Central Flagstone Path (Larger ceremonial granite blocks)
  const [pCol, pCtx] = makeCanvas(256, 512);
  pCtx.fillStyle = "#ece7dc";
  pCtx.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 3; c++) {
      const x = c * (256 / 3);
      const y = r * (512 / 10);
      const v = 224 + Math.floor((rand() - 0.5) * 18);
      pCtx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 8})`;
      pCtx.fillRect(x + 2, y + 2, 256 / 3 - 4, 512 / 10 - 4);
      pCtx.strokeStyle = "rgba(96, 86, 74, 0.3)";
      pCtx.lineWidth = 2.5;
      pCtx.strokeRect(x + 1.5, y + 1.5, 256 / 3 - 3, 512 / 10 - 3);
    }
  }

  // 3. Weathered Naval Timber Deck (Yi Sun-sin pier)
  const [wCol, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = "#967859";
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    const tone = 132 + Math.floor((rand() - 0.5) * 28);
    wCtx.fillStyle = `rgb(${tone + 18}, ${tone}, ${tone - 22})`;
    wCtx.fillRect(0, y + 1, 256, 30);
    // Wood grain streaks
    for (let s = 0; s < 14; s++) {
      wCtx.fillStyle = "rgba(48, 30, 16, 0.12)";
      wCtx.fillRect(0, y + 2 + rand() * 26, 256, 1.5);
    }
    wCtx.fillStyle = "rgba(28, 18, 10, 0.45)";
    wCtx.fillRect(0, y, 256, 2);
  }

  // 4. Dressed Korean Stone Fortress Wall (Color + Bump)
  const [swCol, swCtx] = makeCanvas(512, 256);
  const [swBmp, swBCtx] = makeCanvas(512, 256);
  swCtx.fillStyle = "#d8d1c4";
  swCtx.fillRect(0, 0, 512, 256);
  swBCtx.fillStyle = "#9a9a9a";
  swBCtx.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 6; r++) {
    const y = r * (256 / 6);
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c++) {
      const x = c * 64 + off;
      const shade = 200 + Math.floor((rand() - 0.5) * 32);
      swCtx.fillStyle = `rgb(${shade + 5}, ${shade}, ${shade - 8})`;
      swCtx.fillRect(x + 2, y + 2, 60, 256 / 6 - 4);
      swCtx.strokeStyle = "rgba(62, 56, 50, 0.42)";
      swCtx.lineWidth = 3;
      swCtx.strokeRect(x + 1.5, y + 1.5, 61, 256 / 6 - 3);

      swBCtx.fillStyle = `rgb(${195 + Math.floor(rand() * 40)},${195 + Math.floor(rand() * 40)},${195 + Math.floor(rand() * 40)})`;
      swBCtx.fillRect(x + 3, y + 3, 58, 256 / 6 - 6);
      swBCtx.strokeStyle = "#353535";
      swBCtx.lineWidth = 4;
      swBCtx.strokeRect(x + 1.5, y + 1.5, 61, 256 / 6 - 3);
    }
  }

  // 5. Traditional Fluted Korean Giwa Clay Roof Tiles (Color + Bump)
  const [grCol, grCtx] = makeCanvas(256, 256);
  const [grBmp, grBCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x += 16) {
    const grad = grCtx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, "#707882");
    grad.addColorStop(0.35, "#b0b8c2");
    grad.addColorStop(0.7, "#848c96");
    grad.addColorStop(1, "#525861");
    grCtx.fillStyle = grad;
    grCtx.fillRect(x, 0, 16, 256);

    const bGrad = grBCtx.createLinearGradient(x, 0, x + 16, 0);
    bGrad.addColorStop(0, "#404040");
    bGrad.addColorStop(0.4, "#f0f0f0");
    bGrad.addColorStop(1, "#353535");
    grBCtx.fillStyle = bGrad;
    grBCtx.fillRect(x, 0, 16, 256);
  }
  for (let y = 0; y < 256; y += 24) {
    grCtx.fillStyle = "rgba(20, 24, 28, 0.32)";
    grCtx.fillRect(0, y, 256, 2.5);
    grBCtx.fillStyle = "#222222";
    grBCtx.fillRect(0, y, 256, 3);
  }

  // 6. Traditional Korean Dancheong Eave Painting Pattern
  const [dcCol, dcCtx] = makeCanvas(256, 64);
  dcCtx.fillStyle = "#266355";
  dcCtx.fillRect(0, 0, 256, 64);
  dcCtx.fillStyle = "#a82d24";
  dcCtx.fillRect(0, 44, 256, 20);
  dcCtx.fillStyle = "#e6be68";
  dcCtx.fillRect(0, 40, 256, 4);
  for (let x = 16; x < 256; x += 32) {
    dcCtx.fillStyle = "#d94c3d";
    dcCtx.beginPath();
    dcCtx.arc(x, 22, 11, 0, Math.PI * 2);
    dcCtx.fill();
    dcCtx.strokeStyle = "#f4e6c2";
    dcCtx.lineWidth = 2;
    dcCtx.stroke();
    dcCtx.fillStyle = "#24548a";
    dcCtx.beginPath();
    dcCtx.arc(x, 22, 5, 0, Math.PI * 2);
    dcCtx.fill();
  }

  // 7. Traditional Hanji Lattice Window (살창)
  const [hwCol, hwCtx] = makeCanvas(128, 128);
  const hwGrad = hwCtx.createLinearGradient(0, 0, 0, 128);
  hwGrad.addColorStop(0, "#fff2cf");
  hwGrad.addColorStop(1, "#f2cf8d");
  hwCtx.fillStyle = hwGrad;
  hwCtx.fillRect(0, 0, 128, 128);
  hwCtx.strokeStyle = "#5c3921";
  hwCtx.lineWidth = 4;
  hwCtx.strokeRect(2, 2, 124, 124);
  hwCtx.lineWidth = 2.5;
  for (let i = 1; i < 4; i++) {
    hwCtx.beginPath();
    hwCtx.moveTo(i * 32, 0);
    hwCtx.lineTo(i * 32, 128);
    hwCtx.stroke();
    hwCtx.beginPath();
    hwCtx.moveTo(0, i * 32);
    hwCtx.lineTo(128, i * 32);
    hwCtx.stroke();
  }

  // 8. Shimmering Water Ripple Bump Texture
  const [wrBmp, wrCtx] = makeCanvas(256, 256);
  wrCtx.fillStyle = "#808080";
  wrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 18 + rand() * 34;
    const h = 4 + rand() * 7;
    const g = wrCtx.createRadialGradient(x, y, 1, x, y, w * 0.6);
    g.addColorStop(0, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(128,128,128,0)");
    wrCtx.fillStyle = g;
    wrCtx.beginPath();
    wrCtx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    wrCtx.fill();
  }

  // 9. Soft Radial Contact Shadow Disc for Grounding Characters & Trees
  const [csCol, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  csGrad.addColorStop(0, "rgba(12, 9, 7, 0.56)");
  csGrad.addColorStop(0.55, "rgba(12, 9, 7, 0.28)");
  csGrad.addColorStop(1, "rgba(12, 9, 7, 0)");
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);

  // 10. Natural Korean Pine Bark Texture
  const [bkCol, bkCtx] = makeCanvas(128, 256);
  bkCtx.fillStyle = "#5c3e2c";
  bkCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 128;
    const y = rand() * 256;
    bkCtx.fillStyle = rand() > 0.5 ? "rgba(32, 18, 10, 0.35)" : "rgba(124, 86, 58, 0.25)";
    bkCtx.fillRect(x, y, 4 + rand() * 8, 16 + rand() * 30);
  }

  const csTex = new THREE.CanvasTexture(csCol);
  csTex.colorSpace = THREE.SRGBColorSpace;

  cachedBundle = {
    graniteGround: toTiledTexture(gCol, 18, 18, true),
    graniteBump: toTiledTexture(gBmp, 18, 18, false),
    granitePath: toTiledTexture(pCol, 2, 10, true),
    woodDeck: toTiledTexture(wCol, 3, 14, true),
    stoneWall: toTiledTexture(swCol, 10, 2, true),
    stoneWallBump: toTiledTexture(swBmp, 10, 2, false),
    giwaRoof: toTiledTexture(grCol, 10, 4, true),
    giwaBump: toTiledTexture(grBmp, 10, 4, false),
    dancheongEave: toTiledTexture(dcCol, 6, 1, true),
    hanjiWindow: toTiledTexture(hwCol, 1, 1, true),
    waterRipple: toTiledTexture(wrBmp, 14, 14, false),
    contactShadow: csTex,
    bark: toTiledTexture(bkCol, 2, 3, true),
  };

  return cachedBundle;
}
