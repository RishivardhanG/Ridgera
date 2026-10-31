"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PerformanceMonitor, Float } from "@react-three/drei";
import { CameraRig } from "./camera/CameraRig";
import { DermalFingerPad } from "./world/DermalFingerPad";
import { useRidgeStore } from "@/experience/state/store";

export function Scene() {
  const setQuality = useRidgeStore((s) => s.setQuality);
  const scrollProgress = useRidgeStore((s) => s.scrollProgress);

  // Minutiae marker pins that react to scroll
  const pinsGroupRef = useRef<THREE.Group>(null);
  const scannerLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const p = useRidgeStore.getState().scrollProgress || 0;

    // Laser scanner light coordinates
    if (scannerLightRef.current) {
      if (p >= 0.25 && p <= 0.65) {
        scannerLightRef.current.intensity = 2.5;
        const scanY = 1.8 - ((p - 0.25) / 0.4) * 3.6;
        scannerLightRef.current.position.set(0, scanY, 0.6);
        if (p > 0.5) {
          scannerLightRef.current.color.set("#00F0A8");
        } else {
          scannerLightRef.current.color.set("#FF3B30");
        }
      } else {
        scannerLightRef.current.intensity = 0.0;
      }
    }

    // Minutiae pins visibility & scatter
    if (pinsGroupRef.current) {
      // Visible during Chapter 2 and Chapter 3 (0.30 to 0.72)
      if (p >= 0.30 && p <= 0.72) {
        pinsGroupRef.current.visible = true;
        const scatter = Math.max(0, (p - 0.48) / 0.22); // 0 at p=0.48, 1 at p=0.70
        pinsGroupRef.current.children.forEach((group, i) => {
          const g = group as THREE.Group;
          g.rotation.z += 0.015;
          const origY = (i % 3) * 0.35 - 0.25;
          g.position.y = origY + Math.sin(p * 8 + i) * 0.04 + scatter * (i % 2 === 0 ? 0.35 : -0.35);
          g.scale.setScalar(Math.max(0.001, (1.0 - scatter * 0.7) * (1.0 + Math.sin(state.clock.elapsedTime * 4 + i) * 0.06)));
          
          g.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              if (mesh.material) {
                const mat = mesh.material as THREE.MeshBasicMaterial;
                mat.opacity = Math.max(0, 0.95 - scatter * 0.9);
                if (scatter > 0.15) {
                  mat.color.set("#00F0A8");
                } else {
                  mat.color.set("#FF3B30");
                }
              }
            }
          });
        });
      } else {
        pinsGroupRef.current.visible = false;
      }
    }
  });

  return (
    <>
      <PerformanceMonitor
        onDecline={() => setQuality("medium")}
        onIncline={() => setQuality("high")}
      />

      <CameraRig />

      {/* Atmospheric Lighting Suite */}
      <ambientLight intensity={0.4} color="#0D111A" />

      {/* Key Studio Light */}
      <directionalLight
        position={[4, 6, 8]}
        intensity={1.8}
        color="#F8FAFC"
      />

      {/* Rim Light 1: Cyan / Emerald catching the physical 3D ridge edges */}
      <pointLight
        position={[-5, -3, 3]}
        intensity={2.8}
        color="#00F0A8"
        distance={20}
      />

      {/* Rim Light 2: Sapphire deep backlight */}
      <pointLight
        position={[3, -4, -4]}
        intensity={2.0}
        color="#0071E3"
        distance={15}
      />

      {/* Dynamic Biometric Scanning Laser Light */}
      <pointLight
        ref={scannerLightRef}
        position={[0, 0, 1]}
        intensity={0}
        color="#FF3B30"
        distance={6}
      />

      {/* Primary 3D Subject: The Dermal Finger Pad */}
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.25}>
        <DermalFingerPad interactive={true} />
      </Float>

      {/* 3D Holographic Minutiae Targeting Pins with Tactical Crosshairs */}
      <group ref={pinsGroupRef} position={[0, 0, 0.18]} visible={false}>
        {/* Reticle 1 */}
        <group position={[-0.32, 0.22, 0.08]}>
          <mesh>
            <ringGeometry args={[0.042, 0.048, 32]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.012, 16]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.13, 0.003]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.003, 0.13]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Reticle 2 */}
        <group position={[0.24, 0.42, 0.06]}>
          <mesh>
            <ringGeometry args={[0.042, 0.048, 32]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.012, 16]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.13, 0.003]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.003, 0.13]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Reticle 3 */}
        <group position={[0.12, -0.28, 0.10]}>
          <mesh>
            <ringGeometry args={[0.042, 0.048, 32]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.012, 16]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.13, 0.003]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.003, 0.13]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Reticle 4 */}
        <group position={[-0.38, -0.18, 0.07]}>
          <mesh>
            <ringGeometry args={[0.038, 0.044, 32]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.010, 16]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.11, 0.003]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.003, 0.11]} />
            <meshBasicMaterial color="#FF3B30" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </>
  );
}
