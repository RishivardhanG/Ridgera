# Ridgera — Task Progress & To-Do Dashboard

This document provides a concise, high-level overview of project completion status. It serves as a quick checklist so you can instantly see what has been built, what is up next, and easily add your own custom to-do tasks.

---

## Overall Progress

```
[██████████░░░░░░░░░░] 10 of 23 Core Tasks Completed (43.5%)
```

- **Current Phase:** Phase 7 — AI Model Integration (T15 `IN PROGRESS` on RTX 3060)
- **Last Completed Task:** `T14` — Dataset Review & Ethics Screening (`COMPLETE`)
- **Active Task:** `T15` — AI Hand/Fingertip Model Training (`IN PROGRESS`)
- **Next Authorized Task:** Phase 7: `T15.3` — YOLOv8n Detector + 4K U-Net Generator Training

---

## Core Development Tasks (T0 — T22)

### Phase 0: Workspace Setup & Protocols
- [x] **T0 — Workspace Audit and Project Setup** (`COMPLETE`)
  - Full documentation suite (`TODO.md`, `CODEBASE.md`, `ROADMAP.md`, `TESTING.md`, etc.) and task executor skill.

### Phase 1: Non-AI OpenCV Baseline Engine (100% COMPLETE)
- [x] **T1 — Repository and Environment Setup** (`COMPLETE`)
  - Packaging (`pyproject.toml`, `requirements.txt`), CI matrix, basic CLI stub, and smoke tests.
- [x] **T2 — Finger and Fingertip Detection Module** (`COMPLETE`)
  - Conventional OpenCV skin segmentation, hand contour/hull analysis, and MediaPipe 3D landmark localization with palmar normal back-of-hand rejection. Verified across 17 detection tests.
- [x] **T3 — Ridge-Scrambling Protection Module** (`COMPLETE`)
  - Selectable blur, pixelation, noise, and imperceptible sub-pixel adversarial ridge disruption (`disrupt`) with zero-boundary displacement guarantee (100% clean, crisp natural contours). Verified across 12 protection tests (36 total passing in suite).

### Phase 2: File-Based Pipelines & Web Studio (100% COMPLETE)
- [x] **T4 — Still Image Processing** (`COMPLETE`)
  - Robust image I/O with format validation, non-destructive output guarantees, and standalone CLI `ridgera protect-image`. Verified across 9 image processing tests.
- [x] **T5 — Video File Processing** (`COMPLETE`)
  - Frame-by-frame MP4 video pipeline with metadata extraction, progress telemetry, corrupt frame resilience, and standalone CLI `ridgera protect-video`. Verified across 9 video processing tests.
- [x] **T5.1 — Professional Web Studio & Next.js Stack** (`COMPLETE / ACTIVE`)
  - Active single-page studio in `web/index.html` (with 3-anchor capsules, camera switching, live sliders, and full video export). Next.js 16 stack initialized aside in `web_next/` for upcoming web platform expansion. All 55 core test suite checks passing.


### Phase 3: Empirical Evaluation & Benchmarking (Automated Complete)
- [x] **T6 — Detection & Protection Evaluation** (`COMPLETE`)
  - Quantitative benchmark scripts `scripts/evaluate_detection.py` and `scripts/evaluate_protection.py`. Gaussian blur verified at 97.89% gradient energy attenuation, 99.82% sharpness suppression, and 0 outer pixel distortion. Documented in `docs/EVALUATION_RESULTS.md`.
- [ ] **T6.1 — Full System Cross-Check & Collaborative Evaluation** (`IN EVALUATION`)
  - Interactive evaluation checklist created in `USER_EVALUATION_CHECKLIST.md` for hands-on verification by project owner across web studio, CLI image/video pipelines, and camera streaming.

### Phase 4: Windows Platform Integration
- [ ] **T7 — Windows Desktop GUI Application** (`PENDING`)
  - Desktop graphical user interface for image/video protection.
- [ ] **T8 — Windows Virtual Camera Integration** (`PENDING`)
  - Real-time video stream feeding into third-party apps (Zoom, Teams, WebRTC).
