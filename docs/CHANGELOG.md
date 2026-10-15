# Ridgera — Changelog

All notable changes to this project are documented here.

This file follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

**Important:** Only document changes that have actually been implemented and committed. Do not add entries for planned or in-progress work.

---

## [Unreleased]

### Session 2026-10-15 — Dual-Author Attribution, License, AI Training Pipeline

#### Added
- `AUTHORS.md` — Formal open-source contributor/author attribution file specifying co-creator architectural roles (Rishivardhan G & Daiwik Meesala)
- `LICENSE` — MIT License with dual copyright assignment to both co-creators (2026)
- `docs/TECHNICAL_DECISIONS.md` TD-10 — Generative Synthetic Ridge Replacement vs. Destructive Blur (4K U-Net generator architecture decision)
- `docs/TECHNICAL_DECISIONS.md` TD-11 — Camera Field Effect Sensor Profiling (Adaptive Lens MTF & Dither Matching pipeline decision)
- `scripts/prepare_polyu_dataset.py` — PolyU Contactless 2D Fingerprint dataset preprocessing pipeline (1400×900 px, YOLO-format annotations, train/val/test splits)
- RTX 3060 (12 GB VRAM) deep-learning training infrastructure and PyTorch/CUDA environment setup (T15.1, T15.2)

#### Changed
- `pyproject.toml` — License updated to MIT, author emails and GitHub handles added, `License :: OSI Approved :: MIT License` classifier added
- `README.md` — Added Core Authors & Research Team section with GitHub badges and roles; updated license section to reflect MIT; updated development status
- `docs/AI_MODEL_PLAN.md` — Phase 7 updated with PolyU dataset actuals, YOLOv8n detector specs, 4K U-Net generator architecture, and RTX 3060 training details; T14/T15 status updated
- `docs/TODO.md` — T14 marked `COMPLETE` (PolyU dataset selected, all subtasks verified); T15 marked `IN PROGRESS` (training environment + pipeline ready)
- `PROGRESS.md` — Overall progress updated to 43.5% (10/23 tasks); current phase updated to Phase 7 AI integration

---

### Session 2026-10-12 through 2026-10-14 — Original Entries

### Added
- `TODO.md` — Task management file with full development roadmap (T0)
- `CODEBASE.md` — Central technical reference (T0)
- `ROADMAP.md` — High-level phase and milestone plan (T0)
- `PROJECT_SPEC.md` — Functional and non-functional requirements (T0)
- `TECHNICAL_DECISIONS.md` — Architectural decision records (T0)
- `TESTING.md` — Test methodology and test catalog (T0)
- `CONTRIBUTING.md` — Contributor workflow and protocol (T0)
- `docs/AI_MODEL_PLAN.md` — Future AI training phase plan (T0)
- `docs/PLATFORM_SUPPORT.md` — Platform-specific virtual camera documentation (T0)
- `docs/SESSION_HANDOFF.md` — Session handoff document (T0)
- `.agents/skills/ridgera-task-executor/SKILL.md` — Workspace-specific task-executor skill (post-T0)
- Public GitHub distribution & reproducible setup requirements across all documentation files
- `pyproject.toml` — Standard PEP 517/621 packaging and project metadata (T1)
- `requirements.txt` — Core runtime and test dependencies specification (T1)
- `.github/workflows/ci.yml` — Multi-platform automated CI matrix workflow (T1)
- `src/ridgera/` — Base Python package structure, configuration, data classes, and CLI entry point (T1)
- `tests/` — Test directory with `conftest.py` fixtures and `test_smoke.py` suite (T1)
- `src/ridgera/detection/skin_segmentor.py` — Skin-color segmentation using HSV and YCrCb color spaces with morphological filtering (T2)
- `src/ridgera/detection/hand_detector.py` — Hand contour detection, convex hull, convexity defects, and distance-transform palm center estimation (T2)
- `src/ridgera/detection/fingertip_locator.py` — Fingertip coordinate localization via radial distance, defect analysis, clustering, and macro-angle peak verification (T2)
- `src/ridgera/detection/__init__.py` — Unified `FingertipDetector` class and `detect_fingertips` convenience function (T2)
- `src/ridgera/detection/types.py` — `HandContour` data class alongside `FingertipRegion` (T2)
- `tests/test_detection.py` — 17 unit and integration tests DT-001 through DT-015 plus regression tests for conventional OpenCV detection (T2)
- `scripts/visualize_detection.py` — Visual inspection utility for image and webcam detection verification (T2)
- `src/ridgera/protection/region_mask.py` — Circular and elliptical alpha mask generator with Gaussian feathering (T3)
- `src/ridgera/protection/scrambler.py` — RidgeScrambler implementing blur, pixelate, and noise scrambling strategies (T3)
- `src/ridgera/protection/pipeline.py` — ProtectionPipeline coordinating mask generation, scrambling, and byte-identical boundary blending (T3)
- `src/ridgera/protection/__init__.py` — Unified `protect_frame` entry point and module exports (T3)
- `tests/test_protection.py` — 11 unit and integration tests PT-001 through PT-011 for scrambling verification (T3)
- `scripts/visualize_protection.py` — Visual inspection tool for image and webcam protection with side-by-side comparison (T3)
- `src/ridgera/io/image_io.py` — Safe image loader, saver, and end-to-end still image protection pipeline (T4)
- `tests/test_image_processing.py` — 9 unit, integration, and CLI tests for still image processing (T4)
- `src/ridgera/io/video_io.py` — MP4 metadata extractor and frame-by-frame protection pipeline with progress reporting and FPS metrics (T5)
- `tests/test_video_processing.py` — 9 unit, integration, and CLI tests for video processing (T5)
- `src/ridgera/__main__.py` — Connected CLI entry points `protect-image` and `protect-video` (T4, T5)
- `web/index.html` — Interactive Web Studio with drag-and-drop file upload for still images and video sequences, live dynamic parameter re-processing, and multi-mode status reporting (T5.1)

