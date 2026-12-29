"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Pause, Play, RotateCw, Volume2, X } from "lucide-react";
import * as THREE from "three";
import { soundEngine } from "@/lib/audio/soundEngine";
import { useGameStore } from "@/store/gameStore";
import type { HeroId } from "@/types/game";

interface MuseumRelicSpec {
  id: HeroId;
  name: string;
  era: string;
  designation: string;
  curatorNote: string;
  voiceSpeaker: string;
  voiceLine: string;
  accentColor: string;
}

const MUSEUM_RELICS: MuseumRelicSpec[] = [
  {
    id: "sejong",
    name: "혼천의 & 앙부일구",
    era: "조선 세종 (1433~1434)",
    designation: "국보급 조선 자주 천문 의기",
    curatorNote:
      "한양의 위도(북위 37°39')에 맞춰 제작된 천체 관측기 혼천의와, 백성 누구나 그림자로 시각을 읽을 수 있도록 종로에 설치한 오목 해시계 앙부일구입니다.",
    voiceSpeaker: "장영실",
    voiceLine:
      "전하! 드디어 한양의 위도에 맞춘 혼천의와 앙부일구의 시제품이 완성되었사옵니다. 이제 명나라의 역법에 기대지 않고도 조선의 절기와 시각을 정확히 잴 수 있사옵니다.",
    accentColor: "#d5a956",
  },
  {
    id: "yisunsin",
    name: "철갑 거북선 (귀선)",
    era: "조선 선조 (1592 임진왜란)",
    designation: "세계 최초 돌격 장갑 전함",
    curatorNote:
      "등판에 쇠송곳을 꽂아 적병의 승선을 원천 차단하고, 용머리와 사방 포구에서 천자·지자총통을 발사해 한산도 대첩의 선봉에 선 충무공과 나대용의 걸작입니다.",
    voiceSpeaker: "나대용",
    voiceLine:
      "장군! 드디어 용두(龍頭)에서 유황 연기를 뿜고 등판에 송곳칼을 꽂은 귀선(거북선)의 진수가 끝났사옵니다. 적의 조총과 등선 백병전을 완벽히 막아낼 것이옵니다!",
    accentColor: "#46a6d8",
  },
  {
    id: "jeongjo",
    name: "정약용 거중기",
    era: "조선 정조 (1794 수원 화성)",
    designation: "실학 공학의 정수 · 도르래 기중기",
    curatorNote:
      "고정 도르래와 움직 도르래의 원리를 결합해 작은 힘으로 수 톤의 화강암 성돌을 들어 올려, 화성 축성 기간을 대폭 단축하고 백성의 땀을 덜어준 혁신 장치입니다.",
    voiceSpeaker: "다산 정약용",
    voiceLine:
      "전하! 전하께서 내려주신 《기기도설》을 연구해 도르래 여덟 개를 엮은 ‘거중기(擧重機)’와 수레 ‘유형거’를 완성하였사옵니다. 스무 장정이 매달릴 거석을 단 몇 사람의 힘으로 들어 올릴 수 있사옵니다!",
    accentColor: "#d9823c",
  },
  {
    id: "gwanggaeto",
    name: "광개토대왕릉비",
    era: "고구려 장수왕 2년 (414)",
    designation: "동북아 최대 6.39m 현무암 비석",
    curatorNote:
      "높이 6.39m의 거대한 응회암 4면에 1,775자의 예서체로 영락대왕의 건국 신화와 64성 1,400촌 정복 위업을 새긴 고구려 제국의 상징입니다.",
    voiceSpeaker: "태학 박사",
    voiceLine:
      "태왕 폐하, 영락 22년 동안 64개 성, 1,400개 촌락을 평정하시고 백성이 태평성대를 누리고 있사옵니다. 후대에 전할 태왕의 마지막 천명을 내려 주시옵소서.",
    accentColor: "#8ecae6",
  },
  {
    id: "yugwansun",
    name: "1919 아우내 태극기",
    era: "일제강점기 (1919.4.1)",
    designation: "3·1 독립만세운동의 상징",
    curatorNote:
      "18세 유관순 열사가 고향 천안 아우내 장터로 돌아와 밤새 직접 만들어 군중에게 나누어 주며 대한독립 만세를 외쳤던 자유와 주권의 깃발입니다.",
    voiceSpeaker: "유관순 열사",
    voiceLine:
      "어르신, 제가 경성에서 몰래 품고 온 독립선언서가 여기 있습니다. 4월 1일 아우내 장날, 온 고을 백성이 함께 태극기를 들고 평화로운 만세의 함성을 올려야 합니다!",
    accentColor: "#e65c6b",
  },
];

