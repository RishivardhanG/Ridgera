"use client";

import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Scene } from "./Scene";
import { useRidgeStore } from "@/experience/state/store";
import { QUALITY_PRESETS } from "@/config/quality";

export default function SceneCanvas() {
  const canvasActive = useRidgeStore((s) => s.canvasActive);
  const quality = useRidgeStore((s) => s.quality);

  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.high;

  const glConfig = useMemo(
    () => ({
      powerPreference: "high-performance" as const,
      antialias: true,
      alpha: false,
      stencil: false,
      toneMapping: THREE.AgXToneMapping,
      toneMappingExposure: 1.0,
      outputColorSpace: THREE.SRGBColorSpace,
    }),
    []
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1,
      }}
      aria-hidden="true"
    >
      <Canvas
        frameloop={canvasActive ? "always" : "never"}
        dpr={[1, preset.dprCap]}
        gl={glConfig}
        camera={{
          position: [-0.9, 1.05, 3.7],
          fov: 34,
          near: 0.02,
          far: 30,
        }}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
