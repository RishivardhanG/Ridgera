"use client";

import React, { useMemo, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { CameraRig } from "./camera/CameraRig";
import { Studio } from "./world/Studio";
import { Floor } from "./world/Floor";
import { Atmosphere } from "./world/Atmosphere";
import { HandModel } from "./world/HandModel";
import { DebugHUD } from "./debug/DebugHUD";
import { PostFX } from "./fx/PostFX";
import { bakeRidgeTexture } from "./ridge/RidgeBaker";
import { createFingertipMaterial } from "./material/createFingertipMaterial";
import { ShaderDirector } from "./director/ShaderDirector";
import { useRidgeStore } from "@/experience/state/store";
import { QUALITY_PRESETS } from "@/config/quality";

export function Scene() {
  const { gl } = useThree();
  const quality = useRidgeStore((s) => s.quality);
  const setQuality = useRidgeStore((s) => s.setQuality);
  const setPhase = useRidgeStore((s) => s.setPhase);
  const bakeSize = QUALITY_PRESETS[quality]?.bakeSize || 2048;

  // 1. Bake offscreen ridge texture on GPU once
  const bakeResult = useMemo(() => {
    return bakeRidgeTexture(gl, bakeSize);
  }, [gl, bakeSize]);

  // 2. Mark phase as ready once bake completes
  useEffect(() => {
    if (bakeResult.texture) {
      setPhase("ready");
    }
  }, [bakeResult, setPhase]);

  // 3. Create patched MeshPhysicalMaterial with shared uniforms
  const fingertipInstance = useMemo(() => {
    return createFingertipMaterial(bakeResult.texture, bakeSize);
  }, [bakeResult, bakeSize]);

  return (
    <>
      <PerformanceMonitor
        onDecline={() => setQuality("medium")}
        onIncline={() => setQuality("high")}
      />
      <CameraRig />
      <Studio />
      <Atmosphere />
      <Floor />
      <HandModel fingertipMaterial={fingertipInstance.material} />
      <ShaderDirector uniforms={fingertipInstance.uniforms} />
      <PostFX />
      <DebugHUD />
    </>
  );
}
