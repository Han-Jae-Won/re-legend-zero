"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Gamepad2, RotateCcw, Trophy, X } from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import { HERO_MINIGAMES, type MiniGameRank } from "@/data/contestMeta";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";
import type { HeroId } from "@/types/game";

const GAME_DURATION_SEC = 22;

interface MiniGamePlayProps {
  onScoreChange: (score: number, combo: number, feedback: string) => void;
  onFinish: (finalScore: number) => void;
}

/* ============================================================================
 * 1. SEJONG — 훈민정음 활자 조판 (Hangul Movable-Type Puzzle)
 * ============================================================================ */
const HANGUL_WORDS = [
  { word: "백성", clue: "나라의 근본이 되는 사람들" },
  { word: "하늘", clue: "혼천의로 살피는 천문의 이치" },
  { word: "소리", clue: "발음 기관을 본뜬 훈민정음의 원리" },
  { word: "지혜", clue: "집현전 학사들과 함께 밝히는 뜻" },
  { word: "평화", clue: "만백성이 근심 없이 사는 세상" },
  { word: "훈민정음", clue: "백성을 가르치는 바른 소리" },
  { word: "과학", clue: "측우기와 앙부일구의 자주 기술" },
  { word: "광명", clue: "어둠을 밝히는 새 시대의 빛" },
];
const DISTRACTOR_CHARS = [
  "가", "나", "다", "라", "마", "바", "사", "아", "자", "차", "카", "타",
  "별", "달", "물", "불", "힘", "뜻", "길", "꿈", "글", "말", "책", "왕",
];

function buildSejongBoard(wordIndex: number) {
  const entry = HANGUL_WORDS[wordIndex % HANGUL_WORDS.length];
  const chars = [...entry.word];
  const availableDistractors = DISTRACTOR_CHARS.filter(
    (ch) => !chars.includes(ch)
  );
  // Fisher-Yates shuffle distractors cleanly without any unbounded while loop
  for (let i = availableDistractors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [availableDistractors[i], availableDistractors[j]] = [
      availableDistractors[j],
      availableDistractors[i],
    ];
  }
  const pool = [...chars, ...availableDistractors.slice(0, Math.max(0, 9 - chars.length))];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { entry, chars, tiles: pool };
}

