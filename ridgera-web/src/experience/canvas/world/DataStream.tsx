"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep } from "../camera/trajectory";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * AI Scraper Data Stream (§4)
 * 4000 points in box x ±1.2, y -1.0...1.4, z -1.6...0.1.
 * Teal #19E3D1 with 12% violet, streaming toward +Z at 2.2 u/s.
 * Active on p in [0.34, 0.58].
 */
export function DataStream() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 4000;

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const teal = new THREE.Color(0x19e3d1);
    const violet = new THREE.Color(0x7c5cff);

    for (let i = 0; i < count; i++) {
      const rx = seededRandom(i * 3 + 1);
      const ry = seededRandom(i * 3 + 2);
      const rz = seededRandom(i * 3 + 3);
      const rv = seededRandom(i * 3 + 4);

      const x = (rx - 0.5) * 2.4;
      const y = -1.0 + ry * 2.4;
      const z = -1.6 + rz * 1.7;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // 88% teal, 12% violet
      const isViolet = rv < 0.12;
      const c = isViolet ? violet : teal;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return [pos, col];
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const p = scrollState.progress;

    // Gate: S(0.34, 0.39) * (1 - S(0.52, 0.58))
    const alpha = smoothstep(0.32, 0.37, p) * (1 - smoothstep(0.53, 0.59, p));

    if (alpha <= 0.005) {
      pointsRef.current.visible = false;
      return;
    }
    pointsRef.current.visible = true;

    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = alpha * 0.75;

    // Stream toward +Z at 2.2 u/s
    const geom = pointsRef.current.geometry;
    const posAttr = geom.attributes.position;
    const speed = 2.2 * delta;

    for (let i = 0; i < count; i++) {
      let z = posAttr.getZ(i) + speed;
      if (z > 0.1) {
        z = -1.6 + (z - 0.1);
      }
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.012}
        vertexColors
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
