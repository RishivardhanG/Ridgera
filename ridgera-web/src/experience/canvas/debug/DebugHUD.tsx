"use client";

import React, { useState, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { parseDebugParams } from "@/config/debugParams";

export function DebugHUD() {
  const [isVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    const params = parseDebugParams();
    return Boolean(params.debugCam || process.env.NODE_ENV === "development");
  });

  const [hudData, setHudData] = useState({
    p: 0,
    pos: [0, 0, 0],
    look: [0, 0, 0],
    fov: 0,
  });

  const frameCount = useRef(0);

  useFrame(({ camera }) => {
    if (!isVisible) return;
    frameCount.current++;
    // Update every 6 frames to prevent React re-render thrashing
    if (frameCount.current % 6 !== 0) return;

    const p = scrollState.progress;
    const pos = [camera.position.x, camera.position.y, camera.position.z];

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const look = [
      camera.position.x + dir.x * 2.0,
      camera.position.y + dir.y * 2.0,
      camera.position.z + dir.z * 2.0,
    ];

    const persp = camera as THREE.PerspectiveCamera;

    setHudData({
      p: Number(p.toFixed(3)),
      pos: [Number(pos[0].toFixed(2)), Number(pos[1].toFixed(2)), Number(pos[2].toFixed(2))],
      look: [Number(look[0].toFixed(2)), Number(look[1].toFixed(2)), Number(look[2].toFixed(2))],
      fov: Math.round(persp.fov),
    });
  });

  if (!isVisible) return null;

  const copyKeyframe = () => {
    const text = `{ p: ${hudData.p}, pos: [${hudData.pos.join(", ")}], look: [${hudData.look.join(", ")}], fov: ${hudData.fov} }`;
    navigator.clipboard?.writeText(text);
  };

  return (
    <Html
      as="div"
      fullscreen
      style={{
        pointerEvents: "none",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          position: "fixed",
          bottom: "16px",
          left: "16px",
          background: "rgba(7, 8, 11, 0.85)",
          border: "1px solid rgba(226, 232, 240, 0.15)",
          borderRadius: "6px",
          padding: "8px 12px",
          fontFamily: "var(--font-geist-mono, monospace)",
          fontSize: "11px",
          color: "#E2E8F0",
          pointerEvents: "auto",
          lineHeight: 1.5,
        }}
      >
        <div>p: {hudData.p}</div>
        <div>pos: [{hudData.pos.join(", ")}]</div>
        <div>look: [{hudData.look.join(", ")}]</div>
        <div>fov: {hudData.fov}°</div>
        <button
          onClick={copyKeyframe}
          style={{
            marginTop: "6px",
            background: "rgba(226, 232, 240, 0.1)",
            border: "1px solid rgba(226, 232, 240, 0.2)",
            color: "#FFF",
            borderRadius: "4px",
            padding: "2px 6px",
            fontSize: "10px",
            cursor: "pointer",
          }}
        >
          Copy Keyframe
        </button>
      </div>
    </Html>
  );
}
