"use client";

import React from "react";

export function Floor() {
  return (
    <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        color="#07080B"
        roughness={0.22}
        metalness={0.08}
        envMapIntensity={0.6}
      />
    </mesh>
  );
}
