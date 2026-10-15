"use client";

import React from "react";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { useRidgeStore } from "@/experience/state/store";
import { QUALITY_PRESETS } from "@/config/quality";

export function PostFX() {
  const quality = useRidgeStore((s) => s.quality);
  const enabled = QUALITY_PRESETS[quality]?.postFx ?? true;

  if (!enabled) {
    return null;
  }

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {/* 1. Subtle AgX-tuned Bloom: glints on ridge crests, zero blinding blow-out */}
      <Bloom
        luminanceThreshold={0.90}
        luminanceSmoothing={0.12}
        intensity={0.22}
        mipmapBlur
      />

      {/* 2. Micro Film Grain for tactile photographic density */}
      <Noise opacity={0.035} />

      {/* 3. Outer Obsidian Vignette */}
      <Vignette eskil={false} offset={0.32} darkness={0.65} />
    </EffectComposer>
  );
}
