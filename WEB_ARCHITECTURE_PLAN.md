# Ridgera — Web Architecture & Execution Blueprint

**Architect:** Claude 5.5 Sonnet Extra (The Architect)  
**Execution Engine:** THE BUILDER  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Three.js, React Three Fiber (R3F), Drei, GSAP + Lenis, Zustand, CSS Modules.  
**Design Philosophy:** Awwwards-winning 3D experience, mathematical stealth biometrics, zero-tolerance for design clichés (no neon grids, no glow pills, no fake hacker monospaces, no stock particles).

---

## 0. Four Load-Bearing Decisions

1. **The fingerprint is a math object, not a texture.** Ridges come from a complex phase field (the spiral-phase / AM-FM fingerprint model). The "real" print and the "alternate" print come from the same generator with different seeds, so they are statistically identical and topologically different. That is the point of Aesthetic Stealth: a plausible print, not noise.
2. **One material, four behaviours.** A single patched `MeshPhysicalMaterial`. Every mode is a transform of one scalar height field plus a tint. Mode switching is uniform tweening with no recompiles, and chapters 3 and 4 can cross-fade modes for free.
3. **Scroll never enters React.** Lenis and ScrollTrigger write to a mutable singleton that `useFrame` reads. React state holds only low-frequency things: mode, chapter, readiness.
4. **The camera is keyed to the fingertip, not the asset.** The GLB is normalized on load so the index-pad centre is the world origin. Every number holds for any hand model.

---

## 1. 3D Camera Trajectory

### 1.1 World Frame
- One unit $\approx 10\text{ cm}$ (wrist to middle fingertip $\approx 2.0$).
- $T = \text{index pad centre} = (0,0,0)$.
- $N = (0,1,0)$ is the pad normal, and $F = (1,0,0)$ is the finger axis toward the tip.
- Hand lies palm-up, extending toward $-X$, on a floor at $y = -0.30$.
- Orbit convention: $\text{pos} = T + r \cdot [\cos e \cdot \cos \varphi, \sin e, \cos e \cdot \sin \varphi]$, with $\varphi$ measured from $+X$ toward $+Z$.

### 1.2 Keyframes

| Key | $p$ | Beat | Position $[X,Y,Z]$ | LookAt $[X,Y,Z]$ | FOV | Frame shift* |
|---|---|---|---|---|---|---|
| K0 | 0.00 | Ch1 open, wide void | $[-0.90, 1.05, 3.70]$ | $[-0.85, -0.08, 0.00]$ | 34° | +0.14 |
| K1 | 0.20 | Ch1 end, dive begins | $[-0.15, 0.80, 2.60]$ | $[-0.35, -0.05, 0.00]$ | 32° | +0.10 |
| K2 | 0.45 | Ch2 end, macro arrival | $[-0.22, 0.34, 0.15]$ | $[0, 0, 0]$ | 22° | -0.12 |
| K3 | 0.65 | Ch3 end, low raking angle | $[0.22, 0.11, 0.32]$ | $[-0.02, 0.01, 0]$ | 24° | +0.10 |
| K4 | 0.85 | Ch4 end, orbit lands | $[0.24, 0.20, -0.13]$ | $[-0.02, 0, 0]$ | 26° | 0.00 |
| K5 | 1.00 | Ch5 studio hero | $[0.62, 0.50, -0.60]$ | $[-0.30, 0.02, 0.05]$ | 30° | -0.06 |

*Frame shift is the fraction of viewport width the subject is pushed rightward (+), to make room for text. Applied each frame via `camera.setViewOffset(W, H, -f * W, 0, W, H)`.

**Orbit parameters for K2 to K5:**
- K2: $r = 0.43$, $e = 52^\circ$, $\varphi = 146^\circ$
- K3: $r = 0.40$, $e = 16^\circ$, $\varphi = 55^\circ$
- K4: $r = 0.34$, $e = 36^\circ$, $\varphi = -28^\circ$
- K5: $r = 1.00$, $e = 30^\circ$, $\varphi = -44^\circ$

