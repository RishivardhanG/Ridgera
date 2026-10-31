"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep } from "../camera/trajectory";

const DEG2RAD = Math.PI / 180;

/**
 * Neon Red Laser Scanner & Minutiae Crosshairs (Video Reference 00:07)
 * Active during Slide 5 (p in [0.61, 0.76]).
 * Sweeps a vivid neon red laser across the index pad at (0, 0, 0).
 */
export function LaserScanner() {
  const laserGroupRef = useRef<THREE.Group>(null);
  const beamMeshRef = useRef<THREE.Mesh>(null);
  const glowPlaneRef = useRef<THREE.Mesh>(null);
  const reticlesGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!laserGroupRef.current) return;
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;

    // Gate: active strictly during hacker extraction beat (0.61 to 0.76)
    const gate = smoothstep(0.61, 0.65, p) * (1 - smoothstep(0.74, 0.77, p));

    if (gate <= 0.005) {
      laserGroupRef.current.visible = false;
      return;
    }
    laserGroupRef.current.visible = true;

    // Laser sweeps smoothly back and forth across the index pad at (0, 0, 0)
    const omega = 3.2;
    const A = 0.038;
    const s = A * Math.sin(omega * t);

    // Finger leans at -24 deg: laser normal is perpendicular (66 deg)
    const scanX = s * 0.91;
    const scanY = -s * 0.41;
    const scanZ = 0.018; // In front of pad surface

    laserGroupRef.current.position.set(scanX, scanY, scanZ);

    if (beamMeshRef.current) {
      const mat = beamMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = gate * 0.98;
    }

    if (glowPlaneRef.current) {
      const mat = glowPlaneRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = gate * 0.55;
    }

    if (reticlesGroupRef.current) {
      reticlesGroupRef.current.rotation.z = t * 1.5;
    }
  });

  // Perpendicular angle to the finger lean (-24 deg -> 66 deg)
  const beamRotZ = 66 * DEG2RAD;

  return (
    <group ref={laserGroupRef}>
      {/* Surgical neon red laser line */}
      <mesh ref={beamMeshRef} rotation={[0, 0, beamRotZ]}>
        <cylinderGeometry args={[0.0008, 0.0008, 0.32, 16]} />
        <meshBasicMaterial
          color="#FF2244"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Laser glow ribbon */}
      <mesh ref={glowPlaneRef} rotation={[0, 0, beamRotZ]}>
        <planeGeometry args={[0.32, 0.016]} />
        <meshBasicMaterial
          color="#FF1A44"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Minutiae target reticle rings (Frame 07s) */}
      <group ref={reticlesGroupRef}>
        <mesh position={[0, 0, 0.002]}>
          <ringGeometry args={[0.010, 0.012, 32]} />
          <meshBasicMaterial
            color="#FF2244"
            transparent
            opacity={0.9}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Crosshair ticks */}
        {[0, 90, 180, 270].map((deg, i) => (
          <mesh
            key={i}
            rotation={[0, 0, (deg * Math.PI) / 180]}
            position={[0, 0.015, 0.002]}
          >
            <planeGeometry args={[0.0015, 0.006]} />
            <meshBasicMaterial
              color="#FF3355"
              transparent
              opacity={0.85}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