/* Procedural 3D Models for Each National Treasure */
function HoncheonuiModel() {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (outerRingRef.current) outerRingRef.current.rotation.y += dt * 0.45;
    if (innerRingRef.current) innerRingRef.current.rotation.x += dt * 0.65;
  });

  return (
    <group position={[0, 0.25, 0]}>
      {/* Base Stand */}
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[0.9, 1.05, 0.22, 24]} />
        <meshStandardMaterial color="#3c2b1e" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 0.72, 16]} />
        <meshStandardMaterial color="#c99b43" roughness={0.28} metalness={0.82} />
      </mesh>
      {/* Armillary Brass Rings */}
      <mesh ref={outerRingRef} position={[0, 0.2, 0]}>
        <torusGeometry args={[0.85, 0.045, 16, 48]} />
        <meshStandardMaterial color="#e0b65c" roughness={0.25} metalness={0.86} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0.2, 0]} rotation={[0.5, 0.8, 0]}>
        <torusGeometry args={[0.66, 0.038, 16, 48]} />
        <meshStandardMaterial color="#d4a048" roughness={0.25} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.032, 16, 48]} />
        <meshStandardMaterial color="#b98632" roughness={0.3} metalness={0.82} />
      </mesh>
      {/* Center Celestial Earth Globe */}
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial
          color="#2c6f82"
          emissive="#1a4e5e"
          emissiveIntensity={0.45}
          roughness={0.35}
          metalness={0.4}
        />
      </mesh>
    </group>
  );
}

function TurtleShipModel() {
  const shipRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (shipRef.current) {
      shipRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.045;
      shipRef.current.position.y = Math.sin(clock.elapsedTime * 2.0) * 0.06;
    }
  });

  return (
    <group ref={shipRef} position={[0, -0.1, 0]}>
      {/* Timber Hull */}
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[1.15, 0.42, 2.3]} />
        <meshStandardMaterial color="#5c3e26" roughness={0.72} />
      </mesh>
      {/* Iron-Spiked Armored Dome */}
      <mesh position={[0, 0.14, -0.05]} scale={[1.05, 0.62, 1.9]}>
        <sphereGeometry args={[0.58, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#586961" roughness={0.42} metalness={0.68} />
      </mesh>
      {/* Iron Roof Spikes */}
      {[-0.5, 0, 0.5].map((z) =>
        [-0.25, 0.25].map((x) => (
          <mesh key={`${x}-${z}`} position={[x, 0.48, z]}>
            <coneGeometry args={[0.045, 0.18, 6]} />
            <meshStandardMaterial color="#b4c0c4" metalness={0.85} roughness={0.25} />
          </mesh>
        ))
      )}
      {/* Golden Dragon Head Prow */}
      <mesh position={[0, 0.2, 1.28]} rotation={[0.45, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 0.56, 12]} />
        <meshStandardMaterial color="#d8a848" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.42, 1.48]}>
        <boxGeometry args={[0.28, 0.24, 0.34]} />
        <meshStandardMaterial color="#e8be5f" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Side Cannon Ports */}
      {[-0.65, 0, 0.65].map((z) => (
        <React.Fragment key={z}>
          <mesh position={[-0.62, -0.06, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.22, 8]} />
            <meshStandardMaterial color="#2a2a2d" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0.62, -0.06, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.22, 8]} />
            <meshStandardMaterial color="#2a2a2d" metalness={0.8} roughness={0.3} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

function GeojunggiModel() {
  const stoneRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (stoneRef.current) {
      stoneRef.current.position.y = -0.35 + Math.sin(clock.elapsedTime * 1.4) * 0.28;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Four Wooden Gantry Pillars */}
      {[
        [-0.7, -0.5],
        [0.7, -0.5],
        [-0.7, 0.5],
        [0.7, 0.5],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0, z]}>
          <boxGeometry args={[0.14, 1.8, 0.14]} />
          <meshStandardMaterial color="#7a4c28" roughness={0.78} />
        </mesh>
      ))}
      {/* Top Cross Beams */}
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[1.7, 0.18, 1.25]} />
        <meshStandardMaterial color="#8f5a30" roughness={0.72} />
      </mesh>
      {/* Pulley Wheels */}
      <mesh position={[0, 0.64, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.18, 20]} />
        <meshStandardMaterial color="#d5a956" metalness={0.65} roughness={0.32} />
      </mesh>
      {/* Hoist Rope */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.92, 8]} />
        <meshStandardMaterial color="#e0cfa4" roughness={0.9} />
      </mesh>
      {/* Suspended Granite Hwaseong Block */}
      <mesh ref={stoneRef} position={[0, -0.35, 0]}>
        <boxGeometry args={[0.78, 0.42, 0.58]} />
        <meshStandardMaterial color="#cfc6b5" roughness={0.85} />
      </mesh>
    </group>
  );
}