### 1.3 Interpolation Across Scroll
- Smoothing: $p_s \leftarrow p_s + (p - p_s) \cdot (1 - e^{-\lambda \cdot dt})$ where $\lambda = 7$ (desktop) or $9$ (touch).
- $[0.00, 0.20)$: $\text{pos} = \text{lerp}(K0, K1, \text{easeOutSine}(s))$, $\text{look} = \text{lerp}(L0, L1, \text{easeInOutSine}(s))$, $\text{fov} = \text{lerp}(34, 32, s)$.
- $[0.20, 0.45)$: $u = \text{easeInOutCubic}(s)$, $\text{pos} = (1-u)^3 K1 + 3(1-u)^2 u C1 + 3(1-u)u^2 C2 + u^3 K2$, $C1 = (-1.15, 0.95, 1.65)$, $C2 = (-0.75, 0.62, 0.55)$, $\text{look} = \text{lerp}(L1, L2, \text{easeOutCubic}(s))$, $\text{fov} = \text{lerp}(32, 22, u)$, $\text{shift} = \text{lerp}(0.10, -0.12, u)$.
- $[0.45, 1.00]$: Cubic Hermite splines applied independently to $r, e, \varphi, \text{fov}, \text{look}.xyz, \text{shift}$.
- Collision guard: clamp $\text{pos}.y \ge 0.07$. Near $= 0.02$, Far $= 30$.

### 1.4 Dynamic Camera Layers
- Pointer parallax: $\text{pos} += r \cdot (0.010 \cdot px \cdot \text{right} + 0.006 \cdot py \cdot \text{up}) \cdot g(p)$.
- Breathing: $\text{pos} += \text{up} \cdot r \cdot 0.004 \cdot \sin(0.35 \cdot t)$.

### 1.5 Atmosphere Keyed to Scroll ($p$)
| $p$ | Exposure | Fog Density | Haze | Rim | Rake |
|---|---|---|---|---|---|
| 0.00 | 0.90 | 0.20 | 0.55 | 1.00 | 0.00 |
| 0.20 | 0.95 | 0.14 | 0.45 | 0.90 | 0.10 |
| 0.45 | 1.00 | 0.05 | 0.25 | 0.70 | 0.70 |
| 0.65 | 1.00 | 0.04 | 0.20 | 0.60 | 1.00 |
| 0.85 | 1.05 | 0.04 | 0.20 | 0.90 | 0.80 |
| 1.00 | 1.00 | 0.08 | 0.40 | 1.00 | 0.40 |

Tone mapping: AgX.

---

## 2. Shader and Material Logic

### 2.1 Ridge Model (Complex Phase Field)
$$W(z) = e^{i \cdot 2\pi \cdot \psi(z)} \cdot \prod_j \left(\frac{z - z_j}{|z - z_j|}\right)^{q_j}, \quad q_j \in \{+1, -1\}, \quad \text{ridge} = \text{profile}(\text{Re } W)$$
$$\psi(z) = \frac{z \cdot d}{\lambda} + 0.45 \cdot (\text{fbm}(2.3z + \text{seed}) - 0.5), \quad \lambda = 1/24 \text{ pad-units}$$

- Singularities: 1 core (+1) and 1 delta (-1) at least 0.22 units apart.
- 36 minutiae (18 of +1, 18 of -1) placed via Poisson-disc sampling with minimum spacing $4\lambda$. Total charge $\approx 0$.
- Print B (alternate): same $\lambda \pm 4\%$ and density, carrier rotated 18°–35°, core/delta displaced, fresh minutiae constellation.

### 2.2 Bake Target
- Rendered once after model load to `WebGLRenderTarget` (2048² desktop, 1024² mobile, `HalfFloatType`, RGBA, mipmapped).
- Channels: $A.\text{re}, A.\text{im}, B.\text{re}, B.\text{im}$.

### 2.3 The Four Modes
1. **Aesthetic Stealth:** $A \to B$ morph of complex field with amplitude re-inflation. Matched Nyquist fade, LOD bias from DoF defocus.
2. **Enhanced Gaussian:** 8-tap Vogel disk blur in UV space, LOD-matched, far-side depth modulation $\times (1 + 0.35 \cdot \Delta z)$.
3. **Sub-Pixel Disruption:** $\pm 0.5\text{ px}$ sample jitter, $\pm 0.18$-period phase noise, $5\times$ ridge-frequency bump noise at 0.25 amplitude (30 Hz).
4. **Pixelate Mosaic:** Hard UV quantization to $\approx 2.2$ ridge periods per cell (11 cells across pad), flat cell normals, $\pm 6\%$ tone.

---

## 3. Architecture & Hard Boundary Rules

