"use client";

import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";
import { GyeongbokgungWorld } from "./GyeongbokgungWorld";
import { MissionEffects3D } from "./MissionEffects3D";
import { PalaceNpcs } from "./PalaceNpcs";
import { SejongController } from "./SejongCharacter";

export function GameCanvas() {
  const [webglError, setWebglError] = useState(false);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const isLowSpec = graphicsQuality === "low";

  if (webglError) {
    return (
      <div
        className="canvas-layer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#191512",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div className="royal-panel" style={{ padding: "24px", maxWidth: "420px" }}>
          <h2 style={{ fontFamily: "var(--font-serif)", marginBottom: "8px" }}>
            3D WebGL 초기화 실패
          </h2>
          <p style={{ fontSize: "14px", color: "var(--hanji-muted)", lineHeight: 1.6 }}>
            현재 브라우저 환경에서 WebGL 렌더링을 사용할 수 없습니다.
            하드웨어 가속을 활성화하거나 최신 브라우저에서 열어주세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="canvas-layer" id="gyeongbokgung-canvas-container">
      <Canvas
        shadows={isLowSpec ? false : "soft"}
        dpr={isLowSpec ? [0.85, 1.15] : [1, 1.5]}
        camera={{ position: [0, 3.2, 25.5], fov: 54, near: 0.2, far: 260 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
            setWebglError(true);
          });
        }}
      >
        <GyeongbokgungWorld />
        <SejongController />
        <PalaceNpcs />
        <MissionEffects3D />
      </Canvas>
    </div>
  );
}