- [ ] **T9 — Windows Packaging & Standalone Installer** (`PENDING`)
  - Single-click Windows installer (`.exe`/`.msi`) requiring no manual Python setup.

### Phase 5: Linux Platform Integration
- [ ] **T10 — Linux Virtual Camera Integration** (`PENDING`)
  - V4L2 loopback kernel module streaming.
- [ ] **T11 — Linux Packaging** (`PENDING`)
  - `.deb`, AppImage, or standalone tarball.

### Phase 6: macOS Platform Integration
- [ ] **T12 — macOS Virtual Camera Integration** (`PENDING`)
  - CoreMediaIO Camera Extension / DAL plugin.
- [ ] **T13 — macOS Packaging & Notarization** (`PENDING`)
  - Signed `.dmg` / `.app` bundle.

### Phase 7: AI Model Integration
- [x] **T14 — Dataset Review & Ethics Screening** (`COMPLETE`)
  - PolyU Contactless 2D Fingerprint Database selected (1400×900 px, ~3,000 images). Preprocessing pipeline `scripts/prepare_polyu_dataset.py` verified.
- [ ] **T15 — AI Hand/Fingertip Model Training** (`IN PROGRESS`)
  - YOLOv8n fingertip detector (fine-tuned on PolyU) + 4K U-Net generator (generative ridge replacement, TD-10). Training on RTX 3060 12 GB VRAM.
- [ ] **T16 — AI Detection Path Deployment** (`CONDITIONAL`)

### Phase 8: Performance Optimization (Conditional)
- [ ] **T17 — C++ Bottleneck Optimization** (`CONDITIONAL`)
  - Pybind11 acceleration if profiling shows Python bottlenecks.

### Phase 9: Browser & Mobile Extensions (Conditional)
- [ ] **T18 — Browser / Mobile Integration** (`CONDITIONAL`)

### Website Development (Next.js / WebGL)

