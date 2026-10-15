"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleAtmosphere } from "../director/atmosphere";
import { scrollState } from "@/experience/scroll/scrollState";

export function Atmosphere() {
  const fogRef = useRef<THREE.FogExp2>(null);
  const hazeGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = scrollState.progress;
    const atmos = sampleAtmosphere(p);

    if (fogRef.current) {
      fogRef.current.density = atmos.fogDensity * 0.45;
    }

    if (hazeGroupRef.current) {
      hazeGroupRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material && "opacity" in mesh.material) {
          (mesh.material as THREE.Material & { opacity: number }).opacity = atmos.haze * 0.18;
        }
      });
    }
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={["#07080B", 0.05]} />

      <group ref={hazeGroupRef}>
        {/* Additive haze billboard planes */}
        <mesh position={[0, 0.4, 0]} renderOrder={-1}>
          <planeGeometry args={[12, 12]} />
          <meshBasicMaterial
            color="#E2E8F0"
            transparent
            opacity={0.1}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[-1.0, 0.6, -1.0]} rotation={[0, 0.4, 0]} renderOrder={-1}>
          <planeGeometry args={[16, 16]} />
          <meshBasicMaterial
            color="#0d1117"
            transparent
            opacity={0.15}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  );
}
