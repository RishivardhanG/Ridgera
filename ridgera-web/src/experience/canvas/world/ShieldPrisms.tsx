"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep } from "../camera/trajectory";

/**
 * Holographic Crystal Prisms / Shield Shards (Video Frame 00:08)
 * Orbiting crystal fragments active during Slide 6 (p in [0.76, 0.95]).
 * Directly centered around the fingertip at (0, 0, 0).
 */
export function ShieldPrisms() {
  const groupRef = useRef<THREE.Group>(null);
  const count = 18;

  const shards = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.09 + (i % 3) * 0.04;
      const height = (i % 4 - 2) * 0.035;
      const rotSpeed = 0.5 + (i % 5) * 0.15;
      return { angle, radius, height, rotSpeed };
    });
  }, [count]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;

    // Gate: active during Shield phase (0.76 to 0.95)
    const gate = smoothstep(0.76, 0.81, p) * (1 - smoothstep(0.93, 0.97, p));

    if (gate <= 0.005) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // Directly centered over index pad at (0, 0, 0)
    groupRef.current.position.set(0, 0, 0.02);

    // Animate children shards
    groupRef.current.children.forEach((child, i) => {
      const s = shards[i];
      if (!s) return;
      const curAngle = s.angle + t * s.rotSpeed;
      child.position.set(
        Math.cos(curAngle) * s.radius,
        s.height + Math.sin(t * 1.8 + i) * 0.012,
        Math.sin(curAngle) * s.radius
      );
      child.rotation.x = t * 0.8 + i;
      child.rotation.y = t * 1.2 + i;

      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.opacity = gate * 0.85;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {shards.map((_, i) => (
        <mesh key={i}>
          {/* Triangular prism shard */}
          <tetrahedronGeometry args={[0.016 + (i % 3) * 0.008, 0]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#12E58A" : "#19E3D1"}
            roughness={0.15}
            metalness={0.1}
            transparent
            opacity={0}
            emissive={i % 2 === 0 ? "#12E58A" : "#19E3D1"}
            emissiveIntensity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
