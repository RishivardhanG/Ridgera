"use client";

import React, { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { samplePhoneRig, sampleLevitationEnvelope } from "../camera/trajectory";

/**
 * Normalizes phone_single.glb:
 * Centers phone geometry at (0, 0, 0) and scales height to 1.650 units for optimal viewport framing (~72% height).
 */
function normalizePhone(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  root.position.sub(center);
  if (size.y > 0.001) {
    const scaleFactor = 1.65 / size.y;
    root.scale.setScalar(scaleFactor);
    root.position.multiplyScalar(scaleFactor);
  }
  root.updateMatrixWorld(true);
}

export function PhoneModel() {
  const groupRef = useRef<THREE.Group>(null);
  const levitationOffset = useRef(new THREE.Vector3());

  const gltf = useGLTF("/models/phone_single.glb");
  const screenTex = useTexture("/models/screen_face.png");

  // Pre-normalize cloned scene once
  const phoneScene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    normalizePhone(cloned);
    return cloned;
  }, [gltf.scene]);

  const chassisMaterialsRef = useRef<THREE.Material[]>([]);
  const screenMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Configure Screen and Chassis materials
  useEffect(() => {
    if (!phoneScene) return;

    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.needsUpdate = true;

    const chassisMats: THREE.Material[] = [];
    let screenMat: THREE.MeshStandardMaterial | null = null;

    phoneScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const isScreen =
          /screen/i.test(mesh.name) ||
          /screen/i.test(mesh.parent?.name || "") ||
          mesh.name === "Object_39";

        const isGlassScreen =
          /glass.*screen/i.test(mesh.name) ||
          /glass.*screen/i.test(mesh.parent?.name || "") ||
          mesh.name === "Object_29";

        if (isScreen) {
          // Planar UVs on Screen mesh from bounding box
          if (mesh.geometry) {
            const geom = mesh.geometry;
            geom.computeBoundingBox();
            const bbox = geom.boundingBox!;
            const pos = geom.attributes.position;
            const uvs = new Float32Array(pos.count * 2);
            const w = Math.max(1e-4, bbox.max.x - bbox.min.x);
            const h = Math.max(1e-4, bbox.max.y - bbox.min.y);

            for (let i = 0; i < pos.count; i++) {
              // Standard mapping: left of screen maps to left of texture (waving hand)
              uvs[i * 2] = (pos.getX(i) - bbox.min.x) / w;
              uvs[i * 2 + 1] = (pos.getY(i) - bbox.min.y) / h;
            }
            const uvAttr = new THREE.BufferAttribute(uvs, 2);
            geom.setAttribute("uv", uvAttr);
            uvAttr.needsUpdate = true;
          }

          screenMat = new THREE.MeshStandardMaterial({
            color: 0x000000,
            emissive: 0xffffff,
            emissiveMap: screenTex,
            emissiveIntensity: 0.96,
            roughness: 0.25,
            metalness: 0.05,
            transparent: true,
            opacity: 1.0,
          });
          mesh.material = screenMat;
        } else if (isGlassScreen) {
          // Transparent front glass
          const glassMat = new THREE.MeshPhysicalMaterial({
            transparent: true,
            opacity: 0.12,
            roughness: 0.04,
            metalness: 0.1,
            transmission: 0.92,
            ior: 1.5,
          });
          mesh.material = glassMat;
          chassisMats.push(glassMat);
        } else {
          // Chassis mesh
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => {
              const clone = m.clone();
              clone.transparent = true;
              chassisMats.push(clone);
              return clone;
            });
          } else if (mesh.material) {
            const clone = mesh.material.clone();
            clone.transparent = true;
            chassisMats.push(clone);
            mesh.material = clone;
          }
        }
      }
    });

    chassisMaterialsRef.current = chassisMats;
    screenMaterialRef.current = screenMat;
  }, [phoneScene, screenTex]);

  // Animation and Rig updates per frame
  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;

    const phoneRig = samplePhoneRig(p);

    if (phoneRig.totalAlpha <= 0.005) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // Zero-G Levitation
    const E = sampleLevitationEnvelope(p);
    const levX = E * 0.016 * Math.sin(0.710 * t);
    const levY = E * 0.042 * Math.sin(1.074 * t + 0.9);
    const levZ = E * 0.010 * Math.cos(0.421 * t);

    // Rotational wobble (degrees)
    const wobX = E * 1.4 * Math.sin(0.52 * t + 1.1) * (Math.PI / 180);
    const wobY = E * 2.0 * Math.sin(0.37 * t) * (Math.PI / 180);
    const wobZ = E * 0.8 * Math.cos(0.61 * t + 0.4) * (Math.PI / 180);

    levitationOffset.current.set(levX, levY, levZ);

    groupRef.current.position.set(
      phoneRig.pos[0] + levX,
      phoneRig.pos[1] + levY,
      phoneRig.pos[2] + levZ
    );

    const rx = (phoneRig.rotDeg[0] * Math.PI) / 180 + wobX;
    const ry = (phoneRig.rotDeg[1] * Math.PI) / 180 + wobY;
    const rz = (phoneRig.rotDeg[2] * Math.PI) / 180 + wobZ;
    groupRef.current.rotation.set(rx, ry, rz, "YXZ");

    // Crossfade opacity channels
    chassisMaterialsRef.current.forEach((m) => {
      m.opacity = phoneRig.chassisAlpha;
    });

    if (screenMaterialRef.current) {
      screenMaterialRef.current.opacity = phoneRig.screenAlpha;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={phoneScene} />
    </group>
  );
}

useGLTF.preload("/models/phone_single.glb");
useTexture.preload("/models/screen_face.png");
