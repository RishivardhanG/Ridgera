"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleAtmosphere } from "../director/atmosphere";
import { scrollState } from "@/experience/scroll/scrollState";

export function Studio() {
  const rimLight1 = useRef<THREE.DirectionalLight>(null);
  const rimLight2 = useRef<THREE.DirectionalLight>(null);
  const rakeLight = useRef<THREE.DirectionalLight>(null);
  const ambientLight = useRef<THREE.AmbientLight>(null);

  const targetOrigin = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 0, 0);
    return obj;
  }, []);

  useFrame(({ camera }) => {
    const p = scrollState.progress;
    const atmos = sampleAtmosphere(p);

    // Camera azimuth about T (pad origin at 0,0,0)
    const camAzimuth = Math.atan2(camera.position.z, camera.position.x);

    // Rim yaw = (camera azimuth about T) + 180° ± 38°
    const DEG_TO_RAD = Math.PI / 180;
    const yaw1 = camAzimuth + Math.PI + 38 * DEG_TO_RAD;
    const yaw2 = camAzimuth + Math.PI - 38 * DEG_TO_RAD;

    const r = 2.6;
    if (rimLight1.current) {
      rimLight1.current.position.set(
        r * Math.cos(yaw1),
        1.25,
        r * Math.sin(yaw1)
      );
      rimLight1.current.intensity = atmos.rim * 2.8;
      rimLight1.current.target = targetOrigin;
    }

    if (rimLight2.current) {
      rimLight2.current.position.set(
        r * Math.cos(yaw2),
        1.25,
        r * Math.sin(yaw2)
      );
      rimLight2.current.intensity = atmos.rim * 2.2;
      rimLight2.current.target = targetOrigin;
    }

    // Rake light grazing the index pad
    if (rakeLight.current) {
      rakeLight.current.intensity = atmos.rake * 2.4;
      rakeLight.current.target = targetOrigin;
    }

    if (ambientLight.current) {
      ambientLight.current.intensity = 0.22 * atmos.exposure;
    }
  });

  return (
    <>
      <primitive object={targetOrigin} />

      {/* Rake Light grazing the pad from [-2.0, 0.7, 0.3] */}
      <directionalLight
        ref={rakeLight}
        position={[-2.0, 0.7, 0.3]}
        color="#F8FAFC"
        castShadow
        shadow-bias={-0.0001}
      />

      {/* Two rotating soft rim strips */}
      <directionalLight
        ref={rimLight1}
        color="#E2E8F0"
      />
      <directionalLight
        ref={rimLight2}
        color="#E2E8F0"
      />

      {/* Ambient fill */}
      <ambientLight ref={ambientLight} color="#0B0F17" />
    </>
  );
}
