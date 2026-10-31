"use client";

import React from "react";

export function Floor() {
  return (
    <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        color="#07080B"
        roughness={0.95}
        metalness={0.0}
      />
    </mesh>
  );
}