function GwanggaetoSteleModel() {
  return (
    <group position={[0, -0.1, 0]}>
      {/* Stepped Foundation */}
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[1.45, 0.28, 1.3]} />
        <meshStandardMaterial color="#585a60" roughness={0.9} />
      </mesh>
      {/* Monumental Basalt Monolith */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.82, 1.92, 0.64]} />
        <meshStandardMaterial color="#3c4048" roughness={0.86} />
      </mesh>
      {/* Glowing Golden Carved Inscription Strips */}
      {[-0.22, 0, 0.22].map((x) => (
        <mesh key={x} position={[x, 0.14, 0.33]}>
          <planeGeometry args={[0.08, 1.48]} />
          <meshBasicMaterial color="#e8be63" transparent opacity={0.82} />
        </mesh>
      ))}
    </group>
  );
}

function TaegeukgiModel() {
  const flagRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 240;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#faf6ee";
      ctx.fillRect(0, 0, 360, 240);
      // Taegeuk center
      ctx.save();
      ctx.translate(180, 120);
      ctx.beginPath();
      ctx.arc(0, 0, 48, Math.PI, 0);
      ctx.fillStyle = "#c9313d";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI);
      ctx.fillStyle = "#224a94";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-24, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#c9313d";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(24, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#224a94";
      ctx.fill();
      ctx.restore();

      // 4 Trigrams
      ctx.fillStyle = "#19191c";
      const drawBar = (cx: number, cy: number, ang: number, broken: boolean[]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        broken.forEach((isBroken, idx) => {
          const y = (idx - 1) * 11;
          if (isBroken) {
            ctx.fillRect(-24, y - 3, 21, 6);
            ctx.fillRect(3, y - 3, 21, 6);
          } else {
            ctx.fillRect(-24, y - 3, 48, 6);
          }
        });
        ctx.restore();
      };
      drawBar(82, 58, -0.58, [false, false, false]);
      drawBar(278, 182, -0.58, [true, true, true]);
      drawBar(278, 58, 0.58, [true, false, true]);
      drawBar(82, 182, 0.58, [false, true, false]);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.elapsedTime * 2.1) * 0.16;
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* Flagpole */}
      <mesh position={[-0.78, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 2.2, 12]} />
        <meshStandardMaterial color="#966c44" roughness={0.6} />
      </mesh>
      <mesh position={[-0.78, 1.15, 0]}>
        <sphereGeometry args={[0.09, 14, 14]} />
        <meshStandardMaterial color="#e4ba5d" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Waving Taegeukgi */}
      <mesh ref={flagRef} position={[0.05, 0.46, 0]}>
        <planeGeometry args={[1.62, 1.08]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.65} />
      </mesh>
    </group>
  );
}

function TurntableRig({
  relicId,
  autoSpin,
  dragRotYRef,
  dragRotXRef,
}: {
  relicId: HeroId;
  autoSpin: boolean;
  dragRotYRef: React.MutableRefObject<number>;
  dragRotXRef: React.MutableRefObject<number>;
}) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (!rigRef.current) return;
    if (autoSpin) {
      dragRotYRef.current += dt * 0.55;
    }
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      dragRotYRef.current,
      Math.min(1, dt * 10)
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      dragRotXRef.current,
      Math.min(1, dt * 10)
    );
  });

  return (
    <group ref={rigRef}>
      {relicId === "sejong" && <HoncheonuiModel />}
      {relicId === "yisunsin" && <TurtleShipModel />}
      {relicId === "jeongjo" && <GeojunggiModel />}
      {relicId === "gwanggaeto" && <GwanggaetoSteleModel />}
      {relicId === "yugwansun" && <TaegeukgiModel />}
    </group>
  );
}