### Fixed
- `TODO.md` — T0 status corrected to `IN PROGRESS`; skill subtask T0.12b added (post-T0 validation)
- `CODEBASE.md` — Typo corrected in section 10 heading (`implementated` → `implemented`) (post-T0 validation)
- `src/ridgera/detection/fingertip_locator.py` — Scale-adaptive peak clustering distance ($0.25 \times R_{palm}$) preventing duplicate fingertip detections on high-resolution hands (T2 verification)
- `src/ridgera/detection/fingertip_locator.py` — Frame boundary exclusion discarding false-positive wrist/arm cutoff vertices at image edges (T2 verification)
- `src/ridgera/detection/fingertip_locator.py` — Scale-adaptive fingertip radius clamping allowing appropriate coverage on high-resolution hands (T2 verification)
- `web/index.html` — Fixed `* 4` buffer index typo in horizontal box blur pass that generated out-of-bounds `NaN`s causing black crescent moon artifacts on fingertips.
- `web/index.html` — Upgraded fingertip protection from disjoint 3-anchor circular discs to a unified anatomical capsule spanning from extended apex to volar cushion.
- `web/index.html` — Restored independent coordinate transformation for webcam mirroring so `getImageData`, `putImageData`, and indicator rings align with 100% pixel precision.

### Changed
- `PROJECT_SPEC.md` — Added public distribution, CLI entry point, clean install, CI, and repo hygiene requirements
- `ROADMAP.md` — Updated milestones to include reproducible dependency specifications, CI, clean install verification, and public release
- `TODO.md` — Expanded T1, T9, T11, T13, T19, T20, T21, T22 with clean-environment testing, smoke tests, CI/CD, and release checklists
- `TESTING.md` — Defined clean-environment installation tests, automated smoke tests, CI matrix, and repository hygiene leak scans
- `CONTRIBUTING.md` — Added step-by-step development setup, verification smoke tests, and PR contribution workflow
- `CODEBASE.md` — Updated repository state with verified workspace facts (`SKILL.md`), planned CI, and repository hygiene constraints
- `docs/PLATFORM_SUPPORT.md` — Explicitly separated verified support from planned support across Windows, Linux, and macOS
- `docs/SESSION_HANDOFF.md` — Updated session handoff document


### Removed
- Nothing

---

<!-- Add new version entries above this line as they are released. -->
<!-- Format: ## [x.y.z] — YYYY-MM-DD -->
<!-- Do not fabricate release dates or pretend planned features are implemented. -->
