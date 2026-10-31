"use client";

import React, { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep, lerp, sampleHandAlpha } from "../camera/trajectory";

const DEG2RAD = Math.PI / 180;

export function HandModel() {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF("/models/hand.glb");
  const handScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  // Load feathered monochrome whorl fingerprint texture for seamless biometric ridge illumination
  const whorlTexture = useTexture("/textures/whorl_feathered.png");
  whorlTexture.wrapS = THREE.ClampToEdgeWrapping;
  whorlTexture.wrapT = THREE.ClampToEdgeWrapping;

  const handMaterialsRef = useRef<THREE.Material[]>([]);
  const padMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const wireShieldRef = useRef<THREE.Mesh>(null);

  // 1. Setup multi-mesh single-material architecture & pad anchor
  useEffect(() => {
    if (!handScene) return;

    // Measure raw bounding box
    const bRaw = new THREE.Box3().setFromObject(handScene);
    const rawH = bRaw.max.y - bRaw.min.y;
    // Scale hand so length is natural
    const normScale = rawH > 0.01 ? (1.0 / rawH) * 1.15 : 1.15;

    handScene.scale.setScalar(normScale);
    handScene.updateMatrixWorld(true);

    // Pad anchor: index fingertip pad is located at (0.40, 0.86, -0.24) in raw coords
    const padX = 0.40 * normScale;
    const padY = 0.86 * normScale;
    const padZ = -0.22 * normScale;

    // Offset child mesh so index pad is parent origin (0, 0, 0)
    handScene.position.set(-padX, -padY, -padZ);
    handScene.updateMatrixWorld(true);

    const materials: THREE.Material[] = [];
    let meshIndex = 0;

    // Traverse the 6 child meshes in hand.glb and assign dedicated single material to each
    handScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const isPad = mesh.name.includes("_5") || meshIndex === 5;

        if (isPad) {
          // Mesh 5 is the index fingertip pad: feathered whorl texture emissiveMap for laser/shield illumination
          const padMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color("#d59b7b"),
            roughness: 0.52,
            metalness: 0.0,
            emissiveMap: whorlTexture,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0.0,
            transparent: true,
            opacity: 1.0,
          });
          padMaterialRef.current = padMat;
          mesh.material = padMat;
          materials.push(padMat);
        } else {
          // Meshes 0..4: Palm, fingers, arm: smooth, realistic human skin albedo
          const skinMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#d59b7b"),
            roughness: 0.52,
            metalness: 0.0,
            sheen: 0.5,
            sheenColor: new THREE.Color("#ffe0d0"),
            sheenRoughness: 0.45,
            clearcoat: 0.08,
            clearcoatRoughness: 0.35,
            transparent: true,
            opacity: 1.0,
          });
          mesh.material = skinMat;
          materials.push(skinMat);
        }
        meshIndex++;
      }
    });

    handMaterialsRef.current = materials;
  }, [handScene, whorlTexture]);

  // 2. Kinematics, dynamic ridge illumination, and studio hero transition
  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;

    // Hand visibility gate: seamless crossfade from photo between p=0.40 and p=0.48
    const alpha = sampleHandAlpha(p);
    if (alpha <= 0.005) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // Levitation harmonics
    const levX = 0.006 * Math.sin(0.55 * t);
    const levY = 0.012 * Math.sin(0.85 * t + 1.2);
    const levZ = 0.006 * Math.cos(0.40 * t);

    // Diagonal lean for Slides 4-6 (p in [0.40, 0.88])
    // Index pad is anchored at (0, 0, 0), finger reaches upright with gentle tilt (-24 deg)
    const macroPos: [number, number, number] = [levX, levY, levZ];
    const macroRot: [number, number, number] = [
      -4 * DEG2RAD + 0.3 * Math.sin(0.4 * t) * DEG2RAD,
      14 * DEG2RAD + 0.4 * Math.sin(0.3 * t) * DEG2RAD,
      -24 * DEG2RAD + 0.3 * Math.cos(0.5 * t) * DEG2RAD,
    ];

    // Studio Hero pose for Slide 7 (p in [0.88, 1.00])
    // Upright hand reaching forward with curved fingers on left side (Frame 09s/10s)
    const studioPos: [number, number, number] = [-0.38 + levX, -0.06 + levY, levZ];
    const studioRot: [number, number, number] = [
      12 * DEG2RAD,
      -22 * DEG2RAD,
      6 * DEG2RAD,
    ];

    const heroT = smoothstep(0.88, 0.96, p);

    groupRef.current.position.set(
      lerp(macroPos[0], studioPos[0], heroT),
      lerp(macroPos[1], studioPos[1], heroT),
      lerp(macroPos[2], studioPos[2], heroT)
    );

    groupRef.current.rotation.set(
      lerp(macroRot[0], studioRot[0], heroT),
      lerp(macroRot[1], studioRot[1], heroT),
      lerp(macroRot[2], studioRot[2], heroT),
      "YXZ"
    );

    // 3. Dynamic ridge whorl illumination on index pad:
    // Slide 5 (Threat scan, 0.58 - 0.76): neon red (#FF2244) pulsing with laser sweep
    // Slide 6 (Shield active, 0.76 - 0.90): vivid cyber emerald (#12E58A)
    // Slide 7 (Studio hero, 0.90 - 1.00): soft studio skin
    if (padMaterialRef.current) {
      if (p >= 0.58 && p <= 0.76) {
        const redGate = smoothstep(0.58, 0.64, p) * (1 - smoothstep(0.74, 0.77, p));
        const scanPulse = 1.0 + 0.25 * Math.sin(t * 8.0);
        padMaterialRef.current.emissive.set(0xff2244);
        padMaterialRef.current.emissiveIntensity = 2.4 * redGate * scanPulse;
      } else if (p > 0.76 && p <= 0.90) {
        const emeraldGate = smoothstep(0.76, 0.81, p) * (1 - smoothstep(0.88, 0.92, p));
        padMaterialRef.current.emissive.set(0x12e58a);
        padMaterialRef.current.emissiveIntensity = 2.6 * emeraldGate;
      } else {
        padMaterialRef.current.emissive.set(0x000000);
        padMaterialRef.current.emissiveIntensity = 0.0;
      }
    }

    // 4. Wireframe Holographic Shield on Index Pad (Slide 6, Frame 08s)
    if (wireShieldRef.current) {
      const shieldGate = smoothstep(0.76, 0.81, p) * (1 - smoothstep(0.88, 0.92, p));
      const mat = wireShieldRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = shieldGate * 0.85;
      }
      wireShieldRef.current.visible = shieldGate > 0.01;
      wireShieldRef.current.rotation.y = t * 0.8;
      wireShieldRef.current.rotation.z = t * 0.4;
    }

    // Fade opacity with global alpha
    handMaterialsRef.current.forEach((m) => {
      m.opacity = alpha;
    });
  });

  return (
    <group ref={groupRef}>
      <primitive object={handScene} />

      {/* Holographic Wireframe Envelope around index pad (Frame 08s) */}
      <mesh ref={wireShieldRef} position={[0, 0, 0.012]} scale={[0.075, 0.095, 0.075]}>
        <sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
        <meshBasicMaterial
          color="#12E58A"
          wireframe
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

useGLTF.preload("/models/hand.glb");
useTexture.preload("/textures/whorl_feathered.png");
