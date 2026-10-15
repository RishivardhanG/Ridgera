"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { FingertipUniforms } from "../material/patchPhysical";
import {
  computeStoryWeights,
  computeFinalWeights,
} from "./storyWeights";
import { userWeights } from "@/experience/state/userWeights";
import { scrollState } from "@/experience/scroll/scrollState";
import { parseDebugParams } from "@/config/debugParams";

interface ShaderDirectorProps {
  uniforms: FingertipUniforms;
}

export function ShaderDirector({ uniforms }: ShaderDirectorProps) {
  const psRef = useRef<number | null>(null);
  const debugParamsRef = useRef(parseDebugParams());

  useFrame((state, delta) => {
    const targetP = debugParamsRef.current.pOverride ?? scrollState.progress;

    // Smooth exponential damping matching camera: λ = 7.0
    const isTouch = typeof window !== "undefined" && "ontouchstart" in window;
    const lambda = isTouch ? 9.0 : 7.0;

    if (psRef.current === null) {
      psRef.current = targetP;
    } else {
      const alpha = 1.0 - Math.exp(-lambda * Math.min(delta, 0.1));
      psRef.current += (targetP - psRef.current) * alpha;
    }

    const ps = psRef.current;

    // 1. Compute story weights across chapters 1–4
    const story = computeStoryWeights(ps);

    // 2. Blend with interactive chapter 5 user weights
    const final = computeFinalWeights(ps, story, userWeights);

    // 3. Mutate shared uniforms object directly (zero recompile, zero React render)
    uniforms.uW.value.set(
      final.uW[0],
      final.uW[1],
      final.uW[2],
      final.uW[3]
    );

    uniforms.uWavefront.value = final.uWavefront;
    uniforms.uReveal.value = final.uReveal;
    uniforms.uTune.value.z = final.mosaicCells;

    // uFrame = floor(t * 30) for 30 Hz micro-jitter oscillation per §2.7
    uniforms.uFrame.value = Math.floor(state.clock.elapsedTime * 30.0);
    uniforms.uBump.value = 1.0;
  });

  return null;
}
