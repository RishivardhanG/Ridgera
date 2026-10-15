"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { prepareFingertipUV } from "./rig/prepareFingertipUV";

interface PlaceholderHandProps {
  fingertipMaterial?: THREE.Material;
}

export function PlaceholderHand({ fingertipMaterial }: PlaceholderHandProps) {
  // 1. Organic Epidermal Skin Material with Subsurface Scattering & Lipidic Sheen
  const skinMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#C59E88", // Natural warm human skin albedo
      roughness: 0.42,
      metalness: 0.0,
      sheen: 0.5,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color("#DFC7BB"),
      clearcoat: 0.12,
      clearcoatRoughness: 0.3,
      ior: 1.44,
      envMapIntensity: 0.9,
    });
  }, []);

  // 2. Translucent Keratin Nail Material
  const nailMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#DEC4B8", // Pinkish-ivory translucent keratin
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.15,
      transmission: 0.16,
      ior: 1.54,
    });
  }, []);

  // 3. Natural Flexion Crease Accent Material
  const creaseMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#B28570", // Subtle melanin depth in joint creases
      roughness: 0.6,
      clearcoat: 0.02,
    });
  }, []);

  // Sculpted Index Pad geometry with cylindrical uvRidge
  const indexPadGeometry = useMemo(() => {
    const geom = new THREE.CapsuleGeometry(0.082, 0.22, 32, 64);
    // Align capsule along X-axis (finger points along +X, pad normal along +Y)
    geom.rotateZ(-Math.PI / 2);
    // Fleshy pad contouring: subtle convex flattening on palmar pad
    const pos = geom.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0) {
        pos.setY(i, y * 0.96); // slight fleshy flattening
      }
    }
    geom.computeVertexNormals();
    // Center the distal pad exactly at (0, 0, 0)
    geom.translate(-0.02, 0, 0);
    return prepareFingertipUV(geom, 0.22, 0.28, 0.082);
  }, []);

  // Anatomical Fingernail Geometry
  const nailGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.076, 0.078, 0.09, 32, 1, false, 0, Math.PI * 0.85);
    geom.rotateZ(Math.PI / 2);
    geom.rotateY(Math.PI / 2);
    geom.scale(1.0, 0.35, 1.0);
    return geom;
  }, []);

  const activeTipMat = fingertipMaterial || skinMaterial;

  return (
    <group name="AnatomicalHandRoot">
      {/* ============================================================== */}
      {/* 1. INDEX FINGER (Focal Pad Anchored at [0, 0, 0])              */}
      {/* ============================================================== */}
      <group name="Index_Finger">
        {/* Distal Phalanx & Friction Ridge Pad */}
        <mesh
          name="Index_Tip"
          geometry={indexPadGeometry}
          material={activeTipMat}
          position={[0, 0, 0]}
          castShadow
          receiveShadow
        />

        {/* Index Fingernail on Dorsal Aspect */}
        <mesh
          geometry={nailGeometry}
          material={nailMaterial}
          position={[0.045, -0.062, 0]}
          rotation={[0, 0, 0.02]}
          castShadow
        />

        {/* Distal Flexion Crease (DIP Joint) */}
        <mesh position={[-0.10, -0.005, 0]} rotation={[0, 0, Math.PI / 2]} material={creaseMaterial}>
          <torusGeometry args={[0.081, 0.003, 12, 32]} />
        </mesh>

        {/* Intermediate Phalanx (tapered anatomical cylinder) */}
        <mesh position={[-0.20, -0.02, 0]} rotation={[0, 0, Math.PI / 2 + 0.06]} material={skinMaterial}>
          <cylinderGeometry args={[0.080, 0.086, 0.18, 32]} />
        </mesh>

        {/* Proximal Interphalangeal (PIP) Knuckle with natural crease */}
        <mesh position={[-0.30, -0.035, 0]} material={skinMaterial}>
          <sphereGeometry args={[0.087, 32, 24]} />
        </mesh>
        <mesh position={[-0.30, -0.035, 0]} rotation={[0, 0, Math.PI / 2]} material={creaseMaterial}>
          <torusGeometry args={[0.087, 0.003, 12, 32]} />
        </mesh>

        {/* Proximal Phalanx */}
        <mesh position={[-0.42, -0.055, 0]} rotation={[0, 0, Math.PI / 2 + 0.12]} material={skinMaterial}>
          <cylinderGeometry args={[0.085, 0.094, 0.22, 32]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 2. MIDDLE FINGER (Longer, gentle natural cascade curl)         */}
      {/* ============================================================== */}
      <group name="Middle_Finger" position={[0.02, -0.015, -0.19]} rotation={[0, 0.04, 0.03]}>
        {/* Distal Phalanx */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skinMaterial}>
          <capsuleGeometry args={[0.082, 0.22, 24, 32]} />
        </mesh>
        <mesh geometry={nailGeometry} material={nailMaterial} position={[0.06, -0.062, 0]} />
        {/* Intermediate Phalanx */}
        <mesh position={[-0.22, -0.025, 0]} rotation={[0, 0, Math.PI / 2 + 0.05]} material={skinMaterial}>
          <cylinderGeometry args={[0.082, 0.090, 0.20, 32]} />
        </mesh>
        <mesh position={[-0.33, -0.04, 0]} material={skinMaterial}>
          <sphereGeometry args={[0.090, 24, 24]} />
        </mesh>
        {/* Proximal Phalanx */}
        <mesh position={[-0.46, -0.065, 0]} rotation={[0, 0, Math.PI / 2 + 0.10]} material={skinMaterial}>
          <cylinderGeometry args={[0.088, 0.098, 0.24, 32]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 3. RING FINGER (Relaxed inward flexion)                        */}
      {/* ============================================================== */}
      <group name="Ring_Finger" position={[-0.04, -0.03, -0.37]} rotation={[0, -0.02, 0.06]}>
        {/* Distal Phalanx */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skinMaterial}>
          <capsuleGeometry args={[0.076, 0.20, 24, 32]} />
        </mesh>
        <mesh geometry={nailGeometry} material={nailMaterial} position={[0.05, -0.058, 0]} />
        {/* Intermediate Phalanx */}
        <mesh position={[-0.20, -0.025, 0]} rotation={[0, 0, Math.PI / 2 + 0.07]} material={skinMaterial}>
          <cylinderGeometry args={[0.078, 0.086, 0.18, 32]} />
        </mesh>
        <mesh position={[-0.30, -0.04, 0]} material={skinMaterial}>
          <sphereGeometry args={[0.086, 24, 24]} />
        </mesh>
        {/* Proximal Phalanx */}
        <mesh position={[-0.43, -0.065, 0]} rotation={[0, 0, Math.PI / 2 + 0.12]} material={skinMaterial}>
          <cylinderGeometry args={[0.084, 0.092, 0.22, 32]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 4. LITTLE FINGER (Pinky - anatomical curl & scale)             */}
      {/* ============================================================== */}
      <group name="Little_Finger" position={[-0.14, -0.05, -0.53]} rotation={[0, -0.06, 0.10]}>
        {/* Distal Phalanx */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skinMaterial}>
          <capsuleGeometry args={[0.066, 0.17, 24, 32]} />
        </mesh>
        <mesh geometry={nailGeometry} material={nailMaterial} position={[0.045, -0.05, 0]} scale={[0.85, 0.85, 0.85]} />
        {/* Intermediate Phalanx */}
        <mesh position={[-0.18, -0.025, 0]} rotation={[0, 0, Math.PI / 2 + 0.08]} material={skinMaterial}>
          <cylinderGeometry args={[0.068, 0.076, 0.16, 24]} />
        </mesh>
        <mesh position={[-0.27, -0.04, 0]} material={skinMaterial}>
          <sphereGeometry args={[0.076, 24, 24]} />
        </mesh>
        {/* Proximal Phalanx */}
        <mesh position={[-0.39, -0.065, 0]} rotation={[0, 0, Math.PI / 2 + 0.14]} material={skinMaterial}>
          <cylinderGeometry args={[0.074, 0.082, 0.20, 24]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 5. OPPOSABLE THUMB (Natural Palmar Abduction)                  */}
      {/* ============================================================== */}
      <group name="Thumb" position={[-0.38, -0.05, 0.26]} rotation={[-0.42, 0.50, 0.20]}>
        {/* Distal Phalanx */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={skinMaterial}>
          <capsuleGeometry args={[0.084, 0.20, 24, 32]} />
        </mesh>
        <mesh geometry={nailGeometry} material={nailMaterial} position={[0.055, -0.065, 0]} scale={[1.1, 1.0, 1.1]} />
        {/* Proximal Phalanx */}
        <mesh position={[-0.20, -0.03, 0]} rotation={[0, 0, Math.PI / 2 + 0.10]} material={skinMaterial}>
          <cylinderGeometry args={[0.086, 0.096, 0.20, 32]} />
        </mesh>
        {/* Metacarpal Joint */}
        <mesh position={[-0.32, -0.05, 0]} material={skinMaterial}>
          <sphereGeometry args={[0.10, 24, 24]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 6. SCULPTED PALMAR ARCH & MUSCULAR EMINENCES                  */}
      {/* ============================================================== */}
      <group name="Palm_Body">
        {/* Main Central Palmar Body with Chamfered Edges */}
        <mesh position={[-0.78, -0.10, -0.18]} rotation={[0, 0, 0.05]} material={skinMaterial} castShadow>
          <boxGeometry args={[0.60, 0.15, 0.62]} />
        </mesh>
        {/* Metacarpal Knuckle Bridge (soft transition to fingers) */}
        <mesh position={[-0.55, -0.07, -0.22]} rotation={[0, 0, Math.PI / 2]} material={skinMaterial}>
          <cylinderGeometry args={[0.078, 0.078, 0.64, 32]} />
        </mesh>
        {/* Thenar Eminence (Thumb base muscular pad) */}
        <mesh position={[-0.68, -0.08, 0.12]} rotation={[0.2, 0, 0.08]} material={skinMaterial}>
          <sphereGeometry args={[0.16, 32, 24]} />
        </mesh>
        {/* Hypothenar Eminence (Pinky base muscular pad) */}
        <mesh position={[-0.76, -0.10, -0.42]} material={skinMaterial}>
          <sphereGeometry args={[0.14, 32, 24]} />
        </mesh>
        {/* Palmar Hollow / Depression */}
        <mesh position={[-0.72, -0.08, -0.15]} material={skinMaterial}>
          <sphereGeometry args={[0.15, 24, 24]} />
        </mesh>
      </group>

      {/* ============================================================== */}
      {/* 7. CARPAL / WRIST & FOREARM TRANSITION                        */}
      {/* ============================================================== */}
      <group name="Wrist_Forearm">
        {/* Carpal Tunnel & Wrist Flexure */}
        <mesh position={[-1.12, -0.13, -0.16]} rotation={[0, 0, Math.PI / 2 + 0.03]} material={skinMaterial}>
          <cylinderGeometry args={[0.14, 0.16, 0.28, 32]} />
        </mesh>
        {/* Distal Forearm tapering gracefully into the dark obsidian environment */}
        <mesh position={[-1.42, -0.15, -0.16]} rotation={[0, 0, Math.PI / 2 + 0.02]} material={skinMaterial}>
          <cylinderGeometry args={[0.16, 0.20, 0.44, 32]} />
        </mesh>
      </group>
    </group>
  );
}