- [x] **Phase 0: Contracts & Foundations** (`COMPLETE`)
  - [x] 0.1 Scaffold Next.js (`package.json`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`, strict boundary rules)
  - [x] 0.2 Design tokens (`app/globals.css`, `src/config/tokens.ts`)
  - [x] 0.3 Chapter content schema (`src/content/chapters.ts`)
  - [x] 0.4 Modes definition & oneHot weights (`src/content/modes.ts`)
  - [x] 0.5 Mutable scroll & Zustand state (`src/experience/scroll/scrollState.ts`, `src/experience/state/store.ts`)
  - [x] 0.6 Quality tiers & debug params (`src/config/quality.ts`, `src/config/debugParams.ts`)
  - [x] **GATE 0:** Project builds cleanly, strict ESLint import boundary rules verified
- [x] **Phase 1: Scroll and DOM (Overlays)** (`COMPLETE`)
  - [x] 1.1 Lenis + GSAP ScrollTrigger engine (`src/experience/scroll/ScrollController.tsx`)
  - [x] 1.2 SSR word-mask reveals (`src/experience/overlay/SplitWords.tsx`, `src/experience/overlay/ChapterOverlay.tsx`)
  - [x] 1.3 44px capsule mode switcher (`src/experience/overlay/ModeSwitcher.tsx`, `ModeSwitcher.module.css`)
  - [x] 1.4 Hairline five-tick progress rail (`src/experience/overlay/ProgressRail.tsx`)
  - [x] 1.5 Experience shell & dynamic canvas host (`src/experience/Experience.tsx`, `src/experience/CanvasHost.tsx`)
  - [x] 1.6 App layout & page assembly (`app/layout.tsx`, `app/page.tsx`)
  - [x] **GATE 1:** Smooth scroll 0→1, headline reveals, keyboard scrolling works, zero hydration warnings
- [x] **Phase 2: 3D Skeleton with Placeholder Hand** (`COMPLETE`)
  - [x] 2.1 Keyframes specification table (`src/experience/canvas/camera/keyframes.ts`)
  - [x] 2.2 Trajectory Hermite splines & pure unit tests (`src/experience/canvas/camera/trajectory.ts`)
  - [x] 2.3 Scene canvas & WebGL lifecycle (`src/experience/canvas/SceneCanvas.tsx`, `Scene.tsx`)
  - [x] 2.4 Camera rig & lens shift (`src/experience/canvas/camera/CameraRig.tsx`)
  - [x] 2.5 Lighting rig, studio & atmosphere (`Studio.tsx`, `Floor.tsx`, `Atmosphere.tsx`, `atmosphere.ts`)
  - [x] 2.6 Placeholder hand & GLB normalization (`PlaceholderHand.tsx`, `HandModel.tsx`, `normalizeHandRig.ts`, `prepareFingertipUV.ts`)
  - [x] 2.7 Debug camera HUD (`src/experience/canvas/debug/DebugHUD.tsx`)
  - [x] **GATE 2:** Full flight plays over hand placeholder without clipping, rests at K1/K2
- [x] **Phase 3: Mathematical Ridge Engine** (`COMPLETE`)
  - [x] 3.1 Complex phase field & singularity generator (`src/experience/canvas/ridge/generateSingularities.ts`)
  - [x] 3.2 Offscreen quad GPU ridge baker (`src/experience/canvas/ridge/RidgeBaker.ts`, `ridgeBake.glsl.ts`)
  - [x] 3.3 Ridge GLSL shader chunks & Mikkelsen bump (`src/experience/canvas/material/fingertip.chunks.glsl.ts`)
  - [x] 3.4 Patched MeshPhysicalMaterial (`patchPhysical.ts`, `createFingertipMaterial.ts`)
  - [x] 3.5 Story weights & GSAP user weight tweening (`storyWeights.ts`, `userWeights.ts`)
  - [x] 3.6 Frame director uniform pump (`src/experience/canvas/director/ShaderDirector.tsx`)
  - [x] **GATE 3:** 4 modes cross-fade seamlessly without recompile hitch, Print A & B match density
- [x] **Phase 4: Post-Processing, Performance & Polish** (`COMPLETE`)
  - [x] 4.1 Subtle AgX bloom & 3% grain (`src/experience/canvas/fx/PostFX.tsx`)
  - [x] 4.2 Drei PerformanceMonitor & dynamic quality tier degradation
  - [x] 4.3 Preloader wordmark & readiness gate
  - [x] 4.4 Reduced motion & no-WebGL poster fallbacks
  - [x] **GATE 4:** Solid 60 FPS, graceful mobile degradation, zero layout shift
- [x] **Phase 5: Documentation & Ship** (`COMPLETE`)
  - [x] 5.1 Interactive docs section & GitHub repository links (`DocsSection.tsx`, `DocsSection.module.css`)
  - [x] 5.2 Metadata, OpenGraph card & semantic ARIA accessibility pass (`app/layout.tsx`)
  - [x] 5.3 Final QA checklist & production ship verification (zero lint errors, clean Turbopack build)
  - [x] **GATE 5:** Ready for production release

---

## User Custom To-Do List

> **How to use this section:**  
> Add your personal tasks, testing ideas, questions, or ad-hoc to-dos below. You can edit this file directly or tell the AI to add items here anytime.

- [x] **Test T2 visual detection on real hand image** — Verified all 5 fingertips localized accurately.
- [x] **Test T2 visual detection on local webcam** — Probed device 0, verified zero false-positives under dark/shutter cover.
- [x] **Authorize & Implement Task T3** — Ridge-scrambling engine complete with blur, pixelate, noise, and imperceptible disrupt strategies.
- [x] **Run Python Live Webcam Stream (OpenCV)** — Verified with live webcam, 3D palmar normal tracking, back-of-hand rejection, and subtle zero-boundary disruption.
- [x] **Run Web Console Live Stream (Browser)** — Verified via local web server with zero cloud transfer.
- [ ] **Authorize Task T4** — Begin implementing the standalone CLI still-image processing command (`ridgera protect-image`).

### Backlog & Feature Ideas
- [ ] *Add your ideas here (e.g. custom visual effects, UI preferences, target video apps, etc.)*

---

## Quick Reference Commands

| Action | PowerShell Command |
|---|---|
| **Activate Environment** | `.\.venv\Scripts\Activate.ps1` |
| **Run All Tests** | `pytest tests/ -v` |
| **Run Python Live Stream (OpenCV Window)** | `python scripts/visualize_protection.py --live` |
| **Launch Live Web Console (In Browser)** | `python scripts/launch_web_console.py` |
| **Run Protection on Hand Image File** | `python scripts/visualize_protection.py --input local_test_output/sample_hand.jpg --strategy blur --output local_test_output/scrambled.jpg` |
| **Take Single Webcam Snapshot** | `python scripts/visualize_protection.py --input webcam --output local_test_output/webcam_snap.jpg` |
| **Open Snapshot Image** | `Start-Process local_test_output/scrambled.jpg` |
| **Run Package CLI Help** | `python -m ridgera --help` |
| **Launch Ridgera Web (3D Experience)** | `cd ridgera-web; npm run dev` |
| **Build Ridgera Web Production** | `cd ridgera-web; npm run build` |

---

### Ridgera 3D Web Experience (`ridgera-web`) Status

- **Camera Macro Reframing**: Adjusted Hermite trajectory keyframes K2–K5 in `keyframes.ts` ($r = 0.80 - 0.82$, $\text{FOV} = 30^\circ - 32^\circ$, $\text{shift} = 0.12$). Fingertip is comfortably framed on the right with balanced negative space; left-aligned chapter typography no longer collides.
- **Hero Section Lighting**: Removed additive haze billboard mesh from `Atmosphere.tsx`, converted `Floor.tsx` to matte obsidian (`roughness: 0.95`, `metalness: 0.0`), and dialed back bloom intensity in `PostFX.tsx`. Eliminates blinding white reflection/flare artifact in hero section.
- **Debug HUD**: Defaulted to hidden in production and standard dev; toggled on only via `?debugCam=1` or `?debug=1`.
- **Assets Integrated**: `phone.glb` (iPhone Pro), `pic.png` (waving photo), `hand.glb` (clean isolated 3D hand).

---

### Website Development (Next.js / WebGL) — 7-Slide Execution Roadmap

- [x] **Setup & Contracts**: Next.js 16 + R3F + Drei + GSAP + Lenis + Zustand dependencies installed and verified.
- [x] **Phase 0 (Design Tokens)**: PeachWeb CSS tokens (`#06050B`, `#7C5CFF`, `#19E3D1`, `#FF3355`, `#12E58A`, text bloom filters, glassmorphic navbar). (`COMPLETE`)
- [x] **Phase 1 (7-Slide DOM Overlay)**: (`COMPLETE`)
  - [x] Slide 1: Grand Hero Section (Eyebrow, "Wave freely. Leak nothing.", Subtitle, Pill Buttons, Floating Navbar, Scroll Badge).
  - [x] Slide 2: The 48MP Macro Lens (Optical spec glass card).
  - [x] Slide 3: The AI Scraper Dive (Warning banner `▲ UNCONSTRAINED AI RECOGNITION`, data stream text).
  - [x] Slide 4: The Exposed Minutiae ("Minutiae points: The permanent password you can never change").
  - [x] Slide 5: The Hacker Threat Scan (Threat scanner HUD card: `99.4% MATCH CONFIDENCE`).
  - [x] Slide 6: The Ridgera Shield Active (Interactive 4-Defense transform switcher pills).
  - [x] Slide 7: Studio Hero & Developer Benchmark (Floating benchmark cards & CTA action buttons).
  - [x] GSAP + Lenis smooth scroll driver (800vh, $p \in [0, 1]$).
- [x] **Phase 2 (3D Camera Rig & Spline)**: 7-keyframe Hermite trajectory, collinear dive $C_3 \to H$, lens shifts. (`COMPLETE`)
- [x] **Phase 3 (3D Models & Screen Dive)**: Phone resolver, `pic.png` CanvasTexture bake, hand alignment matrix $M = T(H) R_z(-31^\circ) S(1.185)$. (`COMPLETE`)
- [x] **Phase 4 (Harmonics, Laser & Ridgera Shaders)**: Zero-G coupled levitation, animated laser scanline, GLSL vortex dipole phase perturbation. (`COMPLETE`)
- [x] **Phase 5 (PeachWeb Polish & Verification)**: AgX post-processing, floating particle field, browser verification pass. (`COMPLETE`)


