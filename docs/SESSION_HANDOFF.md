# Ridgera — Session Handoff

**Purpose:** This document allows any Antigravity model, developer, or collaborator to resume work immediately without relying on conversation memory.  
**Update rule:** Update this file after every completed task or architecture change. Do not carry forward stale information.

---

## Current Project State

**Date of last update:** 2026-10-15  
**Current Phase:** Phase 7 (AI Model Integration) & Phase 2 Web Upgrade (Next.js 16 Stack)  
**Last completed tasks:** 
1. T0 — Workspace Audit and Project Setup (`COMPLETE`)
2. T1 — Repository and Environment Setup (`COMPLETE`)
3. T2 — Finger and Fingertip Detection Module (`COMPLETE`)
4. T3 — Ridge-Scrambling Protection Module (`COMPLETE`)
5. T4 — Still Image Processing CLI (`COMPLETE`)
6. T5 — MP4 Video Processing CLI (`COMPLETE`)
7. T5.1 — Web Studio Architecture (`COMPLETE` — Scaffolded with Next.js 16 App Router, TypeScript, Turbopack)
8. T6 — Detection and Protection Evaluation (`COMPLETE` — Benchmarks documented in `docs/EVALUATION_RESULTS.md`)
9. T14 — Dataset Review & Ethics Screening (`COMPLETE` — PolyU Contactless 2D preprocessor in `scripts/prepare_polyu_dataset.py`)

**Active / In-Progress Tasks:**
- **T15** — AI Model Training (YOLOv8n fingertip detector ONNX + generative synthetic ridge replacer U-Net ONNX)
- **T5.1 / Web** — Implementing the Next.js Web Application UI and privacy processing portal

---

## Repository State

| Property | Value |
|----------|-------|
| Git branch | `main` |
| Python environment | Configured in `.venv` (Python 3.12.10) |
| Core Python dependencies | `numpy==2.5.4`, `opencv-python==4.14.0.94`, `mediapipe==0.10.14`, `pytest==9.1.1` |
| Package status | `ridgera==0.1.0.dev0` installed in editable mode (`pip install -e .`) |
| Python test suite status | **55/55 tests passing** (`pytest tests/ -q` in ~2.6s) |
| Web stack | **Next.js 16.4.1 (App Router)**, React 19, TypeScript, Turbopack in `web/` |
| Web build status | Verified: `npm run build` compiles with 0 errors |
| Node environment | Node `v22.12.0`, npm `10.9.0` |

---

## Quick Start Commands for Any Collaborator

### 1. Run Python Tests
```powershell
pytest tests/ -v
```

### 2. Run CLI Tools
```powershell
# Protect a still image
python -m ridgera protect-image --input local_test_output/real_hand_verified.jpg --output local_test_output/my_cli_protected.png --strategy blur --overwrite

# Protect an MP4 video
python -m ridgera protect-video --input tests/sample_hand.mp4 --output local_test_output/my_cli_video.mp4 --strategy blur --overwrite
```

### 3. Run Next.js Web App
```powershell
cd web
npm run dev
# Open http://localhost:3000 in your browser
```

---

## Architecture of `web/` Directory

- `web/src/app/layout.tsx` — Root layout with metadata and fonts.
- `web/src/app/page.tsx` — Home page and studio viewport.
- `web/package.json` — Scripts: `dev`, `build`, `start`, `lint`.
- `web/tsconfig.json` — Strict TypeScript configuration with `@/*` path aliases.
- `docs/archive/web_index_legacy.html` — Original single-file HTML/JS prototype archived for reference (contains all original MediaPipe canvas shaders, 3D normal vector math, and feathering algorithms).

---

## Next Authorized Action

**Task:** Design and implement the full Next.js Web Application in `web/` based on the user's detailed specification and aesthetic guidelines.
