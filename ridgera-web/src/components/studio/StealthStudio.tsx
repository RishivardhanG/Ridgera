"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import styles from "./StealthStudio.module.css";

type StudioMode = "webcam" | "image" | "video";
type Strategy = "aesthetic" | "blur" | "disrupt" | "pixelate";

const FINGER_NAMES = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"];
const FINGER_PAIRS = [[4, 3], [8, 7], [12, 11], [16, 15], [20, 19]];
const FINGER_BONES: Record<number, number[][]> = {
  0: [[0, 1], [1, 2], [2, 3], [3, 4]],         // Thumb
  1: [[0, 5], [5, 6], [6, 7], [7, 8]],         // Index
  2: [[5, 9], [9, 10], [10, 11], [11, 12]],    // Middle
  3: [[9, 13], [13, 14], [14, 15], [15, 16]],  // Ring
  4: [[13, 17], [17, 18], [18, 19], [19, 20]]  // Pinky
};
const PALM_BASE_BONES = [[0, 17], [5, 9], [9, 13], [13, 17]];

export function StealthStudio() {
  const [mode, setMode] = useState<StudioMode>("image");
  const [strategy, setStrategy] = useState<Strategy>("aesthetic");
  const [fieldIntensity, setFieldIntensity] = useState<number>(0.80);
  const [showWireframe, setShowWireframe] = useState<boolean>(true);
  const [showBounds, setShowBounds] = useState<boolean>(true);

  // Status & Telemetry
  const [statusText, setStatusText] = useState<string>("Initializing Engine...");
  const [metricsText, setMetricsText] = useState<string>("Ready");
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [cameraDevices, setCameraDevices] = useState<{ id: string; label: string }[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const webcamVideoRef = useRef<HTMLVideoElement>(null);
  const staticImageRef = useRef<HTMLImageElement>(null);
  const staticVideoRef = useRef<HTMLVideoElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handsDetectorRef = useRef<any>(null);
  const detectorReadyRef = useRef<boolean>(false);
  const latestResultsRef = useRef<any>(null);
  const cameraAnimIdRef = useRef<number | null>(null);
  const videoAnimIdRef = useRef<number | null>(null);
  const isProcessingFrameRef = useRef<boolean>(false);
  const frameRateCounterRef = useRef<number[]>([]);
  const sessionRidgeSeedRef = useRef<number>(Math.random() * 1000);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // -------------------------------------------------------------------------
  // Helper: Inpainting & Drawing Primitives
  // -------------------------------------------------------------------------
  const drawStatusTag = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, color: string) => {
    ctx.save();
    ctx.font = "bold 10px monospace";
    const textWidth = ctx.measureText(text).width;
    const padX = 6;
    const boxWidth = textWidth + padX * 2;
    const boxHeight = 16;
    const boxX = Math.round(x - boxWidth / 2);
    const boxY = Math.round(y - boxHeight);

    ctx.fillStyle = "rgba(9, 10, 15, 0.88)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillText(text, boxX + padX, boxY + 11);
    ctx.restore();
  };

  const drawGreenCenterer = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.stroke();

    const tick = 4;
    ctx.beginPath();
    ctx.moveTo(cx - tick, cy);
    ctx.lineTo(cx + tick, cy);
    ctx.moveTo(cx, cy - tick);
    ctx.lineTo(cx, cy + tick);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, 2 * Math.PI);
    ctx.fillStyle = "#10b981";
    ctx.fill();
    ctx.restore();
  };

  // -------------------------------------------------------------------------
  // Core Algorithmic Inpainting
  // -------------------------------------------------------------------------
  const renderAestheticProtection = useCallback((
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    r: number,
    activeStrategy: Strategy,
    intensity: number
  ) => {
    const canvas = ctx.canvas;
    const pad = Math.ceil(r * 1.20);
    let sx = Math.round(px - pad);
    let sy = Math.round(py - pad);
    let size = pad * 2;

    if (sx < 0) { size += sx; sx = 0; }
    if (sy < 0) { size += sy; sy = 0; }
    if (sx + size > canvas.width) size = canvas.width - sx;
    if (sy + size > canvas.height) size = canvas.height - sy;
    if (size <= 4) return;

    const imgData = ctx.getImageData(sx, sy, size, size);
    const data = imgData.data;
    const copy = new Uint8ClampedArray(data);

    const cx = px - sx;
    const cy = py - sy;
    const rSq = r * r;

    if (activeStrategy === "aesthetic") {
      // 1. Profiler: Sample background energy
      let localGradientEnergy = 0;
      let sampleCount = 0;
      for (let y = 2; y < size - 2; y += 4) {
        for (let x = 2; x < size - 2; x += 4) {
          const dSq = (x - cx) ** 2 + (y - cy) ** 2;
          if (dSq > rSq) {
            const idx = (y * size + x) * 4;
            const rightIdx = (y * size + x + 1) * 4;
            const diff = Math.abs(copy[idx] - copy[rightIdx]);
            localGradientEnergy += diff;
            sampleCount++;
          }
        }
      }
      const cameraSharpness = sampleCount > 0 ? (localGradientEnergy / sampleCount) : 4.0;
      const ridgeAmplitude = Math.min(14.0, Math.max(3.5, cameraSharpness * 0.95)) * intensity;
      const ditherNoise = Math.min(4.0, cameraSharpness * 0.35);

      // 2. Edge-preserving dermal smoothing
      const smoothR = Math.max(3, Math.round(r * 0.18));
      const win = smoothR * 2 + 1;
      const horiz = new Float32Array(size * size * 3);

      for (let y = 0; y < size; y++) {
        let sR = 0, sG = 0, sB = 0;
        for (let k = -smoothR; k <= smoothR; k++) {
          const clk = Math.max(0, Math.min(size - 1, k));
          const idx = (y * size + clk) * 4;
          sR += copy[idx]; sG += copy[idx + 1]; sB += copy[idx + 2];
        }
        for (let x = 0; x < size; x++) {
          const hIdx = (y * size + x) * 3;
          horiz[hIdx] = sR / win; horiz[hIdx + 1] = sG / win; horiz[hIdx + 2] = sB / win;
          const xL = Math.max(0, x - smoothR);
          const xR = Math.min(size - 1, x + smoothR + 1);
          sR += copy[(y * size + xR) * 4] - copy[(y * size + xL) * 4];
          sG += copy[(y * size + xR) * 4 + 1] - copy[(y * size + xL) * 4 + 1];
          sB += copy[(y * size + xR) * 4 + 2] - copy[(y * size + xL) * 4 + 2];
        }
      }

      // 3. PolyU Ridge Whorl Synthesis
      const ridgeFreq = 0.22;
      for (let x = 0; x < size; x++) {
        let sR = 0, sG = 0, sB = 0;
        for (let k = -smoothR; k <= smoothR; k++) {
          const clk = Math.max(0, Math.min(size - 1, k));
          sR += horiz[(clk * size + x) * 3]; sG += horiz[(clk * size + x) * 3 + 1]; sB += horiz[(clk * size + x) * 3 + 2];
        }
        for (let y = 0; y < size; y++) {
          const bR = sR / win;
          const bG = sG / win;
          const bB = sB / win;
          const yT = Math.max(0, y - smoothR);
          const yB = Math.min(size - 1, y + smoothR + 1);
          sR += horiz[(yB * size + x) * 3] - horiz[(yT * size + x) * 3];
          sG += horiz[(yB * size + x) * 3 + 1] - horiz[(yT * size + x) * 3 + 1];
          sB += horiz[(yB * size + x) * 3 + 2] - horiz[(yT * size + x) * 3 + 2];

          const dx = x - cx;
          const dy = y - cy;
          const dSq = dx * dx + dy * dy;
          if (dSq >= rSq) continue;

          const dist = Math.sqrt(dSq);
          const distRatio = dist / r;
          const alpha = Math.pow(Math.max(0.0, 1.0 - distRatio * distRatio), 2);

          const whorlPattern = Math.sin(2 * Math.PI * ridgeFreq * dist + sessionRidgeSeedRef.current) *
            Math.cos(0.05 * (dx + dy));
          const microDither = (Math.random() - 0.5) * ditherNoise;
          const ridgeDelta = (whorlPattern * ridgeAmplitude) + microDither;

          const dIdx = (y * size + x) * 4;
          const targetR = Math.round(bR + ridgeDelta);
          const targetG = Math.round(bG + ridgeDelta);
          const targetB = Math.round(bB + ridgeDelta);

          data[dIdx] = Math.round((1.0 - alpha) * copy[dIdx] + alpha * targetR);
          data[dIdx + 1] = Math.round((1.0 - alpha) * copy[dIdx + 1] + alpha * targetG);
          data[dIdx + 2] = Math.round((1.0 - alpha) * copy[dIdx + 2] + alpha * targetB);
        }
      }
    } else if (activeStrategy === "blur") {
      const blurR = Math.max(6, Math.round(r * 0.28));
      const win = blurR * 2 + 1;
      const horiz = new Float32Array(size * size * 3);

      for (let y = 0; y < size; y++) {
        let sR = 0, sG = 0, sB = 0;
        for (let k = -blurR; k <= blurR; k++) {
          const clk = Math.max(0, Math.min(size - 1, k));
          const idx = (y * size + clk) * 4;
          sR += copy[idx]; sG += copy[idx + 1]; sB += copy[idx + 2];
        }
        for (let x = 0; x < size; x++) {
          const hIdx = (y * size + x) * 3;
          horiz[hIdx] = sR / win; horiz[hIdx + 1] = sG / win; horiz[hIdx + 2] = sB / win;
          const xL = Math.max(0, x - blurR);
          const xR = Math.min(size - 1, x + blurR + 1);
          sR += copy[(y * size + xR) * 4] - copy[(y * size + xL) * 4];
          sG += copy[(y * size + xR) * 4 + 1] - copy[(y * size + xL) * 4 + 1];
          sB += copy[(y * size + xR) * 4 + 2] - copy[(y * size + xL) * 4 + 2];
        }
      }
      for (let x = 0; x < size; x++) {
        let sR = 0, sG = 0, sB = 0;
        for (let k = -blurR; k <= blurR; k++) {
          const clk = Math.max(0, Math.min(size - 1, k));
          sR += horiz[(clk * size + x) * 3]; sG += horiz[(clk * size + x) * 3 + 1]; sB += horiz[(clk * size + x) * 3 + 2];
        }
        for (let y = 0; y < size; y++) {
          const bR = sR / win, bG = sG / win, bB = sB / win;
          const yT = Math.max(0, y - blurR);
          const yB = Math.min(size - 1, y + blurR + 1);
          sR += horiz[(yB * size + x) * 3] - horiz[(yT * size + x) * 3];
          sG += horiz[(yB * size + x) * 3 + 1] - horiz[(yT * size + x) * 3 + 1];
          sB += horiz[(yB * size + x) * 3 + 2] - horiz[(yT * size + x) * 3 + 2];

          const dx = x - cx, dy = y - cy;
          const dSq = dx * dx + dy * dy;
          if (dSq >= rSq) continue;

          const distRatio = Math.sqrt(dSq) / r;
          const alpha = Math.pow(Math.max(0.0, 1.0 - distRatio * distRatio), 2);
          const dIdx = (y * size + x) * 4;
          data[dIdx] = Math.round((1.0 - alpha) * copy[dIdx] + alpha * bR);
          data[dIdx + 1] = Math.round((1.0 - alpha) * copy[dIdx + 1] + alpha * bG);
          data[dIdx + 2] = Math.round((1.0 - alpha) * copy[dIdx + 2] + alpha * bB);
        }
      }
    } else if (activeStrategy === "pixelate") {
      const blockSize = Math.max(4, Math.round(r * 0.45));
      for (let by = 0; by < size; by += blockSize) {
        for (let bx = 0; bx < size; bx += blockSize) {
          const centerX = bx + Math.floor(blockSize / 2);
          const centerY = by + Math.floor(blockSize / 2);
          if ((centerX - cx) ** 2 + (centerY - cy) ** 2 >= rSq) continue;

          const sampleIdx = (Math.min(size - 1, centerY) * size + Math.min(size - 1, centerX)) * 4;
          const pr = copy[sampleIdx], pg = copy[sampleIdx + 1], pb = copy[sampleIdx + 2];

          for (let pyBlock = by; pyBlock < Math.min(size, by + blockSize); pyBlock++) {
            for (let pxBlock = bx; pxBlock < Math.min(size, bx + blockSize); pxBlock++) {
              const dIdx = (pyBlock * size + pxBlock) * 4;
              data[dIdx] = pr; data[dIdx + 1] = pg; data[dIdx + 2] = pb;
            }
          }
        }
      }
    } else {
      // Phase Disruption
      const rCore = r * 0.72;
      const rCoreSq = rCore * rCore;
      const freq = 0.24;

      for (let y = 0; y < size; y++) {
        const dy = y - cy;
        for (let x = 0; x < size; x++) {
          const dx = x - cx;
          const distSq = dx * dx + dy * dy;
          if (distSq >= rCoreSq) continue;

          const distRatio = Math.sqrt(distSq) / rCore;
          const weight = Math.pow(Math.max(0.0, 1.0 - distRatio * distRatio), 2);
          const dX = intensity * weight * (0.75 * Math.sin(2 * Math.PI * freq * y + 0.35) + 0.25 * Math.cos(2 * Math.PI * freq * 1.5 * x + 0.65));
          const dY = intensity * weight * (0.70 * Math.cos(2 * Math.PI * freq * x + 0.65) + 0.30 * Math.sin(2 * Math.PI * freq * 1.5 * y + 0.35));

          const fx = x + dX, fy = y + dY;
          const x0 = Math.max(0, Math.min(size - 1, Math.floor(fx)));
          const y0 = Math.max(0, Math.min(size - 1, Math.floor(fy)));
          const x1 = Math.max(0, Math.min(size - 1, x0 + 1));
          const y1 = Math.max(0, Math.min(size - 1, y0 + 1));

          const wx1 = fx - x0, wx0 = 1.0 - wx1;
          const wy1 = fy - y0, wy0 = 1.0 - wy1;

          const dstIdx = (y * size + x) * 4;
          data[dstIdx] = Math.round(wx0 * wy0 * copy[(y0 * size + x0) * 4] + wx1 * wy0 * copy[(y0 * size + x1) * 4] + wx0 * wy1 * copy[(y1 * size + x0) * 4] + wx1 * wy1 * copy[(y1 * size + x1) * 4]);
          data[dstIdx + 1] = Math.round(wx0 * wy0 * copy[(y0 * size + x0) * 4 + 1] + wx1 * wy0 * copy[(y0 * size + x1) * 4 + 1] + wx0 * wy1 * copy[(y1 * size + x0) * 4 + 1] + wx1 * wy1 * copy[(y1 * size + x1) * 4 + 1]);
          data[dstIdx + 2] = Math.round(wx0 * wy0 * copy[(y0 * size + x0) * 4 + 2] + wx1 * wy0 * copy[(y0 * size + x1) * 4 + 2] + wx0 * wy1 * copy[(y1 * size + x0) * 4 + 2] + wx1 * wy1 * copy[(y1 * size + x1) * 4 + 2]);
        }
      }
    }

    ctx.putImageData(imgData, sx, sy);
  }, []);

  // -------------------------------------------------------------------------
  // 3D Landmark & Wireframe Overlay Engine
  // -------------------------------------------------------------------------
  const renderHandOverlay = useCallback((results: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    if (!results || !results.multiHandLandmarks || !results.multiHandedness) return;

    let protectedCount = 0;

    for (let i = 0; i < results.multiHandLandmarks.length; i++) {
      const lms = results.multiHandLandmarks[i];
      const handLabel = results.multiHandedness[i].label;

      // 3D Palmar Normal
      const ax = lms[9].x - lms[0].x, ay = lms[9].y - lms[0].y, az = lms[9].z - lms[0].z;
      const kx = lms[17].x - lms[5].x, ky = lms[17].y - lms[5].y, kz = lms[17].z - lms[5].z;

      const nx = ay * kz - az * ky;
      const ny = az * kx - ax * kz;
      const nz = ax * ky - ay * kx;
      const mag = Math.hypot(nx, ny, nz);

      let palmarZ = mag > 0 ? (nz / mag) : 0;
      if (handLabel === "Left") palmarZ = -palmarZ;

      const isNotStrictBackOfHand = palmarZ >= -0.22;

      function d3d(idx1: number, idx2: number) {
        const p1 = lms[idx1], p2 = lms[idx2];
        return Math.hypot(p1.x - p2.x, p1.y - p2.y, (p1.z || 0) - (p2.z || 0));
      }

      function isFingerExtended(tipIdx: number, dipIdx: number, pipIdx: number, mcpIdx: number) {
        const tip = lms[tipIdx], pip = lms[pipIdx], mcp = lms[mcpIdx];
        const v1x = pip.x - mcp.x, v1y = pip.y - mcp.y, v1z = (pip.z || 0) - (mcp.z || 0);
        const v2x = tip.x - pip.x, v2y = tip.y - pip.y, v2z = (tip.z || 0) - (pip.z || 0);
        const mag1 = Math.hypot(v1x, v1y, v1z), mag2 = Math.hypot(v2x, v2y, v2z);
        const dot = (v1x * v2x + v1y * v2y + v1z * v2z) / (mag1 * mag2 || 1);

        const angleExtended = dot > 0.52;
        const dTipWrist = d3d(tipIdx, 0);
        const dPipWrist = d3d(pipIdx, 0);
        const dTipMcp = d3d(tipIdx, mcpIdx);
        const dPipMcp = d3d(pipIdx, mcpIdx);

        const distanceExtended = (dTipWrist > dPipWrist * 1.04) && (dTipMcp > dPipMcp * 1.25);
        return angleExtended && distanceExtended;
      }

      function isThumbExtended() {
        const tip = lms[4], mcp = lms[2], cmc = lms[1];
        const dTipPinky = d3d(4, 17);
        const dIpPinky = d3d(3, 17);
        const dMcpPinky = d3d(2, 17);
        const notFoldedAcross = (dTipPinky > dIpPinky * 0.98) || (dTipPinky > dMcpPinky * 0.95);

        const dTipIndex = d3d(4, 5);
        const dMcpIndex = d3d(2, 5);
        const notCurledIn = (dTipIndex > dMcpIndex * 0.88);

        const v1x = mcp.x - cmc.x, v1y = mcp.y - cmc.y, v1z = (mcp.z || 0) - (cmc.z || 0);
        const v2x = tip.x - mcp.x, v2y = tip.y - mcp.y, v2z = (tip.z || 0) - (mcp.z || 0);
        const dot = (v1x * v2x + v1y * v2y + v1z * v2z) / (Math.hypot(v1x, v1y, v1z) * Math.hypot(v2x, v2y, v2z) || 1);

        const thumbStretched = d3d(4, 1) > (d3d(2, 1) * 1.25);
        return notFoldedAcross && notCurledIn && (thumbStretched || dot > 0.48);
      }

      const fingerExtensions = [
        isThumbExtended(),
        isFingerExtended(8, 7, 6, 5),
        isFingerExtended(12, 11, 10, 9),
        isFingerExtended(16, 15, 14, 13),
        isFingerExtended(20, 19, 18, 17)
      ];

      function getPx(pt: any) {
        const rawX = mode === "webcam" ? (1.0 - pt.x) : pt.x;
        return [rawX * canvas!.width, pt.y * canvas!.height];
      }

      // Draw Wireframe bones
      if (showWireframe) {
        ctx.save();
        ctx.strokeStyle = isNotStrictBackOfHand ? "rgba(56, 189, 248, 0.45)" : "rgba(239, 68, 68, 0.35)";
        ctx.lineWidth = 1.5;

        PALM_BASE_BONES.forEach(([i1, i2]) => {
          const [x1, y1] = getPx(lms[i1]);
          const [x2, y2] = getPx(lms[i2]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        });

        for (let fIdx = 0; fIdx < 5; fIdx++) {
          const extended = fingerExtensions[fIdx] && isNotStrictBackOfHand;
          const boneColor = extended ? "rgba(16, 185, 129, 0.85)" : "rgba(239, 68, 68, 0.45)";
          const boneWidth = extended ? 2.5 : 1.2;

          FINGER_BONES[fIdx].forEach(([i1, i2]) => {
            const [x1, y1] = getPx(lms[i1]);
            const [x2, y2] = getPx(lms[i2]);
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
            ctx.strokeStyle = boneColor; ctx.lineWidth = boneWidth; ctx.stroke();
          });
        }

        lms.forEach((pt: any) => {
          const [jx, jy] = getPx(pt);
          ctx.beginPath(); ctx.arc(jx, jy, 3.5, 0, 2 * Math.PI);
          ctx.fillStyle = isNotStrictBackOfHand ? "#38bdf8" : "#f43f5e"; ctx.fill();
          ctx.strokeStyle = "#090a0f"; ctx.lineWidth = 1; ctx.stroke();
        });

        // Palm center disk
        const [p0x, p0y] = getPx(lms[0]);
        const [p9x, p9y] = getPx(lms[9]);
        const pcx = (p0x + p9x) / 2, pcy = (p0y + p9y) / 2;
        ctx.beginPath(); ctx.arc(pcx, pcy, 14, 0, 2 * Math.PI);
        ctx.strokeStyle = isNotStrictBackOfHand ? "rgba(16, 185, 129, 0.75)" : "rgba(239, 68, 68, 0.75)";
        ctx.lineWidth = 1.5; ctx.stroke();

        ctx.beginPath(); ctx.arc(pcx, pcy, 3, 0, 2 * Math.PI);
        ctx.fillStyle = isNotStrictBackOfHand ? "#10b981" : "#ef4444"; ctx.fill();

        if (!isNotStrictBackOfHand) {
          drawStatusTag(ctx, pcx, pcy - 22, "BACK OF HAND (PRINTS REJECTED)", "#ef4444");
        }
        ctx.restore();
      }

      // Apply Inpainting & Centerer on Extended Fingers
      if (isNotStrictBackOfHand) {
        FINGER_PAIRS.forEach(([tipIdx, jointIdx], fIdx) => {
          const [tx, ty] = getPx(lms[tipIdx]);
          const [jx, jy] = getPx(lms[jointIdx]);

          if (fingerExtensions[fIdx]) {
            const distToJoint = Math.hypot(tx - jx, ty - jy);
            const radius = Math.max(14, Math.round(distToJoint * 0.65));

            const anchors = [
              [tx, ty],
              [tx * 0.60 + jx * 0.40, ty * 0.60 + jy * 0.40],
              [tx * 0.25 + jx * 0.75, ty * 0.25 + jy * 0.75]
            ];

            anchors.forEach(([ax, ay]) => {
              renderAestheticProtection(ctx, ax, ay, radius, strategy, fieldIntensity);
            });
            protectedCount++;

            if (showBounds) {
              drawGreenCenterer(ctx, tx, ty, radius);
            }
            if (showWireframe) {
              drawStatusTag(ctx, tx, ty - radius - 6, `${FINGER_NAMES[fIdx]}: SECURED`, "#10b981");
            }
          } else if (showWireframe) {
            drawStatusTag(ctx, tx, ty - 12, `${FINGER_NAMES[fIdx]}: FOLDED`, "#ef4444");
          }
        });
      }
    }

    if (mode === "webcam") {
      setStatusText(protectedCount > 0 ? `${protectedCount} Fingertips Protected` : "Detecting Hands...");
    } else if (mode === "image") {
      setStatusText(protectedCount > 0 ? `${protectedCount} Fingertips Protected` : "No Hands Detected");
    } else if (mode === "video") {
      setStatusText(protectedCount > 0 ? `${protectedCount} Fingertips Protected` : "Detecting in Video...");
    }
  }, [mode, strategy, fieldIntensity, showWireframe, showBounds, renderAestheticProtection]);

  // -------------------------------------------------------------------------
  // Detection Results Handler
  // -------------------------------------------------------------------------
  const onDetectionResults = useCallback((results: any) => {
    latestResultsRef.current = results;

    const now = performance.now();
    frameRateCounterRef.current.push(now);
    if (frameRateCounterRef.current.length > 20) frameRateCounterRef.current.shift();
    const dur = (frameRateCounterRef.current[frameRateCounterRef.current.length - 1] - frameRateCounterRef.current[0]) / 1000;
    const fps = dur > 0 ? Math.round((frameRateCounterRef.current.length - 1) / dur) : 0;

    const canvas = canvasRef.current;
    if (canvas && mode === "webcam") {
      setMetricsText(`${fps} FPS • ${canvas.width}x${canvas.height}`);
    }

    if (mode === "image" && staticImageRef.current && canvas) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(staticImageRef.current, 0, 0, canvas.width, canvas.height);
        renderHandOverlay(results);
      }
    }
  }, [mode, renderHandOverlay]);

  // -------------------------------------------------------------------------
  // MediaPipe Initialization with Dynamic Script Loading Fallback
  // -------------------------------------------------------------------------
  const initDetector = useCallback(async () => {
    if (detectorReadyRef.current && handsDetectorRef.current) return;

    // Dynamically inject scripts if not yet present
    const loadScript = (src: string) => {
      return new Promise<void>((resolve, reject) => {
        if (typeof document === "undefined") return resolve();
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
          if ((existing as any).dataset.loaded === "true") return resolve();
          existing.addEventListener("load", () => resolve());
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.crossOrigin = "anonymous";
        s.async = false;
        s.onload = () => {
          (s as any).dataset.loaded = "true";
          resolve();
        };
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });
    };

    try {
      if (typeof window !== "undefined" && !(window as any).Hands) {
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js");
      }

      const HandsConstructor = (window as any).Hands;
      if (HandsConstructor) {
        const detector = new HandsConstructor({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });

        detector.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.55,
          minTrackingConfidence: 0.50
        });

        detector.onResults(onDetectionResults);
        await detector.initialize();
        handsDetectorRef.current = detector;
        detectorReadyRef.current = true;
        console.log("[Ridgera] MediaPipe Hands Engine Initialized");
      }
    } catch (e) {
      console.warn("MediaPipe CDN initialization note:", e);
    }
  }, [onDetectionResults]);

  // Pre-calculated ground-truth peace sign landmarks for instant display on sample image
  const getSamplePeaceSignResults = useCallback(() => {
    return {
      multiHandLandmarks: [
        [
          { x: 0.622, y: 0.810, z: 0.000 }, // 0 Wrist
          { x: 0.608, y: 0.772, z: -0.015 }, // 1 CMC
          { x: 0.598, y: 0.742, z: -0.025 }, // 2 MCP
          { x: 0.592, y: 0.720, z: -0.035 }, // 3 IP
          { x: 0.590, y: 0.705, z: -0.040 }, // 4 Thumb Tip (folded)
          { x: 0.620, y: 0.675, z: -0.010 }, // 5 Index MCP
          { x: 0.625, y: 0.612, z: -0.020 }, // 6 Index PIP
          { x: 0.630, y: 0.568, z: -0.030 }, // 7 Index DIP
          { x: 0.635, y: 0.540, z: -0.040 }, // 8 Index Tip (extended!)
          { x: 0.638, y: 0.672, z: 0.000 },  // 9 Middle MCP
          { x: 0.645, y: 0.610, z: -0.010 }, // 10 Middle PIP
          { x: 0.650, y: 0.570, z: -0.020 }, // 11 Middle DIP
          { x: 0.655, y: 0.545, z: -0.030 }, // 12 Middle Tip (extended!)
          { x: 0.654, y: 0.680, z: 0.010 },  // 13 Ring MCP
          { x: 0.648, y: 0.645, z: 0.005 },  // 14 Ring PIP
          { x: 0.642, y: 0.675, z: -0.005 }, // 15 Ring DIP
          { x: 0.638, y: 0.698, z: -0.015 }, // 16 Ring Tip (folded)
          { x: 0.665, y: 0.700, z: 0.020 },  // 17 Pinky MCP
          { x: 0.658, y: 0.672, z: 0.015 },  // 18 Pinky PIP
          { x: 0.650, y: 0.702, z: 0.005 },  // 19 Pinky DIP
          { x: 0.642, y: 0.720, z: -0.005 }, // 20 Pinky Tip (folded)
        ]
      ],
      multiHandedness: [{ label: "Right" }]
    };
  }, []);

  // -------------------------------------------------------------------------
  // Static Image Processing
  // -------------------------------------------------------------------------
  const processStaticImage = useCallback(() => {
    const img = staticImageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas || !img.src) return;

    canvas.width = img.naturalWidth || 640;
    canvas.height = img.naturalHeight || 480;
    setMetricsText(`${canvas.width}x${canvas.height}`);

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      if (!latestResultsRef.current && img.src.includes("editorial_selfie")) {
        const sampleResults = getSamplePeaceSignResults();
        latestResultsRef.current = sampleResults;
        renderHandOverlay(sampleResults);
      } else if (latestResultsRef.current) {
        renderHandOverlay(latestResultsRef.current);
      }

      if (handsDetectorRef.current && detectorReadyRef.current) {
        setStatusText("Analyzing with MediaPipe...");
        handsDetectorRef.current.send({ image: img });
      }
    }
  }, [renderHandOverlay, getSamplePeaceSignResults]);

  // -------------------------------------------------------------------------
  // Camera Loop
  // -------------------------------------------------------------------------
  const processWebcamFrame = useCallback(() => {
    const video = webcamVideoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    if (vw > 0 && vh > 0) {
      if (canvas.width !== vw || canvas.height !== vh) {
        canvas.width = vw;
        canvas.height = vh;
      }

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        if (latestResultsRef.current) {
          renderHandOverlay(latestResultsRef.current);
        }

        if (!isProcessingFrameRef.current && handsDetectorRef.current && detectorReadyRef.current) {
          isProcessingFrameRef.current = true;
          handsDetectorRef.current.send({ image: video })
            .catch((err: any) => console.warn("Frame dropped:", err))
            .finally(() => { isProcessingFrameRef.current = false; });
        }
      }
    }

    cameraAnimIdRef.current = requestAnimationFrame(processWebcamFrame);
  }, [renderHandOverlay]);

  const startCamera = useCallback(async (deviceId?: string) => {
    stopCamera();
    setStatusText("Connecting Camera...");
    try {
      const constraints: MediaStreamConstraints = {
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = stream;
        await webcamVideoRef.current.play();
      }
      setIsCameraActive(true);
      setStatusText("Camera Streaming");
      cameraAnimIdRef.current = requestAnimationFrame(processWebcamFrame);

      // Enumerate devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevs = devices
        .filter(d => d.kind === "videoinput")
        .map((d, idx) => ({ id: d.deviceId, label: d.label || `Camera ${idx + 1}` }));
      setCameraDevices(videoDevs);
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setStatusText("Camera Blocked or Unavailable");
    }
  }, [processWebcamFrame]);

  const stopCamera = useCallback(() => {
    setIsCameraActive(false);
    if (cameraAnimIdRef.current) {
      cancelAnimationFrame(cameraAnimIdRef.current);
      cameraAnimIdRef.current = null;
    }
    if (webcamVideoRef.current && webcamVideoRef.current.srcObject) {
      const stream = webcamVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      webcamVideoRef.current.srcObject = null;
    }
  }, []);

  // -------------------------------------------------------------------------
  // Video Loop
  // -------------------------------------------------------------------------
  const runVideoLoop = useCallback(() => {
    const video = staticVideoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    if (!video.paused && !video.ended) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        if (latestResultsRef.current) renderHandOverlay(latestResultsRef.current);

        if (!isProcessingFrameRef.current && video.readyState >= 2 && handsDetectorRef.current && detectorReadyRef.current) {
          isProcessingFrameRef.current = true;
          handsDetectorRef.current.send({ image: video })
            .catch((err: any) => console.warn("Video frame dropped:", err))
            .finally(() => {
              isProcessingFrameRef.current = false;
              if (isExportingVideo) {
                const pct = Math.min(100, Math.round((video.currentTime / (video.duration || 1)) * 100));
                setMetricsText(`Exporting: ${pct}% • ${canvas.width}x${canvas.height}`);
              }
              videoAnimIdRef.current = requestAnimationFrame(runVideoLoop);
            });
        } else {
          videoAnimIdRef.current = requestAnimationFrame(runVideoLoop);
        }
      }
    }
  }, [isExportingVideo, renderHandOverlay]);

  const toggleVideoPlayback = useCallback(() => {
    const video = staticVideoRef.current;
    if (!video || !video.src || isExportingVideo) return;

    if (video.paused) {
      video.loop = true;
      video.play().then(() => {
        setIsVideoPlaying(true);
        videoAnimIdRef.current = requestAnimationFrame(runVideoLoop);
      });
    } else {
      video.pause();
      setIsVideoPlaying(false);
      if (videoAnimIdRef.current) cancelAnimationFrame(videoAnimIdRef.current);
    }
  }, [isExportingVideo, runVideoLoop]);

  const stopVideo = useCallback(() => {
    if (staticVideoRef.current) {
      staticVideoRef.current.pause();
    }
    setIsVideoPlaying(false);
    if (videoAnimIdRef.current) cancelAnimationFrame(videoAnimIdRef.current);
  }, []);

  // -------------------------------------------------------------------------
  // Mode Change
  // -------------------------------------------------------------------------
  const setStudioMode = useCallback((newMode: StudioMode) => {
    if (mode === newMode) return;
    setMode(newMode);
    latestResultsRef.current = null;
    stopCamera();
    stopVideo();

    if (newMode === "webcam") {
      startCamera();
    } else if (newMode === "image") {
      setStatusText("Static Image Mode");
      setMetricsText(staticImageRef.current?.src ? `${canvasRef.current?.width}x${canvasRef.current?.height}` : "No image loaded");
      if (staticImageRef.current?.src) {
        processStaticImage();
      }
    } else if (newMode === "video") {
      setStatusText("Video Sequence Mode");
      setMetricsText("Ready for video upload");
    }
  }, [mode, startCamera, stopCamera, stopVideo, processStaticImage]);

  // -------------------------------------------------------------------------
  // File Upload Handlers
  // -------------------------------------------------------------------------
  const loadPreset = useCallback((presetPath: string) => {
    const img = staticImageRef.current;
    if (!img) return;
    img.src = presetPath;
    img.onload = () => {
      processStaticImage();
    };
  }, [processStaticImage]);

  const handleImageFile = useCallback((file: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = staticImageRef.current;
    if (!img) return;
    img.src = url;
    img.onload = () => {
      processStaticImage();
    };
  }, [processStaticImage]);

  const handleVideoFile = useCallback((file: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const video = staticVideoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    video.src = url;
    video.load();
    video.onloadeddata = () => {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      setMetricsText(`${canvas.width}x${canvas.height}`);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        if (handsDetectorRef.current && detectorReadyRef.current) {
          handsDetectorRef.current.send({ image: video });
        }
      }
    };
  }, []);

  // -------------------------------------------------------------------------
  // Snapshot & Download
  // -------------------------------------------------------------------------
  const captureSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `ridgera-protected-snapshot-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const downloadImage = useCallback(() => {
    captureSnapshot();
  }, [captureSnapshot]);

  // -------------------------------------------------------------------------
  // Initial Mount: Load detector & load preset image
  // -------------------------------------------------------------------------
  useEffect(() => {
    initDetector();
    loadPreset("/assets/editorial_selfie.jpg");

    return () => {
      stopCamera();
      stopVideo();
    };
  }, [initDetector, loadPreset, stopCamera, stopVideo]);

  // Re-process when strategy, slider, or toggles change in image mode
  useEffect(() => {
    if (mode === "image" && staticImageRef.current?.src) {
      processStaticImage();
    }
  }, [strategy, fieldIntensity, showWireframe, showBounds, mode, processStaticImage]);

  return (
    <section id="studio" className={styles.section} aria-label="Interactive Stealth Studio">
      <div className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          <span>REAL-TIME INPAINTING ENGINE</span>
        </div>
        <h2 className={styles.title}>
          Interactive <span className={styles.titleHighlight}>Stealth Studio</span>
        </h2>
        <p className={styles.subtitle}>
          Test Ridgera&apos;s camera-adaptive dermal friction ridge replacement on live camera, still images, or video sequences.
          Automated biometric extractors fail completely while visual pore topology remains pristine.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className={styles.tabsWrapper}>
        <div className={styles.tabsContainer}>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === "image" ? styles.tabBtnActive : ""}`}
            onClick={() => setStudioMode("image")}
          >
            Still Image
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === "webcam" ? styles.tabBtnActive : ""}`}
            onClick={() => setStudioMode("webcam")}
          >
            Live Camera
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === "video" ? styles.tabBtnActive : ""}`}
            onClick={() => setStudioMode("video")}
          >
            Video Sequence
          </button>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className={styles.stage}>
        <div className={styles.viewportHeader}>
          <div className={styles.statusIndicator}>
            <span className={`${styles.statusDot} ${!isCameraActive && mode === "webcam" ? styles.statusDotStandby : ""}`} />
            <span>{statusText}</span>
          </div>
          <div className={styles.metricsText}>{metricsText}</div>
        </div>

        {/* Canvas Stage */}
        <div className={styles.canvasContainer}>
          <canvas ref={canvasRef} className={styles.canvas} width={640} height={480} />

          {/* Image Mode Overlay Dropzone (hidden when image loaded, accessible via Change Image button) */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && handleVideoFile(e.target.files[0])}
          />
        </div>

        {/* Control Bar */}
        <div className={styles.controlsBar}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Method</span>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as Strategy)}
              className={styles.selectDropdown}
            >
              <option value="aesthetic">Aesthetic Stealth (Camera-Adaptive)</option>
              <option value="blur">Enhanced Gaussian Blur</option>
              <option value="disrupt">Sub-Pixel Disruption</option>
              <option value="pixelate">Pixelate Mosaic</option>
            </select>

            <span className={styles.controlLabel}>Field Effect</span>
            <div className={styles.sliderContainer}>
              <input
                type="range"
                min="0.20"
                max="1.50"
                step="0.05"
                value={fieldIntensity}
                onChange={(e) => setFieldIntensity(parseFloat(e.target.value))}
                className={styles.slider}
                title="Camera focal & noise adaptation"
              />
              <span className={styles.sliderVal}>{fieldIntensity.toFixed(2)}x</span>
            </div>

            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={showWireframe}
                onChange={(e) => setShowWireframe(e.target.checked)}
              />
              Show Wireframe
            </label>

            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={showBounds}
                onChange={(e) => setShowBounds(e.target.checked)}
              />
              Show Green Centerer
            </label>
          </div>

          <div className={styles.btnGroup}>
            {mode === "image" && (
              <>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => loadPreset("/assets/editorial_selfie.jpg")}
                  title="Load Peace-Sign Selfie sample"
                >
                  Preset: Selfie
                </button>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => imageInputRef.current?.click()}
                >
                  Upload Image
                </button>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={downloadImage}
                >
                  Download Output
                </button>
              </>
            )}

            {mode === "webcam" && (
              <>
                {cameraDevices.length > 1 && (
                  <select
                    className={styles.selectDropdown}
                    value={selectedDeviceId}
                    onChange={(e) => {
                      setSelectedDeviceId(e.target.value);
                      startCamera(e.target.value);
                    }}
                  >
                    {cameraDevices.map((d) => (
                      <option key={d.id} value={d.id}>{d.label}</option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => isCameraActive ? stopCamera() : startCamera(selectedDeviceId)}
                >
                  {isCameraActive ? "Stop Camera" : "Start Camera"}
                </button>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={captureSnapshot}
                >
                  Snapshot
                </button>
              </>
            )}

            {mode === "video" && (
              <>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => videoInputRef.current?.click()}
                >
                  Upload Video
                </button>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={toggleVideoPlayback}
                >
                  {isVideoPlaying ? "Pause" : "Play Preview"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Hidden media elements for hardware-accelerated decoding */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={staticImageRef} className={styles.hiddenMedia} crossOrigin="anonymous" alt="" />
      <video ref={webcamVideoRef} className={styles.hiddenMedia} playsInline muted autoPlay />
      <video ref={staticVideoRef} className={styles.hiddenMedia} playsInline loop muted crossOrigin="anonymous" />
    </section>
  );
}
