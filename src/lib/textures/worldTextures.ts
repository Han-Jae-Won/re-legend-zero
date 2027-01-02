import * as THREE from "three";

export interface WorldTextureBundle {
  graniteGround: THREE.CanvasTexture;
  graniteBump: THREE.CanvasTexture;
  courtyardSand: THREE.CanvasTexture;
  courtyardSandBump: THREE.CanvasTexture;
  granitePath: THREE.CanvasTexture;
  granitePathBump: THREE.CanvasTexture;
  granitePathRoughness: THREE.CanvasTexture;
  terraceDeck: THREE.CanvasTexture;
  terraceDeckBump: THREE.CanvasTexture;
  carvedGranite: THREE.CanvasTexture;
  carvedGraniteBump: THREE.CanvasTexture;
  lacqueredWood: THREE.CanvasTexture;
  lacqueredWoodBump: THREE.CanvasTexture;
  hanokPlaster: THREE.CanvasTexture;
  hanokPlasterBump: THREE.CanvasTexture;
  woodDeck: THREE.CanvasTexture;
  woodDeckBump: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  stoneWallBump: THREE.CanvasTexture;
  giwaRoof: THREE.CanvasTexture;
  giwaBump: THREE.CanvasTexture;
  dancheongEave: THREE.CanvasTexture;
  hanjiWindow: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  foliageLeaf: THREE.CanvasTexture;
  willowFrond: THREE.CanvasTexture;
  taegeukgiFlag: THREE.CanvasTexture;
  silkBanner: THREE.CanvasTexture;
  royalStandardRed: THREE.CanvasTexture;
  royalStandardGold: THREE.CanvasTexture;
  royalStandardWhite: THREE.CanvasTexture;
  palacePlaque: THREE.CanvasTexture;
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
  tex.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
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