function SejongHangulGame({ onScoreChange, onFinish }: MiniGamePlayProps) {
  const [wordIdx, setWordIdx] = useState(0);
  const [board, setBoard] = useState(() => buildSejongBoard(0));
  const [matchedCount, setMatchedCount] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SEC);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, Number((prev - 0.1).toFixed(1)));
        if (next <= 0 && !finishedRef.current) {
          finishedRef.current = true;
          onFinish(scoreRef.current);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [onFinish]);

  const handleTileTap = (ch: string, idx: number) => {
    if (finishedRef.current) return;
    const expected = board.chars[matchedCount];
    if (ch === expected) {
      comboRef.current += 1;
      const nextMatched = matchedCount + 1;
      const isWordDone = nextMatched >= board.chars.length;
      const gained = (isWordDone ? 180 : 65) + comboRef.current * 18;
      scoreRef.current += gained;
      soundEngine.playCombo(comboRef.current);
      onScoreChange(
        scoreRef.current,
        comboRef.current,
        isWordDone ? `「${board.entry.word}」 조판 완성! +${gained}` : `「${ch}」 조판 +${gained}`
      );
      if (isWordDone) {
        const nextIdx = wordIdx + 1;
        setWordIdx(nextIdx);
        setBoard(buildSejongBoard(nextIdx));
        setMatchedCount(0);
      } else {
        setMatchedCount(nextMatched);
      }
    } else {
      comboRef.current = 0;
      soundEngine.playMiss();
      setWrongIdx(idx);
      onScoreChange(scoreRef.current, 0, "활자 순서가 다릅니다!");
      window.setTimeout(() => setWrongIdx(null), 260);
    }
  };

  return (
    <div className="minigame-puzzle-stage">
      <div className="minigame-timer-bar">
        <div
          className="minigame-timer-fill"
          style={{ width: `${(timeLeft / GAME_DURATION_SEC) * 100}%` }}
        />
      </div>
      <div className="sejong-target-box">
        <div className="sejong-clue">{board.entry.clue}</div>
        <div className="sejong-slots">
          {board.chars.map((c, i) => (
            <span
              key={`${wordIdx}-${i}`}
              className={`sejong-slot ${i < matchedCount ? "filled" : i === matchedCount ? "next" : ""}`}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="sejong-tile-grid">
        {board.tiles.map((ch, idx) => (
          <button
            key={`${wordIdx}-${idx}`}
            type="button"
            className={`sejong-type-tile ${wrongIdx === idx ? "wrong" : ""}`}
            onClick={() => handleTileTap(ch, idx)}
          >
            {ch}
          </button>
        ))}
      </div>
      <div className="minigame-clock-caption">남은 시간 {timeLeft.toFixed(1)}초</div>
    </div>
  );
}

/* ============================================================================
 * 2. YI SUN-SIN — 한산도 학익진 거북선 해전 (60fps Canvas Naval Shooter)
 * ============================================================================ */
function YiSunSinNavalGame({ onScoreChange, onFinish }: MiniGamePlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shipXRef = useRef(260);
  const enemiesRef = useRef<
    Array<{ id: number; x: number; y: number; vx: number; vy: number; r: number; hp: number; maxHp: number }>
  >([]);
  const shotsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([]);
  const burstsRef = useRef<Array<{ x: number; y: number; r: number; alpha: number; text?: string }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 520;
    const H = 340;
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let spawnTimer = 0.2;
    let enemyId = 1;
    let finished = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      if (elapsed >= GAME_DURATION_SEC && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.55, 1.05 - elapsed * 0.02);
        const isBig = Math.random() > 0.72;
        enemiesRef.current.push({
          id: enemyId++,
          x: 44 + Math.random() * (W - 88),
          y: -22,
          vx: (Math.random() - 0.5) * 44,
          vy: isBig ? 46 : 72 + Math.random() * 26,
          r: isBig ? 24 : 17,
          hp: isBig ? 2 : 1,
          maxHp: isBig ? 2 : 1,
        });
      }

      // Move shots
      for (const s of shotsRef.current) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      shotsRef.current = shotsRef.current.filter(
        (s) => s.y > -20 && s.x > -20 && s.x < W + 20
      );

      // Move enemies & collision
      for (const e of enemiesRef.current) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < 28 || e.x > W - 28) e.vx *= -1;
      }

      for (let si = shotsRef.current.length - 1; si >= 0; si--) {
        const s = shotsRef.current[si];
        for (let ei = enemiesRef.current.length - 1; ei >= 0; ei--) {
          const e = enemiesRef.current[ei];
          if (Math.hypot(s.x - e.x, s.y - e.y) < e.r + 10) {
            shotsRef.current.splice(si, 1);
            e.hp -= 1;
            if (e.hp <= 0) {
              enemiesRef.current.splice(ei, 1);
              comboRef.current += 1;
              const pts = (e.maxHp > 1 ? 180 : 110) + comboRef.current * 22;
              scoreRef.current += pts;
              soundEngine.playCombo(comboRef.current);
              burstsRef.current.push({
                x: e.x,
                y: e.y,
                r: 12,
                alpha: 1,
                text: `격침 +${pts}`,
              });
              onScoreChange(scoreRef.current, comboRef.current, `적함 격침! +${pts}`);
            } else {
              soundEngine.playHit();
              burstsRef.current.push({ x: e.x, y: e.y, r: 8, alpha: 0.9, text: "명중!" });
            }
            break;
          }
        }
      }

      // Remove enemies that slipped past
      const before = enemiesRef.current.length;
      enemiesRef.current = enemiesRef.current.filter((e) => e.y < H + 20);
      if (enemiesRef.current.length < before) {
        comboRef.current = 0;
        onScoreChange(scoreRef.current, 0, "적선이 방어선을 통과했습니다!");
      }

      // Draw ocean
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0b2236");
      grad.addColorStop(1, "#12425e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Animated wave lines
      ctx.strokeStyle = "rgba(155, 224, 245, 0.14)";
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 7; row++) {
        const y = ((row * 56 + elapsed * 36) % (H + 40)) - 20;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 26) {
          ctx.lineTo(x, y + Math.sin(x * 0.04 + elapsed * 3 + row) * 4);
        }
        ctx.stroke();
      }

      // Enemies (Japanese Atakebune / Sekibune warships)
      for (const e of enemiesRef.current) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.fillStyle = e.maxHp > 1 ? "#8f2d24" : "#6b3228";
        ctx.beginPath();
        ctx.moveTo(0, e.r);
        ctx.lineTo(-e.r * 0.85, -e.r * 0.6);
        ctx.lineTo(e.r * 0.85, -e.r * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#f2c679";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // Sail
        ctx.fillStyle = "#f3ead8";
        ctx.fillRect(-e.r * 0.52, -4, e.r * 1.04, 8);
        ctx.fillStyle = "#c9382c";
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Blazing Cannonballs
      for (const s of shotsRef.current) {
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 110, 50, 0.55)";
        ctx.beginPath();
        ctx.arc(s.x, s.y + 7, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Turtle Ship (거북선) at bottom
      const sx = shipXRef.current;
      const sy = H - 34;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = "#4b3826";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5f7067";
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d5a956";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Dragon head prow
      ctx.fillStyle = "#e0b354";
      ctx.beginPath();
      ctx.arc(0, -26, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Explosions & floating text
      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const b = burstsRef.current[i];
        b.r += dt * 78;
        b.alpha -= dt * 1.9;
        if (b.alpha <= 0) {
          burstsRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 196, 86, ${b.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        if (b.text) {
          ctx.fillStyle = `rgba(255, 240, 180, ${b.alpha})`;
          ctx.font = "bold 14px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(b.text, b.x, b.y - b.r * 0.45);
        }
      }

      // Remaining time bar on canvas top
      const remRatio = Math.max(0, 1 - elapsed / GAME_DURATION_SEC);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#56c2f0";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish, onScoreChange]);

  const fireAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const tx = ((clientX - rect.left) / rect.width) * canvas.width;
    const ty = ((clientY - rect.top) / rect.height) * canvas.height;
    shipXRef.current = Math.max(34, Math.min(canvas.width - 34, tx));
    const sx = shipXRef.current;
    const sy = canvas.height - 54;
    const angle = Math.atan2(ty - sy, tx - sx);
    const speed = 470;
    shotsRef.current.push({
      x: sx,
      y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.min(-180, Math.sin(angle) * speed),
    });
    soundEngine.playCannon();
  };

  return (
    <canvas
      ref={canvasRef}
      className="minigame-canvas"
      onPointerDown={(e) => fireAt(e.clientX, e.clientY)}
    />
  );
}

/* ============================================================================
 * 3. JEONGJO — 수원 화성 거중기 축성 (60fps Crane Timing Stacker)
 * ============================================================================ */
function JeongjoCraneGame({ onScoreChange, onFinish }: MiniGamePlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const phaseRef = useRef(0);
  const blocksRef = useRef<Array<{ x: number; w: number; perfect: boolean }>>([
    { x: 260, w: 120, perfect: true },
  ]);
  const flashRef = useRef<{ text: string; alpha: number; color: string }>({
    text: "",
    alpha: 0,
    color: "#ffd166",
  });

  const dropStone = useCallback(() => {
    const W = 520;
    const swingX = W / 2 + Math.sin(phaseRef.current) * 165;
    const topBlock = blocksRef.current[blocksRef.current.length - 1];
    const diff = Math.abs(swingX - topBlock.x);

    if (diff <= 18) {
      comboRef.current += 1;
      const pts = 180 + comboRef.current * 30;
      scoreRef.current += pts;
      blocksRef.current.push({ x: topBlock.x, w: 112, perfect: true });
      soundEngine.playCombo(comboRef.current);
      flashRef.current = { text: `완벽 축성! +${pts}`, alpha: 1, color: "#ffe08a" };
      onScoreChange(scoreRef.current, comboRef.current, `완벽 축성! +${pts}`);
    } else if (diff <= 56) {
      comboRef.current += 1;
      const pts = 105 + comboRef.current * 14;
      scoreRef.current += pts;
      blocksRef.current.push({ x: swingX, w: 108, perfect: false });
      soundEngine.playHit();
      flashRef.current = { text: `성돌 안착 +${pts}`, alpha: 1, color: "#8fe0cf" };
      onScoreChange(scoreRef.current, comboRef.current, `성돌 안착 +${pts}`);
    } else {
      comboRef.current = 0;
      soundEngine.playMiss();
      flashRef.current = { text: "균형 이탈! 다시 조준", alpha: 1, color: "#ff8c7a" };
      onScoreChange(scoreRef.current, 0, "성돌이 빗나갔습니다!");
    }
    if (blocksRef.current.length > 7) {
      blocksRef.current = blocksRef.current.slice(-7);
    }
  }, [onScoreChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        dropStone();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dropStone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 520;
    const H = 340;
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let finished = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      if (elapsed >= GAME_DURATION_SEC && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      const speed = 2.6 + Math.min(2.2, blocksRef.current.length * 0.16);
      phaseRef.current += dt * speed;
      const swingX = W / 2 + Math.sin(phaseRef.current) * 165;

      // Autumn Hwaseong Sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#2b1c17");
      grad.addColorStop(1, "#5c3322");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Geojunggi Wooden Beam
      ctx.strokeStyle = "#b87a3d";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(40, 34);
      ctx.lineTo(W - 40, 34);
      ctx.stroke();

      // Pulley Rope & Swinging Granite Stone
      ctx.strokeStyle = "#e6cfa3";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(swingX, 34);
      ctx.lineTo(swingX, 92);
      ctx.stroke();

      ctx.fillStyle = "#d9d0be";
      ctx.strokeStyle = "#d5a956";
      ctx.lineWidth = 2;
      ctx.fillRect(swingX - 54, 92, 108, 28);
      ctx.strokeRect(swingX - 54, 92, 108, 28);

      // Target guide line above top stone
      const topBlock = blocksRef.current[blocksRef.current.length - 1];
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(255, 214, 118, 0.45)";
      ctx.beginPath();
      ctx.moveTo(topBlock.x, 122);
      ctx.lineTo(topBlock.x, H - 30);
      ctx.stroke();
      ctx.setLineDash([]);

      // Stacked Hwaseong fortress stones
      blocksRef.current.forEach((b, i) => {
        const y = H - 38 - i * 30;
        ctx.fillStyle = b.perfect ? "#c7bca5" : "#a89d8a";
        ctx.fillRect(b.x - b.w / 2, y, b.w, 28);
        ctx.strokeStyle = b.perfect ? "#f0c86d" : "#6f6556";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(b.x - b.w / 2, y, b.w, 28);
      });

      if (flashRef.current.alpha > 0) {
        flashRef.current.alpha = Math.max(0, flashRef.current.alpha - dt * 1.7);
        ctx.fillStyle = flashRef.current.color;
        ctx.globalAlpha = flashRef.current.alpha;
        ctx.font = "bold 20px serif";
        ctx.textAlign = "center";
        ctx.fillText(flashRef.current.text, W / 2, 165);
        ctx.globalAlpha = 1;
      }

      // Timer bar
      const remRatio = Math.max(0, 1 - elapsed / GAME_DURATION_SEC);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#e09248";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish]);

  return (
    <canvas
      ref={canvasRef}
      className="minigame-canvas"
      onPointerDown={dropStone}
    />
  );
}

/* ============================================================================
 * 4. GWANGGAETO — 요동성 개마무사 기마 돌격 (60fps 3-Lane Cavalry Runner)
 * ============================================================================ */
function GwanggaetoCavalryGame({ onScoreChange, onFinish }: MiniGamePlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef(1); // 0, 1, 2
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const itemsRef = useRef<Array<{ lane: number; y: number; kind: "banner" | "hazard" }>>([]);
  const shakeRef = useRef(0);

  const shiftLane = useCallback((dir: -1 | 1) => {
    laneRef.current = Math.max(0, Math.min(2, laneRef.current + dir));
    soundEngine.playClick();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") shiftLane(-1);
      if (e.code === "ArrowRight" || e.code === "KeyD") shiftLane(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shiftLane]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 520;
    const H = 340;
    const LANE_X = [120, 260, 400];
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let spawnTimer = 0.25;
    let finished = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      if (elapsed >= GAME_DURATION_SEC && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.36, 0.65 - elapsed * 0.012);
        const lane = Math.floor(Math.random() * 3);
        const kind = Math.random() > 0.45 ? "banner" : "hazard";
        itemsRef.current.push({ lane, y: -24, kind });
      }

      const speed = 230 + elapsed * 7;
      for (let i = itemsRef.current.length - 1; i >= 0; i--) {
        const it = itemsRef.current[i];
        it.y += speed * dt;
        if (it.y > H - 82 && it.y < H - 30 && it.lane === laneRef.current) {
          itemsRef.current.splice(i, 1);
          if (it.kind === "banner") {
            comboRef.current += 1;
            const pts = 130 + comboRef.current * 24;
            scoreRef.current += pts;
            soundEngine.playCombo(comboRef.current);
            onScoreChange(scoreRef.current, comboRef.current, `요동 관문 돌파! +${pts}`);
          } else {
            comboRef.current = 0;
            shakeRef.current = 0.28;
            soundEngine.playMiss();
            onScoreChange(scoreRef.current, 0, "화염 목책 충돌!");
          }
          continue;
        }
        if (it.y > H + 30) itemsRef.current.splice(i, 1);
      }

      ctx.save();
      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt);
        ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8);
      }

      // Snowy Liaodong battlefield
      ctx.fillStyle = "#18222e";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#263342";
      ctx.fillRect(55, 0, W - 110, H);

      // Lane dividers
      ctx.strokeStyle = "rgba(220, 238, 255, 0.25)";
      ctx.setLineDash([14, 14]);
      ctx.lineDashOffset = -elapsed * 220;
      ctx.lineWidth = 2;
      [190, 330].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Items
      for (const it of itemsRef.current) {
        const x = LANE_X[it.lane];
        if (it.kind === "banner") {
          ctx.fillStyle = "#e8be63";
          ctx.beginPath();
          ctx.arc(x, it.y, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#1c140e";
          ctx.font = "bold 14px serif";
          ctx.textAlign = "center";
          ctx.fillText("영락", x, it.y + 5);
        } else {
          ctx.fillStyle = "#c83c2c";
          ctx.fillRect(x - 26, it.y - 10, 52, 20);
          ctx.strokeStyle = "#ffb169";
          ctx.lineWidth = 2;
          ctx.strokeRect(x - 26, it.y - 10, 52, 20);
        }
      }

      // Gwanggaeto Armored Cavalry Rider
      const px = LANE_X[laneRef.current];
      const py = H - 52;
      ctx.fillStyle = "#b93a2e";
      ctx.beginPath();
      ctx.moveTo(px, py - 24);
      ctx.lineTo(px - 22, py + 18);
      ctx.lineTo(px + 22, py + 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f2cf7e";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#fff5df";
      ctx.font = "bold 12px serif";
      ctx.textAlign = "center";
      ctx.fillText("개마", px, py + 8);

      // Timer bar
      const remRatio = Math.max(0, 1 - elapsed / GAME_DURATION_SEC);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#8ecae6";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);
      ctx.restore();

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish, onScoreChange]);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
      <canvas
        ref={canvasRef}
        className="minigame-canvas"
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          laneRef.current = ratio < 0.34 ? 0 : ratio < 0.67 ? 1 : 2;
          soundEngine.playClick();
        }}
      />
      <div className="cavalry-lane-btns">
        <button type="button" className="btn-secondary" onClick={() => shiftLane(-1)}>
          ◀ 좌측 차선
        </button>
        <button type="button" className="btn-secondary" onClick={() => shiftLane(1)}>
          우측 차선 ▶
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. YU GWAN-SUN — 아우내 장터 만세 웨이브 (60fps 4-Pad Rhythm Action)
 * ============================================================================ */
const MANSE_LABELS = ["대한", "독립", "만세", "자유"];
const MANSE_KEYS = ["KeyD", "KeyF", "KeyJ", "KeyK"];

function YuGwanSunManseGame({ onScoreChange, onFinish }: MiniGamePlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const notesRef = useRef<Array<{ lane: number; y: number }>>([]);
  const ripplesRef = useRef<Array<{ x: number; y: number; r: number; alpha: number }>>([]);

  const hitLane = useCallback(
    (lane: number) => {
      const HIT_Y = 258;
      const LANE_X = [78, 198, 322, 442];
      let bestIdx = -1;
      let bestDist = 999;
      notesRef.current.forEach((n, idx) => {
        if (n.lane !== lane) return;
        const d = Math.abs(n.y - HIT_Y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });

      if (bestIdx >= 0 && bestDist < 48) {
        notesRef.current.splice(bestIdx, 1);
        comboRef.current += 1;
        const perfect = bestDist < 22;
        const pts = (perfect ? 150 : 95) + comboRef.current * 20;
        scoreRef.current += pts;
        soundEngine.playCombo(comboRef.current);
        ripplesRef.current.push({ x: LANE_X[lane], y: HIT_Y, r: 16, alpha: 1 });
        onScoreChange(
          scoreRef.current,
          comboRef.current,
          `${MANSE_LABELS[lane]}! ${perfect ? "PERFECT" : "GOOD"} +${pts}`
        );
      } else {
        comboRef.current = 0;
        soundEngine.playMiss();
        onScoreChange(scoreRef.current, 0, "박자를 맞춰주세요!");
      }
    },
    [onScoreChange]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = MANSE_KEYS.indexOf(e.code);
      if (idx >= 0) hitLane(idx);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hitLane]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 520;
    const H = 310;
    const HIT_Y = 258;
    const LANE_X = [78, 198, 322, 442];
    canvas.width = W;
    canvas.height = H;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let spawnTimer = 0.2;
    let finished = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      if (elapsed >= GAME_DURATION_SEC && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 0.56;
        notesRef.current.push({
          lane: Math.floor(Math.random() * 4),
          y: -18,
        });
      }

      const speed = 195;
      for (let i = notesRef.current.length - 1; i >= 0; i--) {
        notesRef.current[i].y += speed * dt;
        if (notesRef.current[i].y > H + 12) {
          notesRef.current.splice(i, 1);
          comboRef.current = 0;
        }
      }

      // Spring cherry-blossom sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#24161e");
      grad.addColorStop(1, "#3b202b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Hit line & 4 target rings
      ctx.strokeStyle = "rgba(248, 206, 126, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, HIT_Y);
      ctx.lineTo(W - 20, HIT_Y);
      ctx.stroke();

      LANE_X.forEach((x, idx) => {
        ctx.strokeStyle = "rgba(255, 224, 168, 0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, HIT_Y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,240,220,0.6)";
        ctx.font = "bold 12px serif";
        ctx.textAlign = "center";
        ctx.fillText(MANSE_LABELS[idx], x, HIT_Y + 4);
      });

      // Descending Taegeukgi orbs
      for (const n of notesRef.current) {
        const x = LANE_X[n.lane];
        ctx.fillStyle = n.lane % 2 === 0 ? "#d93b48" : "#2e65b8";
        ctx.beginPath();
        ctx.arc(x, n.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff5e6";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Hit ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.r += dt * 110;
        rp.alpha -= dt * 2.2;
        if (rp.alpha <= 0) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 198, 214, ${rp.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Timer bar
      const remRatio = Math.max(0, 1 - elapsed / GAME_DURATION_SEC);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#f27488";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish]);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
      <canvas ref={canvasRef} className="minigame-canvas" />
      <div className="manse-pad-row">
        {MANSE_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            className="manse-pad-btn"
            onPointerDown={() => hitLane(idx)}
          >
            <strong>{label}</strong>
            <span>{MANSE_KEYS[idx].replace("Key", "")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN MODAL WRAPPER
 * ============================================================================ */
function MiniGameInner({ heroId }: { heroId: HeroId }) {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame);
  const completeMiniGame = useGameStore((s) => s.completeMiniGame);
  const meta = HERO_MINIGAMES[heroId];
  const chapter = getHeroChapter(heroId);

  const [phase, setPhase] = useState<"ready" | "playing" | "result">("ready");
  const [runNonce, setRunNonce] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState(meta.controlsHint);
  const [finalRank, setFinalRank] = useState<MiniGameRank>("B");

  const handleScoreChange = useCallback(
    (nextScore: number, nextCombo: number, nextFeedback: string) => {
      setScore(nextScore);
      setCombo(nextCombo);
      setFeedback(nextFeedback);
    },
    []
  );

  const handleFinish = useCallback(
    (finalScore: number) => {
      const rank: MiniGameRank =
        finalScore >= meta.sRankThreshold
          ? "S"
          : finalScore >= meta.aRankThreshold
            ? "A"
            : "B";
      setScore(finalScore);
      setFinalRank(rank);
      setPhase("result");
      completeMiniGame(heroId, finalScore, rank);
    },
    [completeMiniGame, heroId, meta.aRankThreshold, meta.sRankThreshold]
  );

  const startRun = () => {
    soundEngine.unlock();
    soundEngine.playChoice();
    setScore(0);
    setCombo(0);
    setFeedback(meta.controlsHint);
    setRunNonce((n) => n + 1);
    setPhase("playing");
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div className="royal-panel-strong modal-card minigame-modal-card">
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Gamepad2 size={18} style={{ color: meta.accentColor }} />
            <div>
              <h2 className="modal-title" style={{ fontSize: "17px" }}>
                {meta.title}
              </h2>
              <div style={{ fontSize: "11.5px", color: "var(--hanji-muted)" }}>
                {chapter.heroName} · {meta.genreTag}
              </div>
            </div>
          </div>
          <button
            id="btn-close-minigame"
            type="button"
            className="btn-ghost"
            aria-label="미니게임 닫기"
            onClick={closeMiniGame}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: "16px 18px", gap: "12px" }}>
          {phase === "ready" && (
            <div className="minigame-ready-box">
              <div
                className="minigame-genre-pill"
                style={{ borderColor: meta.accentColor, color: meta.accentColor }}
              >
                {meta.genreTag} · {GAME_DURATION_SEC}초 시그니처 시련
              </div>
              <p className="minigame-ready-desc">{meta.subtitle}</p>
              <div className="minigame-controls-pill">조작법: {meta.controlsHint}</div>
              <div className="minigame-rank-targets">
                <span>S등급: {meta.sRankThreshold.toLocaleString()}점+</span>
                <span>A등급: {meta.aRankThreshold.toLocaleString()}점+</span>
                <span>보상: {meta.rewardLabel}</span>
              </div>
              <button
                id="btn-start-minigame"
                type="button"
                className="btn-primary"
                onClick={startRun}
              >
                <Gamepad2 size={16} />
                시련 시작하기
              </button>
            </div>
          )}

          {phase === "playing" && (
            <>
              <div className="minigame-live-hud">
                <div className="minigame-score-pill">
                  점수 <strong>{score.toLocaleString()}</strong>
                </div>
                <div className="minigame-feedback-text">{feedback}</div>
                <div className={`minigame-combo-pill ${combo >= 3 ? "hot" : ""}`}>
                  {combo > 0 ? `🔥 ${combo} COMBO` : "COMBO 0"}
                </div>
              </div>

              {heroId === "sejong" && (
                <SejongHangulGame
                  key={runNonce}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "yisunsin" && (
                <YiSunSinNavalGame
                  key={runNonce}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "jeongjo" && (
                <JeongjoCraneGame
                  key={runNonce}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "gwanggaeto" && (
                <GwanggaetoCavalryGame
                  key={runNonce}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "yugwansun" && (
                <YuGwanSunManseGame
                  key={runNonce}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
            </>
          )}

          {phase === "result" && (
            <div className="minigame-result-box">
              <div
                className="minigame-rank-stamp"
                style={{ borderColor: meta.accentColor }}
              >
                <span>{finalRank}</span>
                <small>등급</small>
              </div>
              <h3 className="ending-title" style={{ fontSize: "21px" }}>
                {meta.title} 완수!
              </h3>
              <div className="minigame-result-score">
                최종 점수 <strong>{score.toLocaleString()}점</strong>
              </div>
              <p className="minigame-ready-desc">
                <Trophy
                  size={14}
                  style={{ display: "inline", verticalAlign: "middle", marginRight: "5px", color: "var(--royal-gold)" }}
                />
                {meta.rewardLabel} 보너스가 적용되었습니다!
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  id="btn-retry-minigame"
                  type="button"
                  className="btn-secondary"
                  onClick={startRun}
                >
                  <RotateCcw size={15} />
                  다시 도전
                </button>
                <button
                  id="btn-finish-minigame"
                  type="button"
                  className="btn-primary"
                  onClick={closeMiniGame}
                >
                  확인 · 복귀
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function HeroMiniGameModal() {
  const activeMiniGame = useGameStore((s) => s.activeMiniGame);
  if (!activeMiniGame) return null;
  return <MiniGameInner key={activeMiniGame} heroId={activeMiniGame} />;
}
