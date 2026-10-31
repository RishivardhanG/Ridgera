"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep, samplePhoneRig } from "../camera/trajectory";

/**
 * 3D Cyber HUD Overlays (Video Frames 00:02, 00:03, 00:06)
 * - Lens reticle & optical specs during Slide 2 (p in [0.12, 0.28])
 * - AI scanning brackets & warning badges during Slide 3 (p in [0.30, 0.44])
 */
export function CyberHUD() {
  const lensReticleRef = useRef<THREE.Group>(null);
  const aiScanBracketsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;

    // 1. Slide 2: 48MP Lens Reticle
    const lensGate = smoothstep(0.12, 0.16, p) * (1 - smoothstep(0.26, 0.30, p));
    if (lensReticleRef.current) {
      if (lensGate <= 0.005) {
        lensReticleRef.current.visible = false;
      } else {
        lensReticleRef.current.visible = true;
        lensReticleRef.current.position.set(-0.21, 0.72, -0.09); // Near camera lens on -Z
        lensReticleRef.current.rotation.y = Math.PI; // Face camera looking at -Z
        lensReticleRef.current.rotation.z = t * 0.4;

        lensReticleRef.current.children.forEach((child) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) mat.opacity = lensGate * 0.85;
        });
      }
    }

    // 2. Slide 3: AI Scraper Recognition Brackets on Screen (+Z)
    const aiGate = smoothstep(0.30, 0.34, p) * (1 - smoothstep(0.42, 0.46, p));
    if (aiScanBracketsRef.current) {
      if (aiGate <= 0.005) {
        aiScanBracketsRef.current.visible = false;
      } else {
        aiScanBracketsRef.current.visible = true;
        // Centered over the waving hand in the screen photo, tracking phone rig motion
        const phoneRig = samplePhoneRig(p);
        aiScanBracketsRef.current.position.set(
          -0.225 + phoneRig.pos[0],
          0.248 + phoneRig.pos[1],
          0.065 + phoneRig.pos[2]
        );

        // Pulse scale
        const pulse = 1.0 + 0.04 * Math.sin(t * 6.0);
        aiScanBracketsRef.current.scale.set(pulse, pulse, 1.0);

        aiScanBracketsRef.current.children.forEach((child) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) mat.opacity = aiGate * 0.9;
        });
      }
    }
  });

  return (
    <>
      {/* Slide 2: Camera Lens HUD Reticle */}
      <group ref={lensReticleRef}>
        <mesh>
          <ringGeometry args={[0.07, 0.073, 48]} />
          <meshBasicMaterial
            color="#19E3D1"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[0.045, 0.047, 36]} />
          <meshBasicMaterial
            color="#A78BFA"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Reticle tick marks */}
        {[0, 90, 180, 270].map((deg, i) => (
          <mesh key={i} rotation={[0, 0, (deg * Math.PI) / 180]} position={[0, 0.08, 0]}>
            <planeGeometry args={[0.004, 0.02]} />
            <meshBasicMaterial
              color="#19E3D1"
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Slide 3: AI Scanner Target Brackets over Waving Hand */}
      <group ref={aiScanBracketsRef}>
        {/* Corner scanning brackets */}
        <mesh position={[-0.15, 0.18, 0]}>
          <planeGeometry args={[0.08, 0.004]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-0.188, 0.142, 0]}>
          <planeGeometry args={[0.004, 0.08]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0.15, 0.18, 0]}>
          <planeGeometry args={[0.08, 0.004]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.188, 0.142, 0]}>
          <planeGeometry args={[0.004, 0.08]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[-0.15, -0.18, 0]}>
          <planeGeometry args={[0.08, 0.004]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-0.188, -0.142, 0]}>
          <planeGeometry args={[0.004, 0.08]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0.15, -0.18, 0]}>
          <planeGeometry args={[0.08, 0.004]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.188, -0.142, 0]}>
          <planeGeometry args={[0.004, 0.08]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Center Target Dot */}
        <mesh position={[0, 0, 0]}>
          <circleGeometry args={[0.006, 16]} />
          <meshBasicMaterial
            color="#19E3D1"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}
