"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from "@react-three/postprocessing";
import type { BloomEffect, ChromaticAberrationEffect } from "postprocessing";
import * as THREE from "three";
import { useRidgeStore } from "@/experience/state/store";
import { scrollState } from "@/experience/scroll/scrollState";
import { QUALITY_PRESETS } from "@/config/quality";
import { smoothstep } from "../camera/trajectory";

export function PostFX() {
  const quality = useRidgeStore((s) => s.quality);
  const enabled = QUALITY_PRESETS[quality]?.postFx ?? true;

  const chromOffset = useMemo(() => new THREE.Vector2(0.0006, 0.0006), []);
  const chromAbRef = useRef<ChromaticAberrationEffect>(null);
  const bloomRef = useRef<BloomEffect>(null);

  useFrame(() => {
    const p = scrollState.progress;

    // Bloom intensity: 0.45 (hero) -> 0.80 (dive/scan)
    const diveScanBoost = smoothstep(0.30, 0.40, p) * (1 - smoothstep(0.75, 0.85, p));
    const bloomIntensity = 0.45 + 0.35 * diveScanBoost;

    if (bloomRef.current) {
      bloomRef.current.intensity = bloomIntensity;
    }

    // Chromatic aberration spike on glass crossing (p in [0.36, 0.42])
    const glassGlitch = smoothstep(0.35, 0.38, p) * (1 - smoothstep(0.40, 0.43, p));
    const offsetMag = 0.0006 + 0.0018 * glassGlitch;
    if (chromAbRef.current?.offset) {
      chromAbRef.current.offset.set(offsetMag, offsetMag);
    }
  });

  if (!enabled) {
    return null;
  }

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {/* 1. AgX Bloom */}
      <Bloom
        ref={bloomRef}
        luminanceThreshold={0.85}
        luminanceSmoothing={0.20}
        intensity={0.45}
        radius={0.70}
        mipmapBlur
      />

      {/* 2. Tactical chromatic aberration during glass dive */}
      <ChromaticAberration
        ref={chromAbRef}
        offset={chromOffset}
        radialModulation={true}
        modulationOffset={0.15}
      />

      {/* 3. Micro Film Grain for tactile photographic density */}
      <Noise opacity={0.035} />

      {/* 4. Outer Obsidian Vignette */}
      <Vignette eskil={false} offset={0.30} darkness={0.55} />
    </EffectComposer>
  );
}
