"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Gamepad2, RotateCcw, Trophy, X } from "lucide-react";
import { getHeroChapter } from "@/data/chapters";
import { CHRONO_LEGACY_ORDER, CHRONO_LEGACY_SKILLS } from "@/data/chronoLegacy";
import { HERO_MINIGAMES, type MiniGameRank } from "@/data/contestMeta";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";
import type { HeroId } from "@/types/game";

const GAME_DURATION_SEC = 22;

interface MiniGameLegacyBuffs {
  extraTimeSec: number;
  hasShield: boolean;
  precisionBoost: number;
  comboMultiplier: number;
  scoreMultiplier: number;
}

interface MiniGamePlayProps {
  legacyBuffs: MiniGameLegacyBuffs;
  onScoreChange: (score: number, combo: number, feedback: string) => void;
  onFinish: (finalScore: number) => void;
}

/* ============================================================================
 * 1. SEJONG — 훈민정음 활자 조판 (Hangul Movable-Type Puzzle + Full Keyboard)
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
const SEJONG_GRID_KEYS = ["Q", "W", "E", "A", "S", "D", "Z", "X", "C"];
const SEJONG_CODE_TO_IDX: Record<string, number> = {
  Digit1: 0, Numpad1: 0, KeyQ: 0,
  Digit2: 1, Numpad2: 1, KeyW: 1,
  Digit3: 2, Numpad3: 2, KeyE: 2,
  Digit4: 3, Numpad4: 3, KeyA: 3,
  Digit5: 4, Numpad5: 4, KeyS: 4,
  Digit6: 5, Numpad6: 5, KeyD: 5,
  Digit7: 6, Numpad7: 6, KeyZ: 6,
  Digit8: 7, Numpad8: 7, KeyX: 7,
  Digit9: 8, Numpad9: 8, KeyC: 8,
};

function buildSejongBoard(wordIndex: number) {
  const entry = HANGUL_WORDS[wordIndex % HANGUL_WORDS.length];
  const chars = [...entry.word];
  const availableDistractors = DISTRACTOR_CHARS.filter(
    (ch) => !chars.includes(ch)
  );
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

function SejongHangulGame({
  legacyBuffs,
  onScoreChange,
  onFinish,
}: MiniGamePlayProps) {
  const totalDuration = GAME_DURATION_SEC + legacyBuffs.extraTimeSec;
  const [wordIdx, setWordIdx] = useState(0);
  const [board, setBoard] = useState(() => buildSejongBoard(0));
  const [matchedCount, setMatchedCount] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [cursorIdx, setCursorIdx] = useState(4);
  const [timeLeft, setTimeLeft] = useState(totalDuration);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldReadyRef = useRef(legacyBuffs.hasShield);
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

  const handleTileTap = useCallback(
    (ch: string, idx: number) => {
      if (finishedRef.current) return;
      setCursorIdx(idx);
      const expected = board.chars[matchedCount];
      if (ch === expected) {
        comboRef.current += 1;
        const nextMatched = matchedCount + 1;
        const isWordDone = nextMatched >= board.chars.length;
        const comboPts = Math.round(
          comboRef.current * 18 * legacyBuffs.comboMultiplier
        );
        const gained = (isWordDone ? 180 : 65) + comboPts;
        scoreRef.current += gained;
        soundEngine.playCombo(comboRef.current);
        onScoreChange(
          scoreRef.current,
          comboRef.current,
          isWordDone
            ? `「${board.entry.word}」 조판 완성! +${gained}`
            : `「${ch}」 조판 +${gained}`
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
        if (shieldReadyRef.current) {
          shieldReadyRef.current = false;
          soundEngine.playHit();
          setWrongIdx(idx);
          onScoreChange(
            scoreRef.current,
            comboRef.current,
            "🛡️ 학익진 방어막 발동! 콤보 유지"
          );
          window.setTimeout(() => setWrongIdx(null), 260);
          return;
        }
        comboRef.current = 0;
        soundEngine.playMiss();
        setWrongIdx(idx);
        onScoreChange(scoreRef.current, 0, "활자 순서가 다릅니다!");
        window.setTimeout(() => setWrongIdx(null), 260);
      }
    },
    [board, legacyBuffs.comboMultiplier, matchedCount, onScoreChange, wordIdx]
  );

  // Full keyboard support: 1-9 / Numpad1-9 / QWE·ASD·ZXC + Arrow cursor + Space/Enter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || finishedRef.current) return;
      const directIdx = SEJONG_CODE_TO_IDX[e.code];
      if (directIdx !== undefined) {
        e.preventDefault();
        const ch = board.tiles[directIdx];
        if (ch) handleTileTap(ch, directIdx);
        return;
      }

      if (e.code === "ArrowLeft") {
        e.preventDefault();
        setCursorIdx((prev) => (prev % 3 === 0 ? prev + 2 : prev - 1));
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        setCursorIdx((prev) => (prev % 3 === 2 ? prev - 2 : prev + 1));
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        setCursorIdx((prev) => (prev + 6) % 9);
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        setCursorIdx((prev) => (prev + 3) % 9);
      } else if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        const ch = board.tiles[cursorIdx];
        if (ch) handleTileTap(ch, cursorIdx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [board.tiles, cursorIdx, handleTileTap]);

  return (
    <div className="minigame-puzzle-stage">
      <div className="minigame-timer-bar">
        <div
          className="minigame-timer-fill"
          style={{ width: `${(timeLeft / totalDuration) * 100}%` }}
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
            className={`sejong-type-tile ${wrongIdx === idx ? "wrong" : ""} ${cursorIdx === idx ? "focused" : ""}`}
            onClick={() => handleTileTap(ch, idx)}
          >
            <span className="sejong-key-badge">{idx + 1}</span>
            {ch}
            <span className="sejong-key-sub">{SEJONG_GRID_KEYS[idx]}</span>
          </button>
        ))}
      </div>
      <div className="minigame-kbd-bar">
        <span><kbd>1</kbd>~<kbd>9</kbd> 또는 <kbd>Q</kbd>~<kbd>C</kbd> 즉시 조판</span>
        <span>·</span>
        <span><kbd>←↑↓→</kbd> + <kbd>Space</kbd> 선택</span>
      </div>
      <div className="minigame-clock-caption">남은 시간 {timeLeft.toFixed(1)}초</div>
    </div>
  );
}

/* ============================================================================
 * 2. YI SUN-SIN — 한산도 학익진 거북선 해전 (Detailed Naval Units + Keyboard)
 * ============================================================================ */
function drawTurtleShipUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  elapsed: number,
  muzzleFlash: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Foaming V-shaped ocean bow wake
  ctx.strokeStyle = "rgba(180, 236, 255, 0.38)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(-24, -4, -34, 34);
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(24, -4, 34, 34);
  ctx.stroke();

  // Animated rowing oars on both flanks (6 pairs)
  const oarSwing = Math.sin(elapsed * 11) * 4.5;
  ctx.strokeStyle = "#b88a55";
  ctx.lineWidth = 2.3;
  for (let i = -2; i <= 2; i++) {
    const oy = i * 8 + 2;
    ctx.beginPath();
    ctx.moveTo(-18, oy);
    ctx.lineTo(-32, oy + 6 + oarSwing);
    ctx.moveTo(18, oy);
    ctx.lineTo(32, oy + 6 + oarSwing);
    ctx.stroke();
  }

  // Sculpted Dark-Oak Warship Hull
  const hullGrad = ctx.createLinearGradient(-22, 0, 22, 0);
  hullGrad.addColorStop(0, "#3b2819");
  hullGrad.addColorStop(0.5, "#6b492e");
  hullGrad.addColorStop(1, "#332215");
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(23, -24, 24, 18, 15, 32);
  ctx.lineTo(-15, 32);
  ctx.bezierCurveTo(-24, 18, -23, -24, 0, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d9ae59";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Iron-Plated Hexagonal Armored Turtle Shell (철갑 등딱지)
  const shellGrad = ctx.createRadialGradient(-3, -2, 3, 0, 2, 22);
  shellGrad.addColorStop(0, "#6d8578");
  shellGrad.addColorStop(0.6, "#455850");
  shellGrad.addColorStop(1, "#2a3833");
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c9a050";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Armored hexagonal seams & metallic spikes (철갑 송곳)
  ctx.strokeStyle = "rgba(22, 32, 28, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(0, 23);
  ctx.moveTo(-14, -6);
  ctx.lineTo(14, -6);
  ctx.moveTo(-15, 6);
  ctx.lineTo(15, 6);
  ctx.stroke();

  ctx.fillStyle = "#e4edf2";
  for (const [sx, sy] of [
    [-7, -11], [7, -11],
    [-9, 0], [0, -2], [9, 0],
    [-7, 11], [0, 10], [7, 11],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fierce Sculpted Golden Dragon Head Prow (용머리)
  ctx.fillStyle = "#e6b856";
  ctx.beginPath();
  ctx.ellipse(0, -29, 7.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a5a18";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // Dragon horns & glowing eyes
  ctx.strokeStyle = "#ffe596";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.lineTo(-9, -19);
  ctx.moveTo(4, -24);
  ctx.lineTo(9, -19);
  ctx.stroke();
  ctx.fillStyle = "#ff4d2e";
  ctx.beginPath();
  ctx.arc(-3, -31, 1.5, 0, Math.PI * 2);
  ctx.arc(3, -31, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Muzzle blast fire when firing Cheonja Chongtong
  if (muzzleFlash > 0) {
    ctx.save();
    ctx.globalAlpha = muzzleFlash;
    const fg = ctx.createRadialGradient(0, -42, 2, 0, -42, 18);
    fg.addColorStop(0, "#fffbe0");
    fg.addColorStop(0.5, "#ffae38");
    fg.addColorStop(1, "rgba(255, 68, 24, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, -42, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fluttering Admiral's Stern Flag (수자기)
  const flagWave = Math.sin(elapsed * 8) * 3;
  ctx.fillStyle = "#c9342c";
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(13, 25 + flagWave);
  ctx.lineTo(11, 34 + flagWave);
  ctx.lineTo(0, 31);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawEnemyWarshipUnit(
  ctx: CanvasRenderingContext2D,
  e: { x: number; y: number; r: number; hp: number; maxHp: number },
  elapsed: number
) {
  const isFlagship = e.maxHp > 1;
  ctx.save();
  ctx.translate(e.x, e.y);

  // Wake trailing behind enemy ship
  ctx.strokeStyle = "rgba(180, 226, 245, 0.25)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-e.r * 0.55, -e.r * 0.8);
  ctx.lineTo(-e.r * 0.9, -e.r * 1.45);
  ctx.moveTo(e.r * 0.55, -e.r * 0.8);
  ctx.lineTo(e.r * 0.9, -e.r * 1.45);
  ctx.stroke();

  // Oars for fast Sekibune / Atakebune
  const oar = Math.sin(elapsed * 9 + e.x) * 3;
  ctx.strokeStyle = "#8a684a";
  ctx.lineWidth = 1.6;
  for (const oy of [-6, 3]) {
    ctx.beginPath();
    ctx.moveTo(-e.r * 0.6, oy);
    ctx.lineTo(-e.r * 1.15, oy - 3 + oar);
    ctx.moveTo(e.r * 0.6, oy);
    ctx.lineTo(e.r * 1.15, oy - 3 + oar);
    ctx.stroke();
  }

  // Tapered Japanese Warship Hull
  ctx.fillStyle = isFlagship ? "#69201c" : "#5e3326";
  ctx.beginPath();
  ctx.moveTo(0, e.r * 1.1);
  ctx.bezierCurveTo(e.r * 0.88, e.r * 0.35, e.r * 0.8, -e.r * 0.72, e.r * 0.5, -e.r * 0.92);
  ctx.lineTo(-e.r * 0.5, -e.r * 0.92);
  ctx.bezierCurveTo(-e.r * 0.8, -e.r * 0.72, -e.r * 0.88, e.r * 0.35, 0, e.r * 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isFlagship ? "#f2c679" : "#b88a62";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Atakebune Flagship Wooden Tower Deck (누각)
  if (isFlagship) {
    ctx.fillStyle = "#3a1b16";
    ctx.fillRect(-11, -12, 22, 16);
    ctx.strokeStyle = "#d9a954";
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-11, -12, 22, 16);
  }

  // Curved Bamboo-Battened Sail (돛) with Crimson Clan Crest
  ctx.fillStyle = "#f4ecdc";
  ctx.beginPath();
  ctx.moveTo(-e.r * 0.72, -3);
  ctx.quadraticCurveTo(0, 7, e.r * 0.72, -3);
  ctx.lineTo(e.r * 0.64, -10);
  ctx.quadraticCurveTo(0, -1, -e.r * 0.64, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#c92b2c";
  ctx.beginPath();
  ctx.arc(0, -3.5, isFlagship ? 4.4 : 3.2, 0, Math.PI * 2);
  ctx.fill();

  // HP Bar for multi-HP Atakebune flagships
  if (isFlagship) {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(-14, -e.r - 10, 28, 5);
    ctx.fillStyle = e.hp === 2 ? "#f4b942" : "#ef473a";
    ctx.fillRect(-13, -e.r - 9, (26 * e.hp) / e.maxHp, 3);
  }

  ctx.restore();
}

function YiSunSinNavalGame({
  legacyBuffs,
  onScoreChange,
  onFinish,
}: MiniGamePlayProps) {
  const totalDuration = GAME_DURATION_SEC + legacyBuffs.extraTimeSec;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldReadyRef = useRef(legacyBuffs.hasShield);
  const shipXRef = useRef(260);
  const shipTiltRef = useRef(0);
  const muzzleFlashRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const fireCdRef = useRef(0);
  const spreadCdRef = useRef(0);
  const enemiesRef = useRef<
    Array<{ id: number; x: number; y: number; vx: number; vy: number; r: number; hp: number; maxHp: number }>
  >([]);
  const shotsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([]);
  const burstsRef = useRef<Array<{ x: number; y: number; r: number; alpha: number; text?: string }>>([]);

  const fireStraight = useCallback((spread = false) => {
    const sx = shipXRef.current;
    const sy = 340 - 62;
    if (spread) {
      if (spreadCdRef.current > 0) return;
      spreadCdRef.current = 0.65;
      for (const angle of [-Math.PI / 2 - 0.34, -Math.PI / 2, -Math.PI / 2 + 0.34]) {
        shotsRef.current.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * 470,
          vy: Math.sin(angle) * 470,
        });
      }
      muzzleFlashRef.current = 1;
      soundEngine.playCannon();
    } else {
      if (fireCdRef.current > 0) return;
      fireCdRef.current = 0.19;
      shotsRef.current.push({ x: sx, y: sy, vx: 0, vy: -500 });
      muzzleFlashRef.current = 1;
      soundEngine.playCannon();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Enter") {
        e.preventDefault();
        fireStraight(false);
      } else if (
        e.code === "KeyX" ||
        e.code === "KeyZ" ||
        e.code === "KeyQ" ||
        e.code === "KeyE" ||
        e.code === "ShiftLeft" ||
        e.code === "ShiftRight"
      ) {
        e.preventDefault();
        fireStraight(true);
      } else if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [fireStraight]);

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
      fireCdRef.current = Math.max(0, fireCdRef.current - dt);
      spreadCdRef.current = Math.max(0, spreadCdRef.current - dt);
      muzzleFlashRef.current = Math.max(0, muzzleFlashRef.current - dt * 6);

      if (elapsed >= totalDuration && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      // Smooth keyboard steering & hold-to-fire
      const k = keysRef.current;
      let moveDir = 0;
      if (k["ArrowLeft"] || k["KeyA"]) moveDir -= 1;
      if (k["ArrowRight"] || k["KeyD"]) moveDir += 1;
      shipXRef.current = Math.max(38, Math.min(W - 38, shipXRef.current + moveDir * 320 * dt));
      shipTiltRef.current += (moveDir * 0.16 - shipTiltRef.current) * Math.min(1, dt * 12);

      if (k["Space"] || k["ArrowUp"] || k["KeyW"]) {
        fireStraight(false);
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.55, 1.05 - elapsed * 0.02);
        const isBig = Math.random() > 0.72;
        enemiesRef.current.push({
          id: enemyId++,
          x: 44 + Math.random() * (W - 88),
          y: -24,
          vx: (Math.random() - 0.5) * 44,
          vy: isBig ? 46 : 72 + Math.random() * 26,
          r: isBig ? 24 : 17,
          hp: isBig ? 2 : 1,
          maxHp: isBig ? 2 : 1,
        });
      }

      for (const s of shotsRef.current) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      shotsRef.current = shotsRef.current.filter(
        (s) => s.y > -20 && s.x > -20 && s.x < W + 20
      );

      for (const e of enemiesRef.current) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < 30 || e.x > W - 30) e.vx *= -1;
      }

      for (let si = shotsRef.current.length - 1; si >= 0; si--) {
        const s = shotsRef.current[si];
        for (let ei = enemiesRef.current.length - 1; ei >= 0; ei--) {
          const e = enemiesRef.current[ei];
          if (Math.hypot(s.x - e.x, s.y - e.y) < (e.r + 11) * legacyBuffs.precisionBoost) {
            shotsRef.current.splice(si, 1);
            e.hp -= 1;
            if (e.hp <= 0) {
              enemiesRef.current.splice(ei, 1);
              comboRef.current += 1;
              const comboPts = Math.round(
                comboRef.current * 22 * legacyBuffs.comboMultiplier
              );
              const pts = (e.maxHp > 1 ? 180 : 110) + comboPts;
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
              burstsRef.current.push({ x: e.x, y: e.y, r: 9, alpha: 0.9, text: "명중!" });
            }
            break;
          }
        }
      }

      const before = enemiesRef.current.length;
      enemiesRef.current = enemiesRef.current.filter((e) => e.y < H + 22);
      if (enemiesRef.current.length < before) {
        if (shieldReadyRef.current) {
          shieldReadyRef.current = false;
          soundEngine.playHit();
          onScoreChange(
            scoreRef.current,
            comboRef.current,
            "🛡️ 학익진 방어막 발동! 콤보 유지"
          );
        } else {
          comboRef.current = 0;
          onScoreChange(scoreRef.current, 0, "적선이 방어선을 통과했습니다!");
        }
      }

      // Deep Namhae Ocean backdrop with moonlight sheen
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#081c2e");
      grad.addColorStop(0.55, "#0f3550");
      grad.addColorStop(1, "#164e6e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Animated ocean swells
      ctx.strokeStyle = "rgba(165, 228, 248, 0.14)";
      ctx.lineWidth = 1.6;
      for (let row = 0; row < 7; row++) {
        const y = ((row * 56 + elapsed * 38) % (H + 40)) - 20;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          ctx.lineTo(x, y + Math.sin(x * 0.04 + elapsed * 3.2 + row) * 4.5);
        }
        ctx.stroke();
      }

      // Subtle Crane-Wing (학익진) firing sightline above Turtle Ship
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(255, 214, 122, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(shipXRef.current, H - 72);
      ctx.lineTo(shipXRef.current, 26);
      ctx.stroke();
      ctx.setLineDash([]);

      // Detailed Enemy Warships
      for (const e of enemiesRef.current) {
        drawEnemyWarshipUnit(ctx, e, elapsed);
      }

      // Blazing Cheonja Chongtong Cannonballs with flame wake
      for (const s of shotsRef.current) {
        const tail = ctx.createRadialGradient(s.x, s.y + 8, 1, s.x, s.y + 8, 9);
        tail.addColorStop(0, "rgba(255, 165, 62, 0.85)");
        tail.addColorStop(1, "rgba(255, 60, 20, 0)");
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.arc(s.x, s.y + 8, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffe58f";
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x - 1.5, s.y - 1.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed Turtle Ship (거북선)
      drawTurtleShipUnit(ctx, shipXRef.current, H - 40, shipTiltRef.current, elapsed, muzzleFlashRef.current);

      // Multi-ring Naval Explosions
      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const b = burstsRef.current[i];
        b.r += dt * 84;
        b.alpha -= dt * 1.9;
        if (b.alpha <= 0) {
          burstsRef.current.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 128, 42, ${b.alpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 212, 108, ${b.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        if (b.text) {
          ctx.fillStyle = `rgba(255, 244, 194, ${b.alpha})`;
          ctx.font = "bold 14px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(b.text, b.x, b.y - b.r * 0.45);
        }
      }

      // Timer bar
      const remRatio = Math.max(0, 1 - elapsed / totalDuration);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#56c2f0";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    fireStraight,
    legacyBuffs.comboMultiplier,
    legacyBuffs.precisionBoost,
    onFinish,
    onScoreChange,
    totalDuration,
  ]);

  const fireAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const tx = ((clientX - rect.left) / rect.width) * canvas.width;
    const ty = ((clientY - rect.top) / rect.height) * canvas.height;
    shipXRef.current = Math.max(38, Math.min(canvas.width - 38, tx));
    const sx = shipXRef.current;
    const sy = canvas.height - 62;
    const angle = Math.atan2(ty - sy, tx - sx);
    const speed = 490;
    shotsRef.current.push({
      x: sx,
      y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.min(-190, Math.sin(angle) * speed),
    });
    muzzleFlashRef.current = 1;
    soundEngine.playCannon();
  };

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
      <canvas
        ref={canvasRef}
        className="minigame-canvas"
        onPointerDown={(e) => fireAt(e.clientX, e.clientY)}
      />
      <div className="naval-ctrl-row">
        <button
          type="button"
          className="btn-secondary"
          onPointerDown={() => { keysRef.current["ArrowLeft"] = true; }}
          onPointerUp={() => { keysRef.current["ArrowLeft"] = false; }}
          onPointerLeave={() => { keysRef.current["ArrowLeft"] = false; }}
        >
          ◀ A/←
        </button>
        <button type="button" className="btn-primary" onPointerDown={() => fireStraight(false)}>
          🔥 Space 발포
        </button>
        <button type="button" className="btn-secondary" onPointerDown={() => fireStraight(true)}>
          💥 X 일제사격
        </button>
        <button
          type="button"
          className="btn-secondary"
          onPointerDown={() => { keysRef.current["ArrowRight"] = true; }}
          onPointerUp={() => { keysRef.current["ArrowRight"] = false; }}
          onPointerLeave={() => { keysRef.current["ArrowRight"] = false; }}
        >
          D/→ ▶
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. JEONGJO — 수원 화성 거중기 축성 (Detailed Timber Crane & Granite Blocks)
 * ============================================================================ */
function drawGraniteBlockUnit(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  perfect: boolean
) {
  const x = cx - w / 2;
  const g = ctx.createLinearGradient(x, topY, x, topY + h);
  g.addColorStop(0, perfect ? "#dfd5c2" : "#bfb4a0");
  g.addColorStop(0.55, perfect ? "#c7bca5" : "#a39886");
  g.addColorStop(1, perfect ? "#9f947f" : "#7e7464");
  ctx.fillStyle = g;
  ctx.fillRect(x, topY, w, h);

  // Chiseled top bevel highlight
  ctx.fillStyle = "rgba(255, 250, 238, 0.35)";
  ctx.fillRect(x + 2, topY + 2, w - 4, 3);

  // Granite ashlar vertical stone seams
  ctx.strokeStyle = "rgba(56, 48, 38, 0.32)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, topY + 2);
  ctx.lineTo(x + w * 0.34, topY + h - 2);
  ctx.moveTo(x + w * 0.68, topY + 2);
  ctx.lineTo(x + w * 0.68, topY + h - 2);
  ctx.stroke();

  ctx.strokeStyle = perfect ? "#f2cb6e" : "#5e5446";
  ctx.lineWidth = perfect ? 2 : 1.5;
  ctx.strokeRect(x, topY, w, h);
}

function JeongjoCraneGame({
  legacyBuffs,
  onScoreChange,
  onFinish,
}: MiniGamePlayProps) {
  const totalDuration = GAME_DURATION_SEC + legacyBuffs.extraTimeSec;
  const perfectWindow = 19 * legacyBuffs.precisionBoost;
  const goodWindow = 58 * legacyBuffs.precisionBoost;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldReadyRef = useRef(legacyBuffs.hasShield);
  const phaseRef = useRef(0);
  const pulleyAngleRef = useRef(0);
  const blocksRef = useRef<Array<{ x: number; w: number; perfect: boolean }>>([
    { x: 260, w: 120, perfect: true },
  ]);
  const dustRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; alpha: number }>>([]);
  const flashRef = useRef<{ text: string; alpha: number; color: string }>({
    text: "",
    alpha: 0,
    color: "#ffd166",
  });

  const dropStone = useCallback(() => {
    const W = 520;
    const H = 340;
    const swingX = W / 2 + Math.sin(phaseRef.current) * 165;
    const topBlock = blocksRef.current[blocksRef.current.length - 1];
    const diff = Math.abs(swingX - topBlock.x);
    const landY = H - 38 - blocksRef.current.length * 30;

    if (diff <= perfectWindow) {
      comboRef.current += 1;
      const comboPts = Math.round(comboRef.current * 30 * legacyBuffs.comboMultiplier);
      const pts = 180 + comboPts;
      scoreRef.current += pts;
      blocksRef.current.push({ x: topBlock.x, w: 112, perfect: true });
      for (let i = 0; i < 12; i++) {
        dustRef.current.push({
          x: topBlock.x + (Math.random() - 0.5) * 90,
          y: landY + 26,
          vx: (Math.random() - 0.5) * 120,
          vy: -25 - Math.random() * 55,
          alpha: 1,
        });
      }
      soundEngine.playCombo(comboRef.current);
      flashRef.current = { text: `완벽 축성! +${pts}`, alpha: 1, color: "#ffe08a" };
      onScoreChange(scoreRef.current, comboRef.current, `완벽 축성! +${pts}`);
    } else if (diff <= goodWindow) {
      comboRef.current += 1;
      const comboPts = Math.round(comboRef.current * 14 * legacyBuffs.comboMultiplier);
      const pts = 105 + comboPts;
      scoreRef.current += pts;
      blocksRef.current.push({ x: swingX, w: 108, perfect: false });
      for (let i = 0; i < 6; i++) {
        dustRef.current.push({
          x: swingX + (Math.random() - 0.5) * 70,
          y: landY + 26,
          vx: (Math.random() - 0.5) * 80,
          vy: -18 - Math.random() * 35,
          alpha: 0.85,
        });
      }
      soundEngine.playHit();
      flashRef.current = { text: `성돌 안착 +${pts}`, alpha: 1, color: "#8fe0cf" };
      onScoreChange(scoreRef.current, comboRef.current, `성돌 안착 +${pts}`);
    } else if (shieldReadyRef.current) {
      shieldReadyRef.current = false;
      soundEngine.playHit();
      flashRef.current = { text: "🛡️ 학익진 방어막! 콤보 유지", alpha: 1, color: "#7fd4ff" };
      onScoreChange(
        scoreRef.current,
        comboRef.current,
        "🛡️ 학익진 방어막 발동! 콤보 유지"
      );
    } else {
      comboRef.current = 0;
      soundEngine.playMiss();
      flashRef.current = { text: "균형 이탈! 다시 조준", alpha: 1, color: "#ff8c7a" };
      onScoreChange(scoreRef.current, 0, "성돌이 빗나갔습니다!");
    }
    if (blocksRef.current.length > 7) {
      blocksRef.current = blocksRef.current.slice(-7);
    }
  }, [goodWindow, legacyBuffs.comboMultiplier, onScoreChange, perfectWindow]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "Space" || e.code === "Enter" || e.code === "ArrowDown" || e.code === "KeyS") {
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

      if (elapsed >= totalDuration && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      const speed = 2.5 + Math.min(2.2, blocksRef.current.length * 0.16);
      phaseRef.current += dt * speed;
      pulleyAngleRef.current += Math.cos(phaseRef.current) * dt * 5.2;
      const swingX = W / 2 + Math.sin(phaseRef.current) * 165;

      // Autumn Suwon Hwaseong Sunset Backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#241614");
      grad.addColorStop(0.55, "#4c291d");
      grad.addColorStop(1, "#703e27");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Distant Hwaseong Fortress Battlements Silhouette
      ctx.fillStyle = "rgba(30, 18, 14, 0.55)";
      ctx.fillRect(0, H - 56, W, 56);
      for (let x = 0; x < W; x += 28) {
        ctx.fillRect(x, H - 68, 18, 12);
      }

      // Authentic Timber Geojunggi A-Frame Gantry
      ctx.strokeStyle = "#8a5628";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(26, H);
      ctx.lineTo(54, 34);
      ctx.moveTo(W - 26, H);
      ctx.lineTo(W - 54, 34);
      ctx.stroke();

      ctx.strokeStyle = "#b87a3d";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(34, 36);
      ctx.lineTo(W - 34, 36);
      ctx.stroke();

      // Rotating Wooden Pulley Carriage (도르래)
      ctx.save();
      ctx.translate(swingX, 42);
      ctx.fillStyle = "#5c3b1e";
      ctx.fillRect(-14, -10, 28, 20);
      ctx.rotate(pulleyAngleRef.current);
      ctx.fillStyle = "#d9a94e";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#4d2f14";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.stroke();
      ctx.restore();

      // Dual Hemp Hoist Ropes + Iron Lifting Clamps
      ctx.strokeStyle = "#ebd5aa";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(swingX - 6, 52);
      ctx.lineTo(swingX - 30, 94);
      ctx.moveTo(swingX + 6, 52);
      ctx.lineTo(swingX + 30, 94);
      ctx.stroke();

      // Suspended Granite Fortress Block
      drawGraniteBlockUnit(ctx, swingX, 92, 108, 28, Math.abs(swingX - blocksRef.current[blocksRef.current.length - 1].x) <= perfectWindow);

      // Alignment Guide
      const topBlock = blocksRef.current[blocksRef.current.length - 1];
      const aligned = Math.abs(swingX - topBlock.x) <= perfectWindow;
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = aligned ? "rgba(130, 245, 200, 0.85)" : "rgba(255, 214, 118, 0.4)";
      ctx.lineWidth = aligned ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(topBlock.x, 122);
      ctx.lineTo(topBlock.x, H - 30);
      ctx.stroke();
      ctx.setLineDash([]);

      // Stacked Hwaseong Granite Fortress Stones
      blocksRef.current.forEach((b, i) => {
        const y = H - 38 - i * 30;
        drawGraniteBlockUnit(ctx, b.x, y, b.w, 28, b.perfect);
      });

      // Stone-dust landing particles
      for (let i = dustRef.current.length - 1; i >= 0; i--) {
        const d = dustRef.current[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.alpha -= dt * 2.1;
        if (d.alpha <= 0) {
          dustRef.current.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(242, 224, 186, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (flashRef.current.alpha > 0) {
        flashRef.current.alpha = Math.max(0, flashRef.current.alpha - dt * 1.7);
        ctx.fillStyle = flashRef.current.color;
        ctx.globalAlpha = flashRef.current.alpha;
        ctx.font = "bold 20px serif";
        ctx.textAlign = "center";
        ctx.fillText(flashRef.current.text, W / 2, 165);
        ctx.globalAlpha = 1;
      }

      const remRatio = Math.max(0, 1 - elapsed / totalDuration);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#e09248";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish, perfectWindow, totalDuration]);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
      <canvas
        ref={canvasRef}
        className="minigame-canvas"
        onPointerDown={dropStone}
      />
      <div className="minigame-kbd-bar">
        <span><kbd>Space</kbd> / <kbd>↓</kbd> / <kbd>Enter</kbd> 성돌 투하</span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. GWANGGAETO — 요동성 개마무사 기마 돌격 (Detailed Cavalry + Full Keyboard)
 * ============================================================================ */
function drawGaemamusaUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lean: number,
  elapsed: number,
  dashing: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);

  const gallop = Math.sin(elapsed * (dashing ? 22 : 15));

  // Dash golden speed aura
  if (dashing) {
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 36);
    aura.addColorStop(0, "rgba(255, 224, 130, 0.5)");
    aura.addColorStop(1, "rgba(255, 160, 60, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snow dust puffs kicked up behind galloping hooves
  ctx.fillStyle = "rgba(220, 238, 255, 0.45)";
  ctx.beginPath();
  ctx.arc(-10, 26 + gallop * 3, 5, 0, Math.PI * 2);
  ctx.arc(10, 26 - gallop * 3, 5, 0, Math.PI * 2);
  ctx.fill();

  // Iron-Barded Goguryeo Warhorse Body (마갑 군마)
  const horseGrad = ctx.createLinearGradient(-14, -22, 14, 24);
  horseGrad.addColorStop(0, "#4c525d");
  horseGrad.addColorStop(0.5, "#2b2f38");
  horseGrad.addColorStop(1, "#1a1c22");
  ctx.fillStyle = horseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, 13, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c9a050";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Iron Horse Face-Mask (마면주) & Ears
  ctx.fillStyle = "#5c6370";
  ctx.beginPath();
  ctx.ellipse(0, -22, 6.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e6be63";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Flowing Crimson Commander Cape billowing behind rider
  const capeSway = Math.sin(elapsed * 12) * 5;
  ctx.fillStyle = "#a82422";
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.lineTo(-14 + capeSway, 27);
  ctx.lineTo(14 + capeSway, 27);
  ctx.lineTo(9, 2);
  ctx.closePath();
  ctx.fill();

  // Armored Rider Shoulders & Gold Lamellar Cuirass
  ctx.fillStyle = "#2c2a32";
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e2b85e";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Long Gleaming Goguryeo Cavalry Lance (기창) held on right side
  ctx.strokeStyle = "#8a5a32";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(13, 18);
  ctx.lineTo(13, -36);
  ctx.stroke();
  ctx.fillStyle = "#eef6ff";
  ctx.beginPath();
  ctx.moveTo(13, -46);
  ctx.lineTo(9.5, -34);
  ctx.lineTo(16.5, -34);
  ctx.closePath();
  ctx.fill();

  // Rider Helmet & Twin Golden Pheasant Feathers (조우관)
  ctx.fillStyle = "#3a3e48";
  ctx.beginPath();
  ctx.arc(0, -4, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2cb6e";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-13, -20);
  ctx.moveTo(4, -8);
  ctx.lineTo(13, -20);
  ctx.stroke();

  ctx.restore();
}

function drawBurningBarricadeUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsed: number
) {
  ctx.save();
  ctx.translate(x, y);
  // Sharpened crossed timber stakes
  ctx.strokeStyle = "#6e472a";
  ctx.lineWidth = 5;
  for (const ox of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(ox - 8, 12);
    ctx.lineTo(ox + 8, -12);
    ctx.moveTo(ox + 8, 12);
    ctx.lineTo(ox - 8, -12);
    ctx.stroke();
  }
  ctx.fillStyle = "#54321c";
  ctx.fillRect(-30, -4, 60, 9);

  // Flickering animated barrier flames
  for (const fx of [-18, 0, 18]) {
    const fh = 11 + Math.sin(elapsed * 18 + fx) * 4;
    ctx.fillStyle = "#ff5c24";
    ctx.beginPath();
    ctx.moveTo(fx - 7, 2);
    ctx.quadraticCurveTo(fx, -fh - 6, fx + 7, 2);
    ctx.fill();
    ctx.fillStyle = "#ffd966";
    ctx.beginPath();
    ctx.moveTo(fx - 4, 2);
    ctx.quadraticCurveTo(fx, -fh, fx + 4, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSamjokoBannerUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsed: number
) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
  glow.addColorStop(0, "rgba(255, 218, 114, 0.7)");
  glow.addColorStop(1, "rgba(255, 190, 60, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  const wave = Math.sin(elapsed * 7 + y * 0.04) * 3;
  // Golden War Banner Cloth
  ctx.fillStyle = "#e8be5b";
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(14 + wave, -16);
  ctx.lineTo(12 + wave, 14);
  ctx.lineTo(0, 20);
  ctx.lineTo(-14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#fff1be";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Emblem
  ctx.fillStyle = "#1d140e";
  ctx.font = "bold 12px serif";
  ctx.textAlign = "center";
  ctx.fillText("영락", 0, 4);
  ctx.restore();
}

function GwanggaetoCavalryGame({
  legacyBuffs,
  onScoreChange,
  onFinish,
}: MiniGamePlayProps) {
  const totalDuration = GAME_DURATION_SEC + legacyBuffs.extraTimeSec;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef(1);
  const visualXRef = useRef(260);
  const dashTimerRef = useRef(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldReadyRef = useRef(legacyBuffs.hasShield);
  const itemsRef = useRef<Array<{ lane: number; y: number; kind: "banner" | "hazard" }>>([]);
  const shakeRef = useRef(0);

  const shiftLane = useCallback((dir: -1 | 1) => {
    laneRef.current = Math.max(0, Math.min(2, laneRef.current + dir));
    soundEngine.playClick();
  }, []);

  const triggerDash = useCallback(() => {
    if (dashTimerRef.current <= 0) {
      dashTimerRef.current = 1.1;
      soundEngine.playChoice();
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        shiftLane(-1);
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        shiftLane(1);
      } else if (e.code === "Digit1" || e.code === "Numpad1") {
        laneRef.current = 0;
        soundEngine.playClick();
      } else if (e.code === "Digit2" || e.code === "Numpad2") {
        laneRef.current = 1;
        soundEngine.playClick();
      } else if (e.code === "Digit3" || e.code === "Numpad3") {
        laneRef.current = 2;
        soundEngine.playClick();
      } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        triggerDash();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shiftLane, triggerDash]);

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
      dashTimerRef.current = Math.max(0, dashTimerRef.current - dt);
      const dashing = dashTimerRef.current > 0;

      if (elapsed >= totalDuration && !finished) {
        finished = true;
        onFinish(scoreRef.current);
        return;
      }

      const targetX = LANE_X[laneRef.current];
      const dx = targetX - visualXRef.current;
      visualXRef.current += dx * Math.min(1, dt * 16);
      const lean = Math.max(-0.24, Math.min(0.24, dx * 0.004));

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.36, 0.65 - elapsed * 0.012);
        const lane = Math.floor(Math.random() * 3);
        const kind = Math.random() > 0.45 ? "banner" : "hazard";
        itemsRef.current.push({ lane, y: -24, kind });
      }

      const speed = (230 + elapsed * 7) * (dashing ? 1.35 : 1);
      for (let i = itemsRef.current.length - 1; i >= 0; i--) {
        const it = itemsRef.current[i];
        it.y += speed * dt;
        if (it.y > H - 86 && it.y < H - 28 && it.lane === laneRef.current) {
          itemsRef.current.splice(i, 1);
          if (it.kind === "banner") {
            comboRef.current += 1;
            const dashBonus = dashing ? 45 : 0;
            const comboPts = Math.round(
              comboRef.current * 24 * legacyBuffs.comboMultiplier
            );
            const pts = 130 + comboPts + dashBonus;
            scoreRef.current += pts;
            soundEngine.playCombo(comboRef.current);
            onScoreChange(
              scoreRef.current,
              comboRef.current,
              dashing ? `개마 돌격 돌파! +${pts}` : `요동 관문 돌파! +${pts}`
            );
          } else if (shieldReadyRef.current) {
            shieldReadyRef.current = false;
            soundEngine.playHit();
            onScoreChange(
              scoreRef.current,
              comboRef.current,
              "🛡️ 학익진 방어막 발동! 콤보 유지"
            );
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

      // Snowy Liaodong Battlefield Road
      ctx.fillStyle = "#16202b";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#263445";
      ctx.fillRect(55, 0, W - 110, H);

      // Snowdrifts & road stone borders
      ctx.fillStyle = "rgba(218, 234, 248, 0.16)";
      ctx.fillRect(50, 0, 8, H);
      ctx.fillRect(W - 58, 0, 8, H);

      ctx.strokeStyle = "rgba(220, 238, 255, 0.25)";
      ctx.setLineDash([14, 14]);
      ctx.lineDashOffset = -elapsed * (dashing ? 340 : 220);
      ctx.lineWidth = 2;
      [190, 330].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Detailed War Banners & Burning Barricades
      for (const it of itemsRef.current) {
        const x = LANE_X[it.lane];
        if (it.kind === "banner") {
          drawSamjokoBannerUnit(ctx, x, it.y, elapsed);
        } else {
          drawBurningBarricadeUnit(ctx, x, it.y, elapsed);
        }
      }

      // Detailed Goguryeo Gaemamusa Armored Cavalry Unit
      drawGaemamusaUnit(ctx, visualXRef.current, H - 54, lean, elapsed, dashing);

      const remRatio = Math.max(0, 1 - elapsed / totalDuration);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#8ecae6";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);
      ctx.restore();

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [legacyBuffs.comboMultiplier, onFinish, onScoreChange, totalDuration]);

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
          ◀ A/← 좌측
        </button>
        <button type="button" className="btn-primary" onClick={triggerDash}>
          ⚡ Space 돌격
        </button>
        <button type="button" className="btn-secondary" onClick={() => shiftLane(1)}>
          우측 D/→ ▶
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. YU GWAN-SUN — 아우내 장터 만세 웨이브 (Taegeukgi Rhythm + Multi-Key)
 * ============================================================================ */
const MANSE_LABELS = ["대한", "독립", "만세", "자유"];
const MANSE_KEY_HINTS = ["D / 1 / ←", "F / 2 / ↓", "J / 3 / ↑", "K / 4 / →"];
const MANSE_CODE_MAP: Record<string, number> = {
  KeyD: 0, Digit1: 0, Numpad1: 0, ArrowLeft: 0,
  KeyF: 1, Digit2: 1, Numpad2: 1, ArrowDown: 1,
  KeyJ: 2, Digit3: 2, Numpad3: 2, ArrowUp: 2,
  KeyK: 3, Digit4: 3, Numpad4: 3, ArrowRight: 3,
};

function drawTaegeukNoteUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Warm parchment medallion disk
  ctx.fillStyle = "#faf5ea";
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2c66d";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner spinning red-over-blue Taegeuk
  ctx.rotate(angle);
  const R = 11.5;
  ctx.fillStyle = "#1a4999";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d42f39";
  ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d42f39";
  ctx.beginPath();
  ctx.arc(-R / 2, 0, R / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a4999";
  ctx.beginPath();
  ctx.arc(R / 2, 0, R / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function YuGwanSunManseGame({
  legacyBuffs,
  onScoreChange,
  onFinish,
}: MiniGamePlayProps) {
  const totalDuration = GAME_DURATION_SEC + legacyBuffs.extraTimeSec;
  const hitWindow = 50 * legacyBuffs.precisionBoost;
  const perfectWindow = 23 * legacyBuffs.precisionBoost;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldReadyRef = useRef(legacyBuffs.hasShield);
  const notesRef = useRef<Array<{ lane: number; y: number }>>([]);
  const ripplesRef = useRef<Array<{ x: number; y: number; r: number; alpha: number; label: string }>>([]);
  const padFlashRef = useRef([0, 0, 0, 0]);
  const [activePad, setActivePad] = useState<number | null>(null);

  const hitLane = useCallback(
    (lane: number) => {
      const HIT_Y = 258;
      const LANE_X = [78, 198, 322, 442];
      padFlashRef.current[lane] = 1;
      setActivePad(lane);
      window.setTimeout(() => setActivePad((prev) => (prev === lane ? null : prev)), 130);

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

      if (bestIdx >= 0 && bestDist < hitWindow) {
        notesRef.current.splice(bestIdx, 1);
        comboRef.current += 1;
        const perfect = bestDist < perfectWindow;
        const comboPts = Math.round(
          comboRef.current * 20 * legacyBuffs.comboMultiplier
        );
        const pts = (perfect ? 150 : 95) + comboPts;
        scoreRef.current += pts;
        soundEngine.playCombo(comboRef.current);
        ripplesRef.current.push({
          x: LANE_X[lane],
          y: HIT_Y,
          r: 18,
          alpha: 1,
          label: perfect ? "PERFECT!" : "GOOD!",
        });
        onScoreChange(
          scoreRef.current,
          comboRef.current,
          `${MANSE_LABELS[lane]}! ${perfect ? "PERFECT" : "GOOD"} +${pts}`
        );
      } else if (shieldReadyRef.current) {
        shieldReadyRef.current = false;
        soundEngine.playHit();
        onScoreChange(
          scoreRef.current,
          comboRef.current,
          "🛡️ 학익진 방어막 발동! 콤보 유지"
        );
      } else {
        comboRef.current = 0;
        soundEngine.playMiss();
        onScoreChange(scoreRef.current, 0, "박자를 맞춰주세요!");
      }
    },
    [hitWindow, legacyBuffs.comboMultiplier, onScoreChange, perfectWindow]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = MANSE_CODE_MAP[e.code];
      if (idx !== undefined) {
        e.preventDefault();
        hitLane(idx);
      }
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

      if (elapsed >= totalDuration && !finished) {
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
        if (notesRef.current[i].y > H + 14) {
          notesRef.current.splice(i, 1);
          comboRef.current = 0;
        }
      }

      // Spring cherry-blossom twilight sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#24141d");
      grad.addColorStop(1, "#3f2230");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Drifting cherry blossom petals & vertical lane guide beams
      for (let p = 0; p < 14; p++) {
        const px = ((p * 73 + elapsed * 24) % (W + 20)) - 10;
        const py = ((p * 41 + elapsed * 36) % (H + 20)) - 10;
        ctx.fillStyle = "rgba(255, 198, 218, 0.32)";
        ctx.beginPath();
        ctx.ellipse(px, py, 4.5, 2.5, elapsed + p, 0, Math.PI * 2);
        ctx.fill();
      }

      LANE_X.forEach((x, idx) => {
        padFlashRef.current[idx] = Math.max(0, padFlashRef.current[idx] - dt * 5);
        const flash = padFlashRef.current[idx];
        ctx.fillStyle = `rgba(255, 214, 148, ${0.04 + flash * 0.16})`;
        ctx.fillRect(x - 36, 18, 72, H - 18);
      });

      // Hit line & 4 glowing receptor rings
      ctx.strokeStyle = "rgba(248, 206, 126, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, HIT_Y);
      ctx.lineTo(W - 20, HIT_Y);
      ctx.stroke();

      LANE_X.forEach((x, idx) => {
        const flash = padFlashRef.current[idx];
        ctx.strokeStyle = flash > 0.1 ? "#ffe69c" : "rgba(255, 224, 168, 0.5)";
        ctx.lineWidth = flash > 0.1 ? 3.5 : 2;
        ctx.beginPath();
        ctx.arc(x, HIT_Y, 22 + flash * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,244,226,0.85)";
        ctx.font = "bold 12px serif";
        ctx.textAlign = "center";
        ctx.fillText(MANSE_LABELS[idx], x, HIT_Y + 4);
      });

      // Descending Spinning Taegeukgi Medallions
      for (const n of notesRef.current) {
        drawTaegeukNoteUnit(ctx, LANE_X[n.lane], n.y, elapsed * 2.2 + n.lane);
      }

      // Hit ripples & calligraphy callout
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.r += dt * 115;
        rp.alpha -= dt * 2.2;
        if (rp.alpha <= 0) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 206, 222, ${rp.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 236, 178, ${rp.alpha})`;
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(rp.label, rp.x, rp.y - 26 - (1 - rp.alpha) * 18);
      }

      const remRatio = Math.max(0, 1 - elapsed / totalDuration);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(14, 10, W - 28, 8);
      ctx.fillStyle = "#f27488";
      ctx.fillRect(14, 10, (W - 28) * remRatio, 8);

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish, totalDuration]);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
      <canvas ref={canvasRef} className="minigame-canvas" />
      <div className="manse-pad-row">
        {MANSE_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            className={`manse-pad-btn ${activePad === idx ? "active" : ""}`}
            onPointerDown={() => hitLane(idx)}
          >
            <strong>{label}</strong>
            <span>{MANSE_KEY_HINTS[idx]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN MODAL WRAPPER (WITH MODAL-WIDE KEYBOARD NAVIGATION & LEGACY BUFFS)
 * ============================================================================ */
function MiniGameInner({ heroId }: { heroId: HeroId }) {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame);
  const completeMiniGame = useGameStore((s) => s.completeMiniGame);
  const unlockedLegacyIds = useGameStore((s) => s.unlockedLegacyIds);
  const meta = HERO_MINIGAMES[heroId];
  const chapter = getHeroChapter(heroId);

  const legacyBuffs: MiniGameLegacyBuffs = {
    extraTimeSec: unlockedLegacyIds.includes("sejong") ? 4 : 0,
    hasShield: unlockedLegacyIds.includes("yisunsin"),
    precisionBoost: unlockedLegacyIds.includes("jeongjo") ? 1.35 : 1,
    comboMultiplier: unlockedLegacyIds.includes("gwanggaeto") ? 1.25 : 1,
    scoreMultiplier: unlockedLegacyIds.includes("yugwansun") ? 1.15 : 1,
  };
  const activeLegacySkills = CHRONO_LEGACY_ORDER.filter((id) =>
    unlockedLegacyIds.includes(id)
  ).map((id) => CHRONO_LEGACY_SKILLS[id]);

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
    (rawScore: number) => {
      const finalScore = Math.round(rawScore * legacyBuffs.scoreMultiplier);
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
    [
      completeMiniGame,
      heroId,
      legacyBuffs.scoreMultiplier,
      meta.aRankThreshold,
      meta.sRankThreshold,
    ]
  );

  const startRun = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playChoice();
    setScore(0);
    setCombo(0);
    setFeedback(meta.controlsHint);
    setRunNonce((n) => n + 1);
    setPhase("playing");
  }, [meta.controlsHint]);

  // Modal-wide keyboard shortcuts: Space/Enter start, R retry, Esc close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "Escape") {
        e.preventDefault();
        closeMiniGame();
        return;
      }
      if (phase === "ready" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        startRun();
      } else if (phase === "result") {
        if (e.code === "KeyR" || e.code === "Space") {
          e.preventDefault();
          startRun();
        } else if (e.code === "Enter") {
          e.preventDefault();
          closeMiniGame();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeMiniGame, phase, startRun]);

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
          {activeLegacySkills.length > 0 && phase !== "result" && (
            <div className="minigame-legacy-strip" aria-label="활성화된 시대 계승 버프">
              {activeLegacySkills.map((sk) => (
                <span key={sk.heroId} className="minigame-legacy-pill" title={sk.miniGameEffect}>
                  {sk.icon} {sk.name}
                </span>
              ))}
            </div>
          )}

          {phase === "ready" && (
            <div className="minigame-ready-box">
              <div
                className="minigame-genre-pill"
                style={{ borderColor: meta.accentColor, color: meta.accentColor }}
              >
                {meta.genreTag} · {GAME_DURATION_SEC + legacyBuffs.extraTimeSec}초 시그니처 시련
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
                시련 시작하기 (Space / Enter)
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
                  legacyBuffs={legacyBuffs}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "yisunsin" && (
                <YiSunSinNavalGame
                  key={runNonce}
                  legacyBuffs={legacyBuffs}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "jeongjo" && (
                <JeongjoCraneGame
                  key={runNonce}
                  legacyBuffs={legacyBuffs}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "gwanggaeto" && (
                <GwanggaetoCavalryGame
                  key={runNonce}
                  legacyBuffs={legacyBuffs}
                  onScoreChange={handleScoreChange}
                  onFinish={handleFinish}
                />
              )}
              {heroId === "yugwansun" && (
                <YuGwanSunManseGame
                  key={runNonce}
                  legacyBuffs={legacyBuffs}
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
                {legacyBuffs.scoreMultiplier > 1 && (
                  <span style={{ fontSize: "12px", color: "#ffc2d4", marginLeft: "6px" }}>
                    (🌸 만세의 연대 +15% 적용)
                  </span>
                )}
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
                  다시 도전 (R)
                </button>
                <button
                  id="btn-finish-minigame"
                  type="button"
                  className="btn-primary"
                  onClick={closeMiniGame}
                >
                  확인 · 복귀 (Enter)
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