  // 1. Natural Joseon Granite Courtyard Slabs (Color + High-Contrast Bump)
  const [gCol, gCtx] = makeCanvas(512, 512);
  const [gBmp, gBCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = "#dfd9cc";
  gCtx.fillRect(0, 0, 512, 512);
  gBCtx.fillStyle = "#bdbdbd";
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
      const shade = 214 + Math.floor((rand() - 0.5) * 32);
      const warm = Math.floor((rand() - 0.42) * 12);
      gCtx.fillStyle = `rgb(${shade + warm}, ${shade - 2}, ${shade - 10})`;
      gCtx.fillRect(x + 2, y + 2, rw - 4, rh - 4);

      // Subtle bevel edge highlight along top/left of each stone slab
      gCtx.fillStyle = "rgba(255, 250, 238, 0.18)";
      gCtx.fillRect(x + 3, y + 3, rw - 6, 2.5);
      gCtx.fillRect(x + 3, y + 3, 2.5, rh - 6);

      // Weathered stone mineral blotches inside each slab
      for (let m = 0; m < 22; m++) {
        const mx = x + 4 + rand() * (rw - 8);
        const my = y + 4 + rand() * (rh - 8);
        const mr = 2 + rand() * 9;
        gCtx.fillStyle =
          rand() > 0.48
            ? "rgba(86, 78, 66, 0.085)"
            : "rgba(255, 250, 240, 0.095)";
        gCtx.beginPath();
        gCtx.arc(mx, my, mr, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Deep mortar seams with subtle earthy shadow
      gCtx.strokeStyle = "rgba(68, 60, 50, 0.42)";
      gCtx.lineWidth = 3.4;
      gCtx.strokeRect(x + 1.5, y + 1.5, rw - 3, rh - 3);

      const bv = 180 + Math.floor(rand() * 44);
      gBCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      gBCtx.fillRect(x + 3, y + 3, rw - 6, rh - 6);
      gBCtx.strokeStyle = "#323232";
      gBCtx.lineWidth = 4.5;
      gBCtx.strokeRect(x + 1.5, y + 1.5, rw - 3, rh - 3);
    }
  }
  // Crisp granite mica & quartz mineral grain speckles
  for (let i = 0; i < 3600; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const dark = rand() > 0.45;
    gCtx.fillStyle = dark
      ? "rgba(48, 43, 38, 0.12)"
      : "rgba(255, 255, 252, 0.11)";
    gCtx.fillRect(px, py, 1.8, 1.8);
    gBCtx.fillStyle = dark
      ? "rgba(90, 90, 90, 0.25)"
      : "rgba(240, 240, 240, 0.25)";
    gBCtx.fillRect(px, py, 2, 2);
  }

  // 2. Photorealistic Weathered Royal Flagstone Path (어도 박석 — Color + Bump + Specular Roughness)
  const [pCol, pCtx] = makeCanvas(512, 512);
  const [pBmp, pBCtx] = makeCanvas(512, 512);
  const [pRgh, pRCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = "#cfc5b2";
  pCtx.fillRect(0, 0, 512, 512);
  pBCtx.fillStyle = "#3a3a3a";
  pBCtx.fillRect(0, 0, 512, 512);
  pRCtx.fillStyle = "#ececec";
  pRCtx.fillRect(0, 0, 512, 512);

  const pRows = 8;
  const pCols = 4;
  const pw = 512 / pCols;
  const ph = 512 / pRows;
  for (let r = 0; r < pRows; r++) {
    const rowOff = (r % 2) * (pw * 0.42);
    for (let c = -1; c <= pCols; c++) {
      const x = c * pw + rowOff;
      const y = r * ph;
      const w = pw - 4;
      const h = ph - 4;
      const base = 186 + Math.floor((rand() - 0.5) * 44);
      const warm = Math.floor((rand() - 0.35) * 18);
      pCtx.fillStyle = `rgb(${base + warm + 6}, ${base + warm * 0.4}, ${base - 8})`;
      pCtx.fillRect(x + 2, y + 2, w, h);

      // Sun-worn smooth stone center reflection patch (lower roughness = gleaming morning highlight!)
      const sheen = 112 + Math.floor(rand() * 48);
      pRCtx.fillStyle = `rgb(${sheen}, ${sheen}, ${sheen})`;
      pRCtx.fillRect(x + 5, y + 5, w - 6, h - 6);

      // Raised uneven stone height per slab
      const bh = 165 + Math.floor(rand() * 64);
      pBCtx.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
      pBCtx.fillRect(x + 3, y + 3, w - 2, h - 2);

      // Chiseled sunlit top-left bevel & dark recessed bottom-right edge
      pCtx.fillStyle = "rgba(255, 250, 236, 0.24)";
      pCtx.fillRect(x + 3, y + 3, w - 4, 2.5);
      pCtx.fillRect(x + 3, y + 3, 2.5, h - 4);
      pCtx.fillStyle = "rgba(42, 34, 26, 0.24)";
      pCtx.fillRect(x + 3, y + h - 1, w - 2, 2.5);

      // Weathered stone stain blotches & faint earthy dust
      for (let m = 0; m < 16; m++) {
        const mx = x + 6 + rand() * (w - 12);
        const my = y + 6 + rand() * (h - 12);
        const mr = 4 + rand() * 14;
        const g = pCtx.createRadialGradient(mx, my, 1, mx, my, mr);
        g.addColorStop(
          0,
          rand() > 0.45 ? "rgba(74, 62, 48, 0.14)" : "rgba(248, 240, 224, 0.15)"
        );
        g.addColorStop(1, "rgba(0,0,0,0)");
        pCtx.fillStyle = g;
        pCtx.beginPath();
        pCtx.arc(mx, my, mr, 0, Math.PI * 2);
        pCtx.fill();
      }

      // Deep dark earthy mortar joints (with subtle moss/sand tint)
      pCtx.strokeStyle = "rgba(52, 44, 34, 0.68)";
      pCtx.lineWidth = 4.5;
      pCtx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
      pBCtx.strokeStyle = "#181818";
      pBCtx.lineWidth = 5.5;
      pBCtx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
      pRCtx.strokeStyle = "#ffffff";
      pRCtx.lineWidth = 6.0;
      pRCtx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
    }
  }
  // Fine granite mineral grain & quartz glint
  for (let i = 0; i < 4200; i++) {
    const gx = rand() * 512;
    const gy = rand() * 512;
    const dark = rand() > 0.48;
    pCtx.fillStyle = dark ? "rgba(44, 38, 30, 0.15)" : "rgba(255, 250, 240, 0.14)";
    pCtx.fillRect(gx, gy, 1.8, 1.8);
    pBCtx.fillStyle = dark ? "rgba(60, 60, 60, 0.3)" : "rgba(235, 235, 235, 0.3)";
    pBCtx.fillRect(gx, gy, 2, 2);
  }

  // 2B. Warm Sunlit Palace Courtyard Earth / Masato Sand (마사토 마당)
  const [sandCol, sandCtx] = makeCanvas(512, 512);
  const [sandBmp, sandBCtx] = makeCanvas(512, 512);
  sandCtx.fillStyle = "#c8b596";
  sandCtx.fillRect(0, 0, 512, 512);
  sandBCtx.fillStyle = "#888888";
  sandBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const sx = rand() * 512;
    const sy = rand() * 512;
    const sr = 14 + rand() * 44;
    const g = sandCtx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    g.addColorStop(
      0,
      rand() > 0.46 ? "rgba(148, 122, 88, 0.15)" : "rgba(244, 232, 206, 0.16)"
    );
    g.addColorStop(1, "rgba(0,0,0,0)");
    sandCtx.fillStyle = g;
    sandCtx.beginPath();
    sandCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    sandCtx.fill();

    const bg = sandBCtx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    bg.addColorStop(0, rand() > 0.5 ? "rgba(180,180,180,0.22)" : "rgba(92,92,92,0.22)");
    bg.addColorStop(1, "rgba(136,136,136,0)");
    sandBCtx.fillStyle = bg;
    sandBCtx.beginPath();
    sandBCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    sandBCtx.fill();
  }
  for (let i = 0; i < 5500; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const dark = rand() > 0.5;
    sandCtx.fillStyle = dark ? "rgba(86, 68, 46, 0.16)" : "rgba(252, 242, 222, 0.15)";
    sandCtx.fillRect(px, py, 1.8, 1.8);
    sandBCtx.fillStyle = dark ? "#585858" : "#c8c8c8";
    sandBCtx.fillRect(px, py, 1.8, 1.8);
  }

  // 3. Carved Korean Granite Stone (Balustrades, Stairs, Lanterns, Rank Stones, Stele)
  const [cgCol, cgCtx] = makeCanvas(256, 256);
  const [cgBmp, cgBCtx] = makeCanvas(256, 256);
  cgCtx.fillStyle = "#e3ddd1";
  cgCtx.fillRect(0, 0, 256, 256);
  cgBCtx.fillStyle = "#969696";
  cgBCtx.fillRect(0, 0, 256, 256);

  // Subtle hand-dressed chisel lines & natural stone mottling
  for (let m = 0; m < 80; m++) {
    const mx = rand() * 256;
    const my = rand() * 256;
    const mr = 8 + rand() * 24;
    const g = cgCtx.createRadialGradient(mx, my, 1, mx, my, mr);
    g.addColorStop(
      0,
      rand() > 0.5 ? "rgba(110, 100, 88, 0.11)" : "rgba(255, 250, 240, 0.12)"
    );
    g.addColorStop(1, "rgba(0,0,0,0)");
    cgCtx.fillStyle = g;
    cgCtx.beginPath();
    cgCtx.arc(mx, my, mr, 0, Math.PI * 2);
    cgCtx.fill();
  }
  for (let y = 0; y < 256; y += 6) {
    cgCtx.fillStyle =
      y % 12 === 0 ? "rgba(76, 68, 58, 0.065)" : "rgba(255, 250, 240, 0.065)";
    cgCtx.fillRect(0, y, 256, 2);
    cgBCtx.fillStyle = y % 12 === 0 ? "#7a7a7a" : "#b8b8b8";
    cgBCtx.fillRect(0, y, 256, 2);
  }
  // Dense authentic Korean granite biotite/quartz crystal speckles
  for (let i = 0; i < 3200; i++) {
    const px = rand() * 256;
    const py = rand() * 256;
    const r = rand();
    cgCtx.fillStyle =
      r < 0.45
        ? "rgba(42, 38, 35, 0.18)"
        : r < 0.8
          ? "rgba(255, 255, 250, 0.18)"
          : "rgba(148, 128, 104, 0.14)";
    cgCtx.fillRect(px, py, 1.6, 1.6);
    cgBCtx.fillStyle = r < 0.5 ? "#5a5a5a" : "#d8d8d8";
    cgBCtx.fillRect(px, py, 1.8, 1.8);
  }
  // Subtle ashlar stone block joints
  cgCtx.strokeStyle = "rgba(74, 66, 56, 0.24)";
  cgCtx.lineWidth = 2;
  cgCtx.strokeRect(1, 1, 254, 126);
  cgCtx.strokeRect(1, 129, 254, 126);
  cgBCtx.strokeStyle = "#3a3a3a";
  cgBCtx.lineWidth = 3;
  cgBCtx.strokeRect(1, 1, 254, 126);
  cgBCtx.strokeRect(1, 129, 254, 126);

  // 4. Korean Lacquered Timber Wood Grain (Neutral warm map tinted by theme.pillarColor)
  const [lwCol, lwCtx] = makeCanvas(256, 256);
  const [lwBmp, lwBCtx] = makeCanvas(256, 256);
  lwCtx.fillStyle = "#e2dcd4";
  lwCtx.fillRect(0, 0, 256, 256);
  lwBCtx.fillStyle = "#888888";
  lwBCtx.fillRect(0, 0, 256, 256);

  // Vertical pine timber grain bands & subtle natural fissures
  for (let x = 0; x < 256; x++) {
    const wave =
      Math.sin((x / 256) * Math.PI * 14) * 0.5 +
      Math.sin((x / 256) * Math.PI * 34 + 1.2) * 0.3 +
      Math.cos((x / 256) * Math.PI * 6) * 0.2;
    const tone = Math.round(226 + wave * 24);
    lwCtx.fillStyle = `rgb(${tone}, ${Math.max(0, tone - 4)}, ${Math.max(0, tone - 8)})`;
    lwCtx.fillRect(x, 0, 1, 256);

    const bTone = Math.round(132 + wave * 42);
    lwBCtx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`;
    lwBCtx.fillRect(x, 0, 1, 256);
  }
  for (let s = 0; s < 160; s++) {
    const sx = rand() * 256;
    const sy = rand() * 256;
    const sh = 24 + rand() * 76;
    lwCtx.fillStyle =
      rand() > 0.35 ? "rgba(42, 22, 14, 0.14)" : "rgba(255, 246, 232, 0.1)";
    lwCtx.fillRect(sx, sy, 1.5, sh);
    lwBCtx.fillStyle = rand() > 0.35 ? "#4c4c4c" : "#c8c8c8";
    lwBCtx.fillRect(sx, sy, 1.8, sh);
  }
  // Subtle aged lacquer base weathering band
  const baseWear = lwCtx.createLinearGradient(0, 215, 0, 256);
  baseWear.addColorStop(0, "rgba(32, 18, 12, 0)");
  baseWear.addColorStop(1, "rgba(32, 18, 12, 0.24)");
  lwCtx.fillStyle = baseWear;
  lwCtx.fillRect(0, 215, 256, 41);

  // 5. Traditional Korean Hanok Lime-Clay Plaster Wall (회벽)
  const [hpCol, hpCtx] = makeCanvas(256, 256);
  const [hpBmp, hpBCtx] = makeCanvas(256, 256);
  hpCtx.fillStyle = "#f2e8d6";
  hpCtx.fillRect(0, 0, 256, 256);
  hpBCtx.fillStyle = "#909090";
  hpBCtx.fillRect(0, 0, 256, 256);

  // Soft trowel sweeps & subtle lime mottling
  for (let i = 0; i < 110; i++) {
    const mx = rand() * 256;
    const my = rand() * 256;
    const mr = 14 + rand() * 34;
    const g = hpCtx.createRadialGradient(mx, my, 2, mx, my, mr);
    g.addColorStop(
      0,
      rand() > 0.5 ? "rgba(166, 146, 118, 0.12)" : "rgba(255, 252, 242, 0.14)"
    );
    g.addColorStop(1, "rgba(0,0,0,0)");
    hpCtx.fillStyle = g;
    hpCtx.beginPath();
    hpCtx.arc(mx, my, mr, 0, Math.PI * 2);
    hpCtx.fill();

    const bg = hpBCtx.createRadialGradient(mx, my, 2, mx, my, mr);
    bg.addColorStop(0, rand() > 0.5 ? "rgba(185,185,185,0.28)" : "rgba(105,105,105,0.28)");
    bg.addColorStop(1, "rgba(144,144,144,0)");
    hpBCtx.fillStyle = bg;
    hpBCtx.beginPath();
    hpBCtx.arc(mx, my, mr, 0, Math.PI * 2);
    hpBCtx.fill();
  }
  // Fine plaster sand/straw flecks
  for (let i = 0; i < 1100; i++) {
    hpCtx.fillStyle =
      rand() > 0.5 ? "rgba(128, 108, 82, 0.13)" : "rgba(255, 250, 238, 0.12)";
    hpCtx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 3, 1.2);
  }
  // Timber panel frame dividers
  hpCtx.strokeStyle = "rgba(86, 56, 38, 0.28)";
  hpCtx.lineWidth = 4;
  hpCtx.strokeRect(2, 2, 252, 252);

  // 6. Weathered Naval Timber Deck (Yi Sun-sin pier & verandahs)
  const [wCol, wCtx] = makeCanvas(256, 256);
  const [wBmp, wBCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = "#967859";
  wCtx.fillRect(0, 0, 256, 256);
  wBCtx.fillStyle = "#989898";
  wBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    const tone = 134 + Math.floor((rand() - 0.5) * 30);
    wCtx.fillStyle = `rgb(${tone + 18}, ${tone}, ${tone - 22})`;
    wCtx.fillRect(0, y + 1, 256, 30);
    for (let s = 0; s < 18; s++) {
      const sy = y + 2 + rand() * 26;
      wCtx.fillStyle = "rgba(44, 26, 12, 0.14)";
      wCtx.fillRect(0, sy, 256, 1.5);
      wBCtx.fillStyle = "#707070";
      wBCtx.fillRect(0, sy, 256, 1.4);
    }
    wCtx.fillStyle = "rgba(24, 14, 8, 0.52)";
    wCtx.fillRect(0, y, 256, 2.2);
    wBCtx.fillStyle = "#262626";
    wBCtx.fillRect(0, y, 256, 3);
  }

  // 7. Dressed Korean Stone Fortress Wall (Color + Deep Bump)
  const [swCol, swCtx] = makeCanvas(512, 256);
  const [swBmp, swBCtx] = makeCanvas(512, 256);
  swCtx.fillStyle = "#d5cebf";
  swCtx.fillRect(0, 0, 512, 256);
  swBCtx.fillStyle = "#949494";
  swBCtx.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 6; r++) {
    const y = r * (256 / 6);
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c++) {
      const x = c * 64 + off;
      const shade = 198 + Math.floor((rand() - 0.5) * 38);
      swCtx.fillStyle = `rgb(${shade + 6}, ${shade}, ${shade - 9})`;
      swCtx.fillRect(x + 2, y + 2, 60, 256 / 6 - 4);
      // Top bevel highlight
      swCtx.fillStyle = "rgba(255, 250, 238, 0.18)";
      swCtx.fillRect(x + 3, y + 3, 58, 2);
      swCtx.strokeStyle = "rgba(54, 48, 42, 0.48)";
      swCtx.lineWidth = 3.2;
      swCtx.strokeRect(x + 1.5, y + 1.5, 61, 256 / 6 - 3);

      const bv = 190 + Math.floor(rand() * 44);
      swBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      swBCtx.fillRect(x + 3, y + 3, 58, 256 / 6 - 6);
      swBCtx.strokeStyle = "#2a2a2a";
      swBCtx.lineWidth = 4.2;
      swBCtx.strokeRect(x + 1.5, y + 1.5, 61, 256 / 6 - 3);
    }
  }
  for (let i = 0; i < 2200; i++) {
    swCtx.fillStyle =
      rand() > 0.5 ? "rgba(44, 38, 34, 0.13)" : "rgba(255, 252, 245, 0.11)";
    swCtx.fillRect(rand() * 512, rand() * 256, 1.8, 1.8);
  }

  // 8. Traditional Fluted Korean Giwa Clay Roof Tiles (Color + Deep Bump)
  const [grCol, grCtx] = makeCanvas(256, 256);
  const [grBmp, grBCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x += 16) {
    const grad = grCtx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, "#68707a");
    grad.addColorStop(0.35, "#b6bec8");
    grad.addColorStop(0.7, "#828a94");
    grad.addColorStop(1, "#4c525b");
    grCtx.fillStyle = grad;
    grCtx.fillRect(x, 0, 16, 256);

    const bGrad = grBCtx.createLinearGradient(x, 0, x + 16, 0);
    bGrad.addColorStop(0, "#383838");
    bGrad.addColorStop(0.4, "#f5f5f5");
    bGrad.addColorStop(1, "#303030");
    grBCtx.fillStyle = bGrad;
    grBCtx.fillRect(x, 0, 16, 256);
  }
  for (let y = 0; y < 256; y += 24) {
    grCtx.fillStyle = "rgba(18, 22, 26, 0.36)";
    grCtx.fillRect(0, y, 256, 2.5);
    grBCtx.fillStyle = "#202020";
    grBCtx.fillRect(0, y, 256, 3);
  }

  // 9. Traditional Korean Dancheong Eave Painting Pattern
  const [dcCol, dcCtx] = makeCanvas(256, 64);
  dcCtx.fillStyle = "#246354";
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

  // 10. Traditional Hanji Lattice Window (살창)
  const [hwCol, hwCtx] = makeCanvas(128, 128);
  const hwGrad = hwCtx.createLinearGradient(0, 0, 0, 128);
  hwGrad.addColorStop(0, "#fff4d4");
  hwGrad.addColorStop(1, "#f0cb84");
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

  // 11. Shimmering Water Ripple Bump Texture
  const [wrBmp, wrCtx] = makeCanvas(256, 256);
  wrCtx.fillStyle = "#808080";
  wrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 18 + rand() * 34;
    const h = 4 + rand() * 7;
    const g = wrCtx.createRadialGradient(x, y, 1, x, y, w * 0.6);
    g.addColorStop(0, "rgba(255,255,255,0.48)");
    g.addColorStop(1, "rgba(128,128,128,0)");
    wrCtx.fillStyle = g;
    wrCtx.beginPath();
    wrCtx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    wrCtx.fill();
  }

  // 12. Soft Radial Contact Shadow Disc
  const [csCol, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  csGrad.addColorStop(0, "rgba(12, 9, 7, 0.56)");
  csGrad.addColorStop(0.55, "rgba(12, 9, 7, 0.28)");
  csGrad.addColorStop(1, "rgba(12, 9, 7, 0)");
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);

  // 13. Natural Korean Pine Bark Texture
  const [bkCol, bkCtx] = makeCanvas(128, 256);
  bkCtx.fillStyle = "#5c3e2c";
  bkCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 110; i++) {
    const x = rand() * 128;
    const y = rand() * 256;
    bkCtx.fillStyle =
      rand() > 0.5 ? "rgba(28, 16, 8, 0.38)" : "rgba(130, 90, 62, 0.28)";
    bkCtx.fillRect(x, y, 4 + rand() * 8, 16 + rand() * 32);
  }

  // 14. Authentic 4-Trigram Taegeukgi Flag Texture for Courtyard Poles & Monument
  const [tgCol, tgCtx] = makeCanvas(512, 340);
  tgCtx.fillStyle = "#f7f4ec";
  tgCtx.fillRect(0, 0, 512, 340);
  for (let x = 0; x < 512; x += 2) {
    const wave = Math.sin((x / 512) * Math.PI * 5);
    tgCtx.fillStyle =
      wave > 0
        ? `rgba(255,255,255,${wave * 0.08})`
        : `rgba(40,32,24,${-wave * 0.07})`;
    tgCtx.fillRect(x, 0, 2, 340);
  }
  const cx = 256;
  const cy = 170;
  const R = 74;
  tgCtx.save();
  tgCtx.translate(cx, cy);
  tgCtx.rotate(-0.56);
  tgCtx.fillStyle = "#184188";
  tgCtx.beginPath();
  tgCtx.arc(0, 0, R, 0, Math.PI);
  tgCtx.closePath();
  tgCtx.fill();
  tgCtx.fillStyle = "#c92b30";
  tgCtx.beginPath();
  tgCtx.arc(0, 0, R, Math.PI, Math.PI * 2);
  tgCtx.closePath();
  tgCtx.fill();
  tgCtx.fillStyle = "#c92b30";
  tgCtx.beginPath();
  tgCtx.arc(-R / 2, 0, R / 2, 0, Math.PI * 2);
  tgCtx.fill();
  tgCtx.fillStyle = "#184188";
  tgCtx.beginPath();
  tgCtx.arc(R / 2, 0, R / 2, 0, Math.PI * 2);
  tgCtx.fill();
  tgCtx.restore();

  const drawTrigram = (angleRad: number, bars: [boolean, boolean, boolean]) => {
    tgCtx.save();
    tgCtx.translate(cx, cy);
    tgCtx.rotate(angleRad);
    tgCtx.fillStyle = "#1a191a";
    const startDist = R + 22;
    const barW = 70;
    const barH = 11;
    const gap = 16;
    bars.forEach((solid, idx) => {
      const y = -startDist - idx * gap;
      if (solid) {
        tgCtx.fillRect(-barW / 2, y - barH / 2, barW, barH);
      } else {
        tgCtx.fillRect(-barW / 2, y - barH / 2, barW * 0.45, barH);
        tgCtx.fillRect(barW * 0.05, y - barH / 2, barW * 0.45, barH);
      }
    });
    tgCtx.restore();
  };
  drawTrigram(-Math.PI * 0.31, [true, true, true]);
  drawTrigram(Math.PI * 0.31, [false, true, false]);
  drawTrigram(-Math.PI * 0.69, [true, false, true]);
  drawTrigram(Math.PI * 0.69, [false, false, false]);

  // 15. Woven Royal Silk Banner Texture (Neutral white-gold so color tinting shines)
  const [sbCol, sbCtx] = makeCanvas(256, 256);
  sbCtx.fillStyle = "#f2eee6";
  sbCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x++) {
    const fold = Math.sin((x / 256) * Math.PI * 6) * 16;
    sbCtx.fillStyle =
      fold > 0
        ? `rgba(255,255,255,${(fold / 255) * 0.45})`
        : `rgba(0,0,0,${(-fold / 255) * 0.45})`;
    sbCtx.fillRect(x, 0, 1, 256);
  }
  sbCtx.strokeStyle = "rgba(242, 206, 118, 0.72)";
  sbCtx.lineWidth = 10;
  sbCtx.strokeRect(12, 12, 232, 232);

  // 16. Alpha-Masked Organic Sunlit Foliage Leaf Cluster (replaces blocky green spheres!)
  const [flCol, flCtx] = makeCanvas(256, 256);
  flCtx.clearRect(0, 0, 256, 256);
  // Subtle dark woody twig skeleton
  flCtx.strokeStyle = "rgba(62, 46, 30, 0.72)";
  flCtx.lineWidth = 4;
  flCtx.beginPath();
  flCtx.moveTo(128, 245);
  flCtx.quadraticCurveTo(120, 165, 132, 92);
  flCtx.moveTo(126, 175);
  flCtx.quadraticCurveTo(78, 140, 44, 108);
  flCtx.moveTo(128, 155);
  flCtx.quadraticCurveTo(176, 128, 212, 96);
  flCtx.stroke();
  // Dense organic overlapping pointed leaves (neutral bright green-white so theme.treeLeaf tints cleanly)
  for (let i = 0; i < 165; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 0.62) * 102;
    const lx = 128 + Math.cos(angle) * dist;
    const ly = 122 + Math.sin(angle) * dist * 0.92;
    const rot = rand() * Math.PI * 2;
    const len = 12 + rand() * 14;
    const wid = 5 + rand() * 6;
    const shade = 185 + Math.floor(rand() * 68);
    const warm = Math.floor(rand() * 24);
    flCtx.save();
    flCtx.translate(lx, ly);
    flCtx.rotate(rot);
    flCtx.fillStyle = `rgb(${Math.min(255, shade + warm - 10)}, ${Math.min(255, shade + 10)}, ${Math.max(120, shade - 22)})`;
    flCtx.beginPath();
    flCtx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    flCtx.fill();
    flCtx.restore();
  }

  // 17. Alpha-Masked Cascading Weeping Willow Fronds (수양버들)
  const [wfCol, wfCtx] = makeCanvas(256, 512);
  wfCtx.clearRect(0, 0, 256, 512);
  for (let s = 0; s < 9; s++) {
    const sx = 24 + s * 26 + (rand() - 0.5) * 10;
    const len = 340 + rand() * 155;
    wfCtx.strokeStyle = "rgba(88, 102, 54, 0.8)";
    wfCtx.lineWidth = 2.2;
    wfCtx.beginPath();
    wfCtx.moveTo(sx, 0);
    wfCtx.quadraticCurveTo(sx + (rand() - 0.5) * 24, len * 0.5, sx + (rand() - 0.5) * 18, len);
    wfCtx.stroke();
    for (let y = 14; y < len; y += 11) {
      const side = (Math.floor(y / 11) % 2 === 0 ? 1 : -1);
      const shade = 188 + Math.floor(rand() * 62);
      wfCtx.save();
      wfCtx.translate(sx + side * 6, y);
      wfCtx.rotate(side * 0.55);
      wfCtx.fillStyle = `rgb(${shade - 6}, ${Math.min(255, shade + 16)}, ${shade - 38})`;
      wfCtx.beginPath();
      wfCtx.ellipse(0, 0, 11, 3.2, 0, 0, Math.PI * 2);
      wfCtx.fill();
      wfCtx.restore();
    }
  }

  // 18. Ornate Joseon Ceremonial Royal Standards (의장기 — Red/Indigo, Imperial Gold, White Guard)
  const makeRoyalStandard = (
    bgTop: string,
    bgBot: string,
    borderCol: string,
    accentCol: string,
    glyph: string
  ) => {
    const [c, ctx] = makeCanvas(256, 384);
    const g = ctx.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, bgTop);
    g.addColorStop(1, bgBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 384);
    // Silk weave vertical drape shading
    for (let x = 0; x < 256; x += 2) {
      const wave = Math.sin((x / 256) * Math.PI * 5);
      ctx.fillStyle =
        wave > 0
          ? `rgba(255,255,255,${wave * 0.11})`
          : `rgba(10,6,4,${-wave * 0.14})`;
      ctx.fillRect(x, 0, 2, 384);
    }
    // Ornate flame/cloud double border
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 236, 364);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(24, 24, 208, 336);
    // Central sacred medallion (dragon/phoenix/sun aura)
    ctx.beginPath();
    ctx.arc(128, 178, 66, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(18, 12, 8, 0.28)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = accentCol;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 178, 52, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = borderCol;
    ctx.stroke();
    // Stylized calligraphy/seal emblem
    ctx.fillStyle = accentCol;
    ctx.font = "900 72px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 128, 182);
    // Bottom fringe stripes
    for (let x = 18; x < 238; x += 18) {
      ctx.fillStyle = accentCol;
      ctx.fillRect(x, 358, 9, 24);
    }
    return toTiledTexture(c, 1, 1, true);
  };

  const royalStandardRed = makeRoyalStandard("#9d2420", "#691412", "#26466d", "#f0c96e", "龍");
  const royalStandardGold = makeRoyalStandard("#d8a83e", "#a47420", "#8e221d", "#241914", "王");
  const royalStandardWhite = makeRoyalStandard("#efe7d6", "#d4c8b2", "#9e2b24", "#1d3d6e", "義");

  // 19. Authentic Gold-on-Ebony Calligraphic Palace Plaque (근정전 현판)
  const [pqCol, pqCtx] = makeCanvas(512, 192);
  pqCtx.fillStyle = "#181310";
  pqCtx.fillRect(0, 0, 512, 192);
  pqCtx.strokeStyle = "#d9ae54";
  pqCtx.lineWidth = 10;
  pqCtx.strokeRect(10, 10, 492, 172);
  pqCtx.strokeStyle = "#8a2822";
  pqCtx.lineWidth = 4;
  pqCtx.strokeRect(22, 22, 468, 148);
  pqCtx.fillStyle = "#f2cb6e";
  pqCtx.font = "900 84px serif";
  pqCtx.textAlign = "center";
  pqCtx.textBaseline = "middle";
  pqCtx.shadowColor = "rgba(0,0,0,0.75)";
  pqCtx.shadowBlur = 6;
  pqCtx.fillText("勤 政 殿", 256, 100);

  const csTex = new THREE.CanvasTexture(csCol);
  csTex.colorSpace = THREE.SRGBColorSpace;
  const flTex = toTiledTexture(flCol, 1, 1, true);
  const wfTex = toTiledTexture(wfCol, 1, 1, true);

  cachedBundle = {
    graniteGround: toTiledTexture(gCol, 18, 18, true),
    graniteBump: toTiledTexture(gBmp, 18, 18, false),
    courtyardSand: toTiledTexture(sandCol, 16, 16, true),
    courtyardSandBump: toTiledTexture(sandBmp, 16, 16, false),
    granitePath: toTiledTexture(pCol, 1.5, 9, true),
    granitePathBump: toTiledTexture(pBmp, 1.5, 9, false),
    granitePathRoughness: toTiledTexture(pRgh, 1.5, 9, false),
    terraceDeck: toTiledTexture(gCol, 5, 3, true),
    terraceDeckBump: toTiledTexture(gBmp, 5, 3, false),
    carvedGranite: toTiledTexture(cgCol, 2, 2, true),
    carvedGraniteBump: toTiledTexture(cgBmp, 2, 2, false),
    lacqueredWood: toTiledTexture(lwCol, 1, 2, true),
    lacqueredWoodBump: toTiledTexture(lwBmp, 1, 2, false),
    hanokPlaster: toTiledTexture(hpCol, 3, 2, true),
    hanokPlasterBump: toTiledTexture(hpBmp, 3, 2, false),
    woodDeck: toTiledTexture(wCol, 3, 14, true),
    woodDeckBump: toTiledTexture(wBmp, 3, 14, false),
    stoneWall: toTiledTexture(swCol, 10, 2, true),
    stoneWallBump: toTiledTexture(swBmp, 10, 2, false),
    giwaRoof: toTiledTexture(grCol, 10, 4, true),
    giwaBump: toTiledTexture(grBmp, 10, 4, false),
    dancheongEave: toTiledTexture(dcCol, 6, 1, true),
    hanjiWindow: toTiledTexture(hwCol, 1, 1, true),
    waterRipple: toTiledTexture(wrBmp, 14, 14, false),
    contactShadow: csTex,
    bark: toTiledTexture(bkCol, 2, 3, true),
    foliageLeaf: flTex,
    willowFrond: wfTex,
    taegeukgiFlag: toTiledTexture(tgCol, 1, 1, true),
    silkBanner: toTiledTexture(sbCol, 1, 1, true),
    royalStandardRed,
    royalStandardGold,
    royalStandardWhite,
    palacePlaque: toTiledTexture(pqCol, 1, 1, true),
  };

  return cachedBundle;
}
