"use client";

import React, { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RidgeScramblerShader } from "../ridge/RidgeScramblerShader";
import { useRidgeStore } from "@/experience/state/store";

interface DermalFingerPadProps {
  scrambleProgress?: number;
  scanProgress?: number;
  interactive?: boolean;
}

export function DermalFingerPad({
  scrambleProgress = 0,
  scanProgress = -1,
  interactive = true,
}: DermalFingerPadProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // High-resolution curved distal pad geometry (200x200 vertices for physical 3D displacement)
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3.6, 4.8, 180, 180);
    const pos = geo.attributes.position;

    // Curve the geometry organically into a natural rounded fingertip pad
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      // Parabolic organic curvature: convex in the middle, curving backward at borders
      const rX = x / 1.8;
      const rY = (y - 0.2) / 2.4;
      const distSq = rX * rX + rY * rY;
      const zCurve = -Math.pow(distSq, 1.4) * 0.45;

      // Soft dome profile
      pos.setZ(i, zCurve);
    }

    geo.computeVertexNormals();
    return geo;
  }, []);

  // Custom Shader Material instance
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: RidgeScramblerShader.vertexShader,
      fragmentShader: RidgeScramblerShader.fragmentShader,
      uniforms: THREE.UniformsUtils.clone(RidgeScramblerShader.uniforms),
      wireframe: false,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: true,
      alphaTest: 0.01,
    });
  }, []);

  // Update uniforms smoothly each frame
  useFrame((state, delta) => {
    if (!materialRef.current || !meshRef.current) return;

    // Global store progress fallback if prop not directly controlled
    const storeProgress = useRidgeStore.getState().scrollProgress || 0;
    
    // In Chapter 3 (between scroll 0.45 and 0.75), scramble goes 0 -> 1
    let computedScramble = scrambleProgress;
    if (scrambleProgress === 0 && storeProgress > 0.4) {
      computedScramble = Math.max(0, Math.min(1, (storeProgress - 0.42) / 0.28));
    }

    // Scan progress laser sweep (between scroll 0.25 and 0.45)
    let computedScan = scanProgress;
    if (scanProgress === -1 && storeProgress >= 0.22 && storeProgress <= 0.48) {
      computedScan = (storeProgress - 0.22) / 0.26;
    }

    materialRef.current.uniforms.uTime.value += delta;
    materialRef.current.uniforms.uScrambleProgress.value = THREE.MathUtils.lerp(
      materialRef.current.uniforms.uScrambleProgress.value,
      computedScramble,
      0.15
    );
    materialRef.current.uniforms.uScanProgress.value = computedScan;

    // Scan beam color: transitions from surgical red to cyber emerald
    if (computedScramble > 0.5) {
      materialRef.current.uniforms.uScanColor.value.set("#00F0A8");
    } else {
      materialRef.current.uniforms.uScanColor.value.set("#FF3B30");
    }

    // Subtle natural breathing / pointer tilt
    if (interactive) {
      const targetRotX = (state.pointer.y * Math.PI) / 24;
      const targetRotY = (state.pointer.x * Math.PI) / 20;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, 0.05);
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, 0.05);
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={shaderMaterial}
      position={[0, 0, 0]}
    >
      <primitive object={shaderMaterial} ref={materialRef} attach="material" />
    </mesh>
  );
}
