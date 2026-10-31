"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleTrajectory, smoothstep } from "./trajectory";
import { scrollState, pointerState } from "@/experience/scroll/scrollState";
import { parseDebugParams } from "@/config/debugParams";

// §1.4 Pointer parallax weight g(p)
function computeParallaxWeight(p: number): number {
  if (p < 0.15) {
    return 1.0;
  } else if (p < 0.3) {
    return 1.0 - smoothstep(0.15, 0.3, p);
  } else if (p <= 0.8) {
    return 0.0;
  } else if (p < 0.9) {
    return smoothstep(0.8, 0.9, p) * 0.7;
  } else {
    return 0.7;
  }
}

export function CameraRig() {
  const { camera, size } = useThree();
  const psRef = useRef<number | null>(null);
  const debugParamsRef = useRef(parseDebugParams());

  const rightVec = useRef(new THREE.Vector3());
  const upVec = useRef(new THREE.Vector3(0, 1, 0));
  const tempLook = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    // 1. Target scroll progress
    const targetP = debugParamsRef.current.pOverride ?? scrollState.progress;

    // 2. Exponential damp: p_s ← p_s + (p − p_s)·(1 − e^(−λ·dt)), λ = 7 desktop / 9 touch
    const isTouch = typeof window !== "undefined" && "ontouchstart" in window;
    const lambda = isTouch ? 9.0 : 7.0;

    if (psRef.current === null) {
      psRef.current = targetP;
    } else {
      const alpha = 1.0 - Math.exp(-lambda * Math.min(delta, 0.1));
      psRef.current += (targetP - psRef.current) * alpha;
    }

    const ps = psRef.current;

    // 3. Mathematical trajectory sample
    const sample = sampleTrajectory(ps);

    // 4. Base position and lookAt vectors
    const camPos = new THREE.Vector3(...sample.pos);
    tempLook.current.set(...sample.look);

    // Coordinate axes for pointer parallax
    const forward = new THREE.Vector3().subVectors(tempLook.current, camPos).normalize();
    rightVec.current.crossVectors(forward, upVec.current).normalize();
    const actualUp = new THREE.Vector3().crossVectors(rightVec.current, forward).normalize();

    // 5. Parallax layer
    const gp = computeParallaxWeight(ps);
    const px = pointerState.x;
    const py = pointerState.y;
    const r = sample.r;

    camPos.addScaledVector(rightVec.current, r * 0.01 * px * gp);
    camPos.addScaledVector(actualUp, r * 0.006 * py * gp);

    // 6. Subtle Breathing motion
    const t = state.clock.elapsedTime;
    const breath = r * 0.004 * Math.sin(0.35 * t);
    camPos.addScaledVector(actualUp, breath);

    // Apply position & lookAt
    camera.position.copy(camPos);
    camera.lookAt(tempLook.current);

    // 7. Aspect clamp & lens shift (§0 & §2)
    // fovEff = 2·atan(tan(fov/2)·max(1, (16/9)/aspect))
    const aspect = size.width / Math.max(1, size.height);
    const fovEff =
      2 *
      Math.atan(
        Math.tan((sample.fov * Math.PI) / 360) * Math.max(1, 16 / 9 / aspect)
      ) *
      (180 / Math.PI);

    const perspCam = camera as THREE.PerspectiveCamera;
    perspCam.fov = fovEff;
    perspCam.updateProjectionMatrix();

    // Lens shift: elements[8] = -shift
    perspCam.projectionMatrix.elements[8] = -sample.shift;
    perspCam.projectionMatrixInverse.copy(perspCam.projectionMatrix).invert();
  });

  return null;
}