```
ridgera-web/
├─ app/                                   # SERVER ONLY: no three / gsap / lenis imports
│  ├─ layout.tsx                          # next/font (Geist), metadata, <body> #07080B
│  ├─ page.tsx                            # <Experience/> then <DocsSection/> (statically generated)
│  ├─ globals.css                         # tokens, reset
│  └─ opengraph-image.png
├─ public/                                # assets, fonts, posters
├─ src/
│  ├─ content/    chapters.ts · modes.ts · facts.ts · docs.ts
│  ├─ config/     tokens.ts · quality.ts · debugParams.ts
│  ├─ docs/       DocsSection.tsx · (sub-sections) · GithubLinks.tsx
│  └─ experience/                         # 'use client' boundary begins here
│     ├─ Experience.tsx                   # SSR-safe shell: journey spacer + fixed stage + overlays
│     ├─ CanvasHost.tsx                   # dynamic(() => import('./canvas/SceneCanvas'), { ssr:false })
│     ├─ scroll/   ScrollController.tsx · scrollState.ts
│     ├─ state/    store.ts · userWeights.ts
│     ├─ overlay/  ChapterOverlay.tsx · SplitWords.tsx · ModeSwitcher.tsx · ProgressRail.tsx · *.module.css
│     └─ canvas/                          # ONLY place allowed to import three / @react-three / postprocessing
│        ├─ SceneCanvas.tsx · Scene.tsx
│        ├─ camera/    keyframes.ts · trajectory.ts · CameraRig.tsx
│        ├─ world/     Studio.tsx · Atmosphere.tsx · Floor.tsx · HandModel.tsx · PlaceholderHand.tsx
│        │             rig/normalizeHandRig.ts · rig/prepareFingertipUV.ts
│        ├─ ridge/     generateSingularities.ts · RidgeBaker.ts · ridgeBake.glsl.ts
│        ├─ material/  createFingertipMaterial.ts · patchPhysical.ts · fingertip.chunks.glsl.ts
│        ├─ director/  ShaderDirector.tsx · storyWeights.ts · atmosphere.ts
│        ├─ fx/        PostFX.tsx
│        └─ debug/     DebugHUD.tsx
```

### Hard Boundary Rules
1. `three`, `@react-three/*`, and `postprocessing` imported ONLY under `experience/canvas/**`.
2. `gsap` and `lenis` imported ONLY under `experience/scroll`, `experience/overlay`, and `state/userWeights.ts`.
3. No `window` or `document` access during render.
4. Canvas mounts via `dynamic(..., { ssr: false })` after `mounted && webglOK`.
5. Pure modules (`trajectory`, `storyWeights`, `generateSingularities`, `atmosphere`) have ZERO Three.js dependencies and are fully unit-testable.

---

## 4. Master Phased Implementation Plan

- **PHASE 0: Contracts & Foundations**
  - Scaffold `package.json`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`.
  - Design tokens (`globals.css`, `tokens.ts`), content schemas (`chapters.ts`, `modes.ts`).
  - Mutable singletons (`scrollState.ts`, `store.ts`, `quality.ts`, `debugParams.ts`).
  - **GATE 0:** Clean compilation and strict lint pass.

- **PHASE 1: Scroll & Overlay DOM**
  - Lenis + ScrollTrigger engine (`ScrollController.tsx`).
  - Headline word-mask reveals (`SplitWords.tsx`, `ChapterOverlay.tsx`).
  - 44px capsule switcher (`ModeSwitcher.tsx`), progress rail (`ProgressRail.tsx`).
  - Shell assemblies (`Experience.tsx`, `CanvasHost.tsx`, `page.tsx`).
  - **GATE 1:** Smooth scroll 0→1, headline reveals, keyboard navigation.

- **PHASE 2: 3D Skeleton & Camera Rig**
  - Trajectory Hermite splines, CameraRig, Lighting & Atmosphere rig, Procedural Hand.
  - **GATE 2:** Flight path plays with zero clipping; collision guards verified.

- **PHASE 3: Mathematical Ridge Engine**
  - Complex phase field generation, Offscreen RidgeBaker, patched MeshPhysicalMaterial, storyWeights.
  - **GATE 3:** 4 modes cross-fade seamlessly without recompile hitch.

- **PHASE 4: Post-Processing, Performance & Polish**
  - Subtle AgX Bloom, PerformanceMonitor, preloader, graceful fallbacks.
  - **GATE 4:** Steady 60 FPS, mobile degradation verified.

- **PHASE 5: Documentation & Production Shipping**
  - Docs section, semantic HTML & ARIA audit, Lighthouse QA pass.
  - **GATE 5:** Production deployment readiness.
