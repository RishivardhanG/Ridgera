"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { sampleTrajectory, smoothstep } from "../camera/trajectory";

const DEG2RAD = Math.PI / 180;

export function Studio() {
  const frontKeyLight = useRef<THREE.DirectionalLight>(null);
  const frontFillLight = useRef<THREE.DirectionalLight>(null);
  const heroPointLight = useRef<THREE.PointLight>(null);
  const rakeSpot = useRef<THREE.SpotLight>(null);
  const rimALight = useRef<THREE.PointLight>(null);
  const rimBLight = useRef<THREE.PointLight>(null);
  const hemiLight = useRef<THREE.HemisphereLight>(null);

  const targetLook = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ camera }) => {
    const p = scrollState.progress;
    const sample = sampleTrajectory(p);
    const F = new THREE.Vector3(...sample.look);
    targetLook.position.copy(F);

    // 1. Soft Warm Photographic Front Key Light
    // Placed slightly in front-top-left of camera to illuminate phone & hand naturally
    if (frontKeyLight.current) {
      frontKeyLight.current.position.set(
        camera.position.x - 0.6,
        camera.position.y + 0.8,
        camera.position.z + 1.2
      );
      frontKeyLight.current.target = targetLook;
      // Slightly softer on macro shots
      frontKeyLight.current.intensity = 2.4;
    }

    // 2. Soft Violet Front-Right Fill Light
    if (frontFillLight.current) {
      frontFillLight.current.position.set(
        camera.position.x + 1.0,
        camera.position.y - 0.4,
        camera.position.z + 1.0
      );
      frontFillLight.current.target = targetLook;
      frontFillLight.current.intensity = 0.85;
    }

    // 3. Violet backlight for Hero
    const heroFade = 1 - smoothstep(0.12, 0.24, p);
    if (heroPointLight.current) {
      heroPointLight.current.intensity = 24 * heroFade;
    }

    // 4. Rake Spotlight grazing pad (Beat 4 & 5)
    let rakeWeight = 0;
    if (p >= 0.44 && p <= 0.58) {
      rakeWeight = 1.0;
    } else if (p > 0.58 && p <= 0.65) {
      rakeWeight = 1.0 - smoothstep(0.58, 0.65, p);
    } else if (p >= 0.36 && p < 0.44) {
      rakeWeight = smoothstep(0.36, 0.44, p);
    }
    if (rakeSpot.current) {
      rakeSpot.current.intensity = 28 * rakeWeight;
      rakeSpot.current.target = targetLook;
    }

    // 5. Counter-orbiting Dual Rims
    const thetaA = (128 + 70 * p) * DEG2RAD;
    const epsA = 16 * DEG2RAD;
    const rOrbit = 3.2;

    const posA = new THREE.Vector3(
      F.x + rOrbit * (Math.cos(epsA) * Math.sin(thetaA)),
      F.y + rOrbit * Math.sin(epsA),
      F.z + rOrbit * (Math.cos(epsA) * Math.cos(thetaA))
    );

    const thetaB = (-128 - 70 * p) * DEG2RAD;
    const epsB = 22 * DEG2RAD;
    const posB = new THREE.Vector3(
      F.x + rOrbit * (Math.cos(epsB) * Math.sin(thetaB)),
      F.y + rOrbit * Math.sin(epsB),
      F.z + rOrbit * (Math.cos(epsB) * Math.cos(thetaB))
    );

    if (rimALight.current) {
      rimALight.current.position.copy(posA);

      // Phase colors for Rim A:
      // p < 0.60: #7C5CFF (Violet)
      // 0.60 - 0.76: #FF3355 (Threat Red)
      // >= 0.78: #12E58A (Defense Emerald)
      if (p < 0.60) {
        rimALight.current.color.set(0x7c5cff);
        rimALight.current.intensity = 20;
      } else if (p >= 0.60 && p <= 0.76) {
        rimALight.current.color.set(0xff2244); // Vivid threat red
        rimALight.current.intensity = 32;
      } else {
        rimALight.current.color.set(0x12e58a); // Vivid defense emerald
        rimALight.current.intensity = 26;
      }
    }

    if (rimBLight.current) {
      rimBLight.current.position.copy(posB);
      rimBLight.current.color.set(0x19e3d1); // Cyber-teal
      rimBLight.current.intensity = 20;
    }

    if (hemiLight.current) {
      hemiLight.current.intensity = 0.28;
    }
  });

  return (
    <>
      <primitive object={targetLook} />

      {/* 1. Soft Warm Studio Key Light (eliminates black silhouettes, reveals realistic skin) */}
      <directionalLight
        ref={frontKeyLight}
        color="#FFF4E8"
        intensity={2.4}
      />

      {/* 2. Soft Violet Studio Fill Light */}
      <directionalLight
        ref={frontFillLight}
        color="#7054B8"
        intensity={0.85}
      />

      {/* 3. Hero Violet Pool */}
      <pointLight
        ref={heroPointLight}
        position={[0.9, 0.3, -2.4]}
        color="#6D4CFF"
        distance={8.0}
        decay={2.0}
        intensity={24}
      />

      {/* 5. Rake Spotlight for Macro Finger */}
      <spotLight
        ref={rakeSpot}
        position={[-1.888, 1.757, -0.887]}
        color="#DCE6FF"
        angle={22 * DEG2RAD}
        penumbra={0.9}
        intensity={0}
        distance={5.0}
        decay={2.0}
      />

      {/* 6. Dynamic Counter-orbiting Dual Rims */}
      <pointLight ref={rimALight} distance={7.0} decay={2.0} />
      <pointLight ref={rimBLight} distance={7.0} decay={2.0} />

      {/* 7. Hemisphere ambient fill */}
      <hemisphereLight
        ref={hemiLight}
        args={["#2A2455", "#06050B", 0.28]}
      />
    </>
  );
}