export function Relic3DViewerModal() {
  const activeDrawer = useGameStore((s) => s.activeDrawer);
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);

  const [selectedRelicId, setSelectedRelicId] = useState<HeroId>(selectedHeroId);
  const [autoSpin, setAutoSpin] = useState(true);

  const dragRotYRef = useRef(0.35);
  const dragRotXRef = useRef(0.12);
  const draggingRef = useRef(false);
  const lastPtRef = useRef({ x: 0, y: 0 });

  if (activeDrawer !== "relic3d") return null;

  const relic =
    MUSEUM_RELICS.find((r) => r.id === selectedRelicId) ?? MUSEUM_RELICS[0];

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="국보·유물 3D 360도 회전 감상실"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          soundEngine.stopSpeech();
          setActiveDrawer("none");
        }
      }}
    >
      <div className="royal-panel-strong modal-card" style={{ maxWidth: "740px" }}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title" style={{ fontSize: "18px" }}>
              🏺 3D 국보·유물 회전 감상실
            </h2>
            <div style={{ fontSize: "11.5px", color: "var(--hanji-muted)" }}>
              드래그하여 360° 회전 · 성우 해설 감상
            </div>
          </div>
          <button
            id="btn-close-relic3d"
            type="button"
            className="btn-ghost"
            aria-label="감상실 닫기"
            onClick={() => {
              soundEngine.stopSpeech();
              setActiveDrawer("none");
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ gap: "12px" }}>
          {/* 5 Relic Selector Pills */}
          <div className="relic3d-selector-row">
            {MUSEUM_RELICS.map((item) => (
              <button
                key={item.id}
                id={`btn-relic3d-${item.id}`}
                type="button"
                className={`relic3d-tab ${item.id === relic.id ? "active" : ""}`}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedRelicId(item.id);
                  dragRotYRef.current = 0.35;
                  dragRotXRef.current = 0.12;
                }}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Interactive 360° Three.js Stage */}
          <div
            className="relic3d-stage"
            onPointerDown={(e) => {
              draggingRef.current = true;
              lastPtRef.current = { x: e.clientX, y: e.clientY };
              setAutoSpin(false);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              const dx = e.clientX - lastPtRef.current.x;
              const dy = e.clientY - lastPtRef.current.y;
              lastPtRef.current = { x: e.clientX, y: e.clientY };
              dragRotYRef.current += dx * 0.012;
              dragRotXRef.current = Math.max(
                -0.65,
                Math.min(0.65, dragRotXRef.current + dy * 0.01)
              );
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerLeave={() => {
              draggingRef.current = false;
            }}
          >
            <Canvas camera={{ position: [0, 0.9, 4.1], fov: 42 }} dpr={[1, 2]}>
              <ambientLight intensity={0.68} />
              <directionalLight position={[4, 6, 5]} intensity={1.35} color="#fff2d6" />
              <pointLight position={[-3, 2, -3]} intensity={0.85} color={relic.accentColor} />
              <TurntableRig
                relicId={relic.id}
                autoSpin={autoSpin}
                dragRotYRef={dragRotYRef}
                dragRotXRef={dragRotXRef}
              />
              {/* Museum Pedestal Ring */}
              <mesh position={[0, -1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.15, 1.32, 40]} />
                <meshBasicMaterial color={relic.accentColor} transparent opacity={0.45} />
              </mesh>
            </Canvas>

            <div className="relic3d-stage-controls">
              <button
                type="button"
                className="intro-pill-btn"
                onClick={() => setAutoSpin((v) => !v)}
              >
                {autoSpin ? <Pause size={13} /> : <Play size={13} />}
                {autoSpin ? "자동 회전 중" : "자동 회전"}
              </button>
              <button
                type="button"
                className="intro-pill-btn"
                onClick={() => {
                  dragRotYRef.current = 0.35;
                  dragRotXRef.current = 0.12;
                }}
              >
                <RotateCw size={13} />
                각도 초기화
              </button>
            </div>
          </div>

          {/* Curator Card + Neural Voice Narration */}
          <div className="list-card">
            <div className="list-card-top" style={{ flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: "11px", color: relic.accentColor, fontWeight: 700 }}>
                  {relic.era} · {relic.designation}
                </div>
                <strong style={{ fontFamily: "var(--font-serif)", fontSize: "17px" }}>
                  {relic.name}
                </strong>
              </div>
              <button
                id="btn-relic3d-speak"
                type="button"
                className="btn-primary"
                style={{ padding: "7px 13px", fontSize: "12.5px" }}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.speakKorean(relic.voiceLine, relic.voiceSpeaker);
                }}
              >
                <Volume2 size={14} />
                성우 해설 듣기
              </button>
            </div>
            <p style={{ fontSize: "13px", lineHeight: 1.65, color: "var(--hanji-soft)" }}>
              {relic.curatorNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
