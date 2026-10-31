"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/experience/scroll/scrollState";
import { smoothstep } from "../camera/trajectory";

const DEG2RAD = Math.PI / 180;

/**
 * Procedural Pill Texture with soft rounded corners and anti-aliased gradient
 */
function createPillTexture(width: number, height: number, radius: number, colorStart: string, colorEnd: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  const scale = 4; // High DPI
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const w = canvas.width;
  const h = canvas.height;
  const r = radius * scale;

  ctx.clearRect(0, 0, w, h);

  // Rounded rectangle path
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.arcTo(w, 0, w, r, r);
  ctx.lineTo(w, h - r);
  ctx.arcTo(w, h, w - r, h, r);
  ctx.lineTo(r, h);
  ctx.arcTo(0, h, 0, h - r, r);
  ctx.lineTo(0, r);
  ctx.arcTo(0, 0, r, 0, r);
  ctx.closePath();

  // Vibrant, smooth diagonal gradient (PeachWeb Lavender to Deep Violet)
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, colorStart);
  grad.addColorStop(1, colorEnd);
  ctx.fillStyle = grad;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft Emerald Radial Glow for Studio Hero
 */
function createEmeraldGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const half = 256;
  const grad = ctx.createRadialGradient(half, half, 20, half, half, half);
  grad.addColorStop(0, "rgba(18, 229, 138, 0.45)");
  grad.addColorStop(0.35, "rgba(25, 227, 209, 0.22)");
  grad.addColorStop(0.70, "rgba(15, 118, 110, 0.08)");
  grad.addColorStop(1, "rgba(4, 6, 10, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PeachWeb-Style Floating Backdrop Plates (Video Frame 00:00 & 00:10)
 * - Slide 1: Soft lavender rounded pillow card & floating pills framing the phone
 * - Slide 7: Soft emerald/teal aura radiating behind the hand & phone
 */
export function HeroBackdrop() {
  const heroGroupRef = useRef<THREE.Group>(null);
  const studioAuraRef = useRef<THREE.Mesh>(null);

  // Generate textures once
  const mainPillTex = useMemo(
    () => createPillTexture(260, 340, 75, "#8B72ED", "#4A3BB8"),
    []
  );
  const smallPillTex1 = useMemo(
    () => createPillTexture(90, 200, 45, "#6B52D8", "#382998"),
    []
  );
  const smallPillTex2 = useMemo(
    () => createPillTexture(110, 240, 55, "#755CE0", "#4031A8"),
    []
  );
  const emeraldAuraTex = useMemo(() => createEmeraldGlowTexture(), []);

  useFrame(() => {
    const p = scrollState.progress;

    // Slide 1 Hero Backdrop Fade: 1.0 at p=0, fading out completely by p=0.18
    const heroFade = 1 - smoothstep(0.10, 0.18, p);
    if (heroGroupRef.current) {
      if (heroFade <= 0.005) {
        heroGroupRef.current.visible = false;
      } else {
        heroGroupRef.current.visible = true;
        heroGroupRef.current.children.forEach((child) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) mat.opacity = heroFade * 0.92;
        });
      }
    }

    // Slide 7 Studio Hero Emerald Glow: Fades in from p=0.86 to 0.96
    const studioFade = smoothstep(0.86, 0.96, p);
    if (studioAuraRef.current) {
      if (studioFade <= 0.005) {
        studioAuraRef.current.visible = false;
      } else {
        studioAuraRef.current.visible = true;
        const mat = studioAuraRef.current.material as THREE.MeshBasicMaterial;
        if (mat) mat.opacity = studioFade * 0.75;
      }
    }
  });

  return (
    <>
      {/* Slide 1: PeachWeb Pillow & Floating Accents behind Phone */}
      <group ref={heroGroupRef} position={[0.68, -0.05, -0.30]}>
        {/* Main Soft Lavender Rounded Card (Frame 00:00) */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, -22 * DEG2RAD]}>
          <planeGeometry args={[1.35, 1.80]} />
          <meshBasicMaterial
            map={mainPillTex}
            transparent
            opacity={0.92}
            depthWrite={false}
          />
        </mesh>

        {/* Floating Accent Pill Top-Right */}
        <mesh position={[0.82, 0.65, 0.02]} rotation={[0, 0, -32 * DEG2RAD]}>
          <planeGeometry args={[0.55, 1.25]} />
          <meshBasicMaterial
            map={smallPillTex1}
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </mesh>

        {/* Floating Accent Pill Bottom-Left */}
        <mesh position={[-0.72, -0.62, 0.02]} rotation={[0, 0, -18 * DEG2RAD]}>
          <planeGeometry args={[0.65, 1.45]} />
          <meshBasicMaterial
            map={smallPillTex2}
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Slide 7: Studio Hero Emerald Glow (Frame 00:10) */}
      <mesh ref={studioAuraRef} position={[0.35, 0.0, -0.45]}>
        <planeGeometry args={[3.8, 2.6]} />
        <meshBasicMaterial
          map={emeraldAuraTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}
