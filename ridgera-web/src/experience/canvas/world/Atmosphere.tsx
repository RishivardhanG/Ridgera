"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep } from "../camera/trajectory";

/**
 * Atmosphere & Fog Controller (§4)
 * FogExp2 density curve:
 * 0.00-0.16 -> 0.060
 * 0.33      -> 0.085
 * 0.40-0.50 -> 0.110
 * 0.67      -> 0.070
 * 0.83      -> 0.050
 * 1.00      -> 0.040
 * Fog color #06050B shifting to #04161A during dive and returning by 0.60.
 */
export function Atmosphere() {
  const fogRef = useRef<THREE.FogExp2>(null);
  const colorObsidian = useRef(new THREE.Color("#06050B"));
  const colorDive = useRef(new THREE.Color("#04161A"));
  const currentColor = useRef(new THREE.Color("#06050B"));

  useFrame(() => {
    const p = scrollState.progress;

    // Density interpolation
    let density = 0.060;
    if (p < 0.16) {
      density = 0.060;
    } else if (p < 0.33) {
      const t = (p - 0.16) / 0.17;
      density = 0.060 + (0.085 - 0.060) * t;
    } else if (p < 0.45) {
      const t = (p - 0.33) / 0.12;
      density = 0.085 + (0.110 - 0.085) * t;
    } else if (p < 0.55) {
      density = 0.110;
    } else if (p < 0.67) {
      const t = (p - 0.55) / 0.12;
      density = 0.110 + (0.070 - 0.110) * t;
    } else if (p < 0.83) {
      const t = (p - 0.67) / 0.16;
      density = 0.070 + (0.050 - 0.070) * t;
    } else {
      const t = (p - 0.83) / 0.17;
      density = 0.050 + (0.040 - 0.050) * t;
    }

    // Color shift during dive (0.30 - 0.55)
    const diveWeight = smoothstep(0.28, 0.36, p) * (1 - smoothstep(0.52, 0.60, p));
    currentColor.current.lerpColors(colorObsidian.current, colorDive.current, diveWeight);

    if (fogRef.current) {
      fogRef.current.density = density * 0.5; // Scaled for WebGL aesthetic depth
      fogRef.current.color.copy(currentColor.current);
    }
  });

  return (
    <fogExp2 ref={fogRef} attach="fog" args={["#06050B", 0.03]} />
  );
}
