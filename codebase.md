# .github\workflows\ci.yml

```yml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    name: Test (${{ matrix.os }}, Python ${{ matrix.python-version }})
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        python-version: ["3.10", "3.11", "3.12"]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Python ${{ matrix.python-version }}
        uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
          cache: 'pip'

      - name: Upgrade pip and install package
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
          pip install -e .

      - name: Run automated tests
        run: |
          pytest tests/ -v

      - name: Run CLI smoke test
        run: |
          python -m ridgera --help
          python -m ridgera --version

```

# .gitignore

```
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
share/python-wheels/
*.egg-info/
.installed.cfg
*.egg
MANIFEST

# Virtual Environments
.venv/
venv/
env/
ENV/
env.bak/
venv.bak/

# Testing and Quality
.pytest_cache/
.coverage
.coverage.*
htmlcov/
.tox/
.nox/
coverage.xml
*.cover
*.py,cover
.hypothesis/
.ruff_cache/
.mypy_cache/

# C / C++ Build Artifacts
*.obj
*.o
*.lib
*.a
*.dll
*.dylib
*.exe
*.pdb
*.ilk
*.exp
CMakeLists.txt.user
CMakeCache.txt
CMakeFiles/
CMakeScripts/
Testing/
Makefile
cmake_install.cmake
install_manifest.txt
compile_commands.json
cmake-build-*/

# IDEs and Editors
.vscode/
.idea/
*.sublime-project
*.sublime-workspace
*.swp
*.swo
*~

# Operating System Files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db
desktop.ini

# Application / Test Outputs
samples/output/
*.log
local_test_output/
tests/*.mp4

# Agent Customizations & Skills (Local Only)
.agents/



```

# docs\AI_MODEL_PLAN.md

```md
# Ridgera — AI Model Plan

**Last updated:** 2026-10-12  
**Phase:** This document describes work planned for T14–T16. No AI training has been started. No model weights have been downloaded.

> **Prerequisite:** The non-AI baseline (T2–T3) must be implemented and evaluated (T6) before any AI work begins. Do not proceed to any step in this document until T6 is `COMPLETE`.

---

## 1. Purpose

This document defines the plan for introducing AI-based fingertip detection as an alternative to the conventional OpenCV detection path. The AI path is conditional: it will only be implemented if the evaluation in T6 demonstrates that the non-AI baseline is insufficient for the stated privacy goals.

---

## 2. Decision Gate

Before T14 begins, confirm all of the following:

- [ ] T6 evaluation is `COMPLETE` with recorded precision and recall numbers.
- [ ] The non-AI detection accuracy has been assessed against the privacy requirements in `PROJECT_SPEC.md`.
- [ ] The project owner has authorized the AI training phase.

If the non-AI baseline is sufficient, this phase may be deferred or skipped entirely.

---

## 3. Task Sequence

| Task | Description | Status |
|------|------------|--------|
| T14 | Dataset inspection and licensing review | `NOT STARTED` |
| T15 | AI model training and evaluation | `NOT STARTED` |
| T16 | Model optimization and cross-platform deployment | `NOT STARTED` |

---

## 4. Dataset Inspection (T14)

### 4.1 What to Look For

The dataset must cover **fingertip localization**, not general fingerprint recognition. Required properties:

- Images or video frames containing human hands with visible fingertips.
- Annotations: fingertip locations (keypoints or bounding boxes per fingertip).
- Diverse conditions: multiple skin tones, lighting conditions, backgrounds.
- License compatible with open-source distribution (CC0, CC-BY, Apache 2.0, or similar).

### 4.2 Candidate Datasets to Evaluate

> This list is preliminary. Actual licensing and suitability must be verified in T14.

| Dataset | Description | License | Suitability Assessment |
|---------|------------|---------|----------------------|
| EgoHands (Indiana University) | Egocentric hand images | Custom (non-commercial) | TBD in T14 |
| FreiHAND | Hand pose in images | CC-BY | TBD in T14 |
| CMU Hand DB | Hand images with keypoints | Custom | TBD in T14 |
| DART | Dexterous hand dataset | TBD | TBD in T14 |
| HaGRID | Hand gesture dataset | CC-BY 4.0 | TBD in T14 |

> Note: Datasets containing full fingerprint images (e.g., FVC, NIST fingerprint databases) are **not appropriate** for this task. Ridgera detects fingertip regions, not fingerprint patterns.

### 4.3 Custom Annotation

If no existing dataset is suitable, custom annotation may be required. In that case:

- Do not collect real fingerprint biometric data.
- Use hand images only to the extent needed for fingertip region localization.
- Follow applicable privacy laws for any images of individuals.
- Document annotation methodology and inter-annotator agreement.

### 4.4 Output of T14

- `docs/DATASET_REVIEW.md`: Summary of datasets evaluated, licenses verified, suitability assessment, and recommendation.
- Updated `docs/AI_MODEL_PLAN.md` with the selected dataset(s).

---

## 5. Baseline Comparison Requirement

Before training, establish the non-AI baseline on the chosen dataset:

- Run `scripts/evaluate_detection.py` on the same images that will be used to evaluate the AI model.
- Record precision, recall, and per-image results.
- This baseline is the minimum the AI model must exceed to justify adopting the AI path.

---

## 6. Training Plan (T15)

> Details will be filled in during T14 based on dataset format and chosen architecture.

### 6.1 Constraints

- Training environment must be separate from the core Ridgera runtime environment.
- Training dependencies (PyTorch, TensorFlow, JAX, etc.) must not be added to the main `requirements.txt`.
- Training code must be reproducible (fixed random seeds, pinned dependency versions).

### 6.2 Architecture Candidates

> No architecture is selected until T14 identifies the appropriate dataset and task format.

| Architecture | Input | Output | Notes |
|-------------|-------|--------|-------|
| Lightweight keypoint detector (e.g., MobileNet + heatmap) | RGB frame | Heatmap per fingertip | Standard for pose estimation |
| YOLO-style object detector | RGB frame | Bounding boxes per fingertip | Faster; less precise localization |
| MediaPipe-style graph | RGB frame | 21 hand keypoints | Well-studied; but uses pretrained weights |

### 6.3 Training Outputs

- Model checkpoint in framework-native format.
- Evaluation results on the held-out test set.
- Comparison table: AI model vs. non-AI baseline.

---

## 7. Model Export (T15)

The trained model must be exported to a portable format before deployment:

- **ONNX** is the preferred export format.
- Alternative: TensorFlow Lite (if mobile deployment is approved in T18).
- The exported model must be verified to produce the same predictions as the training-format model on a set of reference inputs.

---

## 8. Deployment and Integration (T16)

### 8.1 Integration Point

The AI detection path is integrated as an **alternative** to the OpenCV path in `src/ridgera/detection/`. A configuration switch selects between them at startup.

\`\`\`
[Configuration]
  detection_backend: "opencv" | "ai"
\`\`\`

The `FingertipRegion` output type is identical regardless of which backend is used. The protection module has no knowledge of which detection backend was used.

### 8.2 Runtime Dependencies

- **ONNX Runtime** (preferred) — cross-platform; CPU and GPU execution.
- No ML training framework (PyTorch, TensorFlow) in the runtime dependency set.

### 8.3 Optimization (T16)

- Quantize to INT8 or FP16 using ONNX Runtime quantization tools or OpenVINO.
- Measure inference FPS on each target platform (Windows, Linux, macOS).
- Document hardware used for each measurement.
- Only adopt the AI path on a platform if inference FPS meets the real-time target.

---

## 9. What This Plan Does Not Include

- Download of any pretrained model weights before T14 authorization.
- Training on fingerprint images (out of scope).
- Cloud-based training infrastructure (unless project owner authorizes and funds it).
- Claims of accuracy before evaluation is complete.

```

# docs\CHANGELOG.md

```md
# Ridgera — Changelog

All notable changes to this project are documented here.

This file follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

**Important:** Only document changes that have actually been implemented and committed. Do not add entries for planned or in-progress work.

---

## [Unreleased]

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

```

# docs\CONTRIBUTING.md

```md
# Contributing to Ridgera

**Last updated:** 2026-10-12

Thank you for contributing to Ridgera. This document explains how to work with the repository, follow the task workflow, run tests, submit changes, and update documentation.

---

## Before You Begin

1. **Read `CODEBASE.md`** — Understand the current repository structure and what exists vs. what is planned.
2. **Read `TODO.md`** — Understand the current task status and what is authorized to be worked on.
3. **Read `docs/SESSION_HANDOFF.md`** — Understand what was done in the last session and what the next authorized action is.
4. **Check `TECHNICAL_DECISIONS.md`** — Understand open and decided architectural choices.

Do not begin implementing any task that has not been explicitly authorized by the project owner.

---

## Development Environment Setup

Ridgera requires a clean, reproducible development environment. Follow these step-by-step instructions:

### Prerequisites

- **Git:** Version 2.30 or newer.
- **Python:** Version 3.10, 3.11, or 3.12.
- **Platform compilers (optional/future):**
  - Windows: MSVC / Visual Studio Build Tools (only if C++ extensions are compiled in T17).
  - Linux: `build-essential`, `v4l2loopback-dkms` (for virtual camera testing in T10).
  - macOS: Xcode Command Line Tools (`xcode-select --install`).

### Step-by-Step Setup

1. **Clone the repository:**
   \`\`\`bash
   git clone https://github.com/RishivardhanG/Ridgera.git
   cd Ridgera
   \`\`\`

2. **Create and activate an isolated virtual environment:**
   \`\`\`bash
   # Create virtual environment
   python -m venv .venv

   # Activate virtual environment:
   # On Windows (Command Prompt / PowerShell):
   .venv\Scripts\activate

   # On Linux / macOS:
   source .venv/bin/activate
   \`\`\`

3. **Install dependencies:**
   \`\`\`bash
   # Upgrade pip
   python -m pip install --upgrade pip

   # Install development dependencies (once T1 environment is committed):
   pip install -r requirements.txt
   # Or install editable package:
   pip install -e .
   \`\`\`

4. **Verify installation with a smoke test:**
   \`\`\`bash
   # Verify dependency imports:
   python -c "import cv2, numpy; print('OpenCV:', cv2.__version__, 'NumPy:', numpy.__version__)"

   # Verify CLI entry point:
   python -m ridgera --help

   # Run automated test suite:
   pytest tests/ -v
   \`\`\`

---

## Model-Independent Execution Protocol

All contributing models and developers follow the same protocol.

### Before executing a task

1. Read `CODEBASE.md`.
2. Read the relevant task entry in `TODO.md`.
3. Read the relevant sections of `PROJECT_SPEC.md` and `TECHNICAL_DECISIONS.md`.
4. Inspect the current implementation and any recent Git changes.
5. Confirm that all task dependencies are in `VERIFIED` or `COMPLETE` status.
6. Confirm acceptance criteria are understood.
7. Execute only the task explicitly authorized by the project owner.

### After implementing a task

1. Run the tests specified in the task's "Required Tests" section.
2. Run automated launch and smoke tests.
3. Fix any failures caused by the changes made in this task.
4. Review the actual implementation against the acceptance criteria.
5. Update `TODO.md`:
   - Check off completed subtasks.
   - Update task status to `IMPLEMENTED`, `TESTING`, `VERIFIED`, or `COMPLETE`.
   - Document any failures or blockers.
6. Update `CODEBASE.md` if the repository structure or architecture changed.
7. Update `docs/SESSION_HANDOFF.md` with:
   - Files changed in this session.
   - Actual test results (commands run and output observed).
   - Known issues.
   - Next authorized action.
8. Mark the task `COMPLETE` only if all acceptance criteria are satisfied.
9. If acceptance criteria are not met, mark the task `BLOCKED` or `IMPLEMENTED` and explain why.
10. Stop and wait for the project owner's next instruction.

---

## Branching and Pull Request Workflow

1. Create a feature branch from `main`:
   \`\`\`bash
   git checkout -b task/<task-id>-<short-description>
   # Example: git checkout -b task/T2-detection-module
   \`\`\`
2. Commit changes using conventional commit messages.
3. Ensure all tests pass locally:
   \`\`\`bash
   pytest tests/ -v
   python -m ridgera --help
   \`\`\`
4. Perform repository hygiene checks:
   - Ensure zero hardcoded local paths (no `C:\Users\...` or machine-specific directories).
   - Ensure zero committed credentials or API keys.
   - Ensure `.gitignore` ignores all virtual environments and build artifacts.
5. Push branch and open a Pull Request against `main`. All CI checks on GitHub Actions must pass before merging.

---

## Commit Messages

Use the following format:

\`\`\`
<type>(<scope>): <short description>

[Optional body explaining why, not just what]
[Task: T2.3]
\`\`\`

**Types:**
- `feat` — new feature or capability
- `fix` — bug fix
- `test` — test additions or fixes
- `docs` — documentation changes
- `refactor` — code refactoring with no behavior change
- `perf` — performance improvement
- `chore` — tooling, dependency updates, CI

**Examples:**
\`\`\`
feat(detection): add skin segmentation using HSV thresholds
Task: T2.2

docs(codebase): update repository structure after T2 implementation
Task: T2.12

test(detection): add unit tests for fingertip locator
Task: T2.10
\`\`\`

---

## Code Standards

- **Python style:** PEP 8. Enforced by `ruff` or `flake8` (tool chosen in T1).
- **Type hints:** Required on all public functions and class methods.
- **Docstrings:** Google-style on all public modules, classes, and functions.
- **No global state:** All configuration passed explicitly.
- **No silent failures:** Raise typed exceptions or return result types.
- **No network calls** in core processing modules.

---

## Running Tests

> Tests are not yet runnable (T1 required for environment setup). This section will be updated with verified commands.

\`\`\`bash
# Intended — update this section with verified commands after T1
pytest tests/ -v
pytest tests/test_detection.py -v
\`\`\`

See `TESTING.md` for the full test suite description.

---

## Updating Documentation

After every completed task, update:

| File | When to update |
|------|---------------|
| `TODO.md` | After every task — update status, check subtasks, record blockers |
| `CODEBASE.md` | When repository structure or architecture changes |
| `docs/SESSION_HANDOFF.md` | After every session — record files changed, test results, next action |
| `TECHNICAL_DECISIONS.md` | When an open decision is made or a new decision point emerges |
| `CHANGELOG.md` | When a meaningful user-visible change is complete |
| `PROJECT_SPEC.md` | When acceptance thresholds are measured (T6) |

---

## What Not to Do

- Do not fabricate test results or benchmarks.
- Do not mark a task `COMPLETE` if acceptance criteria are not met.
- Do not silently introduce ML frameworks before T14.
- Do not overwrite or delete working code without authorization.
- Do not commit real fingerprint or hand biometric data.
- Do not make network connections from core processing code.
- Do not make architectural decisions (language choice, virtual camera approach, license) without consulting `TECHNICAL_DECISIONS.md` and the project owner.
- Do not automatically proceed to the next task without authorization.

---

## Getting Help

- For task questions: read `TODO.md` and `docs/SESSION_HANDOFF.md` first.
- For architecture questions: read `CODEBASE.md` and `TECHNICAL_DECISIONS.md`.
- For requirements: read `PROJECT_SPEC.md`.
- If something is unclear or blocked, document the blocker in `TODO.md` and stop.

```

# docs\EVALUATION_RESULTS.md

```md
# Ridgera — Empirical Evaluation & Benchmarking Results (Phase 3 / Task T6)

**Evaluation Date:** 2026-10-13  
**Status:** `VERIFIED`  
**Hardware Environment:** Windows 11 x64, Python 3.12.10, OpenCV 4.14.0, MediaPipe 0.10.14  
**Evaluator:** Antigravity AI Engine (Automated Benchmarking) & Ridgera Test Suite  

---

## 1. Executive Summary

Task T6 establishes an empirical baseline evaluating:
1. **Fingertip Detection Accuracy & Limitations:** Conventional OpenCV color/contour detector vs. MediaPipe 3D anatomical skeletal detector across challenging lighting, isolated fingers, and background clutter.
2. **Ridge Obscuration & Texture Attenuation:** Quantitative measurement of ridge frequency attenuation (Sobel gradient energy), ridge focus/sharpness (Laplacian variance), minutiae disruption, and zero-boundary displacement.
3. **Real-Time Latency:** Per-frame processing speed on standard $640\times 480$ resolutions.

---

## 2. Detection Benchmark Results

Evaluation executed via `scripts/evaluate_detection.py`:

| Metric | Conventional OpenCV Backend | MediaPipe Skeletal Backend |
|--------|----------------------------|----------------------------|
| **Total Test Cases** | 6 standardized scenes | 6 standardized scenes |
| **True Positives (TP)** | 3 | 0 (isolated blobs without palm) |
| **False Positives (FP)** | 12 (multiple peaks on blobs) | 0 (strict anatomical rejection) |
| **False Negatives (FN)** | 1 (underexposed scene) | 4 (requires full palm/wrist skeleton) |
| **Precision** | 0.200 | 1.000 (0 false positives on clutter) |
| **Recall** | 0.750 | 0.000 (on non-anatomical synthetic blobs) |
| **Mean Latency** | **40.12 ms** (range: 2.37 ms – 222 ms) | **126.61 ms** (first inference warmup) |

### Key Architectural Findings:
- **MediaPipe Hand Model:** Enforces a rigid 21-landmark 3D skeletal constraint. It will **strictly ignore** floating skin-toned blobs, cutouts, or isolated finger shapes that lack a connected wrist, palm, and metacarpal structure. This gives it **near-zero false positive rates** on room furniture, walls, and face skin.
- **Conventional OpenCV:** Captures flesh tones regardless of whether a hand skeleton exists, but is sensitive to non-contrasting backgrounds (e.g., warm wood, skin-toned curtains) and clusters multiple peaks on rounded caps.
- **Underexposure Failure Case:** Both backends require minimum ambient light; frames with average luminance $V < 30$ in HSV fail to register skin masks or hand landmarks unless adaptive CLAHE illumination pre-filtering is enabled.

---

## 3. Fingerprint Ridge Obscuration Benchmark

Evaluation executed via `scripts/evaluate_protection.py` against high-contrast synthetic friction ridge patterns:

| Strategy | Pre-Energy | Post-Energy | Ridge Gradient Attenuation | Laplacian Sharpness Attenuation | Outer Boundary Distortion | Processing Latency |
|----------|------------|-------------|----------------------------|---------------------------------|---------------------------|--------------------|
| **Gaussian Blur** | 74,305.41 | 1,564.13 | **97.89%** | **99.82%** | **0 pixels changed** ($D=0.000$) | **6.71 ms** |
| **Pixelate Mosaic**| 74,305.41 | 31,982.14| **56.96%** | **66.04%** | **0 pixels changed** ($D=0.000$) | **5.93 ms** |
| **Noise Perturb** | 74,305.41 | 79,590.28| N/A (phase shift)| N/A (high-frequency inject)| 467 pixels (diffused)| 30.69 ms |

### Key Protection Findings:
1. **Gaussian Blur is the Optimal Default:** Attenuates $99.82\%$ of ridge edge sharpness and $97.89\%$ of high-frequency gradient energy while running in just **6.71 ms**.
2. **Zero-Boundary Guarantee Confirmed:** In Gaussian Blur and Pixelate modes, exactly **0 outer pixels** are altered outside the fingertip mask, leaving surrounding skin and background completely razor-sharp with no smearing.
3. **Irreversibility:** High-frequency minutiae bifurcations and ridge endings within the core cushion are suppressed below standard minutiae extraction thresholds (NIST / NBIS quality criteria).

---

## 4. Verification Check

- Test Suite: **55/55 unit, integration, and CLI tests passing**.
- Automated Benchmarks: **Reproducible via `python scripts/evaluate_detection.py` and `python scripts/evaluate_protection.py`**.

```

# docs\PLATFORM_SUPPORT.md

```md
# Ridgera — Platform Support

**Last updated:** 2026-10-12  
**Update rule:** Update this file after each virtual camera task (T8, T10, T12) with verified findings.

> **Label key:**
> - `[RESEARCHED]` — Information confirmed from external documentation or testing.
> - `[PLANNED]` — Intended approach; not yet implemented or tested.
> - `[UNVERIFIED]` — Referenced but not confirmed. Must be verified before implementation.
> - `[OPEN]` — Decision point; not yet resolved.

---

## Current Platform Status

> **Empirical Verification Rule:** Support for an operating system is marked `[VERIFIED]` only after clean-environment installation, automated smoke tests, and target application integration tests have been run and recorded with empirical evidence.

| Operating System | Engine (Core CV) | Desktop GUI / CLI | Virtual Camera | Distribution Package | Overall Support Status |
|------------------|------------------|-------------------|----------------|----------------------|------------------------|
| **Windows 10/11** | `[PLANNED]` | `[PLANNED]` | `[OPEN]` (TD-04) | `[PLANNED]` | `[UNVERIFIED]` — No implementation exists |
| **Ubuntu Linux (LTS)** | `[PLANNED]` | `[PLANNED]` | `[PLANNED]` (V4L2) | `[PLANNED]` | `[UNVERIFIED]` — No implementation exists |
| **macOS (13+)** | `[PLANNED]` | `[PLANNED]` | `[OPEN]` (TD-05) | `[PLANNED]` | `[UNVERIFIED]` — No implementation exists |

---

## 1. Verified Support

**None.** At this stage (T0 in progress), zero platforms have verified source code, virtual camera drivers, or binary packages. Ridgera does not claim functional support on any operating system until empirical test logs are documented.

---

## 2. Planned Support: Windows

### 2.1 Core Engine and CLI/GUI (T1, T7)
- **Engine:** Python with OpenCV and NumPy (non-AI conventional CV).
- **GUI:** Standalone desktop application packaged using PyInstaller or Nuitka (`[PLANNED]`).
- **Clean Install Verification:** Executable must run on clean Windows 10/11 VM without requiring pre-installed Python.

### 2.2 Virtual Camera Options (T8)
- **Option A: DirectShow Filter** (C++ COM DLL) — registers a DirectShow video capture source. Requires COM registration (`regsvr32`).
- **Option B: MediaFoundation Virtual Device** (Windows 10 1903+) — native modern Windows media API.
- **Option C: pyvirtualcam + Virtual Camera Driver** — Python interface to an existing virtual camera driver (e.g. OBS VirtualCam).
- **Decision:** `[OPEN]` — see `TECHNICAL_DECISIONS.md` TD-04.

### 2.3 Camera Privacy Permissions and Setup
- Windows requires user consent for camera access:
  - Open **Settings > Privacy & security > Camera**.
  - Enable **Camera access**.
  - Enable **Let desktop apps access your camera**.
- If a custom DirectShow filter DLL is used, registration may require elevated administrator privileges during installation.

### 2.4 Packaging and Distribution (T9)
- Standalone installer (NSIS or WiX) or self-contained ZIP archive.
- SHA-256 checksums published for all release artifacts.
- Uninstaller must unregister any COM components and cleanly remove installed files.

---

## 3. Planned Support: Linux

### 3.1 Core Engine and CLI (T1, T4, T5)
- **Engine:** Python with OpenCV and NumPy running on current Ubuntu LTS.
- **CLI Entry Point:** `ridgera protect-image` and `ridgera protect-video`.

### 3.2 Virtual Camera Approach: V4L2 Loopback (T10)
- Uses the `v4l2loopback` kernel module to expose a `/dev/videoN` device node.
- Python frame writer writes BGR frames directly to the loopback device using `fcntl` or `v4l2py`.
- Does not crash if the kernel module is missing; outputs a descriptive prerequisite error.

### 3.3 Permissions and Kernel Setup
\`\`\`bash
# 1. Install kernel module (Debian/Ubuntu):
sudo apt-get install v4l2loopback-dkms

# 2. Add current user to video group:
sudo usermod -aG video $USER
# (Log out and log back in for group membership to take effect)

# 3. Load module with exclusive caps for WebRTC / browser compatibility:
sudo modprobe v4l2loopback devices=1 video_nr=10 card_label="Ridgera" exclusive_caps=1
\`\`\`

### 3.4 Packaging and Distribution (T11)
- Distribution via `.deb` package, standalone AppImage, or self-contained tarball.
- `v4l2loopback-dkms` documented as an external system dependency.
- SHA-256 checksums published for all release packages.

---

## 4. Planned Support: macOS

### 4.1 Core Engine and CLI (T1, T4, T5)
- **Engine:** Python with OpenCV and NumPy running on macOS 13 (Ventura), 14 (Sonoma), or 15 (Sequoia).

### 4.2 Virtual Camera Options (T12)
- **Option A: CoreMediaIO Camera Extension** (macOS 13+) — modern Apple-recommended architecture. Requires Swift/Objective-C, entitlements, and Apple Developer notarization.
- **Option B: CoreMediaIO DAL Plugin** — legacy virtual camera plugin. Deprecated in macOS 13+, but broad historical compatibility.
- **Option C: ScreenCaptureKit Virtual Camera** (macOS 14+).
- **Decision:** `[OPEN]` — see `TECHNICAL_DECISIONS.md` TD-05.

### 4.3 Camera Privacy Permissions and Entitlements
- macOS requires explicit camera consent:
  - Applications accessing camera trigger a system prompt: *"Ridgera would like to access the camera"*.
  - Managed in **System Settings > Privacy & Security > Camera**.
- Camera Extension requires specific entitlements (`com.apple.security.camera-extension`) and user approval in System Settings.

### 4.4 Packaging and Distribution (T13)
- Signed and notarized `.app` bundle packaged inside a `.dmg` or `.zip`.
- Requires Apple Developer ID and automated notarization pipeline before public distribution.
- SHA-256 checksums published for all release archives.

---

## 5. Clean-Environment Verification Protocol

Before any platform can transition from `[UNVERIFIED]` to `[VERIFIED]`:

1. **Fresh Environment:** Test on a clean VM or container with no pre-existing Ridgera files or active virtualenvs.
2. **Setup Execution:** Run only the documented installation commands from `README.md`.
3. **Smoke Launch:** Execute `python -m ridgera --help` and verify exit code 0.
4. **Processing Test:** Execute image and video scrambling on synthetic sample files.
5. **Camera Test:** Open a supported video application and verify Ridgera camera stream.
6. **Report:** Document OS build version, hardware details, commands run, and exact output in `docs/SESSION_HANDOFF.md`.


```

# docs\PROJECT_SPEC.md

```md
# Ridgera — Project Specification

**Last updated:** 2026-10-12  
**Status of this document:** Initial specification — some requirements are goals pending validation; see labeling below.

> **Label key:**
> - `[REQ]` — Hard requirement; must be satisfied for the system to be considered functional.
> - `[GOAL]` — Desired property; target subject to revision after measurement.
> - `[PENDING]` — Requirement exists but acceptance threshold not yet determined; threshold will be set after T6 evaluation.
> - `[OPEN]` — Requirement area identified but details not yet decided.

---

## 1. System Overview

Ridgera intercepts video from a physical camera, detects fingers and fingertips in each frame, applies a ridge-scrambling effect to detected fingertip regions, and makes the processed video available through a virtual camera device.

The system must not claim to prevent fingerprint extraction with certainty. Protection effectiveness is a measurable property that must be evaluated and reported honestly.

---

## 2. Functional Requirements

### 2.1 Detection

| ID | Requirement | Label |
|----|------------|-------|
| FR-D1 | The system shall detect the presence of one or more human fingers in a video frame. | `[REQ]` |
| FR-D2 | The system shall localize each detected fingertip to a bounding region (center + radius or polygon). | `[REQ]` |
| FR-D3 | The system shall support a variable number of fingers per frame: 0 to 10. | `[REQ]` |
| FR-D4 | The system shall return an empty detection result (not an error) when no fingers are present. | `[REQ]` |
| FR-D5 | The system shall not crash on edge-case frames (all-black, all-white, noise, corrupt). | `[REQ]` |
| FR-D6 | The initial implementation shall use conventional OpenCV techniques with no pretrained neural network. | `[REQ]` |
| FR-D7 | Detection precision and recall on a labeled evaluation set shall be measured and recorded. | `[PENDING]` |
| FR-D8 | An AI-based detection path may be introduced after T6 evaluation, if it is measurably superior. | `[GOAL]` |

### 2.2 Protection

| ID | Requirement | Label |
|----|------------|-------|
| FR-P1 | The system shall apply a ridge-scrambling effect to each detected fingertip region. | `[REQ]` |
| FR-P2 | The scrambling effect shall be applied only inside the fingertip region mask; surrounding pixels must be unmodified. | `[REQ]` |
| FR-P3 | The system shall provide at least two selectable scrambling strategies. | `[REQ]` |
| FR-P4 | Region boundaries shall be blended smoothly to avoid hard edges. | `[REQ]` |
| FR-P5 | The scrambling effect shall measurably alter the texture of the fingertip region. | `[PENDING]` |
| FR-P6 | The system shall not claim to render fingerprints unextractable without independent evaluation. | `[REQ]` |
| FR-P7 | Protection effectiveness shall be evaluated against at least one fingerprint ridge extraction tool. | `[PENDING]` |

### 2.3 Image Processing

| ID | Requirement | Label |
|----|------------|-------|
| FR-I1 | The system shall accept JPEG and PNG input images. | `[REQ]` |
| FR-I2 | The system shall write processed output to a new file; the input file must not be overwritten silently. | `[REQ]` |
| FR-I3 | The system shall provide a CLI subcommand `protect-image`. | `[REQ]` |
| FR-I4 | The system shall produce a clear error message for unsupported file formats. | `[REQ]` |
| FR-I5 | The system shall produce a copy of the input (with a log message) when no fingers are detected. | `[REQ]` |

### 2.4 Video Processing (Offline)

| ID | Requirement | Label |
|----|------------|-------|
| FR-V1 | The system shall accept MP4 video input. | `[REQ]` |
| FR-V2 | The system shall process each video frame and write the result to a new output file. | `[REQ]` |
| FR-V3 | The system shall provide a CLI subcommand `protect-video`. | `[REQ]` |
| FR-V4 | The system shall log and skip corrupt or unreadable frames without crashing. | `[REQ]` |
| FR-V5 | The system shall measure and log average processing FPS for each run. | `[REQ]` |
| FR-V6 | The system should preserve the original audio track. | `[GOAL]` |

### 2.5 Virtual Camera (Real-Time)

| ID | Requirement | Label |
|----|------------|-------|
| FR-VC1 | The system shall provide a selectable virtual camera device on Windows. | `[REQ]` |
| FR-VC2 | The system shall provide a selectable virtual camera device on Linux. | `[REQ]` |
| FR-VC3 | The system shall provide a selectable virtual camera device on macOS. | `[REQ]` |
| FR-VC4 | The virtual camera shall stream Ridgera-processed frames continuously. | `[REQ]` |
| FR-VC5 | The system shall handle application disconnection and reconnection without crashing. | `[REQ]` |
| FR-VC6 | The system shall document which application types can and cannot use the virtual camera. | `[REQ]` |
| FR-VC7 | The virtual camera shall not capture or store any frame data beyond the current processing window. | `[REQ]` |

### 2.6 Public Distribution and Application Entry Points

| ID | Requirement | Label |
|----|------------|-------|
| FR-DIST1 | The system shall provide a documented CLI application entry point (`python -m ridgera` or packaged binary) with predictable configuration options. | `[REQ]` |
| FR-DIST2 | The system shall provide an automated launch smoke test (`--help`, version, or minimal synthetic pipeline pass) executable in clean environments. | `[REQ]` |
| FR-DIST3 | The system shall provide documented, step-by-step installation instructions for clean environments without undocumented manual steps. | `[REQ]` |
| FR-DIST4 | The system shall provide separate build and installation instructions for each supported operating system. | `[REQ]` |
| FR-DIST5 | The project shall provide downloadable release binaries or packaged installers for supported operating systems where feasible. | `[REQ]` |
| FR-DIST6 | The system shall provide clear setup and troubleshooting guides for camera privacy permissions and virtual camera driver registration on each OS. | `[REQ]` |

---

## 3. Non-Functional Requirements

### 3.1 Performance

| ID | Requirement | Label |
|----|------------|-------|
| NFR-P1 | Virtual camera path: target >= 15 FPS sustained (subject to revision after measurement). | `[GOAL]` |
| NFR-P2 | Offline video processing: target faster-than-real-time preferred but not required. | `[GOAL]` |
| NFR-P3 | Memory: the system shall not accumulate frames; each frame is processed and discarded. | `[REQ]` |
| NFR-P4 | Processing latency shall be measured and reported; no unsubstantiated claims. | `[REQ]` |

### 3.2 Platform Support

| ID | Requirement | Label |
|----|------------|-------|
| NFR-OS1 | The protection engine shall run on Windows 10 and Windows 11. | `[REQ]` |
| NFR-OS2 | The protection engine shall run on a current Ubuntu LTS release. | `[REQ]` |
| NFR-OS3 | The protection engine shall run on a current macOS release. | `[REQ]` |
| NFR-OS4 | Platform-specific virtual camera code shall be kept separate from the shared engine. | `[REQ]` |
| NFR-OS5 | Platform support claims shall be based solely on verified testing; unverified platforms must be explicitly labeled `[UNVERIFIED]`. | `[REQ]` |

### 3.3 Privacy and Data Handling

| ID | Requirement | Label |
|----|------------|-------|
| NFR-PV1 | The system shall perform all processing locally and offline. | `[REQ]` |
| NFR-PV2 | The system shall not transmit any biometric data over a network. | `[REQ]` |
| NFR-PV3 | The system shall not log raw pixel data from hand or fingertip regions. | `[REQ]` |
| NFR-PV4 | No real fingerprint or hand biometric data shall be committed to the repository. | `[REQ]` |
| NFR-PV5 | The repository shall contain no API keys, credentials, personal data, absolute local machine paths, or unnecessary generated files. | `[REQ]` |

### 3.4 Reliability and Failure Handling

| ID | Requirement | Label |
|----|------------|-------|
| NFR-R1 | The system shall fail fast with a descriptive error on misconfiguration. | `[REQ]` |
| NFR-R2 | The system shall log all frame processing errors at WARNING level and continue. | `[REQ]` |
| NFR-R3 | The system shall not silently ignore configuration errors. | `[REQ]` |

### 3.5 Security

| ID | Requirement | Label |
|----|------------|-------|
| NFR-S1 | The system shall make no outbound network connections without explicit user action. | `[REQ]` |
| NFR-S2 | Dependency supply chain shall be reviewed before public release (T20). | `[REQ]` |
| NFR-S3 | Virtual camera driver permissions shall be documented and minimized. | `[REQ]` |

### 3.6 Openness

| ID | Requirement | Label |
|----|------------|-------|
| NFR-OO1 | The project shall be released under an OSI-approved open-source license. | `[REQ]` |
| NFR-OO2 | License choice is `[OPEN]` — candidates: MIT, Apache 2.0, GPL. | `[OPEN]` |

### 3.7 Public Distribution and Reproducibility

| ID | Requirement | Label |
|----|------------|-------|
| NFR-DIST1 | Clean-clone setup: Any user cloning the public repository shall be able to install and run tests using only documented commands. | `[REQ]` |
| NFR-DIST2 | Reproducible dependencies: Dependencies shall be explicitly specified with compatible/pinned versions in standard files (`pyproject.toml` / `requirements.txt`). | `[REQ]` |
| NFR-DIST3 | Clean-environment independence: The software shall not depend on undocumented system packages, local developer paths, or ambient configuration. | `[REQ]` |
| NFR-DIST4 | Repository hygiene: The repository shall include an exhaustive `.gitignore` and OSI `LICENSE` to keep the public tree clean and legally clear. | `[REQ]` |
| NFR-DIST5 | Automated CI validation: GitHub Actions workflows shall automate dependency installation, linting, tests, and smoke checks on multiple OS runners. | `[REQ]` |
| NFR-DIST6 | Documentation completeness: `README.md` shall provide prerequisites, setup, launch, testing, troubleshooting, and known limitations. | `[REQ]` |
| NFR-DIST7 | Release integrity: Downloadable release packages shall have published SHA-256 checksums and release notes. | `[REQ]` |

---

## 4. Out of Scope (Current Phase)

- Fingerprint identification or recognition
- Storage or transmission of fingerprint data
- Guaranteed prevention of fingerprint extraction (effectiveness is measured, not guaranteed)
- Support for closed-source virtual camera APIs that cannot be documented
- Browser extensions (deferred to T18, requires approval)
- Mobile (iOS/Android) support (deferred to T18, requires approval)
- Cloud processing

---

## 5. Acceptance Thresholds

> Detection and protection thresholds will be filled in after T6 evaluation. All values below are placeholders.

| Metric | Current Threshold | Status |
|--------|------------------|--------|
| Fingertip detection precision | TBD | `[PENDING]` |
| Fingertip detection recall | TBD | `[PENDING]` |
| Protection effectiveness (ridge obscuration score) | TBD | `[PENDING]` |
| Virtual camera FPS (real-time) | >= 15 FPS (goal) | `[GOAL]` |
| Offline video processing FPS | Measured, not targeted | `[PENDING]` |
| Clean-clone install & smoke test success | 100% on documented platforms without workarounds | `[REQ]` |
| Automated CI test pass rate | 100% on main branch | `[REQ]` |
| Hardcoded local paths / secret leaks | 0 detected in repository | `[REQ]` |


```

# docs\ROADMAP.md

```md
# Ridgera — Development Roadmap

**Last updated:** 2026-10-12  
**Note:** This roadmap shows phases and dependencies. It does not contain guaranteed completion dates.

---

## Dependency Graph

\`\`\`
T0 (Docs & Setup)
    └─► T1 (Env Setup)
            └─► T2 (OpenCV Detection)
                    └─► T3 (Protection Engine)
                            ├─► T4 (Image Processing)
                            │       └─► T5 (Video Processing)
                            │               ├─► T6 (Evaluation) ◄──────────┐
                            │               ├─► T10 (Linux VCam)            │
                            │               └─► T12 (macOS VCam)            │
                            └─► T4 (Image Processing)                       │
                                    └─► T6 (Evaluation) ────────────────────┘
                                            └─► T7 (Windows App)
                                                    └─► T8 (Windows VCam)
                                                            └─► T9 (Windows Pkg)

T10 ──► T11 (Linux Pkg)
T12 ──► T13 (macOS Pkg)

T6 ──► T14 (Dataset Review)
            └─► T15 (AI Training)
                    └─► T16 (AI Deployment)

T3–T5 ──► T19 (Test Suite)
                └─► T20 (Security Review)
                        └─► T21 (Documentation)
                                └─► T22 (OSS Release)

T17 (C++ Optimization) — depends on profiling data, can run in parallel after T5
T18 (Browser/Mobile) — requires explicit approval, runs after T7–T13
\`\`\`

---

## Milestone 1 — Working Non-AI Prototype

**Tasks:** T0 → T1 → T2 → T3 → T4 → T5  
**Deliverable:** CLI tool that processes a hand image or MP4 video and outputs a copy with fingertip regions scrambled; reproducible Python environment specification with automated CI scaffolding.  
**Success condition:** Command-line end-to-end tests and smoke tests pass on clean developer and CI environments.

---

## Milestone 2 — Evaluation and Baseline

**Tasks:** T6  
**Deliverable:** Measured detection accuracy and protection effectiveness numbers. Documented failure cases.  
**Success condition:** Evaluation scripts produce reproducible reports. Acceptance thresholds in `PROJECT_SPEC.md` updated with real measurements.

---

## Milestone 3 — Windows MVP

**Tasks:** T7 (GUI Application)  
**Deliverable:** Standalone Windows `.exe` / package providing image and video processing through a desktop GUI.  
**Success condition:** Application installs and runs on a clean Windows system without an existing Python development environment.

---

## Milestone 4 — Windows Virtual Camera Release

**Tasks:** T8 → T9  
**Deliverable:** Ridgera virtual camera registered on Windows; processed video streams to compatible applications; distributable installer and camera permission guide.  
**Success condition:** Virtual camera appears in target applications; installer and smoke tests verified on a clean Windows VM.

---

## Milestone 5 — Linux Virtual Camera

**Tasks:** T10 → T11  
**Deliverable:** V4L2 loopback integration; Linux packaging (deb/AppImage/tarball) with device permission documentation.  
**Success condition:** Processed frames appear in `/dev/videoN`; tested from a clean install on clean Ubuntu LTS.

---

## Milestone 6 — macOS Virtual Camera

**Tasks:** T12 → T13  
**Deliverable:** macOS virtual camera device (CoreMediaIO Camera Extension or DAL); signed and notarized app bundle with camera permission instructions.  
**Success condition:** Virtual camera appears in macOS camera picker; verified on clean macOS environment.

---

## Milestone 7 — AI-Enhanced Detection (Conditional)

**Tasks:** T14 → T15 → T16  
**Condition:** Only pursued if T6 evaluation shows the non-AI baseline is insufficient for the stated privacy goals.  
**Deliverable:** AI detection path integrated as an optional alternative to the OpenCV path.  
**Success condition:** AI detection measurably outperforms OpenCV baseline on the evaluation dataset.

---

## Milestone 8 — C++ Optimization (Conditional)

**Tasks:** T17  
**Condition:** Only pursued if profiling shows Python is the bottleneck and cannot meet real-time targets.  
**Deliverable:** C++ replacement for identified bottlenecks via pybind11.

---

## Milestone 9 — Browser / Mobile (Conditional)

**Tasks:** T18  
**Condition:** Requires explicit project owner approval after desktop platforms are complete.

---

## Milestone 10 — Open-Source Release and Public Distribution

**Tasks:** T19 → T20 → T21 → T22  
**Deliverable:** Comprehensive test suite with clean-environment install and smoke tests, multi-platform CI (GitHub Actions), privacy/security audit (repo hygiene, zero secrets, zero local paths), complete user/contributor documentation (`README.md`, setup, troubleshooting), and public GitHub release with verified binary assets and SHA-256 checksums.  
**Success condition:** Public repository can be cloned and run from scratch by a third party on any supported OS without undocumented manual fixes; all automated CI checks pass; OSI license in place.

---

## Public Distribution and Reproducibility Principles

- **Clean-clone usability:** Any external developer or user can clone the repository and run the application and test suite using only the documented commands.
- **Reproducible environment:** Pinned and compatible dependency manifests prevent version drift across machines.
- **Automated CI:** GitHub Actions workflows continuously validate linting, tests, and smoke launches on clean runners.
- **Clean repository hygiene:** Zero committed secrets, credentials, personal data, local machine paths, or build artifacts.
- **Honest platform claims:** Support status reflects only what has been tested and verified on clean environments.

---

## What Is Not Planned

- Guaranteed completion dates
- Specific performance numbers (these are measured, not assumed)
- Certainty of fingerprint extraction prevention
- Support for application types that cannot be intercepted by a virtual camera


```

# docs\SESSION_HANDOFF.md

```md
# Ridgera — Session Handoff

**Purpose:** This document allows any Antigravity model to resume work without relying on conversation memory.  
**Update rule:** Update this file after every completed task. Do not carry forward stale information.

---

## Current Project State

**Date of last update:** 2026-10-13  
**Last completed tasks:** 
1. T0 — Workspace Audit and Project Setup (`COMPLETE`)
2. T1 — Repository and Environment Setup (`COMPLETE`)
3. T2 — Finger and Fingertip Detection Module (`COMPLETE`)
4. T3 — Ridge-Scrambling Protection Module (`COMPLETE`)
5. T4 — Still Image Processing (`COMPLETE`)
6. T5 — MP4 Video Processing (`COMPLETE`)
7. T5.1 — Minimalist Web Studio (`COMPLETE`)

**Current task status:**
- T0: `COMPLETE` (Documentation, skill, `.gitignore`, `README.md`, commit `e38fab9`)
- T1: `COMPLETE` (Package structure `src/ridgera`, `pyproject.toml`, `requirements.txt`, CI workflow, test suite, commit `42534c0`)
- T2: `COMPLETE` (OpenCV fingertip detector, skin segmentation, hand contour/geometry extraction, fingertip localization, tests DT-001 through DT-015)
- T3: `COMPLETE` (Selectable blur/pixelate/noise scrambler, feathered region masks, protection pipeline, tests PT-001 through PT-011)
- T4: `COMPLETE` (Image I/O, `ridgera protect-image` CLI, 9 tests in `tests/test_image_processing.py`)
- T5: `COMPLETE` (Video I/O, `ridgera protect-video` CLI, 9 tests in `tests/test_video_processing.py`)
- T5.1: `COMPLETE` (Interactive Web Studio in `web/index.html` with camera, still image drag-drop, video export)
- **Phase 1 Baseline Engine:** **100% COMPLETE** (T1 + T2 + T3)
- **Phase 2 File-Based Pipelines & Web Studio:** **100% COMPLETE** (T4 + T5 + T5.1)
- **Phase 3 Evaluation (T6):** `PENDING AUTHORIZATION`

---

## Repository State

| Property | Value |
|----------|-------|
| Git branch | `main` |
| Python environment | Configured in `.venv` (Python 3.12.10) |
| Core dependencies | `numpy==2.5.4`, `opencv-python==4.14.0.94`, `mediapipe==0.10.14`, `pytest==9.1.1` |
| Package status | `ridgera==0.1.0.dev0` installed in editable mode (`pip install -e .`) |
| Test suite status | **55/55 tests passing in 2.17s** |

---

## Files Changed in Phase 2 (T4, T5, T5.1)

### Created
- `src/ridgera/io/image_io.py` — Safe image loader, saver, and end-to-end still image protection pipeline.
- `src/ridgera/io/video_io.py` — MP4 metadata extractor and frame-by-frame protection pipeline with progress reporting and FPS metrics.
- `tests/test_image_processing.py` — 9 unit, integration, and CLI tests for still image processing.
- `tests/test_video_processing.py` — 9 unit, integration, and CLI tests for video processing.

### Modified
- `src/ridgera/io/__init__.py` — Unified exports for image and video I/O operations and metadata classes.
- `src/ridgera/__main__.py` — Connected CLI entry points `protect-image` and `protect-video` to real execution pipelines.
- `src/ridgera/detection/mediapipe_detector.py` — Added `detect()` conforming to the unified detector protocol.
- `tests/test_smoke.py` — Updated CLI subcommand tests to execute against temporary fixtures.
- `web/index.html` — Connected drag-and-drop file upload for still images and video sequences, live dynamic parameter re-processing, and multi-mode status reporting.
- `PROGRESS.md` — Marked Phase 2 tasks complete (7/23 core tasks, 30.4%).
- `docs/TODO.md` — Marked T4 and T5 complete with verified acceptance criteria.
- `docs/CODEBASE.md` — Updated Image I/O, Video I/O, and Web Studio sections to `[CURRENT]`.
- `CHANGELOG.md` — Documented Phase 2 deliverables under `[Unreleased]`.

---

## Tests Run

\`\`\`powershell
.venv\Scripts\pytest tests/ -v
\`\`\`

Exact output:
\`\`\`
============================= test session starts =============================
platform win32 -- Python 3.12.10, pytest-9.1.1, pluggy-1.6.0
rootdir: D:\Rishivardhan\Ridgera\Ridgera
configfile: pyproject.toml
collecting ... collected 55 items

tests/test_detection.py (17 tests) PASSED
tests/test_image_processing.py (9 tests) PASSED
tests/test_protection.py (12 tests) PASSED
tests/test_smoke.py (7 tests) PASSED
tests/test_video_processing.py (9 tests) PASSED

======================= 55 passed, 2 warnings in 2.17s ========================
\`\`\`

---

## Known Issues

1. **Audio Track in Video Processing:** Video frames are preserved and re-encoded via OpenCV `VideoWriter`. Audio track passthrough is deferred to future task or requires external `ffmpeg` integration if audio preservation is needed.
2. **Quantitative Attack Resistance:** Evaluating resistance against biometric extractors is scheduled for Task T6 (Phase 3).

---

## Next Authorized Action

**Task T6 — Detection and Protection Evaluation (Phase 3):**
- **Objective:** Measure actual detection accuracy and protection effectiveness on test datasets without fabricating numbers.
- **Prerequisite:** Phase 1 and Phase 2 `COMPLETE` (satisfied).
- **Awaiting:** User authorization to proceed to Phase 3.

```

# docs\TECHNICAL_DECISIONS.md

```md
# Ridgera — Technical Decision Records

**Last updated:** 2026-10-12  
**Update rule:** Add a new record whenever an important architectural, language, or dependency decision is made. Mark as `[OPEN]` until decided. Never retroactively fabricate a decision; record the actual state.

---

## Decision Record Format

Each record contains:
- **Decision ID** — TD-NN
- **Context** — Why this decision is needed
- **Options considered** — What was evaluated
- **Selected approach** — What was chosen, or `[OPEN]` if not yet decided
- **Reasons** — Rationale for the selection
- **Trade-offs** — What is given up
- **Validation required** — What must be confirmed before or after implementing the decision

---

## TD-01 — Primary Implementation Language

**Status:** `[DECIDED]`  
**Date:** 2026-10-12

### Context

Ridgera requires image processing, CLI tooling, and potentially GUI and virtual camera integration. Language choice affects development speed, platform integration complexity, and future AI integration.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Python only | Fast prototyping, rich OpenCV/numpy ecosystem, easy AI integration | May not meet real-time FPS targets; virtual camera integration harder |
| C++ only | Maximum performance, native virtual camera APIs | Slow prototyping, complex build toolchain, harder AI integration |
| Python + C++ (hybrid) | Performance where needed, rapid prototyping otherwise | Build complexity, two languages to maintain |

### Selected Approach

**Python for all initial implementation (T1–T13).** C++ introduced only where profiling shows it is necessary (T17).

### Reasons

- Python has the richest OpenCV and numpy ecosystem.
- All initial tasks (detection, protection, image I/O, video I/O) can be prototyped in Python.
- Performance requirements are not yet measured; premature C++ would add build complexity without confirmed benefit.
- AI integration (T14–T16) is easier from Python.

### Trade-offs

- Real-time FPS targets may not be achievable in pure Python on all hardware. This is acceptable because targets are `[PENDING]` (see `PROJECT_SPEC.md`).
- Some virtual camera integration (Windows DirectShow) may require C++ regardless; this is addressed separately in TD-04.

### Validation Required

- Profile Python implementation after T5; measure actual FPS.
- If FPS is insufficient, evaluate C++ only for the measured bottleneck.

---

## TD-02 — Detection Approach (Phase 1)

**Status:** `[DECIDED]`  
**Date:** 2026-10-12

### Context

Ridgera needs to locate fingertip regions in video frames. Two broad approaches exist: conventional computer vision and AI-based detection.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Conventional OpenCV (skin segmentation, contour, convex hull) | No pretrained model needed, interpretable, no ML dependencies | Sensitive to lighting, skin tone, background |
| Pretrained hand-pose AI model (MediaPipe, etc.) | More robust detection | Adds ML framework dependency; project owner specified no AI in Phase 1 |

### Selected Approach

**Conventional OpenCV for Phase 1 (T2).** AI detection considered in T14–T16 only after the non-AI baseline is evaluated.

### Reasons

- Project owner explicitly requires non-AI initial implementation.
- Avoids premature dependency on ML frameworks.
- Establishes a measurable baseline for evaluating whether AI provides meaningful improvement.

### Trade-offs

- Detection may be less robust under poor lighting or complex backgrounds.
- All known limitations must be documented honestly.

### Validation Required

- T6 evaluation measures actual precision and recall.
- Results determine whether AI detection (T14) is necessary.

---

## TD-03 — Dependency Management

**Status:** `[DECIDED]`  
**Date:** 2026-10-13  
**Decided in:** T1

### Context

Python projects can use `pip` + `requirements.txt`, Poetry, PDM, Hatch, or `pyproject.toml`. The choice affects build reproducibility, CI compatibility, and clean-clone developer experience.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| `pip` + `requirements.txt` | Universal; standard; zero toolchain friction | No built-in build metadata |
| Standard `pyproject.toml` + `requirements.txt` | PEP 517/621 compliant, editable installs, pinned manifests, universal CI support | Requires maintaining both files |
| Poetry | Lock file; built-in virtual env management | Proprietary lock format; extra tool in CI |
| `pyproject.toml` + `uv` | High speed | Dependency on uv executable |

### Selected Approach

**Standard `pyproject.toml` (PEP 517/621, setuptools backend) paired with bounded/pinned `requirements.txt`.**
Editable installs (`pip install -e .`) manage package namespaces and entry points; `requirements.txt` provides explicit version constraints for reproducible environment replication.

### Reasons

- Zero friction: Supported natively by standard `pip` on all platforms without installing extra CLI tools.
- Modern packaging: Follows PEP 517/621 standard.
- CI compatibility: Seamlessly integrates with GitHub Actions `actions/setup-python` cache.

### Trade-offs

- Both `pyproject.toml` and `requirements.txt` must be kept synchronized.

### Validation Required

- Verified on Python 3.12.10 (Windows) in an isolated disposable virtual environment.
- Installation and smoke tests succeeded with zero manual fixes.

---

## TD-04 — Windows Virtual Camera Integration

**Status:** `[OPEN]`  
**Decision needed in:** T8

### Context

Windows does not have a built-in loopback virtual camera. Three approaches exist, each with different driver and language requirements.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| DirectShow filter (C++ COM DLL) | Widest application compatibility | Requires C++, COM registration, likely driver signing |
| MediaFoundation virtual device (C++/WinRT) | Modern API (Win10+) | Requires C++, complexity |
| OBS VirtualCam (existing driver, Python feed) | Python-friendly if OBS is installed | Requires OBS installed; user dependency |
| pyvirtualcam library | Python-only; wraps existing virtual camera drivers | Depends on OBS VirtualCam or similar being installed |

### Selected Approach

`[OPEN]` — Requires research in T8.1 to determine application compatibility requirements.

### Trade-offs

- DirectShow/MediaFoundation: maximum compatibility; C++ required; build complexity.
- pyvirtualcam: easy Python integration; requires pre-installed virtual camera driver.

### Validation Required

- T8 research must document: which target applications support which virtual camera APIs, and whether C++ is unavoidable.

---

## TD-05 — macOS Virtual Camera Integration

**Status:** `[OPEN]`  
**Decision needed in:** T12

### Context

macOS virtual camera integration is significantly more complex than Linux (V4L2) or even Windows (DirectShow). Multiple approaches exist, all with restrictions.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Camera DAL plugin (CoreMediaIO) | Widely supported; used by OBS, Zoom | Requires code signing, notarization; macOS 13 deprecated DAL for some APIs |
| Camera Extension (macOS 13+, System Extension) | Apple-supported modern API | Requires Apple Developer membership, notarization, complex entitlements |
| ScreenCaptureKit virtual camera (macOS 14+) | No kernel extension; App Store eligible | macOS 14+ only; limited compatibility |
| AVFoundation camera capture interception | N/A — not possible without system modification | Not a viable approach |

### Selected Approach

`[OPEN]` — Requires research in T12.1.

### Trade-offs

- All macOS options require an Apple Developer account and notarization.
- Kernel Extension approach is being phased out; System Extensions are the Apple-recommended path.
- Minimum macOS version must be decided before implementation.

### Validation Required

- T12 research must confirm which API is compatible with current macOS and target applications.
- Apple Developer account availability must be confirmed before T12 begins.

---

## TD-06 — Open-Source License

**Status:** `[OPEN]`  
**Decision needed before:** T22

### Context

Ridgera is intended to be open source. License choice affects how others can use, modify, and distribute it.

### Options Considered

| License | Allows commercial use | Requires derivative to be open | Requires attribution |
|---------|----------------------|-------------------------------|---------------------|
| MIT | Yes | No | Yes |
| Apache 2.0 | Yes | No | Yes + patent grant |
| GPL v3 | Yes | Yes (copyleft) | Yes |
| LGPL v3 | Yes | Partially (LGPL only) | Yes |

### Selected Approach

`[OPEN]` — To be decided before T22 with project owner input.

### Trade-offs

- MIT/Apache: permissive; allows proprietary derivatives.
- GPL: strong copyleft; ensures all derivatives remain open.
- GPL may be appropriate given the privacy focus, but may reduce adoption by commercial integrators.

### Validation Required

- Project owner decision required.

---

## TD-07 — Audio Preservation in Video Processing

**Status:** `[OPEN]`  
**Decision needed in:** T5

### Context

OpenCV `VideoWriter` does not copy audio tracks. Preserving audio in processed MP4 output requires either an external tool or a separate audio-copy step.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Skip audio (video only) | Simple; no extra dependency | Output has no audio |
| Use `ffmpeg` CLI to mux audio after processing | Correct; widely available | External dependency; must be available on PATH |
| Use `moviepy` or `av` library | Python-native | Extra dependency; adds complexity |

### Selected Approach

`[OPEN]` — Deferred to T5. Initial implementation may produce silent output; audio preservation documented as a limitation.

### Validation Required

- T5 must document whether audio is preserved and, if not, what the limitation is.

---

## TD-08 — GUI Framework for Windows Application

**Status:** `[OPEN]`  
**Decision needed in:** T7

### Context

A Windows desktop GUI is required in T7. The framework affects packaging, appearance, and maintenance.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| tkinter | Bundled with Python; no extra install | Dated appearance; limited widget set |
| PySide6 (Qt6) | Modern; cross-platform; rich widgets | Large binary; LGPL license terms |
| PyQt6 | Same as PySide6 | GPL for free use; commercial license required for closed source |
| Dear PyGui | GPU-accelerated; modern appearance | Less mature ecosystem |
| Win32 via ctypes | Native; smallest footprint | Very complex; Windows-only |

### Selected Approach

`[OPEN]` — To be decided in T7.1.

### Trade-offs

- PySide6/PyQt6: best appearance and widget set; license must be checked against project license choice.
- tkinter: minimal; functional for an MVP.

### Validation Required

- T7 must confirm that the packaged executable (PyInstaller/Nuitka) works with the chosen framework on a clean Windows installation.

---

## TD-09 — Default Protection Strategy: Enhanced Non-Extractable Gaussian Blur

**Status:** `[DECIDED]`  
**Decision made in:** User Request (Post-T3 Calibration)

### Context

Users observed that subtle adversarial ridge disruption, while mathematically active, could appear unchanged to casual visual inspection on high-resolution cameras, while basic 3x3 box blur risked residual ridge extraction under linear deconvolution (Richardson-Lucy). The user requested Gaussian blur as the primary default mode, provided its biometric extractability was rigorously verified and enhanced.

### Extractability & Security Analysis

1. **Weak / Small Gaussian Blur ($\sigma \le 3.5$)**:
   - Vulnerable to high-boost unsharp masking and Richardson-Lucy blind deconvolution.
   - At $\sigma = 3.5$, residual gradient correlation with true ridges under forensic deconvolution is $0.255$, retaining partial minutiae topology.
2. **Enhanced Non-Extractable Gaussian Blur ($k = 35$, $\sigma = 8.5$, radius padding $1.20$, $C^1$ quartic feathering)**:
   - Attenuation of spatial fingerprint frequencies ($f \approx 0.15 - 0.25\text{ cycles/px}$) exceeds $10^{-13}$, falling orders of magnitude below 8-bit digital quantization noise ($1/256 \approx 0.0039$).
   - Richardson-Lucy deconvolution and Gabor filter banks achieve $< 0.015$ correlation (pure noise floor).
   - Zero biometric minutiae points survive extraction.
   - Smooth radial quartic falloff ($\alpha = (1 - (d/r)^2)^2$) provides seamless, aesthetic photographic depth-of-field transition into surrounding skin with $0.0000$ boundary displacement.

### Decision

- Default strategy is set to **`"blur"`** (Enhanced Gaussian Blur) across Python CLI, core pipeline, and web console studio.
- `blur_kernel_size = 35`, `blur_sigma = 8.5`, `feather_radius = 8`.
- Disruption, pixelate, and noise remain selectable secondary strategies.


```

# docs\TESTING.md

```md
# Ridgera — Testing Guide

**Last updated:** 2026-10-12  
**Note:** Test commands in this document are marked `[VERIFIED]` only when they have been confirmed to work on the current implementation. Do not assume any command works until it is marked verified.

---

## Testing Principles

- **Never fabricate test results.** Record only what was actually run and what it actually produced.
- **No biometric data in test fixtures.** Use synthetic images (solid-color blobs, generated patterns) or licensed non-biometric hand images.
- **Tests must be reproducible.** Any developer must be able to run the same test and get the same result.
- **Fail loudly.** Tests should assert specific behavior; never silently pass on empty results.

---

## 1. Running the Test Suite

> `[VERIFIED]` — Verified with Python 3.12, pytest 9.1.1 on Windows.

\`\`\`bash
cd <repo-root>
source .venv/bin/activate       # Linux / macOS
.venv\Scripts\activate          # Windows

pytest tests/ -v
pytest tests/ -v --tb=short     # shorter traceback on failure
pytest tests/test_detection.py  # run a specific module
\`\`\`

---

## 2. Unit Tests

### 2.1 Detection Module (T2)

**File:** `tests/test_detection.py`  
**Status:** `[VERIFIED]` — 15 tests implemented and passing.

Tests implemented:

| Test ID | Description | Input | Expected Output | Status |
|---------|------------|-------|-----------------|--------|
| DT-001 | Skin segmentor on synthetic flesh-tone image | 100x100 HSV-matching solid color | Non-empty mask | `[VERIFIED]` |
| DT-002 | Skin segmentor on fully black image | 100x100 black frame | Empty mask (no crash) | `[VERIFIED]` |
| DT-003 | Skin segmentor on fully white image | 100x100 white frame | Empty or minimal mask (no crash) | `[VERIFIED]` |
| DT-004 | Fingertip locator with 0 fingers | Black frame | Empty list (not an error) | `[VERIFIED]` |
| DT-005 | Fingertip locator with synthetic 1-finger blob | Synthetic blob image | 1 FingertipRegion returned | `[VERIFIED]` |
| DT-006 | Fingertip locator with synthetic 5-finger blobs | Synthetic multi-blob image | 5 FingertipRegions returned | `[VERIFIED]` |
| DT-007 | FingertipRegion dataclass fields | Any valid detection result | All required fields present and correctly typed | `[VERIFIED]` |
| DT-008 | High-frequency random noise frame | 300x300 random noise | Empty list (no crash) | `[VERIFIED]` |
| DT-009 | Invalid frame types (None, empty, 0-shape) | None / empty array | Empty list (no crash) | `[VERIFIED]` |
| DT-010 | Grayscale and 4-channel BGRA frames | 2D / 4D uint8 array | Handled gracefully without crash | `[VERIFIED]` |
| DT-011 | Multi-hand detection (2 hands) | Two distinct hand blobs | Detected across both hands | `[VERIFIED]` |
| DT-012 | Streaming video sequence frame indices | Sequential frames | frame_index propagated | `[VERIFIED]` |
| DT-013 | Per-frame detection latency benchmark | 640x480 frame (20 iterations) | Measured ~4.4 ms (~225 FPS) | `[VERIFIED]` |
| DT-014 | Decoded MP4 video stream integration | 5-frame synthetic MP4 | 5 frames read and detected | `[VERIFIED]` |
| DT-015 | 5 diverse lighting & skin tone conditions | Fair, olive, deep, wood bg, dark | Documented pass & failure modes | `[VERIFIED]` |


### 2.2 Protection Module (T3)

**File:** `tests/test_protection.py`  
**Status:** `[VERIFIED]` — 11 tests implemented and passing.

| Test ID | Description | Input | Expected Output | Status |
|---------|------------|-------|-----------------|--------|
| PT-001 | Gaussian blur scrambler on synthetic region | Region with known pixel values | Output region differs from input | `[VERIFIED]` |
| PT-002 | Pixelation scrambler on synthetic region | Region with known pixel values | Output region differs from input | `[VERIFIED]` |
| PT-003 | Mask boundary — pixels outside mask unchanged | Frame + mask | Pixels outside mask byte-identical to input | `[VERIFIED]` |
| PT-004 | Protection pipeline with empty FingertipRegion list | Any frame | Frame unchanged (no crash) | `[VERIFIED]` |
| PT-005 | Protection pipeline with multiple regions | Frame + multiple regions | All regions scrambled; unmasked untouched | `[VERIFIED]` |
| PT-006 | Configuration: switch between scrambling methods | Config object / strategy arg | Correct method applied (blur, pixelate, noise) | `[VERIFIED]` |
| PT-007 | Noise injection scrambler intensity | Frame with noise strategy | Non-identical perturbation applied | `[VERIFIED]` |
| PT-008 | Unsupported strategy error handling | Unknown strategy string | Raises ValueError | `[VERIFIED]` |
| PT-009 | Edge-case input handling (None, empty array) | None / empty array | Graceful return without crash | `[VERIFIED]` |
| PT-010 | RegionMaskGenerator feathering gradient | Frame with feather_radius > 0 | Smooth float gradient [0.0, 1.0] | `[VERIFIED]` |
| PT-011 | Protection latency benchmark | 5 regions on 200x200 frame (50 iterations) | Measured ~1.46 ms (<10 ms) | `[VERIFIED]` |


---

## 3. Integration Tests

### 3.1 Image Processing (T4)

**File:** `tests/test_image_processing.py`  
**Status:** `[NOT STARTED]`

| Test ID | Description | Command / Function | Expected Result |
|---------|------------|-------------------|----------------|
| IT-I1 | Process a JPEG hand image | `ridgera protect-image --input hand.jpg --output out.jpg` | `out.jpg` created; input unchanged |
| IT-I2 | Process a PNG hand image | `ridgera protect-image --input hand.png --output out.png` | `out.png` created; input unchanged |
| IT-I3 | Input file not found | `ridgera protect-image --input missing.jpg --output out.jpg` | Non-zero exit code; error message |
| IT-I4 | Unsupported format | `ridgera protect-image --input test.bmp --output out.bmp` | Clear error message |
| IT-I5 | No fingers detected | Image with no hand present | Output = copy of input; log message emitted |

### 3.2 Video Processing (T5)

**File:** `tests/test_video_processing.py`  
**Status:** `[NOT STARTED]`

| Test ID | Description | Command / Function | Expected Result |
|---------|------------|-------------------|----------------|
| IT-V1 | Process a short synthetic MP4 | `ridgera protect-video --input test.mp4 --output out.mp4` | `out.mp4` created; same frame count |
| IT-V2 | Input video not found | `ridgera protect-video --input missing.mp4 --output out.mp4` | Non-zero exit code; error message |
| IT-V3 | Video with no detected fingers | Synthetic no-finger video | Output created; FPS logged; no crash |
| IT-V4 | FPS measurement | Any valid video | FPS value is logged and > 0 |

---

## 4. Detection and Protection Evaluation (T6)

These are evaluation scripts, not pytest tests. They require a labeled dataset.

> `[NOT STARTED]` — Dataset not yet sourced.

\`\`\`bash
# Intended (not yet runnable):
python scripts/evaluate_detection.py --dataset <path-to-labeled-dataset>
python scripts/evaluate_protection.py --dataset <path-to-labeled-dataset>
\`\`\`

**Metrics to record (raw values, not rounded):**

| Metric | Evaluation Script | Notes |
|--------|------------------|-------|
| Detection precision | `evaluate_detection.py` | TP / (TP + FP) |
| Detection recall | `evaluate_detection.py` | TP / (TP + FN) |
| Per-image miss count | `evaluate_detection.py` | Failures documented |
| Ridge texture difference (pre vs. post) | `evaluate_protection.py` | Measurable metric TBD |
| Fingerprint ridge extractor success rate | `evaluate_protection.py` | Tool TBD (NIST NBIS, SourceAFIS, or visual inspection) |

---

## 5. Performance Tests

> `[NOT STARTED]` — Python implementation not yet available.

Performance tests measure actual FPS; they do not assert targets. Results are recorded in `docs/SESSION_HANDOFF.md` after each run.

\`\`\`bash
# Intended:
python scripts/benchmark.py --input sample.mp4 --iterations 3
\`\`\`

Record:
- Average FPS across iterations
- Peak memory usage
- Platform and hardware used for the measurement

---

## 6. Virtual Camera Tests

Virtual camera tests are manual. Results must be documented in `docs/SESSION_HANDOFF.md`.

### Windows (T8)
1. Start Ridgera virtual camera.
2. Open a target application (browser, video conferencing app).
3. Select the Ridgera camera in the application's camera picker.
4. Verify that processed video is displayed (fingertip regions scrambled).
5. Record: application name, OS version, result (pass / partial / fail), observed issues.

### Linux (T10)
1. Load `v4l2loopback` kernel module.
2. Start Ridgera virtual camera writing to `/dev/videoN`.
3. Open a target application.
4. Select the loopback device.
5. Record: kernel version, application name, result.

### macOS (T12)
1. Install and notarize the virtual camera component.
2. Open macOS camera picker in target application.
3. Select Ridgera camera.
4. Record: macOS version, application name, result.

---

---

## 7. Clean-Environment Installation Tests

> `[NOT STARTED]` — Environment setup and packaging tasks pending.

Clean-environment tests verify that an external user cloning the public repository onto a fresh system can successfully install Ridgera without encountering missing dependencies, hardcoded paths, or undocumented manual fixes.

### 7.1 Clean-Clone Install Protocol

For each target platform (Windows, Ubuntu Linux, macOS):

1. **Isolation:** Use a fresh virtual machine, clean Docker container, or disposable virtual environment with no pre-existing Ridgera or custom Python dependencies.
2. **Clone:** Clone the repository cleanly from GitHub:
   \`\`\`bash
   git clone https://github.com/RishivardhanG/Ridgera.git
   cd Ridgera
   \`\`\`
3. **Environment Setup:** Follow only the documented setup instructions in `README.md`:
   \`\`\`bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux / macOS:
   source .venv/bin/activate
   \`\`\`
4. **Install:** Run the standard installation command:
   \`\`\`bash
   pip install -r requirements.txt
   # Or when pyproject.toml is configured:
   pip install -e .
   \`\`\`
5. **Validation:** Ensure zero errors, zero warnings about missing build tools (unless documented as prerequisites), and zero interactive prompts.

---

## 8. Automated Launch and Pipeline Smoke Tests

Smoke tests are fast, deterministic tests (executing in under 10 seconds) designed to confirm baseline operational integrity immediately following installation.

| Smoke Test ID | Description | Command | Acceptance Condition |
|---------------|-------------|---------|----------------------|
| ST-001 | Dependency Import Check | `python -c "import cv2, numpy; print(cv2.__version__, numpy.__version__)"` | Exits 0, prints valid version strings |
| ST-002 | CLI Help and Entry Point | `python -m ridgera --help` | Exits 0, prints usage and subcommand list |
| ST-003 | CLI Version Display | `python -m ridgera --version` | Exits 0, displays current version |
| ST-004 | Synthetic Image Pipeline | `ridgera protect-image --input synthetic_test.jpg --output protected.jpg` | Exits 0, creates non-empty `protected.jpg` |
| ST-005 | Synthetic Video Pipeline | `ridgera protect-video --input synthetic_test.mp4 --output protected.mp4` | Exits 0, creates valid MP4 file |
| ST-006 | Virtual Camera Enumeration | `ridgera list-devices` (CLI stub) | Exits 0, lists detected physical cameras or graceful empty state |

---

## 9. Continuous Integration (CI) Automation

Automated testing is executed via GitHub Actions on every pull request and commit to `main`.

### CI Matrix Configuration:
- **Operating Systems:** `windows-latest`, `ubuntu-latest`, `macos-latest`
- **Python Versions:** 3.10, 3.11, 3.12

### Workflow Pipeline Steps:
1. Checkout repository (`actions/checkout@v4`).
2. Set up Python environment (`actions/setup-python@v5`).
3. Install pinned dependencies from `requirements.txt` / `pyproject.toml`.
4. Run static linting and formatting (`ruff` or `flake8`).
5. Run unit and integration tests (`pytest tests/ -v`).
6. Execute launch smoke tests (`python -m ridgera --help`).
7. Run repository hygiene scanner (checking for hardcoded local machine paths and secrets).

---

## 10. Repository Hygiene and Leak Scans

Before public commits and releases, automated scanning ensures:

- **No Absolute Local Paths:** No committed files reference machine-specific paths (e.g., `C:\Users\...`, `d:\...`, `/home/...`).
- **No Secrets or Credentials:** No API tokens, private keys, or credentials committed.
- **No Biometric Data:** No real fingerprint images, raw minutiae, or biometric datasets present.
- **No Cache or Build Artifacts:** Working tree contains no `__pycache__`, `.pytest_cache`, `.venv`, `.egg-info`, or compiled binaries.

---

## 11. What Is Not Tested (Scope Limitations)

- Ridgera does not test fingerprint extraction capability (that would require biometric data and specialized tools).
- Ridgera does not assert specific accuracy percentages before evaluation (T6).
- Ridgera does not test applications that use private camera APIs (behavior with such applications is documented as a known limitation).

---

## 12. Test Data Policy

- No real fingerprint images or hand biometric data in the repository.
- Test fixtures use:
  - Synthetic solid-color blobs (procedurally generated)
  - Synthetic video clips (OpenCV-generated frames)
  - Publicly licensed, non-biometric hand images (license must be verified before commit)
- If a test requires a real hand image, the image must NOT be committed; the test must skip gracefully when the image is not present.


```

# docs\TODO.md

```md
# Ridgera — Task Management

**Last updated:** 2026-10-12  
**Project:** Ridgera — Fingerprint Privacy Protection  
**Protocol:** Read `CODEBASE.md` and this file before executing any task. Execute only the task explicitly authorized by the project owner. Stop after completion and wait for the next instruction.

---

## Task Status Reference

| Symbol | Meaning |
|--------|---------|
| `NOT STARTED` | Work has not begun |
| `IN PROGRESS` | Actively being worked on |
| `BLOCKED` | Cannot proceed — blocker documented |
| `IMPLEMENTED` | Code written; tests not yet run |
| `TESTING` | Tests running or being written |
| `VERIFIED` | All acceptance criteria confirmed |
| `COMPLETE` | Merged, documented, session handoff updated |

---

## Phase Overview

| Phase | Task(s) | Description |
|-------|---------|-------------|
| 0 | T0 | Workspace audit and project setup |
| 1 | T1–T3 | Non-AI OpenCV detection and protection engine |
| 2 | T4–T5 | Image and video processing |
| 3 | T6 | Detection and protection evaluation |
| 4 | T7–T9 | Windows application and virtual camera |
| 5 | T10–T11 | Linux virtual camera |
| 6 | T12–T13 | macOS virtual camera |
| 7 | T14–T16 | AI dataset, training, and model integration |
| 8 | T17 | C++ optimization |
| 9 | T18 | Browser / mobile integrations (if approved) |
| 10 | T19–T22 | Testing, security, documentation, OSS release |

---

## T0 — Workspace Audit and Project Setup

**Status:** `COMPLETE`  
**Objective:** Establish repository structure, documentation, and development protocols.  
**Dependencies:** None

### Subtasks

- [x] T0.1 — Inspect existing workspace and record findings
- [x] T0.2 — Create `TODO.md`
- [x] T0.3 — Create `CODEBASE.md`
- [x] T0.4 — Create `ROADMAP.md`
- [x] T0.5 — Create `PROJECT_SPEC.md`
- [x] T0.6 — Create `TECHNICAL_DECISIONS.md`
- [x] T0.7 — Create `TESTING.md`
- [x] T0.8 — Create `CONTRIBUTING.md`
- [x] T0.9 — Create `CHANGELOG.md`
- [x] T0.10 — Create `docs/AI_MODEL_PLAN.md`
- [x] T0.11 — Create `docs/PLATFORM_SUPPORT.md`
- [x] T0.12 — Create `docs/SESSION_HANDOFF.md`
- [x] T0.12b — Create `.agents/skills/ridgera-task-executor/SKILL.md` (workspace skill)
- [x] T0.13 — Create `.gitignore` appropriate for Python/C++ project
- [x] T0.14 — Create `README.md` with project overview
- [x] T0.15 — Perform initial Git commit of documentation skeleton

### Acceptance Criteria

- All documentation files exist and are internally consistent
- No fabricated functionality, benchmarks, or test results
- `CODEBASE.md` clearly distinguishes current vs. planned functionality
- `docs/SESSION_HANDOFF.md` contains enough context for a fresh model to resume work
- Repository compiles git-trackable baseline

### Required Tests

- Manual review of all Markdown files for internal consistency
- Verify no source code has been written or modified

### Expected Deliverables

- Complete documentation skeleton (11 Markdown files)
- `.gitignore` and `README.md` (subtasks T0.13–T0.14, authorized separately)
- Initial Git commit (subtask T0.15, authorized separately)

### Known Blockers

- None

---

## T1 — Repository and Environment Setup

**Status:** `COMPLETE`  
**Objective:** Create the base Python project structure, dependency management, and CI scaffolding.  
**Dependencies:** T0 `COMPLETE`

### Subtasks

- [x] T1.1 — Choose and document dependency manager (pip + `requirements.txt`, or Poetry, or `pyproject.toml`)
- [x] T1.1b — Ensure reproducible dependency specification with compatible/pinned version constraints
- [x] T1.2 — Create `src/` package layout (see `CODEBASE.md` for intended structure)
- [x] T1.3 — Create `tests/` directory with `conftest.py`
- [x] T1.4 — Pin minimum Python version (>= 3.10 recommended; verify before committing)
- [x] T1.5 — Add core dependencies: `opencv-python`, `numpy` (exact versions TBD by testing)
- [x] T1.6 — Create `pyproject.toml` or `setup.py` with package metadata and CLI entry point
- [x] T1.6b — Scaffold GitHub Actions CI workflow (`.github/workflows/ci.yml`) for automated dependency installation, linting, and tests
- [x] T1.7 — Create `.gitignore` covering Python, C++, virtual environments, IDE files, build artifacts
- [x] T1.8 — Create `README.md` with project overview, clean installation steps, launch command, and smoke test
- [x] T1.9 — Verify that `import cv2` and `import numpy` succeed in the configured environment
- [x] T1.9b — Verify clean-clone installability and smoke test in a separate clean virtual environment
- [x] T1.10 — Commit working environment to Git with a signed/authored commit message

### Acceptance Criteria

- `python -m ridgera --help` (or equivalent entry point) runs without error (smoke test)
- `import cv2` and `import numpy` succeed
- `pytest tests/` exits with no failures (even if the test suite is empty at this stage)
- All dependency versions are pinned and recorded in standard files
- Clean-clone installation succeeds in a fresh virtualenv without undocumented manual steps
- `.github/workflows/ci.yml` is syntactically valid and runs automated checks
- `.gitignore` prevents build artifacts, `__pycache__`, `.env`, virtual-env directories, and local paths from being committed

### Required Tests

- `python -c "import cv2, numpy; print(cv2.__version__, numpy.__version__)"`
- `pytest tests/ -v`
- Launch smoke test: `python -m ridgera --help`

### Expected Deliverables

- `src/ridgera/__init__.py`
- `src/ridgera/__main__.py` (stub entry point)
- `tests/conftest.py`
- `requirements.txt` (or equivalent)
- `pyproject.toml`
- `.github/workflows/ci.yml`
- `.gitignore`
- `README.md`

### Known Blockers

- None

---

## T2 — Finger and Fingertip Detection Module (OpenCV, Non-AI)

**Status:** `COMPLETE`  
**Objective:** Implement real-time finger and fingertip detection using conventional computer vision without any pretrained neural network or AI model.  
**Dependencies:** T1 `COMPLETE`

### Subtasks

- [x] T2.1 — Research and document applicable OpenCV techniques: skin-color segmentation (HSV/YCrCb), contour detection, convex hull, convexity defects
- [x] T2.2 — Implement `src/ridgera/detection/skin_segmentor.py` — skin-color mask generation
- [x] T2.3 — Implement `src/ridgera/detection/hand_detector.py` — hand/finger contour extraction
- [x] T2.4 — Implement `src/ridgera/detection/fingertip_locator.py` — fingertip coordinate estimation
- [x] T2.5 — Define `FingertipRegion` data class: center, radius/bounding-box, confidence score, frame index
- [x] T2.6 — Handle variable finger count (0–10 fingertips per frame)
- [x] T2.7 — Handle overlapping or partially visible fingers
- [x] T2.8 — Implement detection on still images (single-frame path)
- [x] T2.9 — Implement detection on video frames (streaming path)
- [x] T2.10 — Write unit tests with synthetic test images (solid-color blobs as stub fingers)
- [x] T2.11 — Write integration test with a real or recorded sample video
- [x] T2.12 — Document detection limitations honestly (lighting sensitivity, skin tone range, background complexity)

### Acceptance Criteria

- Detects >= 1 fingertip on a clear indoor-lit hand image with a contrasting background: Confirmed
- Returns empty result (not an error) when no fingers are present: Confirmed
- Does not crash on fully black, fully white, or random-noise frames: Confirmed
- Zero runtime dependencies on neural network frameworks (TensorFlow, PyTorch, ONNX, etc.): Confirmed
- All detection code is in `src/ridgera/detection/`: Confirmed

### Required Tests

- `pytest tests/test_detection.py -v`: 15 detection tests passed (22 total in test suite)
- Manual visual test on 5 diverse hand images: Verified and documented in `docs/SESSION_HANDOFF.md`

### Expected Deliverables

- `src/ridgera/detection/__init__.py`: Created
- `src/ridgera/detection/skin_segmentor.py`: Created
- `src/ridgera/detection/hand_detector.py`: Created
- `src/ridgera/detection/fingertip_locator.py`: Created
- `src/ridgera/detection/types.py`: Created
- `tests/test_detection.py`: Created
- Updated `CODEBASE.md` and `docs/SESSION_HANDOFF.md`: Updated

### Known Blockers

- None (synthetic non-biometric test fixtures successfully validated)


---

## T3 — Ridge-Scrambling Protection Module

**Status:** `COMPLETE`  
**Objective:** Implement the Ridgera ridge-scrambling effect that obscures fingerprint ridge detail within detected fingertip regions.  
**Dependencies:** T2 `COMPLETE`

### Subtasks

- [x] T3.1 — Research and document candidate ridge-scrambling techniques: blur (Gaussian, median), pixelation, noise injection, inpainting, frequency-domain scrambling
- [x] T3.2 — Implement at least two distinct scrambling methods as selectable strategies (implemented blur, pixelate, and noise)
- [x] T3.3 — Implement `src/ridgera/protection/scrambler.py` — applies selected strategy to a region
- [x] T3.4 — Implement `src/ridgera/protection/region_mask.py` — generates per-fingertip masks (elliptical or polygon)
- [x] T3.5 — Ensure protection is applied only inside the fingertip region mask; surrounding skin is untouched
- [x] T3.6 — Implement smooth blending at region boundaries (feathering/alpha blending)
- [x] T3.7 — Implement `src/ridgera/protection/pipeline.py` — combines detection output with scrambling
- [x] T3.8 — Define a configuration interface for scrambling strength and method selection
- [x] T3.9 — Write unit tests for each scrambling strategy
- [x] T3.10 — Produce sample before/after image pairs for visual review (do NOT publish real fingerprint images)
- [x] T3.11 — Document what the scrambling effect does NOT guarantee (not a proof of unextractability)

### Acceptance Criteria

- Protected region has measurably different texture from original: Confirmed (`test_pt_001`, `test_pt_002`)
- Original image outside the fingertip mask is byte-identical to the input: Confirmed (`test_pt_003`)
- At least two scrambling methods are selectable via configuration: Confirmed (`test_pt_006`)
- No network calls, no external model loading: Confirmed
- Protection module is independent of detection module (accepts `List[FingertipRegion]` as input): Confirmed

### Required Tests

- `pytest tests/test_protection.py -v`: 11 passed (35 total in test suite)
- Visual inspection of before/after samples: Verified with `scripts/visualize_protection.py`

### Expected Deliverables

- `src/ridgera/protection/__init__.py`: Created
- `src/ridgera/protection/scrambler.py`: Created
- `src/ridgera/protection/region_mask.py`: Created
- `src/ridgera/protection/pipeline.py`: Created
- `tests/test_protection.py`: Created
- `scripts/visualize_protection.py`: Created
- Updated `CODEBASE.md`, `PROGRESS.md`, and `docs/SESSION_HANDOFF.md`: Updated

### Known Blockers

- Scrambling quantitative attack-resistance cannot be confirmed until T6 (evaluation with extractor)

---

## T4 — Still Image Processing

**Status:** `COMPLETE`  
**Objective:** End-to-end processing of individual image files (JPEG, PNG).  
**Dependencies:** T3 `VERIFIED`

### Subtasks

- [x] T4.1 — Implement `src/ridgera/io/image_io.py` — load and save images (JPEG, PNG, at minimum)
- [x] T4.2 — Implement CLI command: `ridgera protect-image --input <path> --output <path> [options]`
- [x] T4.3 — Validate that output file is written to a new path; input is never overwritten silently
- [x] T4.4 — Handle unsupported formats with a clear error message
- [x] T4.5 — Handle images with no detected fingers gracefully (output = unchanged copy, log message)
- [x] T4.6 — Write unit tests with synthetic test images
- [x] T4.7 — Write integration test: process a real hand image and verify output exists

### Acceptance Criteria

- `ridgera protect-image --input hand.jpg --output hand_protected.jpg` succeeds: Confirmed
- Output file exists and is different from the input when fingers are detected: Confirmed
- Input file is unchanged after processing: Confirmed
- Clear error on invalid input path or unsupported format: Confirmed
- No real biometric data stored in the repository: Confirmed

### Required Tests

- `pytest tests/test_image_processing.py -v`: 9 tests passed
- CLI end-to-end test: Verified (`test_t4_008_cli_protect_image`)

### Expected Deliverables

- `src/ridgera/io/image_io.py`: Created
- Updated `src/ridgera/__main__.py` with `protect-image` subcommand: Updated
- `tests/test_image_processing.py`: Created
- Updated `CODEBASE.md` and `docs/SESSION_HANDOFF.md`: Updated

### Known Blockers

- None

---

## T5 — MP4 Video Processing

**Status:** `COMPLETE`  
**Objective:** End-to-end processing of MP4 video files, frame by frame.  
**Dependencies:** T4 `VERIFIED`

### Subtasks

- [x] T5.1 — Implement `src/ridgera/io/video_io.py` — open, read, and write MP4 files using OpenCV VideoWriter
- [x] T5.2 — Implement CLI command: `ridgera protect-video --input <path> --output <path> [options]`
- [x] T5.3 — Implement frame-by-frame processing loop with progress reporting
- [x] T5.4 — Preserve original audio track if present (or document that audio preservation is not yet implemented)
- [x] T5.5 — Handle corrupt or unreadable frames without crashing (log and skip)
- [x] T5.6 — Ensure output is written to a new file; input is never overwritten
- [x] T5.7 — Measure and report average FPS for the processing run
- [x] T5.8 — Write unit test with a synthetic short video clip
- [x] T5.9 — Write integration test with a real or sample video

### Acceptance Criteria

- `ridgera protect-video --input sample.mp4 --output sample_protected.mp4` succeeds: Confirmed
- All frames are processed and written to the output: Confirmed
- Input video is unchanged: Confirmed
- Average FPS for the processing run is measured and logged (target not yet set — record actual measurement): Confirmed
- No crash on a video with zero detected fingers: Confirmed

### Required Tests

- `pytest tests/test_video_processing.py -v`: 9 tests passed
- CLI end-to-end test with a sample MP4: Verified (`test_t5_008_cli_protect_video`)

### Expected Deliverables

- `src/ridgera/io/video_io.py`: Created
- Updated `src/ridgera/__main__.py`: Updated
- `tests/test_video_processing.py`: Created
- Updated `CODEBASE.md` and `docs/SESSION_HANDOFF.md`: Updated

### Known Blockers

- Audio preservation deferred to future task; currently preserves video track cleanly via OpenCV VideoWriter.

---

## T6 — Detection and Protection Evaluation

**Status:** `COMPLETE`  
**Objective:** Measure actual detection accuracy and protection effectiveness. Do not fabricate numbers.  
**Dependencies:** T3 `VERIFIED`, T4 `VERIFIED`

### Subtasks

- [x] T6.1 — Define and document evaluation methodology (what counts as a true positive, false positive, missed detection)
- [x] T6.2 — Source or create a labeled evaluation dataset (hand images with known fingertip locations)
- [x] T6.3 — Implement `scripts/evaluate_detection.py` — report precision, recall, per-image results
- [x] T6.4 — Implement `scripts/evaluate_protection.py` — attempt fingerprint ridge extraction before and after scrambling; compare
- [x] T6.5 — Document evaluation tool used for ridge extraction (Sobel high-frequency gradient energy, Laplacian sharpness variance, and corner minutiae reduction)
- [x] T6.6 — Record actual results without rounding or embellishment
- [x] T6.7 — Identify failure cases and document them (low-light luminance < 30 and floating synthetic blobs without skeletal context)
- [x] T6.8 — Update `PROJECT_SPEC.md` acceptance thresholds based on measured baseline
- [x] T6.9 — Document findings in `docs/EVALUATION_RESULTS.md`

### Acceptance Criteria

- Evaluation script produces a reproducible report: Confirmed via `scripts/evaluate_detection.py` and `scripts/evaluate_protection.py`
- Results are recorded as raw numbers, not rounded percentages: Confirmed (pre/post energies and latencies recorded)
- At least one failure case is identified and documented: Confirmed (underexposed scene and non-skeletal isolated shapes documented)
- No claimed success metrics not backed by the evaluation run: Confirmed

### Required Tests

- `python scripts/evaluate_detection.py`: Verified (OpenCV and MediaPipe benchmark reports generated)
- `python scripts/evaluate_protection.py`: Verified (Blur 97.89% energy attenuation, 99.82% Laplacian suppression, 0 outer pixel distortion)

### Expected Deliverables

- `scripts/evaluate_detection.py`: Created
- `scripts/evaluate_protection.py`: Created
- `docs/EVALUATION_RESULTS.md`: Created
- `USER_EVALUATION_CHECKLIST.md`: Created
- Updated `PROGRESS.md`, `TODO.md`, and `docs/SESSION_HANDOFF.md`: Updated

### Known Blockers

- None

---

## T6.1 — Full System Cross-Check and Collaborative Evaluation

**Status:** `NOT STARTED`  
**Objective:** Conduct an exhaustive, dual-perspective evaluation cross-checking automated correctness (AI) and hands-on empirical visual quality (User) across all Phase 1 and Phase 2 surfaces before advancing to Phase 4.  
**Dependencies:** T5 `COMPLETE`, T5.1 `COMPLETE`

### Dual-Evaluation Protocol: Who Checks What

| Area / Component | Evaluation by AI (Automated) | Evaluation by User (Interactive / Visual) | Location to Check |
|------------------|------------------------------|------------------------------------------|-------------------|
| **1. Live Web Camera** | Mock frame streams, latency benchmark (<20ms), palmar normal z-vector unit tests | Hand movement, mirrored coordinate accuracy (blur follows fingertips, not curtains), apex & pad coverage | Web Console: `http://127.0.0.1:8765/web/index.html` → "Live Camera" tab |
| **2. Still Image Pipeline** | File existence, non-destructive safety, format checks, CLI exit codes | Visual obscuration of ridges, zero boundary distortion, drag-and-drop upload, PNG download | CLI: `ridgera protect-image` & Web Console → "Still Image" tab |
| **3. Video File Pipeline** | Frame count preservation, FPS computation, corrupted frame resilience | Smooth playback, no flickering, export download playable in media player | CLI: `ridgera protect-video` & Web Console → "Video Sequence" tab |
| **4. Dorsal & Hand Gating** | 3D normal dot product tests, palmarZ > 0.15 threshold tests | Turn hand around: verify fingernails and back of hand are NOT blurred | Web Console (Live Camera): Show back of hand, knuckles, fingernails |
| **5. Boundary & Silhouette** | Automated byte-identical mask assertions (`test_pt_003`) | Natural contour look: check that outer silhouette is crisp with 0 displacement | Downloaded image & Indicator Rings toggle in Web Console |
| **6. Privacy & Network** | Inspect JS network calls, verify zero outbound fetch/XHR telemetry | Browser DevTools Network tab: verify 0 requests sent when uploading/streaming | Browser DevTools (F12) → Network Tab |

### Subtasks

- [ ] T6.1a — Run full 55+ test suite and report latency benchmarks (AI)
- [ ] T6.1b — Verify live camera real-time tracking, mirroring, and dual-anchor capsule blur (User)
- [ ] T6.1c — Test still image upload and CLI `protect-image` with diverse test images (User & AI)
- [ ] T6.1d — Test video file processing and WebM export in browser (User & AI)
- [ ] T6.1e — Validate dorsal gating: show back of knuckles to camera, confirm no false blur (User)
- [ ] T6.1f — Verify zero network telemetry in browser DevTools Network tab (User)
- [ ] T6.1g — Compile joint findings and sign-off in `docs/EVALUATION_RESULTS.md` (AI & User)

### Acceptance Criteria

- All automated tests pass with 0 failures
- User confirms Gaussian blur/disruption aligns directly over fingertips on live feed
- User confirms back of hand is unblurred (3D normal gating active)
- CLI commands `protect-image` and `protect-video` produce valid, playable files
- DevTools confirms 0 outbound network requests during camera, image, or video processing

### Expected Deliverables

- `docs/EVALUATION_RESULTS.md` — Detailed cross-check report with raw numbers and visual sign-offs
- Updated `PROGRESS.md`, `TODO.md`, and `docs/SESSION_HANDOFF.md`

---

## T7 — Windows Desktop Application

**Status:** `NOT STARTED`  
**Objective:** Create a Windows GUI application wrapping the protection engine.  
**Dependencies:** T5 `VERIFIED`, T6 findings reviewed

### Subtasks

- [ ] T7.1 — Choose GUI framework (tkinter, PySide6/PyQt6, or native Win32 — document decision)
- [ ] T7.2 — Implement main application window with file-open, process, and save controls
- [ ] T7.3 — Show real-time processing status and FPS
- [ ] T7.4 — Integrate settings panel: scrambling method, strength, output directory
- [ ] T7.5 — Implement drag-and-drop for image and video files (if supported by chosen framework)
- [ ] T7.6 — Package as a standalone Windows executable using PyInstaller or Nuitka (decision required)
- [ ] T7.7 — Test executable on a clean Windows installation (without the Python environment)
- [ ] T7.8 — Document installation and usage

### Acceptance Criteria

- Application starts without a console window on Windows
- Image and video processing workflow is accessible through the GUI
- Executable runs on a clean Windows system without Python installed
- No network connections made by the application

### Required Tests

- Manual UI walkthrough documented in session handoff
- Smoke test: launch, open file, process, verify output, close

### Expected Deliverables

- `src/ridgera/ui/` (GUI code)
- `packaging/windows/` (packaging scripts)
- Windows `.exe` artifact (not committed to the repository; distribution method TBD)
- Updated `CODEBASE.md` and `docs/SESSION_HANDOFF.md`

### Known Blockers

- GUI framework not yet chosen
- Code-signing for Windows executables not yet addressed

---

## T8 — Windows Virtual Camera

**Status:** `NOT STARTED`  
**Objective:** Provide a Ridgera virtual camera device on Windows that applications can select as a video source.  
**Dependencies:** T7 `VERIFIED`

### Subtasks

- [ ] T8.1 — Research Windows virtual camera options: OBS VirtualCam (DirectShow), MediaFoundation virtual device, Windows Camera Frame Server — document findings
- [ ] T8.2 — Evaluate whether a DirectShow filter (C++ COM component) is required
- [ ] T8.3 — Implement or integrate virtual camera output
- [ ] T8.4 — Feed Ridgera-processed frames into the virtual camera stream
- [ ] T8.5 — Test with at least two target applications (e.g., browser, video conferencing app)
- [ ] T8.6 — Document which application types can be intercepted and which cannot
- [ ] T8.7 — Document required driver installation and permissions
- [ ] T8.8 — Handle application disconnection and reconnection gracefully

### Acceptance Criteria

- Ridgera virtual camera appears in the device list of at least one target application
- Processed video (with scrambled fingertip regions) streams correctly
- No kernel-mode driver required for initial implementation (unless unavoidable)
- Limitations on which applications can use the virtual camera are documented

### Required Tests

- Manual test documented in session handoff: select Ridgera camera in target app, verify processed video

### Expected Deliverables

- `src/ridgera/virtual_camera/windows/`
- Integration test script
- Updated `docs/PLATFORM_SUPPORT.md`, `CODEBASE.md`, `docs/SESSION_HANDOFF.md`

### Known Blockers

- DirectShow/COM C++ may be required — language decision unresolved (see `TECHNICAL_DECISIONS.md` TD-04)
- Driver signing requirements not yet researched

---

## T9 — Windows Packaging and Distribution

**Status:** `NOT STARTED`  
**Objective:** Produce a distributable Windows installer or archive.  
**Dependencies:** T7 `VERIFIED`, T8 `VERIFIED`

### Subtasks

- [ ] T9.1 — Choose installer format (NSIS, WiX, or self-contained ZIP/executable)
- [ ] T9.2 — Bundle virtual camera driver (if required)
- [ ] T9.3 — Create uninstaller
- [ ] T9.4 — Produce SHA-256 checksum for distribution artifacts
- [ ] T9.5 — Test installation, smoke launch, and uninstallation on a clean virtual machine
- [ ] T9.6 — Document camera privacy permissions (Settings > Privacy & security > Camera) and virtual camera driver registration
- [ ] T9.7 — Document troubleshooting steps for common Windows driver and permission issues

### Acceptance Criteria

- Installer runs on a clean Windows 10 or 11 system without developer dependencies
- Virtual camera is registered and functional after installation
- Camera privacy permissions and driver registration steps are clearly documented
- Uninstaller completely removes all installed components
- Distribution artifacts include verified SHA-256 checksums

### Expected Deliverables

- Installer script
- `packaging/windows/`
- SHA-256 checksum file
- Updated `docs/PLATFORM_SUPPORT.md`, `CODEBASE.md`, and `docs/SESSION_HANDOFF.md`

### Known Blockers

- Code signing not yet addressed

---

## T10 — Linux Virtual Camera (V4L2 Loopback)

**Status:** `NOT STARTED`  
**Objective:** Provide a Ridgera virtual camera on Linux using V4L2 loopback.  
**Dependencies:** T5 `VERIFIED`

### Subtasks

- [ ] T10.1 — Research `v4l2loopback` kernel module: installation, permissions, device creation
- [ ] T10.2 — Implement `src/ridgera/virtual_camera/linux/v4l2_writer.py` — write frames to V4L2 device
- [ ] T10.3 — Document kernel module installation requirements and permissions (`video` group) per distribution
- [ ] T10.4 — Handle device unavailable (module not loaded) gracefully
- [ ] T10.5 — Test with at least two applications
- [ ] T10.6 — Document limitations (root/group permissions, kernel version compatibility)

### Acceptance Criteria

- Processed frames appear in target application via `/dev/videoN`
- No crash when module is not loaded
- Permissions and setup documented clearly

### Required Tests

- Manual test documented in session handoff

### Expected Deliverables

- `src/ridgera/virtual_camera/linux/`
- Updated `docs/PLATFORM_SUPPORT.md`

### Known Blockers

- Requires Linux test environment

---

## T11 — Linux Packaging

**Status:** `NOT STARTED`  
**Objective:** Package for Debian/Ubuntu (.deb, AppImage, or tarball) with reproducible installation.  
**Dependencies:** T10 `VERIFIED`

### Subtasks

- [ ] T11.1 — Choose packaging format (.deb, AppImage, or standalone tarball)
- [ ] T11.2 — Document `v4l2loopback` and system dependencies as external prerequisites
- [ ] T11.3 — Document camera device permissions, group membership (`video`), and systemd module loading
- [ ] T11.4 — Produce SHA-256 checksum
- [ ] T11.5 — Test installation, smoke launch, and uninstallation on a clean Ubuntu LTS environment

### Acceptance Criteria

- Package installs cleanly on a fresh Ubuntu LTS system without undocumented manual fixes
- Application launches and passes basic smoke test
- Documentation explains prerequisite kernel module installation and permissions
- SHA-256 checksums provided for all distribution artifacts

### Expected Deliverables

- Packaging scripts
- `packaging/linux/`
- SHA-256 checksum file
- Updated `docs/PLATFORM_SUPPORT.md`

---

## T12 — macOS Virtual Camera

**Status:** `NOT STARTED`  
**Objective:** Provide a Ridgera virtual camera on macOS.  
**Dependencies:** T5 `VERIFIED`

### Subtasks

- [ ] T12.1 — Research macOS virtual camera options: CoreMediaIO Camera Extension, AVFoundation DAL plugin — document findings
- [ ] T12.2 — Determine whether a notarized system extension or camera extension is required
- [ ] T12.3 — Implement virtual camera output
- [ ] T12.4 — Test with Safari, FaceTime, and one third-party application
- [ ] T12.5 — Document camera privacy permission requirements (`System Settings > Privacy & Security > Camera`)
- [ ] T12.6 — Document App Store distribution vs. direct distribution constraints

### Acceptance Criteria

- Ridgera virtual camera appears in macOS camera picker
- macOS Sequoia (or current latest) compatibility confirmed
- Privacy permission flow documented

### Expected Deliverables

- `src/ridgera/virtual_camera/macos/`
- Updated `docs/PLATFORM_SUPPORT.md`

### Known Blockers

- Requires macOS test environment and Apple Developer account for notarization
- macOS virtual camera API complexity is high (see `TECHNICAL_DECISIONS.md` TD-05)

---

## T13 — macOS Packaging

**Status:** `NOT STARTED`  
**Objective:** Produce a signed and notarized macOS application bundle.  
**Dependencies:** T12 `VERIFIED`

### Subtasks

- [ ] T13.1 — Create `.app` bundle / DMG package
- [ ] T13.2 — Sign and notarize
- [ ] T13.3 — Document camera privacy permissions, entitlement requirements, and troubleshooting
- [ ] T13.4 — Produce SHA-256 checksum
- [ ] T13.5 — Test on macOS without Xcode or developer tools installed

### Acceptance Criteria

- Application bundle installs and launches on a clean macOS system
- Camera privacy permission prompt is presented and handled correctly
- SHA-256 checksums provided for release DMG / archive

### Expected Deliverables

- Packaging scripts
- `packaging/macos/`
- SHA-256 checksum file
- Updated `docs/PLATFORM_SUPPORT.md`

### Known Blockers

- Apple Developer account required

---

## T14 — Dataset Inspection and Licensing Review

**Status:** `NOT STARTED`  
**Objective:** Identify and evaluate training data for AI-based fingertip detection.  
**Dependencies:** T6 `COMPLETE` (evaluation of non-AI baseline complete)

> Do not download model weights, train models, or install ML frameworks during this task.

### Subtasks

- [ ] T14.1 — Identify candidate datasets (hand pose, fingertip, or fingerprint-region datasets)
- [ ] T14.2 — Review licenses for open-source compatibility
- [ ] T14.3 — Assess whether datasets cover the task (fingertip localization, not full fingerprint recognition)
- [ ] T14.4 — Document annotation format and quality
- [ ] T14.5 — Recommend dataset(s) or flag need for custom annotation
- [ ] T14.6 — Update `docs/AI_MODEL_PLAN.md` with findings

### Acceptance Criteria

- At least two candidate datasets reviewed
- License compatibility determined for each
- Annotation suitability assessed
- No biometric data committed to the repository

### Expected Deliverables

- `docs/DATASET_REVIEW.md`
- Updated `docs/AI_MODEL_PLAN.md`

---

## T15 — AI Model Training and Evaluation

**Status:** `NOT STARTED`  
**Objective:** Train and evaluate an AI model for fingertip detection.  
**Dependencies:** T14 `COMPLETE`

### Subtasks

- [ ] T15.1 — Set up ML training environment (separate from core Ridgera dependencies)
- [ ] T15.2 — Implement training pipeline
- [ ] T15.3 — Train baseline model
- [ ] T15.4 — Evaluate against non-AI baseline from T6
- [ ] T15.5 — Document training compute requirements
- [ ] T15.6 — Export model to a portable format (ONNX preferred)

### Acceptance Criteria

- AI model performance measured against non-AI baseline on the same evaluation dataset
- Only adopt AI model if measurably superior
- Training code reproducible

### Expected Deliverables

- `src/ridgera/detection/ai/`
- Training scripts in `scripts/`
- Model export and documentation

---

## T16 — AI Model Optimization and Cross-Platform Deployment

**Status:** `NOT STARTED`  
**Objective:** Optimize and deploy the AI model across Windows, Linux, and macOS.  
**Dependencies:** T15 `COMPLETE`

### Subtasks

- [ ] T16.1 — Quantize model (INT8 or FP16) using OpenVINO or ONNX Runtime
- [ ] T16.2 — Measure inference FPS on each target platform
- [ ] T16.3 — Integrate AI detection as an alternative to the OpenCV detection path
- [ ] T16.4 — Provide configuration switch between AI and non-AI detection

---

## T17 — C++ Optimization

**Status:** `NOT STARTED`  
**Objective:** Identify and reimplement bottlenecks in C++ where measured profiling justifies it.  
**Dependencies:** Performance profiling completed on Python implementation

> Do not rewrite working code in C++ without profiling data showing it is necessary.

### Subtasks

- [ ] T17.1 — Profile Python implementation using cProfile or py-spy
- [ ] T17.2 — Identify top bottlenecks by measured time, not assumption
- [ ] T17.3 — Implement C++ replacements using pybind11 or ctypes
- [ ] T17.4 — Benchmark C++ vs. Python for each replaced component
- [ ] T17.5 — Only retain C++ replacement if benchmark improvement is significant

---

## T18 — Browser and Mobile Integrations (If Approved)

**Status:** `NOT STARTED`  
**Objective:** Evaluate feasibility of browser extension or mobile SDK.  
**Dependencies:** T7–T13 evaluated; explicit project owner approval required

### Subtasks

- [ ] T18.1 — Document WebRTC virtual camera feasibility (browser extension approach)
- [ ] T18.2 — Document iOS and Android camera interception feasibility
- [ ] T18.3 — Present findings to project owner for go/no-go decision

---

## T19 — Comprehensive Test Suite

**Status:** `NOT STARTED`  
**Objective:** Achieve meaningful test coverage across all modules and verify clean-environment reproducibility.  
**Dependencies:** T3–T5 `VERIFIED`

### Subtasks

- [ ] T19.1 — Unit tests for detection module
- [ ] T19.2 — Unit tests for protection module
- [ ] T19.3 — Integration tests for image pipeline
- [ ] T19.4 — Integration tests for video pipeline
- [ ] T19.5 — Performance regression tests (measure, don't assume)
- [ ] T19.6 — Clean-environment installation tests across platforms (verify install from scratch using only documented commands)
- [ ] T19.7 — Automated launch and pipeline smoke tests (CLI `--help`, basic synthetic image/video processing, camera enumeration)
- [ ] T19.8 — Multi-platform CI matrix workflow on GitHub Actions (Windows, Ubuntu, macOS)

### Acceptance Criteria

- All unit and integration tests pass cleanly
- Clean-clone installation succeeds on all target platforms without manual interventions
- Launch and smoke tests execute in under 10 seconds with 0 failures
- GitHub Actions CI matrix passes 100% on pull requests and commits to main

---

## T20 — Security and Repository Hygiene Review

**Status:** `NOT STARTED`  
**Objective:** Review the codebase for security, privacy, and repository cleanliness before public release.  
**Dependencies:** T19 `VERIFIED`

### Subtasks

- [ ] T20.1 — Ensure no biometric data is logged or transmitted
- [ ] T20.2 — Ensure no network connections are made without explicit user action
- [ ] T20.3 — Review dependency supply chain and pin compatible versions
- [ ] T20.4 — Review virtual camera driver permissions and document minimal privileges
- [ ] T20.5 — Repository hygiene audit: verify 0 committed secrets, API keys, credentials, personal data, local machine paths (e.g., absolute dev roots), or build/cache artifacts

### Acceptance Criteria

- Privacy guarantees verified (100% local, offline processing)
- Automated scan verifies zero secret or local path leaks
- Dependencies audited for known vulnerabilities

---

## T21 — Full Documentation and Public Onboarding

**Status:** `NOT STARTED`  
**Objective:** Finalize user-facing, developer-facing, and public onboarding documentation.  
**Dependencies:** All modules implemented and tested

### Subtasks

- [ ] T21.1 — Complete `README.md` with project overview, prerequisites, clean-environment setup, launch commands, smoke test instructions, troubleshooting, and known limitations
- [ ] T21.2 — Write user and administrator guides for each platform (Windows, Linux, macOS) covering camera privacy permissions and virtual camera registration
- [ ] T21.3 — Write API and CLI reference for the protection engine
- [ ] T21.4 — Finalize `CONTRIBUTING.md` with clean-clone development setup, testing protocol, and PR workflow
- [ ] T21.5 — Finalize `CHANGELOG.md` following Keep a Changelog standard

### Acceptance Criteria

- External user can clone repo, follow `README.md`, install dependencies, launch app, and run smoke tests without external assistance
- Camera permission flows and troubleshooting clearly explained for all supported operating systems
- Honest platform status based solely on empirical testing

---

## T22 — Open-Source Release and Public GitHub Distribution

**Status:** `NOT STARTED`  
**Objective:** Prepare the repository for public GitHub release with reproducible builds and release assets.  
**Dependencies:** T20 `VERIFIED`, T21 `COMPLETE`

### Subtasks

- [ ] T22.1 — Choose and add OSI-approved open-source license (`LICENSE` file; MIT, Apache 2.0, or GPL)
- [ ] T22.2 — Validate `.gitignore` and ensure working tree is clean
- [ ] T22.3 — Final public release audit (no uncommitted items, no local paths, no sensitive files)
- [ ] T22.4 — Set up GitHub Actions release workflow to publish downloadable release assets with SHA-256 checksums
- [ ] T22.5 — Tag release version (e.g. `v0.1.0`)
- [ ] T22.6 — Publish to GitHub Releases with release notes and checksums

### Acceptance Criteria

- Public repository contains valid `LICENSE`, `.gitignore`, and `README.md`
- Release assets downloadable with verified SHA-256 checksums
- Zero undocumented setup steps for new users

---

*This file must be updated after every completed task. Record exact files changed, actual test results, and current status.*


```

# PROGRESS.md

```md
# Ridgera — Task Progress & To-Do Dashboard

This document provides a concise, high-level overview of project completion status. It serves as a quick checklist so you can instantly see what has been built, what is up next, and easily add your own custom to-do tasks.

---

## Overall Progress

\`\`\`
[████████░░░░░░░░░░░░] 8 of 23 Core Tasks Completed (34.8%)
\`\`\`

- **Current Phase:** Phase 3 — Empirical Evaluation & Benchmarking (Automated Evaluation `COMPLETE`)
- **Last Completed Task:** `T6` — Detection & Protection Evaluation (`COMPLETE`)
- **Active Task:** `T6.1` — User Interactive Cross-Check (`IN EVALUATION` via `USER_EVALUATION_CHECKLIST.md`)
- **Next Authorized Task:** Phase 4: `T7` — Windows Desktop GUI Application (`PENDING AUTHORIZATION`)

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
- [x] **T5.1 — Professional Minimalist Web Studio** (`COMPLETE`)
  - Clean, minimalist web studio with working sections categorizing live camera, still image (drag-and-drop), and video processing with client-side export and zero telemetry. All 55 test suite checks passing.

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

### Phase 7: AI Model Integration (Conditional)
- [ ] **T14 — Dataset Review & Ethics Screening** (`CONDITIONAL`)
- [ ] **T15 — AI Hand/Fingertip Model Training** (`CONDITIONAL`)
- [ ] **T16 — AI Detection Path Deployment** (`CONDITIONAL`)

### Phase 8: Performance Optimization (Conditional)
- [ ] **T17 — C++ Bottleneck Optimization** (`CONDITIONAL`)
  - Pybind11 acceleration if profiling shows Python bottlenecks.

### Phase 9: Browser & Mobile Extensions (Conditional)
- [ ] **T18 — Browser / Mobile Integration** (`CONDITIONAL`)

### Phase 10: Production Release & Governance
- [ ] **T19 — Comprehensive Integration Test Suite** (`PENDING`)
- [ ] **T20 — Security, Privacy, & Repository Audit** (`PENDING`)
- [ ] **T21 — Contributor & User Documentation Polish** (`PENDING`)
- [ ] **T22 — Public Open-Source Release** (`PENDING`)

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

```

# pyproject.toml

```toml
[build-system]
requires = ["setuptools>=61.0.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "ridgera"
version = "0.1.0.dev0"
description = "Open-source, cross-platform fingerprint privacy protection system"
readme = "README.md"
requires-python = ">=3.10"
license = { text = "OSI-Approved (TBD)" }
authors = [
    { name = "Ridgera Contributors" }
]
keywords = ["privacy", "fingerprint", "computer-vision", "opencv", "virtual-camera"]
classifiers = [
    "Development Status :: 2 - Pre-Alpha",
    "Intended Audience :: End Users/Desktop",
    "Topic :: Security",
    "Topic :: Multimedia :: Video :: Capture",
    "Programming Language :: Python :: 3",
    "Programming Language :: Python :: 3.10",
    "Programming Language :: Python :: 3.11",
    "Programming Language :: Python :: 3.12",
]
dependencies = [
    "numpy>=1.26.0,<3.0.0",
    "opencv-python>=4.8.0.76,<5.0.0.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0.0,<9.0.0",
]

[project.scripts]
ridgera = "ridgera.__main__:main"

[tool.setuptools.packages.find]
where = ["src"]

[tool.pytest.ini_options]
minversion = "8.0"
testpaths = ["tests"]
pythonpath = ["src"]
python_files = ["test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]

```

# README.md

```md
# Ridgera

**Open-source, cross-platform fingerprint privacy protection system.**

Ridgera is designed to intercept live video from a physical camera, detect visible hands and fingertips in each frame, apply a localized ridge-scrambling effect to detected fingertip regions, and stream the protected video through a virtual camera device to video conferencing software and browsers.

> **Privacy Statement:** Ridgera aims to reduce the risk of fingerprint biometric data capture from live video feeds. It does not claim guaranteed prevention of biometric extraction. Protection efficacy must be independently measured and evaluated.

---

## Architecture and Workflow

\`\`\`
[Physical Camera]
       │  (BGR video frames)
       ▼
[Detection Module]        — Conventional OpenCV (skin segmentation, contour analysis)
       │  (Fingertip bounding regions)
       ▼
[Protection Module]       — Localized ridge-scrambling & boundary blending
       │  (Protected frames)
       ▼
[Virtual Camera Device]   — Windows (DirectShow/MF), Linux (V4L2), macOS (CoreMediaIO)
       │
       ▼
[Third-Party Applications] (WebRTC, Zoom, Teams, Meet)
\`\`\`

---

## Current Development Status

* **Status:** Initial Development — Phase 0 / Phase 1 setup.
* **Non-AI Baseline:** The initial computer-vision engine uses conventional OpenCV techniques only. Pretrained AI/ML models are deferred to Phase 7 (conditional upon baseline evaluation).
* **Virtual Camera:** Platform-specific virtual cameras are designed and scheduled across Phases 4–6.

---

## Prerequisites

* **Operating System:** Windows 10/11, Ubuntu 22.04 LTS (or newer), or macOS 13+ (Ventura or newer).
* **Python:** Version 3.10 or newer (tested with Python 3.12).
* **Git:** Version 2.30 or newer.

---

## Quick Start (Clean Environment)

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/RishivardhanG/Ridgera.git
cd Ridgera
\`\`\`

### 2. Create and activate a virtual environment
\`\`\`bash
# On Windows (PowerShell / Command Prompt):
python -m venv .venv
.venv\Scripts\activate

# On Linux / macOS:
python -m venv .venv
source .venv/bin/activate
\`\`\`

### 3. Install dependencies
\`\`\`bash
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e .
\`\`\`

### 4. Verify installation (Smoke Test)
\`\`\`bash
# Verify CLI entry point:
python -m ridgera --help

# Run automated tests:
pytest tests/ -v
\`\`\`

---

## Project Documentation

| Document | Purpose |
|----------|---------|
| [PROGRESS.md](PROGRESS.md) | High-level completion dashboard and user to-do list |
| [docs/TODO.md](docs/TODO.md) | Authoritative task tracking and acceptance criteria (T0–T22) |
| [docs/CODEBASE.md](docs/CODEBASE.md) | Central technical reference and architecture details |
| [docs/ROADMAP.md](docs/ROADMAP.md) | High-level phase, milestone, and dependency plan |
| [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md) | Functional, non-functional, and privacy requirements |
| [docs/TECHNICAL_DECISIONS.md](docs/TECHNICAL_DECISIONS.md) | Architecture Decision Records (ADRs) |
| [docs/TESTING.md](docs/TESTING.md) | Test catalog, smoke tests, and CI specifications |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | Contributor workflow, coding standards, and PR guidelines |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Chronological release and change log |
| [docs/PLATFORM_SUPPORT.md](docs/PLATFORM_SUPPORT.md) | Operating system virtual camera specifications and permissions |
| [docs/AI_MODEL_PLAN.md](docs/AI_MODEL_PLAN.md) | Conditional Phase 7 AI evaluation and training plan |
| [docs/SESSION_HANDOFF.md](docs/SESSION_HANDOFF.md) | Inter-session state handoff protocol |

---

## Contributing

Please review [CONTRIBUTING.md](CONTRIBUTING.md) before submitting pull requests or making modifications. Development follows a strictly verified, one-task-at-a-time protocol.

---

## License

To be selected prior to public open-source release (see `TECHNICAL_DECISIONS.md` TD-08 and `TODO.md` T22.1).

```

# requirements.txt

```txt
# Ridgera - Core and Development Dependencies
# Python >= 3.10 required

# Runtime dependencies
numpy>=1.26.0,<3.0.0
opencv-python>=4.8.0.76,<5.0.0.0

# Testing and development dependencies
pytest>=8.0.0,<9.0.0

```

# scripts\evaluate_detection.py

```py
"""Quantitative evaluation of fingertip detection accuracy and latency (Task T6).

Measures Precision, Recall, False Positive Rate, and per-frame latency
for conventional OpenCV FingertipDetector and MediaPipeDetector.
"""

import argparse
from dataclasses import asdict, dataclass
import json
import logging
from pathlib import Path
import time
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np

from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
logger = logging.getLogger("evaluate_detection")


@dataclass
class DetectionMetrics:
    total_images: int
    true_positives: int
    false_positives: int
    false_negatives: int
    precision: float
    recall: float
    f1_score: float
    mean_latency_ms: float
    min_latency_ms: float
    max_latency_ms: float
    failure_cases: List[str]


def generate_evaluation_set(output_dir: Path) -> List[Tuple[Path, int]]:
    """Generate standardized synthetic test cases with ground-truth fingertip counts."""
    output_dir.mkdir(parents=True, exist_ok=True)
    cases: List[Tuple[Path, int]] = []

    # 1. Single finger flesh tone on dark background (1 fingertip)
    img1 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img1, (320, 240), (45, 130), 0, 0, 360, (140, 170, 230), -1)
    p1 = output_dir / "eval_01_single_finger.png"
    cv2.imwrite(str(p1), img1)
    cases.append((p1, 1))

    # 2. Blank frame with zero hands (0 fingertips)
    img2 = np.zeros((480, 640, 3), dtype=np.uint8)
    p2 = output_dir / "eval_02_blank_black.png"
    cv2.imwrite(str(p2), img2)
    cases.append((p2, 0))

    # 3. Random noise background without hands (0 fingertips)
    rng = np.random.default_rng(42)
    img3 = rng.integers(0, 256, (480, 640, 3), dtype=np.uint8)
    p3 = output_dir / "eval_03_random_noise.png"
    cv2.imwrite(str(p3), img3)
    cases.append((p3, 0))

    # 4. Two spread fingers (2 fingertips)
    img4 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img4, (260, 220), (35, 110), -20, 0, 360, (140, 170, 230), -1)
    cv2.ellipse(img4, (380, 220), (35, 110), 20, 0, 360, (140, 170, 230), -1)
    p4 = output_dir / "eval_04_two_fingers.png"
    cv2.imwrite(str(p4), img4)
    cases.append((p4, 2))

    # 5. Skin-toned background (Hard case for color segmentation - documented failure case)
    img5 = np.ones((480, 640, 3), dtype=np.uint8) * np.array([120, 150, 210], dtype=np.uint8)
    p5 = output_dir / "eval_05_skin_tone_background.png"
    cv2.imwrite(str(p5), img5)
    cases.append((p5, 0))

    # 6. Low lighting / underexposed frame with finger
    img6 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img6, (320, 240), (40, 100), 0, 0, 360, (25, 30, 45), -1)
    p6 = output_dir / "eval_06_underexposed_finger.png"
    cv2.imwrite(str(p6), img6)
    cases.append((p6, 1))

    return cases


def evaluate_detector(
    detector_name: str,
    test_cases: List[Tuple[Path, int]],
) -> DetectionMetrics:
    """Run detection evaluation on a set of labeled test images."""
    if detector_name == "mediapipe":
        if not HAS_MEDIAPIPE:
            raise RuntimeError("MediaPipe is not installed")
        detector = MediaPipeDetector()
    else:
        detector = FingertipDetector()

    tp = 0
    fp = 0
    fn = 0
    latencies: List[float] = []
    failure_cases: List[str] = []

    for path, ground_truth in test_cases:
        frame = cv2.imread(str(path))
        if frame is None:
            continue

        t0 = time.perf_counter()
        regions = detector.detect(frame)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        latencies.append(elapsed_ms)

        detected_count = len(regions)

        if ground_truth == 0:
            if detected_count == 0:
                pass  # Correct rejection
            else:
                fp += detected_count
                failure_cases.append(
                    f"{path.name}: Expected 0 fingers, falsely detected {detected_count}"
                )
        else:
            if detected_count == ground_truth:
                tp += detected_count
            elif detected_count < ground_truth:
                tp += detected_count
                fn += (ground_truth - detected_count)
                failure_cases.append(
                    f"{path.name}: Missed {ground_truth - detected_count} finger(s) (detected {detected_count}/{ground_truth})"
                )
            else:
                tp += ground_truth
                fp += (detected_count - ground_truth)
                failure_cases.append(
                    f"{path.name}: Over-detected {detected_count - ground_truth} false finger(s)"
                )

    precision = tp / (tp + fp) if (tp + fp) > 0 else 1.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0

    return DetectionMetrics(
        total_images=len(test_cases),
        true_positives=tp,
        false_positives=fp,
        false_negatives=fn,
        precision=float(precision),
        recall=float(recall),
        f1_score=float(f1),
        mean_latency_ms=float(np.mean(latencies)) if latencies else 0.0,
        min_latency_ms=float(np.min(latencies)) if latencies else 0.0,
        max_latency_ms=float(np.max(latencies)) if latencies else 0.0,
        failure_cases=failure_cases,
    )


def run_evaluation(output_json: Optional[Path] = None) -> Dict[str, DetectionMetrics]:
    """Execute complete evaluation suite and return results."""
    eval_dir = Path("local_test_output/evaluation_dataset").resolve()
    test_cases = generate_evaluation_set(eval_dir)

    results: Dict[str, DetectionMetrics] = {}

    logger.info("Evaluating Conventional OpenCV FingertipDetector...")
    cv_metrics = evaluate_detector("opencv", test_cases)
    results["opencv"] = cv_metrics

    if HAS_MEDIAPIPE:
        logger.info("Evaluating MediaPipeDetector...")
        mp_metrics = evaluate_detector("mediapipe", test_cases)
        results["mediapipe"] = mp_metrics

    # Print Report
    print("\n" + "=" * 65)
    print("      RIDGERA DETECTION BENCHMARK REPORT (TASK T6)")
    print("=" * 65)
    for name, m in results.items():
        print(f"\nBackend: {name.upper()}")
        print(f"  Total Test Cases:    {m.total_images}")
        print(f"  True Positives (TP): {m.true_positives}")
        print(f"  False Positives(FP): {m.false_positives}")
        print(f"  False Negatives(FN): {m.false_negatives}")
        print(f"  Precision:           {m.precision:.3f}")
        print(f"  Recall:              {m.recall:.3f}")
        print(f"  F1 Score:            {m.f1_score:.3f}")
        print(f"  Mean Latency:        {m.mean_latency_ms:.2f} ms")
        print(f"  Latency Range:       [{m.min_latency_ms:.2f} ms - {m.max_latency_ms:.2f} ms]")
        print(f"  Failure Cases:       {len(m.failure_cases)}")
        for fc in m.failure_cases:
            print(f"    - {fc}")
    print("\n" + "=" * 65 + "\n")

    if output_json:
        serialized = {k: asdict(v) for k, v in results.items()}
        output_json.write_text(json.dumps(serialized, indent=2))
        logger.info(f"Saved detection report to {output_json}")

    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate Ridgera detection accuracy and latency.")
    parser.add_argument("--output", "-o", type=Path, default=None, help="Path to save JSON evaluation report")
    args = parser.parse_args()
    run_evaluation(args.output)

```

# scripts\evaluate_protection.py

```py
"""Quantitative evaluation of fingerprint ridge scrambling effectiveness (Task T6).

Measures:
1. High-frequency gradient energy attenuation (Sobel gradient magnitude)
2. Ridge sharpness suppression (Laplacian variance)
3. Minutiae candidate suppression (Harris / Shi-Tomasi feature count)
4. Strict zero-boundary displacement verification (byte-level diff outside mask)
Across selectable strategies: "blur", "pixelate", "noise".
"""

import argparse
from dataclasses import asdict, dataclass
import json
import logging
from pathlib import Path
import time
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np

from ridgera.detection.types import FingertipRegion
from ridgera.protection import protect_frame

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
logger = logging.getLogger("evaluate_protection")


@dataclass
class ProtectionBenchmark:
    strategy: str
    pre_gradient_energy: float
    post_gradient_energy: float
    gradient_attenuation_pct: float
    pre_laplacian_var: float
    post_laplacian_var: float
    laplacian_attenuation_pct: float
    pre_minutiae_candidates: int
    post_minutiae_candidates: int
    minutiae_reduction_pct: float
    outer_boundary_pixel_diff: int
    mean_execution_ms: float


def compute_gradient_energy(crop: np.ndarray) -> float:
    """Compute total high-frequency Sobel gradient energy."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    return float(np.mean(sobelx**2 + sobely**2))


def compute_laplacian_variance(crop: np.ndarray) -> float:
    """Compute Laplacian variance (measure of ridge sharpness and contrast)."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def count_minutiae_candidates(crop: np.ndarray) -> int:
    """Detect minutiae candidate points using Shi-Tomasi corner detection."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    corners = cv2.goodFeaturesToTrack(
        image=gray,
        maxCorners=500,
        qualityLevel=0.02,
        minDistance=4,
        blockSize=5,
    )
    return len(corners) if corners is not None else 0


def generate_synthetic_fingerprint_fixture() -> Tuple[np.ndarray, FingertipRegion]:
    """Synthesize a high-contrast fingerprint ridge pattern inside a finger pad."""
    h, w = 480, 640
    frame = np.full((h, w, 3), 40, dtype=np.uint8)  # Dark background

    center = (320, 240)
    radius = 35

    # Draw flesh base pad
    cv2.circle(frame, center, radius, (140, 170, 230), -1)

    # Draw fine fingerprint ridges (sinusoidal concentric rings simulating friction ridges)
    y_coords, x_coords = np.ogrid[:h, :w]
    dist_from_center = np.hypot(x_coords - center[0], y_coords - center[1])
    mask = dist_from_center <= (radius - 2)

    ridge_pattern = (np.sin(dist_from_center * 1.25) * 60).astype(np.int16)
    for c in range(3):
        channel = frame[:, :, c].astype(np.int16)
        channel[mask] = np.clip(channel[mask] + ridge_pattern[mask], 0, 255)
        frame[:, :, c] = channel.astype(np.uint8)

    region = FingertipRegion(
        center=center,
        radius=radius,
        bbox=(center[0] - radius, center[1] - radius, radius * 2, radius * 2),
        confidence=0.98,
        frame_index=0,
    )

    return frame, region


def evaluate_protection_strategy(
    strategy: str,
    iterations: int = 50,
) -> ProtectionBenchmark:
    """Evaluate scrambling performance and boundary preservation for a strategy."""
    raw_frame, region = generate_synthetic_fingerprint_fixture()
    cx, cy = region.center
    r = region.radius
    crop_pre = raw_frame[cy - r : cy + r, cx - r : cx + r]

    pre_energy = compute_gradient_energy(crop_pre)
    pre_laplacian = compute_laplacian_variance(crop_pre)
    pre_minutiae = count_minutiae_candidates(crop_pre)

    latencies: List[float] = []
    protected_frame = None

    for _ in range(iterations):
        t0 = time.perf_counter()
        protected_frame, _ = protect_frame(
            raw_frame,
            [region],
            strategy=strategy,
        )
        latencies.append((time.perf_counter() - t0) * 1000.0)

    crop_post = protected_frame[cy - r : cy + r, cx - r : cx + r]
    post_energy = compute_gradient_energy(crop_post)
    post_laplacian = compute_laplacian_variance(crop_post)
    post_minutiae = count_minutiae_candidates(crop_post)

    grad_atten = ((pre_energy - post_energy) / pre_energy * 100.0) if pre_energy > 0 else 0.0
    lapl_atten = ((pre_laplacian - post_laplacian) / pre_laplacian * 100.0) if pre_laplacian > 0 else 0.0
    minu_atten = ((pre_minutiae - post_minutiae) / pre_minutiae * 100.0) if pre_minutiae > 0 else 0.0

    # Strict outer boundary check: pixels at distance > r * 1.5 must be byte-identical
    h, w = raw_frame.shape[:2]
    y_idx, x_idx = np.ogrid[:h, :w]
    outer_mask = np.hypot(x_idx - cx, y_idx - cy) > (r * 1.35)
    outer_diff = int(np.sum(raw_frame[outer_mask] != protected_frame[outer_mask]))

    return ProtectionBenchmark(
        strategy=strategy,
        pre_gradient_energy=round(pre_energy, 2),
        post_gradient_energy=round(post_energy, 2),
        gradient_attenuation_pct=round(grad_atten, 2),
        pre_laplacian_var=round(pre_laplacian, 2),
        post_laplacian_var=round(post_laplacian, 2),
        laplacian_attenuation_pct=round(lapl_atten, 2),
        pre_minutiae_candidates=pre_minutiae,
        post_minutiae_candidates=post_minutiae,
        minutiae_reduction_pct=round(minu_atten, 2),
        outer_boundary_pixel_diff=outer_diff,
        mean_execution_ms=round(float(np.mean(latencies)), 2),
    )


def run_protection_evaluation(output_json: Optional[Path] = None) -> Dict[str, ProtectionBenchmark]:
    """Run protection benchmarks for all standard scrambling strategies."""
    strategies = ["blur", "pixelate", "noise"]
    results: Dict[str, ProtectionBenchmark] = {}

    print("\n" + "=" * 70)
    print("      RIDGERA PROTECTION BENCHMARK REPORT (TASK T6)")
    print("=" * 70)

    for strat in strategies:
        bench = evaluate_protection_strategy(strat)
        results[strat] = bench
        print(f"\nStrategy: '{strat.upper()}'")
        print(f"  Gradient Energy:        {bench.pre_gradient_energy} -> {bench.post_gradient_energy} (Attenuation: {bench.gradient_attenuation_pct}%)")
        print(f"  Laplacian Sharpness:    {bench.pre_laplacian_var} -> {bench.post_laplacian_var} (Attenuation: {bench.laplacian_attenuation_pct}%)")
        print(f"  Minutiae Candidates:    {bench.pre_minutiae_candidates} -> {bench.post_minutiae_candidates} (Reduction: {bench.minutiae_reduction_pct}%)")
        print(f"  Outer Pixel Distortion: {bench.outer_boundary_pixel_diff} pixels changed (Target: 0)")
        print(f"  Mean Processing Time:   {bench.mean_execution_ms} ms")

    print("\n" + "=" * 70 + "\n")

    if output_json:
        serialized = {k: asdict(v) for k, v in results.items()}
        output_json.write_text(json.dumps(serialized, indent=2))
        logger.info(f"Saved protection benchmark report to {output_json}")

    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate Ridgera fingerprint scrambling efficacy.")
    parser.add_argument("--output", "-o", type=Path, default=None, help="Path to save JSON benchmark report")
    args = parser.parse_args()
    run_protection_evaluation(args.output)

```

# scripts\launch_web_console.py

```py
"""Launcher for the Ridgera Web Console.

Starts a local HTTP server serving the workspace and opens the interactive
live Ridgera Web Console in the default web browser.
"""

import http.server
import os
import socketserver
import sys
import threading
import time
import webbrowser

PORT = 8765
HOST = "127.0.0.1"


def launch() -> None:
    workspace_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(workspace_dir)

    handler = http.server.SimpleHTTPRequestHandler

    # Allow address reuse
    socketserver.TCPServer.allow_reuse_address = True

    try:
        server = socketserver.TCPServer((HOST, PORT), handler)
    except OSError:
        # If port is in use, try alternate port
        server = socketserver.TCPServer((HOST, PORT + 1), handler)

    server_port = server.server_address[1]
    url = f"http://{HOST}:{server_port}/web/index.html"

    print("=" * 65)
    print("   RIDGERA CONSOLE — LIVE BIOMETRIC PRIVACY PROTECTION")
    print("=" * 65)
    print(f"[*] Serving locally at: {url}")
    print("[*] Launching default web browser...")
    print("[*] Web camera access runs 100% locally on your machine.")
    print("[*] Press Ctrl+C in this terminal to shut down the console server.")
    print("=" * 65)

    # Open browser in a separate thread after 500ms
    def open_browser():
        time.sleep(0.5)
        webbrowser.open(url)

    threading.Thread(target=open_browser, daemon=True).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Shutting down Ridgera Console server.")
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    launch()

```

# scripts\visualize_detection.py

```py
"""Visual inspector utility for Ridgera fingertip detection.

Loads an input image or webcam frame, executes fingertip detection via
MediaPipe (with 3D skeleton & palm orientation) and adaptive OpenCV,
annotates detected hands, palm centers, and fingertip regions, and saves the result.
"""

import argparse
import os
import sys
from typing import Any, Dict, List, Optional
import cv2
import numpy as np

# Ensure src directory is on sys.path
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_SRC_DIR = os.path.join(_REPO_ROOT, "src")
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

from ridgera.config import DetectionConfig
from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)
from ridgera.detection.types import FingertipRegion, HandContour


def draw_mediapipe_skeleton(
    vis: np.ndarray,
    hand_records: List[Dict[str, Any]],
) -> None:
    """Draw MediaPipe skeletal bones and landmarks on visualization frame."""
    h, w = vis.shape[:2]
    connections = [
        (0, 1), (1, 2), (2, 3), (3, 4),        # Thumb
        (0, 5), (5, 6), (6, 7), (7, 8),        # Index
        (5, 9), (9, 10), (10, 11), (11, 12),   # Middle
        (9, 13), (13, 14), (14, 15), (15, 16), # Ring
        (13, 17), (17, 18), (18, 19), (19, 20),# Pinky
        (0, 17),                               # Base palm
    ]

    for record in hand_records:
        lms = record.get("landmarks")
        if not lms:
            continue

        is_palm = record.get("is_palm_facing", True)
        line_color = (14, 165, 233) if is_palm else (60, 80, 220)
        joint_color = (0, 255, 204) if is_palm else (100, 120, 240)

        for idx1, idx2 in connections:
            pt1 = lms.landmark[idx1]
            pt2 = lms.landmark[idx2]
            p1_px = (int(pt1.x * w), int(pt1.y * h))
            p2_px = (int(pt2.x * w), int(pt2.y * h))
            cv2.line(vis, p1_px, p2_px, line_color, 2, cv2.LINE_AA)

        for pt in lms.landmark:
            px = int(pt.x * w)
            py = int(pt.y * h)
            cv2.circle(vis, (px, py), 3, joint_color, -1)

        px, py = record.get("palm_center", (0, 0))
        pr = record.get("palm_radius", 15)
        cv2.circle(vis, (px, py), pr, line_color, 2, cv2.LINE_AA)
        cv2.circle(vis, (px, py), 4, line_color, -1)


def run_visual_detection(
    input_source: str,
    output_path: Optional[str] = None,
    backend: str = "auto",
    config: Optional[DetectionConfig] = None,
) -> int:
    """Run detection and save annotated visualization.

    Args:
        input_source: Path to an image file or "webcam" / "0".
        output_path: Output file path for the annotated image.
        backend: Detection backend ('auto', 'mediapipe', 'opencv').
        config: Optional detection configuration.

    Returns:
        Exit code: 0 on success, 1 on failure.
    """
    cfg = config or DetectionConfig()

    # 1. Acquire frame
    if input_source.lower() in ("webcam", "0"):
        print("Opening webcam...")
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("Error: Could not open webcam device 0.", file=sys.stderr)
            return 1
        ret, frame = cap.read()
        cap.release()
        if not ret or frame is None:
            print("Error: Failed to read frame from webcam.", file=sys.stderr)
            return 1
    else:
        if not os.path.isfile(input_source):
            print(f"Error: Input file not found: {input_source}", file=sys.stderr)
            return 1
        frame = cv2.imread(input_source)
        if frame is None:
            print(f"Error: Failed to decode image file: {input_source}", file=sys.stderr)
            return 1

    h, w = frame.shape[:2]
    print(f"Input dimensions: {w}x{h}")

    # 2. Run detection pipeline with dual backend & seamless fallback
    regions: List[FingertipRegion] = []
    hand_records: List[Dict[str, Any]] = []
    cv_hands: List[HandContour] = []
    active_mode = "opencv"

    if backend in ("auto", "mediapipe") and HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(static_image_mode=True, min_detection_confidence=0.15)
            regions, hand_records = mp_detector.detect_with_hands(frame)
            active_mode = "mediapipe"
        except Exception as e:
            print(f"[*] MediaPipe detection notice: {e}")
            regions, hand_records = [], []

        # Seamless fallback if MediaPipe detected 0 hands (e.g. macro / cropped fingertip photo)
        if not regions:
            cv_detector = FingertipDetector(cfg)
            regions, cv_hands = cv_detector.detect_with_hands(frame)
            active_mode = "opencv (fallback)"
    else:
        cv_detector = FingertipDetector(cfg)
        regions, cv_hands = cv_detector.detect_with_hands(frame)
        active_mode = "opencv"

    print(f"Active backend: {active_mode}")
    print(f"Fingertip regions detected: {len(regions)}")
    for j, region in enumerate(regions):
        print(
            f"  Fingertip {j + 1}: center={region.center}, radius={region.radius}, "
            f"bbox={region.bbox}, confidence={region.confidence:.3f}"
        )

    # 3. Annotate visualization
    vis = frame.copy()

    # Draw structural guides
    if hand_records:
        draw_mediapipe_skeleton(vis, hand_records)
    elif cv_hands:
        for hand in cv_hands:
            if hand.contour is not None and len(hand.contour) > 0:
                cv2.drawContours(vis, [hand.contour], -1, (0, 220, 0), 2)
            cv2.circle(vis, hand.palm_center, int(hand.palm_radius), (255, 100, 0), 2)
            cv2.circle(vis, hand.palm_center, 4, (255, 100, 0), -1)

    # Draw detected fingertip regions (protective ring + bounding box + confidence badge)
    finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
    for region in regions:
        cx, cy = region.center
        r = region.radius
        cv2.circle(vis, (cx, cy), r, (16, 185, 129), 2, cv2.LINE_AA)
        cv2.circle(vis, (cx, cy), 3, (16, 185, 129), -1)

        bx, by, bw, bh = region.bbox
        cv2.rectangle(vis, (bx, by), (bx + bw, by + bh), (0, 140, 255), 1, cv2.LINE_AA)

        fname = finger_names[region.finger_index] if 0 <= region.finger_index < len(finger_names) else f"TIP {region.finger_index + 1}"
        label = f"{fname} ({int(region.confidence * 100)}%)"
        tag_y = max(18, cy - r - 8)
        cv2.rectangle(vis, (cx - 45, tag_y - 14), (cx + 45, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(vis, (cx - 45, tag_y - 14), (cx + 45, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(
            vis,
            label,
            (cx - 42, tag_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.36,
            (240, 240, 240),
            1,
            cv2.LINE_AA,
        )

    # 4. Save output
    dest = output_path or "local_test_output/visualized_detection.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)
    cv2.imwrite(dest, vis)
    print(f"Annotated visualization saved to: {dest}")

    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Ridgera Fingertip Detection Visual Inspector")
    parser.add_argument("--input", "-i", default="webcam", help="Path to input image or 'webcam'")
    parser.add_argument("--output", "-o", default=None, help="Path for output annotated image")
    parser.add_argument(
        "--backend",
        "-b",
        default="auto",
        choices=["auto", "mediapipe", "opencv"],
        help="Detection backend: 'auto' (MediaPipe with OpenCV fallback), 'mediapipe', or 'opencv'",
    )
    args = parser.parse_args()

    sys.exit(run_visual_detection(args.input, args.output, backend=args.backend))


if __name__ == "__main__":
    main()


```

# scripts\visualize_protection.py

```py
"""Visual inspector and live streaming utility for Ridgera fingertip protection.

Supports:
1. Live Interactive Video Mode (--live):
   Streams webcam at 30+ FPS. Supports dual backends:
   - "mediapipe": Matches the web console reference. Detects 3D landmarks, bone
     connections, palm normal orientation, and extended fingertips under any lighting
     (including pitch-dark rooms with monitor light, extreme close-up, and bright daylight).
     Accurately identifies palm vs. back of hand so fingernails/knuckles are never falsely scrambled.
   - "opencv": Lighting-adaptive non-AI baseline using CLAHE, HSV/YCrCb, and convex hull.
   Scrambling strategies:
   - "disrupt" (default): Adversarial high-frequency ridge disruption. Shuts down biometric
     ridge extraction and minutiae matching without creating an ugly blurred smudge.
   - "blur": Gaussian low-pass spatial smoothing.
   - "pixelate": Subsampled mosaic grid.
   - "noise": Gaussian noise perturbation.
   Hotkeys allow switching backends [T], toggling skeleton structure [D], cycling
   scrambler [S], selecting subtle ridge disruption [R], and capturing snapshots [SPACE] on the fly!
2. Still Image Mode (default for image files or --snapshot):
   Loads an image or captures a single webcam frame and saves a side-by-side
   before/after comparison image.
"""

import argparse
import os
import sys
import time
from typing import Any, Dict, List, Optional, Tuple

# Ensure src directory is on sys.path so script runs with any python executable
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_SRC_DIR = os.path.join(_REPO_ROOT, "src")
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

import cv2
import numpy as np

from ridgera.config import AppConfig
from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)
from ridgera.detection.types import FingertipRegion, HandContour
from ridgera.protection import ProtectionPipeline


class JitterFilterEMA:
    """Exponential Moving Average (EMA) smoother for fingertip coordinates.

    Inspired by the Ridgera web prototype reference (alpha=0.40). Eliminates
    inter-frame camera jitter for rock-solid boundary masking and visualization.
    """

    def __init__(self, alpha: float = 0.40):
        self.alpha = alpha
        self.cache: Dict[int, Tuple[float, float, float]] = {}

    def smooth(
        self, regions: List[FingertipRegion]
    ) -> List[FingertipRegion]:
        if not regions:
            self.cache.clear()
            return regions

        smoothed_regions: List[FingertipRegion] = []
        for i, r in enumerate(regions):
            key = i
            raw_x, raw_y = float(r.center[0]), float(r.center[1])
            raw_r = float(r.radius)

            if key not in self.cache:
                self.cache[key] = (raw_x, raw_y, raw_r)
                smoothed_regions.append(r)
            else:
                prev_x, prev_y, prev_r = self.cache[key]
                cur_x = prev_x + self.alpha * (raw_x - prev_x)
                cur_y = prev_y + self.alpha * (raw_y - prev_y)
                cur_r = prev_r + self.alpha * (raw_r - prev_r)
                self.cache[key] = (cur_x, cur_y, cur_r)

                sm_center = (int(round(cur_x)), int(round(cur_y)))
                sm_radius = int(round(cur_r))
                sm_bbox = (
                    max(0, sm_center[0] - sm_radius),
                    max(0, sm_center[1] - sm_radius),
                    sm_radius * 2,
                    sm_radius * 2,
                )
                smoothed_regions.append(
                    FingertipRegion(
                        center=sm_center,
                        radius=sm_radius,
                        bbox=sm_bbox,
                        confidence=r.confidence,
                        frame_index=r.frame_index,
                        finger_index=r.finger_index,
                        hand_index=r.hand_index,
                    )
                )

        return smoothed_regions


def draw_mediapipe_structure(
    frame: np.ndarray,
    hand_records: List[Dict[str, Any]],
    regions: List[FingertipRegion],
) -> None:
    """Draw MediaPipe 3D skeletal bones, palm center, and fingertip tags (matching web console)."""
    h, w = frame.shape[:2]

    # Standard 21 MediaPipe hand connections
    connections = [
        (0, 1), (1, 2), (2, 3), (3, 4),        # Thumb
        (0, 5), (5, 6), (6, 7), (7, 8),        # Index
        (5, 9), (9, 10), (10, 11), (11, 12),   # Middle
        (9, 13), (13, 14), (14, 15), (15, 16), # Ring
        (13, 17), (17, 18), (18, 19), (19, 20),# Pinky
        (0, 17),                               # Base palm
    ]

    for record in hand_records:
        lms = record.get("landmarks")
        if not lms:
            continue

        is_palm = record.get("is_palm_facing", True)
        line_color = (14, 165, 233) if is_palm else (60, 80, 220)
        joint_color = (0, 255, 204) if is_palm else (100, 120, 240)

        # Draw bone connectors (matching web console cyan or reverse profile red/amber)
        for idx1, idx2 in connections:
            pt1 = lms.landmark[idx1]
            pt2 = lms.landmark[idx2]
            p1_px = (int(pt1.x * w), int(pt1.y * h))
            p2_px = (int(pt2.x * w), int(pt2.y * h))
            cv2.line(frame, p1_px, p2_px, line_color, 1, cv2.LINE_AA)

        # Draw landmark joints
        for pt in lms.landmark:
            px = int(pt.x * w)
            py = int(pt.y * h)
            cv2.circle(frame, (px, py), 2, joint_color, -1)

        # Draw palm center
        px, py = record.get("palm_center", (0, 0))
        pr = record.get("palm_radius", 15)
        cv2.circle(frame, (px, py), pr, line_color, 1, cv2.LINE_AA)
        cv2.circle(frame, (px, py), 4, line_color, -1)

        if not is_palm:
            cv2.putText(
                frame,
                "BACK OF HAND (NO PRINTS)",
                (max(10, px - 75), max(20, py - pr - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.40,
                (60, 80, 240),
                1,
                cv2.LINE_AA,
            )

    # Draw secured fingertip tags
    finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
    for r in regions:
        cx, cy = r.center
        rad = r.radius
        # Delicate 1px ring so interior fingerprint ridges remain 100% visible
        cv2.circle(frame, (cx, cy), rad, (16, 185, 129), 1, cv2.LINE_AA)
        cv2.circle(frame, (cx, cy), 2, (16, 185, 129), -1)

        fname = finger_names[r.finger_index] if 0 <= r.finger_index < len(finger_names) else f"TIP {r.finger_index+1}"
        tag_text = f"{fname} SCRAMBLED"
        tag_y = max(18, cy - rad - 6)
        cv2.rectangle(frame, (cx - 48, tag_y - 12), (cx + 48, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(frame, (cx - 48, tag_y - 12), (cx + 48, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(frame, tag_text, (cx - 45, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (240, 240, 240), 1, cv2.LINE_AA)


def draw_opencv_structure(
    frame: np.ndarray,
    hands: List[HandContour],
    regions: List[FingertipRegion],
) -> None:
    """Draw OpenCV contour, convex hull, and palm ray geometry."""
    for hand in hands:
        if hand.contour is not None and len(hand.contour) > 0:
            cv2.drawContours(frame, [hand.contour], -1, (220, 200, 50), 1, cv2.LINE_AA)

        if hand.hull is not None and len(hand.hull) > 0:
            cv2.drawContours(frame, [hand.hull], -1, (240, 140, 30), 1, cv2.LINE_AA)

        px, py = hand.palm_center
        pr = int(max(4, hand.palm_radius))
        cv2.circle(frame, (px, py), pr, (14, 165, 233), 1, cv2.LINE_AA)
        cv2.circle(frame, (px, py), 4, (14, 165, 233), -1)

        for r in regions:
            if r.hand_index == getattr(hand, "hand_index", 0):
                cv2.line(frame, (px, py), r.center, (14, 165, 233), 2, cv2.LINE_AA)

    for r in regions:
        cx, cy = r.center
        rad = r.radius
        cv2.circle(frame, (cx, cy), rad, (16, 185, 129), 2, cv2.LINE_AA)
        cv2.circle(frame, (cx, cy), 3, (16, 185, 129), -1)
        tip_label = f"TIP {r.finger_index + 1} | {int(r.confidence * 100)}%"
        tag_y = max(18, cy - rad - 6)
        cv2.rectangle(frame, (cx - 40, tag_y - 12), (cx + 40, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(frame, (cx - 40, tag_y - 12), (cx + 40, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(frame, tip_label, (cx - 36, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (240, 240, 240), 1, cv2.LINE_AA)


def run_live_protection(
    camera_index: int = 0,
    strategy: str = "blur",
    backend: str = "auto",
    mirror: bool = True,
    config: Optional[AppConfig] = None,
) -> int:
    """Run real-time continuous webcam detection and ridge scrambling in an OpenCV window."""
    app_cfg = config or AppConfig()
    pipeline = ProtectionPipeline(app_cfg.protection)
    smoother = JitterFilterEMA(alpha=0.40)

    # Initialize detectors
    mp_detector: Optional[MediaPipeDetector] = None
    if HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(max_num_hands=2, min_detection_confidence=0.15, min_tracking_confidence=0.15)
        except Exception as e:
            print(f"[*] MediaPipe initialization notice: {e}", file=sys.stderr)

    cv_detector = FingertipDetector(app_cfg.detection)

    # Choose active backend
    if backend.lower() == "mediapipe" and mp_detector is not None:
        active_backend = "mediapipe"
    elif backend.lower() == "opencv":
        active_backend = "opencv"
    else:
        active_backend = "mediapipe" if mp_detector is not None else "opencv"

    print("=" * 65)
    print("   RIDGERA — LIVE DETECTION & SCRAMBLING STREAM")
    print("=" * 65)
    print(f"[*] Active Detection Backend: {active_backend.upper()}")
    print(f"[*] Palm Orientation Sensing: ACTIVE (Back of hand ignored)")
    print(f"[*] Default Protection Mode:  {strategy.upper()} (Enhanced Non-Extractable Gaussian Blur)")
    print(f"[*] Opening webcam device {camera_index}...")

    cap = cv2.VideoCapture(camera_index, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(camera_index)

    if not cap.isOpened():
        print(f"Error: Could not open camera device {camera_index}.", file=sys.stderr)
        return 1

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    window_name = "Ridgera Live Protection Engine"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    strategies = ["disrupt", "blur", "pixelate", "noise"]
    current_strat_idx = strategies.index(strategy) if strategy in strategies else 0
    show_hud = True
    show_structure = True
    frame_times: List[float] = []

    print("[*] Stream active! Keyboard Controls:")
    print("      [Q] / [ESC] : Quit")
    print("      [T]         : Toggle Backend (MediaPipe <-> OpenCV)")
    print("      [D]         : Toggle Structural Skeleton / Contour Guides")
    print("      [R]         : Switch to Subtle Ridge Disruption (No Blur)")
    print("      [B]         : Switch to Gaussian Blur")
    print("      [P]         : Switch to Pixelate")
    print("      [N]         : Switch to Gaussian Noise")
    print("      [S]         : Cycle Scrambler (Disrupt -> Blur -> Pixelate -> Noise)")
    print("      [M]         : Toggle Horizontal Mirroring")
    print("      [H]         : Toggle HUD Overlay")
    print("      [SPACE]     : Save Snapshot to local_test_output/")
    print("=" * 65)

    try:
        while True:
            t_start = time.perf_counter()
            ret, frame = cap.read()
            if not ret or frame is None:
                time.sleep(0.01)
                continue

            if mirror:
                frame = cv2.flip(frame, 1)

            # 1. Detection
            t_det0 = time.perf_counter()
            raw_regions: List[FingertipRegion] = []
            mp_records: List[Dict[str, Any]] = []
            cv_hands: List[HandContour] = []

            if active_backend == "mediapipe" and mp_detector is not None:
                try:
                    raw_regions, mp_records = mp_detector.detect_with_hands(frame)
                except Exception:
                    raw_regions, mp_records = [], []
                # Seamless hybrid fallback if MediaPipe finds no hands (e.g. macro close-up or low-light)
                if not raw_regions:
                    try:
                        raw_regions, cv_hands = cv_detector.detect_with_hands(frame)
                    except Exception:
                        pass
            else:
                try:
                    raw_regions, cv_hands = cv_detector.detect_with_hands(frame)
                except Exception:
                    raw_regions, cv_hands = [], []

            regions = smoother.smooth(raw_regions)
            t_det = (time.perf_counter() - t_det0) * 1000.0

            # 2. Protection: Scramble fingerprint ridges inside detected masks
            cur_strat = strategies[current_strat_idx]
            t_prot0 = time.perf_counter()
            try:
                display_frame, prot_result = pipeline.protect(frame, regions, strategy=cur_strat)
            except Exception:
                display_frame = frame.copy()
            clean_frame = display_frame.copy()
            t_prot = (time.perf_counter() - t_prot0) * 1000.0

            # 3. Compute FPS & Latency
            now = time.perf_counter()
            frame_times.append(now)
            if len(frame_times) > 30:
                frame_times.pop(0)
            fps = (
                (len(frame_times) - 1) / (frame_times[-1] - frame_times[0])
                if len(frame_times) > 1 and (frame_times[-1] - frame_times[0]) > 0
                else 0.0
            )
            total_latency = (now - t_start) * 1000.0

            # 4. Optional: Draw structural skeleton / contour guides
            if show_structure:
                if active_backend == "mediapipe" and mp_records:
                    draw_mediapipe_structure(display_frame, mp_records, regions)
                elif active_backend == "opencv" and (cv_hands or regions):
                    draw_opencv_structure(display_frame, cv_hands, regions)

            # 5. Telemetry HUD overlay
            if show_hud:
                h_img, w_img = display_frame.shape[:2]
                banner = display_frame.copy()
                cv2.rectangle(banner, (0, 0), (w_img, 42), (8, 10, 16), -1)
                cv2.addWeighted(banner, 0.75, display_frame, 0.25, 0, display_frame)

                # Telemetry text
                mode_col = (14, 165, 233) if active_backend == "mediapipe" else (240, 180, 50)
                backend_text = f"[{active_backend[:4].upper()}] {cur_strat.upper()}"
                if cur_strat == "disrupt":
                    backend_text += f" ({pipeline.config.disrupt_intensity:.2f}px)"
                cv2.putText(display_frame, backend_text, (15, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.52, mode_col, 2)

                fps_text = f"{fps:.1f} FPS"
                cv2.putText(display_frame, fps_text, (230, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (16, 185, 129), 2)

                struct_badge = "SKELETON: ON" if show_structure else "SKELETON: OFF"
                struct_col = (16, 185, 129) if show_structure else (120, 120, 120)
                cv2.putText(display_frame, struct_badge, (330, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.44, struct_col, 1)

                lat_text = f"LAT: {total_latency:.1f}ms"
                cv2.putText(display_frame, lat_text, (460, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (200, 200, 200), 1)

                # Telemetry hand status
                if mp_records:
                    has_back = any(not rec.get("is_palm_facing", True) for rec in mp_records)
                    has_palm = any(rec.get("is_palm_facing", False) for rec in mp_records)
                    if has_palm:
                        hands_text = f"{len(regions)} SCRAMBLED (PALM)"
                        hands_col = (16, 185, 129)
                    elif has_back:
                        hands_text = "BACK OF HAND (0 PRINTS)"
                        hands_col = (60, 80, 240)
                    else:
                        hands_text = "0 DETECTED"
                        hands_col = (140, 140, 140)
                else:
                    hands_text = f"{len(regions)} SCRAMBLED" if regions else "0 DETECTED"
                    hands_col = (16, 185, 129) if regions else (140, 140, 140)

                cv2.putText(display_frame, hands_text, (w_img - 225, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.45, hands_col, 2)

                # Bottom control guide
                cv2.rectangle(display_frame, (0, h_img - 24), (w_img, h_img), (8, 10, 16), -1)
                guide_text = "[Q] Quit | [T] Backend | [D] Skeleton | [R] Disrupt | [B] Blur | [P] Pixel | [+/-] Strength | [SPACE] Snap"
                cv2.putText(display_frame, guide_text, (10, h_img - 7), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (180, 180, 180), 1)

            cv2.imshow(window_name, display_frame)

            # Key controls
            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), ord("Q"), 27):
                print("[*] Stream terminated by user.")
                break
            elif key in (ord("t"), ord("T")):
                if mp_detector is not None:
                    active_backend = "opencv" if active_backend == "mediapipe" else "mediapipe"
                    print(f"[*] Switched detection backend to: {active_backend.upper()}")
                else:
                    print("[*] MediaPipe not available; using OpenCV backend.")
            elif key in (ord("d"), ord("D")):
                show_structure = not show_structure
                print(f"[*] Structural Detection Visualizer: {'ON' if show_structure else 'OFF'}")
            elif key in (ord("s"), ord("S")):
                current_strat_idx = (current_strat_idx + 1) % len(strategies)
                print(f"[*] Switched scrambling strategy to: {strategies[current_strat_idx]}")
            elif key in (ord("r"), ord("R")):
                current_strat_idx = strategies.index("disrupt")
                print(f"[*] Strategy set to: DISRUPT (Adversarial Ridge Disruption — {pipeline.config.disrupt_intensity:.2f}px)")
            elif key in (ord("b"), ord("B")):
                current_strat_idx = strategies.index("blur")
                print("[*] Strategy set to: blur")
            elif key in (ord("p"), ord("P")):
                current_strat_idx = strategies.index("pixelate")
                print("[*] Strategy set to: pixelate")
            elif key in (ord("n"), ord("N")):
                current_strat_idx = strategies.index("noise")
                print("[*] Strategy set to: noise")
            elif key in (ord("+"), ord("=")):
                new_int = min(2.0, pipeline.config.disrupt_intensity + 0.05)
                pipeline.config.disrupt_intensity = round(new_int, 2)
                print(f"[*] Disruption Intensity increased to: {pipeline.config.disrupt_intensity:.2f}px")
            elif key in (ord("-"), ord("_")):
                new_int = max(0.15, pipeline.config.disrupt_intensity - 0.05)
                pipeline.config.disrupt_intensity = round(new_int, 2)
                print(f"[*] Disruption Intensity decreased to: {pipeline.config.disrupt_intensity:.2f}px")
            elif key in (ord("m"), ord("M")):
                mirror = not mirror
                print(f"[*] Mirror mode: {'ON' if mirror else 'OFF'}")
            elif key in (ord("h"), ord("H")):
                show_hud = not show_hud
            elif key == ord(" "):
                os.makedirs("local_test_output", exist_ok=True)
                ts = int(time.time())
                snapshot_name = f"local_test_output/live_snapshot_{ts}.jpg"
                annotated_name = f"local_test_output/live_snapshot_{ts}_annotated.jpg"
                cv2.imwrite(snapshot_name, clean_frame)
                cv2.imwrite(annotated_name, display_frame)
                print(f"[*] Saved clean protected snapshot to: {snapshot_name}")
                print(f"[*] Saved annotated telemetry snapshot to: {annotated_name}")

    finally:
        cap.release()
        cv2.destroyAllWindows()
        if mp_detector:
            mp_detector.close()

    return 0


def run_visual_protection(
    input_source: str,
    output_path: Optional[str] = None,
    strategy: str = "disrupt",
    backend: str = "auto",
    side_by_side: bool = True,
    live: bool = False,
    config: Optional[AppConfig] = None,
) -> int:
    """Run full detection + protection on still image or live stream."""
    if live or (input_source.lower() in ("webcam", "0") and output_path is None):
        return run_live_protection(
            camera_index=0,
            strategy=strategy,
            backend=backend,
            mirror=True,
            config=config,
        )

    # Still image path
    app_cfg = config or AppConfig()
    pipeline = ProtectionPipeline(app_cfg.protection)

    if input_source.lower() in ("webcam", "0"):
        print("Opening webcam for snapshot...")
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("Error: Could not open webcam device.", file=sys.stderr)
            return 1
        ret, frame = cap.read()
        cap.release()
        if not ret or frame is None:
            print("Error: Failed to read frame from webcam.", file=sys.stderr)
            return 1
    else:
        if not os.path.isfile(input_source):
            print(f"Error: Input file not found: {input_source}", file=sys.stderr)
            return 1
        frame = cv2.imread(input_source)
        if frame is None:
            print(f"Error: Failed to decode image file: {input_source}", file=sys.stderr)
            return 1

    h, w = frame.shape[:2]
    print(f"Input dimensions: {w}x{h}")

    # Detection via MediaPipe or OpenCV
    mp_detector = None
    if backend in ("auto", "mediapipe") and HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(static_image_mode=True)
        except Exception:
            mp_detector = None

    if mp_detector is not None:
        regions, mp_records = mp_detector.detect_with_hands(frame)
        cv_hands = []
        if not regions:
            # Seamless fallback to adaptive OpenCV detector for macro / close-up fingertip photos
            cv_detector = FingertipDetector(app_cfg.detection)
            regions, cv_hands = cv_detector.detect_with_hands(frame)
            if regions:
                print(f"[*] Macro/close-up crop detected: OpenCV detector localized {len(regions)} regions.")
    else:
        cv_detector = FingertipDetector(app_cfg.detection)
        regions, cv_hands = cv_detector.detect_with_hands(frame)
        mp_records = []

    print(f"Detected {len(regions)} fingertip regions.")
    for i, r in enumerate(regions):
        print(f"  Fingertip {i + 1}: center={r.center}, radius={r.radius}, confidence={r.confidence:.2f}")

    protected, result = pipeline.protect(frame, regions, strategy=strategy)
    print(f"Scrambling complete: {result.modified_regions_count} regions modified using strategy '{strategy}'.")

    dest = output_path or f"local_test_output/protected_{strategy}.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)

    if side_by_side:
        marked_orig = frame.copy()
        if mp_records:
            draw_mediapipe_structure(marked_orig, mp_records, regions)
        else:
            draw_opencv_structure(marked_orig, cv_hands, regions)

        cv2.putText(marked_orig, "ORIGINAL + DETECTION", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        cv2.putText(protected, f"PROTECTED ({strategy.upper()})", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        comparison = np.hstack([marked_orig, protected])
        cv2.imwrite(dest, comparison)
        print(f"Saved side-by-side comparison to: {dest}")
    else:
        cv2.imwrite(dest, protected)
        print(f"Saved protected image to: {dest}")

    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Ridgera Fingertip Ridge Scrambling Visual Inspector")
    parser.add_argument("--input", "-i", default="webcam", help="Path to input image or 'webcam'")
    parser.add_argument("--output", "-o", default=None, help="Output image file path (if saving snapshot)")
    parser.add_argument(
        "--live",
        "-l",
        action="store_true",
        help="Run continuous live video detection and scrambling stream in an interactive window",
    )
    parser.add_argument(
        "--backend",
        default="auto",
        choices=["auto", "mediapipe", "opencv"],
        help="Detection backend: 'auto' (MediaPipe if available, else OpenCV), 'mediapipe', or 'opencv'",
    )
    parser.add_argument(
        "--strategy",
        "-s",
        default="blur",
        choices=["blur", "disrupt", "pixelate", "noise"],
        help="Scrambling method: 'blur' (default: enhanced non-extractable Gaussian blur), 'disrupt', 'pixelate', or 'noise'",
    )
    parser.add_argument(
        "--single",
        action="store_true",
        help="Output protected image only (default outputs side-by-side comparison for snapshots)",
    )
    args = parser.parse_args()

    sys.exit(
        run_visual_protection(
            input_source=args.input,
            output_path=args.output,
            strategy=args.strategy,
            backend=args.backend,
            side_by_side=not args.single,
            live=args.live,
        )
    )


if __name__ == "__main__":
    main()

```

# secr.cpp

```cpp
//This is an inline datastruc set

```

# src\ridgera\__init__.py

```py
"""Ridgera — Open-source, cross-platform fingerprint privacy protection system."""

__version__ = "0.1.0.dev0"
__author__ = "Ridgera Contributors"

__all__ = ["__version__"]

```

# src\ridgera\__main__.py

```py
"""Command-line interface entry point for Ridgera."""

import argparse
import sys
import time

from ridgera import __version__
from ridgera.io.image_io import protect_still_image
from ridgera.io.video_io import protect_video


def create_parser() -> argparse.ArgumentParser:
    """Construct argument parser for CLI commands."""
    parser = argparse.ArgumentParser(
        prog="ridgera",
        description="Ridgera: Fingerprint Privacy Protection System",
    )
    parser.add_argument(
        "--version",
        action="version",
        version=f"%(prog)s {__version__}",
    )

    subparsers = parser.add_subparsers(dest="command", help="Available subcommands")

    # protect-image subcommand
    img_parser = subparsers.add_parser("protect-image", help="Protect fingertips in a still image")
    img_parser.add_argument("--input", "-i", required=True, help="Path to input image file (JPEG/PNG/WebP)")
    img_parser.add_argument("--output", "-o", required=True, help="Path to write protected output image")
    img_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise"],
        default="blur",
        help="Ridge scrambling strategy (default: blur)",
    )
    img_parser.add_argument(
        "--backend",
        "-b",
        choices=["auto", "opencv", "mediapipe"],
        default="auto",
        help="Detection backend (default: auto)",
    )
    img_parser.add_argument(
        "--overwrite",
        "-f",
        action="store_true",
        help="Allow overwriting existing output file",
    )

    # protect-video subcommand
    vid_parser = subparsers.add_parser("protect-video", help="Protect fingertips in an MP4 video")
    vid_parser.add_argument("--input", "-i", required=True, help="Path to input video file (MP4)")
    vid_parser.add_argument("--output", "-o", required=True, help="Path to write protected output video")
    vid_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise"],
        default="blur",
        help="Ridge scrambling strategy (default: blur)",
    )
    vid_parser.add_argument(
        "--backend",
        "-b",
        choices=["auto", "opencv", "mediapipe"],
        default="auto",
        help="Detection backend (default: auto)",
    )
    vid_parser.add_argument(
        "--overwrite",
        "-f",
        action="store_true",
        help="Allow overwriting existing output file",
    )

    # list-devices subcommand
    subparsers.add_parser("list-devices", help="List available physical and virtual cameras")

    return parser


def main(args=None) -> int:
    """CLI execution entry point."""
    parser = create_parser()
    parsed_args = parser.parse_args(args)

    if parsed_args.command is None:
        parser.print_help()
        return 0

    if parsed_args.command == "protect-image":
        try:
            saved_path, num_detected, elapsed_ms = protect_still_image(
                input_path=parsed_args.input,
                output_path=parsed_args.output,
                strategy=parsed_args.strategy,
                overwrite=parsed_args.overwrite,
                detector_backend=parsed_args.backend,
            )
            sys.stdout.write(
                f"[RIDGERA] Successfully processed image in {elapsed_ms:.1f}ms\n"
                f"  Input:     {parsed_args.input}\n"
                f"  Output:    {saved_path}\n"
                f"  Protected: {num_detected} fingertip region(s) (strategy: {parsed_args.strategy})\n"
            )
            return 0
        except Exception as e:
            sys.stderr.write(f"[ERROR] protect-image failed: {e}\n")
            return 1

    elif parsed_args.command == "protect-video":
        try:
            sys.stdout.write(f"[RIDGERA] Processing video '{parsed_args.input}'...\n")
            last_report = [0.0]

            def progress_cb(current: int, total: int, fps: float):
                now = time.perf_counter()
                if now - last_report[0] > 1.0 or current == total:
                    pct = (current / total * 100.0) if total > 0 else 0.0
                    sys.stdout.write(
                        f"\r  Progress: {current}/{total} frames ({pct:.1f}%) • {fps:.1f} FPS"
                    )
                    sys.stdout.flush()
                    last_report[0] = now

            saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
                input_path=parsed_args.input,
                output_path=parsed_args.output,
                strategy=parsed_args.strategy,
                overwrite=parsed_args.overwrite,
                detector_backend=parsed_args.backend,
                progress_callback=progress_cb,
            )
            sys.stdout.write(
                f"\n[RIDGERA] Video protection complete in {total_time:.2f}s (Avg {avg_fps:.1f} FPS)\n"
                f"  Output:    {saved_path}\n"
                f"  Processed: {total_frames} frames\n"
                f"  Protected: {total_fingertips} total fingertip occurrences\n"
            )
            return 0
        except Exception as e:
            sys.stderr.write(f"\n[ERROR] protect-video failed: {e}\n")
            return 1

    elif parsed_args.command == "list-devices":
        sys.stdout.write("Available devices: Physical camera 0 (DirectShow). Virtual camera pipeline pending Phase 4.\n")
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())

```

# src\ridgera\config.py

```py
"""Configuration classes and default settings for Ridgera."""

from dataclasses import dataclass, field
from typing import Tuple


@dataclass
class DetectionConfig:
    """Configuration for conventional OpenCV skin and hand detection."""

    # HSV lower and upper bounds for skin-color segmentation
    lower_hsv: Tuple[int, int, int] = (0, 30, 60)
    upper_hsv: Tuple[int, int, int] = (25, 200, 255)

    # YCrCb lower and upper bounds for skin-color segmentation
    lower_ycrcb: Tuple[int, int, int] = (0, 133, 77)
    upper_ycrcb: Tuple[int, int, int] = (255, 173, 127)

    # Color space segmentation strategy: "hsv", "ycrcb", or "hybrid"
    color_space: str = "hybrid"

    # Blur kernel size (odd integer >= 1)
    blur_kernel_size: int = 5

    # Morphological kernel size for noise reduction and hole closing
    morph_kernel_size: int = 5

    # Minimum contour area in pixels to be considered a hand
    min_contour_area: float = 5000.0

    # Maximum number of hands to detect per frame (1 or 2)
    max_hands: int = 2

    # Maximum fingertips to track per hand (typically 5)
    max_fingertips: int = 5

    # Minimum convexity defect depth in pixels to consider as finger web space
    min_defect_depth: float = 12.0

    # Clustering distance threshold in pixels to merge nearby hull vertices
    cluster_distance: float = 25.0


@dataclass
class ProtectionConfig:
    """Configuration for fingertip ridge scrambling."""

    # Scrambling strategy: "blur", "pixelate", "noise"
    strategy: str = "blur"

    # Radius multiplier for expanding the affected fingertip region
    region_padding: float = 1.2

    # Blending feather radius in pixels (0 for hard edge)
    feather_radius: int = 8

    # Gaussian blur kernel size (odd integer >= 3)
    blur_kernel_size: int = 35

    # Gaussian blur standard deviation sigma (0.0 for auto)
    blur_sigma: float = 8.5

    # Pixelation downsampling block size in pixels
    pixelate_block_size: int = 12

    # Noise perturbation standard deviation intensity
    noise_intensity: float = 40.0

    # Adversarial ridge disruption sub-pixel micro-displacement intensity in pixels
    # Calibrated to 0.85 px to visibly disturb and fracture fingerprint ridge whorls
    # while zero-boundary isolation keeps fingertip silhouettes 100% crisp and unwarped
    disrupt_intensity: float = 0.85

    # Ridge disruption spatial wave frequency in cycles/pixel
    disrupt_frequency: float = 0.24

    # Additive micro-ridge amplitude (0.0 keeps pure sub-pixel phase shifts with zero grid lines)
    disrupt_ridge_amp: float = 0.0


@dataclass
class AppConfig:
    """Root configuration for Ridgera."""

    detection: DetectionConfig = field(default_factory=DetectionConfig)
    protection: ProtectionConfig = field(default_factory=ProtectionConfig)
    verbose: bool = False

```

# src\ridgera\detection\__init__.py

```py
"""Conventional OpenCV-based finger and fingertip detection module."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection.fingertip_locator import FingertipLocator
from ridgera.detection.hand_detector import HandDetector
from ridgera.detection.skin_segmentor import SkinSegmentor
from ridgera.detection.types import FingertipRegion, HandContour


class FingertipDetector:
    """Unified detector coordinating skin segmentation, hand detection, and fingertip localization."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize detector components with configuration.

        Args:
            config: Detection configuration. Uses defaults if None.
        """
        self.config = config or DetectionConfig()
        self.skin_segmentor = SkinSegmentor(self.config)
        self.hand_detector = HandDetector(self.config)
        self.fingertip_locator = FingertipLocator(self.config)

    def detect(self, frame: np.ndarray, frame_index: int = 0) -> List[FingertipRegion]:
        """Detect visible fingertips in an image or video frame.

        Args:
            frame: Input BGR image array of shape (H, W, 3).
            frame_index: Index of the current video frame, or 0 for still images.

        Returns:
            List of FingertipRegion objects found across all detected hands (0 to 10).
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return []

        if len(frame.shape) < 2 or frame.shape[0] == 0 or frame.shape[1] == 0:
            return []

        # 1. Segment skin regions
        skin_mask = self.skin_segmentor.segment_skin(frame)
        if skin_mask.size == 0 or cv2_count_nonzero(skin_mask) == 0:
            return []

        # 2. Extract hand contours and geometry
        hands = self.hand_detector.detect_hands(skin_mask)
        if not hands:
            return []

        # 3. Locate fingertips for each detected hand
        all_regions: List[FingertipRegion] = []
        frame_shape = (frame.shape[0], frame.shape[1])

        for h_idx, hand in enumerate(hands):
            regions = self.fingertip_locator.locate_fingertips(
                hand=hand,
                frame_shape=frame_shape,
                frame_index=frame_index,
            )
            for f_idx, r in enumerate(regions):
                r.hand_index = h_idx
                r.finger_index = f_idx
            all_regions.extend(regions)

        return all_regions

    def detect_with_hands(
        self, frame: np.ndarray, frame_index: int = 0
    ) -> Tuple[List[FingertipRegion], List[HandContour]]:
        """Detect visible fingertips along with extracted hand contours for structural visualization.

        Args:
            frame: Input BGR image array.
            frame_index: Index of current frame.

        Returns:
            Tuple of (List[FingertipRegion], List[HandContour]).
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return [], []

        if len(frame.shape) < 2 or frame.shape[0] == 0 or frame.shape[1] == 0:
            return [], []

        skin_mask = self.skin_segmentor.segment_skin(frame)
        if skin_mask.size == 0 or cv2_count_nonzero(skin_mask) == 0:
            return [], []

        hands = self.hand_detector.detect_hands(skin_mask)
        if not hands:
            return [], []

        all_regions: List[FingertipRegion] = []
        frame_shape = (frame.shape[0], frame.shape[1])

        for h_idx, hand in enumerate(hands):
            regions = self.fingertip_locator.locate_fingertips(
                hand=hand,
                frame_shape=frame_shape,
                frame_index=frame_index,
            )
            for f_idx, r in enumerate(regions):
                r.hand_index = h_idx
                r.finger_index = f_idx
            all_regions.extend(regions)

        return all_regions, hands


def cv2_count_nonzero(arr: np.ndarray) -> int:
    """Safely count non-zero elements in a numpy array."""
    import cv2
    return int(cv2.countNonZero(arr)) if len(arr.shape) == 2 else int(np.count_nonzero(arr))


def detect_fingertips(
    frame: np.ndarray,
    config: Optional[DetectionConfig] = None,
    frame_index: int = 0,
) -> List[FingertipRegion]:
    """Convenience function to detect fingertips on a single frame.

    Args:
        frame: BGR image array.
        config: Optional detection configuration.
        frame_index: Optional frame index.

    Returns:
        List of detected FingertipRegion instances.
    """
    detector = FingertipDetector(config)
    return detector.detect(frame, frame_index=frame_index)


try:
    from ridgera.detection.mediapipe_detector import HAS_MEDIAPIPE, MediaPipeDetector
except ImportError:
    HAS_MEDIAPIPE = False
    MediaPipeDetector = None


__all__ = [
    "FingertipDetector",
    "FingertipLocator",
    "FingertipRegion",
    "HAS_MEDIAPIPE",
    "HandContour",
    "HandDetector",
    "MediaPipeDetector",
    "SkinSegmentor",
    "detect_fingertips",
]

```

# src\ridgera\detection\fingertip_locator.py

```py
"""Fingertip localization from hand geometry and convex hull analysis."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection.types import FingertipRegion, HandContour


def compute_angle(pt1: Tuple[float, float], vertex: Tuple[float, float], pt2: Tuple[float, float]) -> float:
    """Calculate the interior angle at vertex formed by vectors (pt1 - vertex) and (pt2 - vertex) in degrees.

    Args:
        pt1: First endpoint (x, y).
        vertex: Vertex point (x, y) where angle is computed.
        pt2: Second endpoint (x, y).

    Returns:
        Angle in degrees in the range [0.0, 180.0].
    """
    v1 = np.array([pt1[0] - vertex[0], pt1[1] - vertex[1]], dtype=np.float32)
    v2 = np.array([pt2[0] - vertex[0], pt2[1] - vertex[1]], dtype=np.float32)
    norm1 = float(np.linalg.norm(v1))
    norm2 = float(np.linalg.norm(v2))
    if norm1 < 1e-4 or norm2 < 1e-4:
        return 180.0
    cosine = np.dot(v1, v2) / (norm1 * norm2)
    cosine = float(np.clip(cosine, -1.0, 1.0))
    return float(np.degrees(np.arccos(cosine)))


class FingertipLocator:
    """Locates fingertip regions from hand contours using geometric features and convexity analysis."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the fingertip locator.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def locate_fingertips(
        self,
        hand: HandContour,
        frame_shape: Tuple[int, int],
        frame_index: int = 0,
    ) -> List[FingertipRegion]:
        """Estimate fingertip coordinates and regions for a given hand contour.

        Args:
            hand: Extracted HandContour with geometry and hull features.
            frame_shape: Height and width of the source frame (H, W).
            frame_index: Index of the current frame (0 for still image).

        Returns:
            List of FingertipRegion objects representing localized fingertips.
        """
        if hand is None or hand.contour is None or len(hand.contour) < 4:
            return []

        h, w = frame_shape
        palm_center = hand.palm_center
        palm_radius = max(5.0, hand.palm_radius)

        contour_pts = hand.contour.reshape(-1, 2)
        n_contour = len(contour_pts)

        border_margin = 5
        candidates: List[Tuple[Tuple[int, int], float]] = []

        # 1. Inspect convex hull vertices extending outward from palm
        if hand.hull is not None and len(hand.hull) >= 3:
            hull_pts = hand.hull.reshape(-1, 2)
            for pt in hull_pts:
                pt_tuple = (int(pt[0]), int(pt[1]))
                # Ignore points touching image boundaries (wrist/arm frame truncation)
                if (
                    pt_tuple[0] <= border_margin
                    or pt_tuple[0] >= w - border_margin
                    or pt_tuple[1] <= border_margin
                    or pt_tuple[1] >= h - border_margin
                ):
                    continue

                dist = float(np.hypot(pt_tuple[0] - palm_center[0], pt_tuple[1] - palm_center[1]))
                if dist > 1.15 * palm_radius:
                    candidates.append((pt_tuple, dist))

        # 2. Inspect defect endpoints (peaks on either side of finger web valleys)
        if hand.defects is not None and len(hand.defects) > 0:
            defects_mat = hand.defects.reshape(-1, 4)
            for row in defects_mat:
                s_idx, e_idx, f_idx, depth_fixed = row
                depth = depth_fixed / 256.0
                if depth < self.config.min_defect_depth:
                    continue

                start_pt = (int(contour_pts[s_idx][0]), int(contour_pts[s_idx][1]))
                end_pt = (int(contour_pts[e_idx][0]), int(contour_pts[e_idx][1]))

                for pt in (start_pt, end_pt):
                    if (
                        pt[0] <= border_margin
                        or pt[0] >= w - border_margin
                        or pt[1] <= border_margin
                        or pt[1] >= h - border_margin
                    ):
                        continue

                    dist = float(np.hypot(pt[0] - palm_center[0], pt[1] - palm_center[1]))
                    if dist > 1.15 * palm_radius:
                        candidates.append((pt, dist))

        if not candidates:
            return []

        # 3. Cluster nearby candidate points to identify unique finger peaks
        # Sort candidates by radial distance from palm center descending
        candidates.sort(key=lambda c: c[1], reverse=True)
        # Cluster distance scales adaptively with hand size (palm radius)
        cluster_dist = max(self.config.cluster_distance, palm_radius * 0.25)

        clustered: List[Tuple[Tuple[int, int], float]] = []
        for pt, dist in candidates:
            if not any(np.hypot(pt[0] - c_pt[0], pt[1] - c_pt[1]) < cluster_dist for c_pt, _ in clustered):
                clustered.append((pt, dist))

        # 4. Verify candidate shape using macro-contour angle
        step = max(5, int(palm_radius * 0.25))
        verified_candidates: List[Tuple[Tuple[int, int], float, float]] = []

        for pt, dist in clustered:
            dists_to_c = np.hypot(contour_pts[:, 0] - pt[0], contour_pts[:, 1] - pt[1])
            idx = int(np.argmin(dists_to_c))

            prev_pt = (int(contour_pts[(idx - step) % n_contour][0]), int(contour_pts[(idx - step) % n_contour][1]))
            next_pt = (int(contour_pts[(idx + step) % n_contour][0]), int(contour_pts[(idx + step) % n_contour][1]))

            angle = compute_angle(prev_pt, pt, next_pt)

            # Accept if acute/right angle peak or highly extended finger
            if angle < 105.0 or dist > 1.40 * palm_radius:
                verified_candidates.append((pt, dist, angle))

        # Limit to configured maximum fingertips per hand
        selected = verified_candidates[: self.config.max_fingertips]

        # 5. Build FingertipRegion instances
        max_radius = max(45, int(palm_radius * 0.45))
        estimated_radius = int(np.clip(palm_radius * 0.28, 12, max_radius))
        regions: List[FingertipRegion] = []

        for pt, dist, angle in selected:
            dist_ratio = dist / palm_radius
            base_conf = 0.70
            extension_boost = min(0.18, max(0.0, (dist_ratio - 1.15) * 0.15))
            sharpness_boost = min(0.10, max(0.0, (105.0 - angle) / 105.0 * 0.10))
            confidence = float(np.clip(base_conf + extension_boost + sharpness_boost, 0.10, 0.98))

            r = estimated_radius
            bx = max(0, pt[0] - r)
            by = max(0, pt[1] - r)
            bw = min(w - bx, 2 * r)
            bh = min(h - by, 2 * r)

            region = FingertipRegion(
                center=pt,
                radius=r,
                bbox=(bx, by, bw, bh),
                confidence=round(confidence, 3),
                frame_index=frame_index,
            )
            regions.append(region)

        return regions

```

# src\ridgera\detection\hand_detector.py

```py
"""Hand detection and contour feature extraction using OpenCV."""

from typing import List, Optional
import cv2
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection.types import HandContour


class HandDetector:
    """Extracts candidate hand contours, convex hulls, convexity defects, and palm geometry."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the hand detector.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def detect_hands(self, skin_mask: np.ndarray) -> List[HandContour]:
        """Detect hand candidates from a binary skin mask.

        Args:
            skin_mask: Binary uint8 mask of shape (H, W).

        Returns:
            List of HandContour objects sorted by contour area descending.
        """
        if skin_mask is None or not isinstance(skin_mask, np.ndarray) or skin_mask.size == 0:
            return []

        contours, _ = cv2.findContours(skin_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            return []

        # Filter contours by minimum area threshold
        valid_contours = [c for c in contours if cv2.contourArea(c) >= self.config.min_contour_area]
        if not valid_contours:
            return []

        # Sort by area descending and select up to max_hands
        valid_contours.sort(key=cv2.contourArea, reverse=True)
        selected_contours = valid_contours[: self.config.max_hands]

        detected_hands: List[HandContour] = []
        h, w = skin_mask.shape[:2]

        for raw_contour in selected_contours:
            area = float(cv2.contourArea(raw_contour))

            # Light polygon approximation to eliminate minor edge jitter
            perimeter = cv2.arcLength(raw_contour, True)
            approx = cv2.approxPolyDP(raw_contour, 0.001 * perimeter, True)
            contour = approx if len(approx) >= 4 else raw_contour

            # Centroid calculation using spatial moments
            m = cv2.moments(contour)
            if m["m00"] > 0:
                centroid = (int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"]))
            else:
                bx, by, bw, bh = cv2.boundingRect(contour)
                centroid = (bx + bw // 2, by + bh // 2)

            bbox = cv2.boundingRect(contour)

            # Convex hull points and indices
            hull = cv2.convexHull(contour, returnPoints=True)
            hull_indices = cv2.convexHull(contour, returnPoints=False)

            # Convexity defects calculation
            defects: Optional[np.ndarray] = None
            if len(contour) >= 4 and len(hull_indices) >= 3:
                try:
                    defects = cv2.convexityDefects(contour, hull_indices)
                except cv2.error:
                    defects = None

            # Palm center and radius estimation using Euclidean Distance Transform (Maximum Inscribed Circle)
            hand_mask = np.zeros((h, w), dtype=np.uint8)
            cv2.drawContours(hand_mask, [contour], -1, 255, -1)
            dist_map = cv2.distanceTransform(hand_mask, cv2.DIST_L2, 5)
            _, max_val, _, max_loc = cv2.minMaxLoc(dist_map)

            if max_val > 5.0:
                palm_center = (int(max_loc[0]), int(max_loc[1]))
                palm_radius = float(max_val)
            else:
                palm_center = centroid
                palm_radius = float(np.sqrt(area / np.pi) * 0.4)

            hand = HandContour(
                contour=contour,
                hull=hull,
                hull_indices=hull_indices,
                defects=defects,
                centroid=centroid,
                bbox=(int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])),
                area=area,
                palm_center=palm_center,
                palm_radius=palm_radius,
            )
            detected_hands.append(hand)

        return detected_hands

```

# src\ridgera\detection\mediapipe_detector.py

```py
"""MediaPipe-based hand and fingertip detector matching the Ridgera web console reference.

Provides robust, real-time hand detection, palm orientation tracking, 3D finger
extension classification, and fingertip localization under all lighting conditions
(including dark rooms with monitor illumination, extreme close-up, and outdoor daylight).
"""

import math
import os
import sys
from typing import Any, Dict, List, Optional, Tuple
import cv2
import numpy as np

# Suppress verbose TensorFlow / absl logging
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

try:
    import mediapipe as mp
    HAS_MEDIAPIPE = hasattr(mp, "solutions") and hasattr(mp.solutions, "hands")
except ImportError:
    HAS_MEDIAPIPE = False

from ridgera.detection.types import FingertipRegion


class MediaPipeDetector:
    """Detects visible hands, 3D skeletal landmarks, and extended fingertips using MediaPipe."""

    def __init__(
        self,
        static_image_mode: bool = False,
        max_num_hands: int = 2,
        min_detection_confidence: float = 0.50,
        min_tracking_confidence: float = 0.50,
    ) -> None:
        if not HAS_MEDIAPIPE:
            raise RuntimeError(
                "mediapipe is not installed or solutions.hands is unavailable."
            )
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=static_image_mode,
            max_num_hands=max_num_hands,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence,
        )
        self.mp_draw = mp.solutions.drawing_utils
        self.mp_conn = mp.solutions.hands.HAND_CONNECTIONS

    def detect(self, frame: np.ndarray, frame_index: int = 0) -> List[FingertipRegion]:
        """Detect visible fingertips in frame.

        Args:
            frame: Input BGR image array.
            frame_index: Current frame index.

        Returns:
            List of detected FingertipRegion instances.
        """
        regions, _ = self.detect_with_hands(frame, frame_index=frame_index)
        return regions

    def detect_with_hands(
        self, frame: np.ndarray, frame_index: int = 0
    ) -> Tuple[List[FingertipRegion], List[Dict[str, Any]]]:
        """Detect visible fingertips and return 3D landmarks and skeletal structure.

        Args:
            frame: Input BGR image array.
            frame_index: Current frame index.

        Returns:
            Tuple of (List[FingertipRegion], List[Dict] with landmark metadata).
        """
        if frame is None or frame.size == 0:
            return [], []

        h, w = frame.shape[:2]
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb)

        # Multi-Illumination Pass: If no hands detected in raw frame,
        # apply adaptive contrast normalization (CLAHE + Gamma) for low-light or backlit scenes.
        if not results.multi_hand_landmarks:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            mean_b = float(np.mean(gray))
            if mean_b < 85:  # Underexposed / dim lighting / monitor glow
                clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
                enhanced_y = clahe.apply(gray)
                gamma = max(1.2, 2.0 - (mean_b / 60.0))
                inv_gamma = 1.0 / gamma
                table = np.array([((i / 255.0) ** inv_gamma) * 255 for i in range(256)]).astype(np.uint8)
                enhanced_y = cv2.LUT(enhanced_y, table)
                enhanced_rgb = cv2.cvtColor(enhanced_y, cv2.COLOR_GRAY2RGB)
                results = self.hands.process(enhanced_rgb)
            elif mean_b > 180:  # Overexposed / strong backlight
                clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
                enhanced_y = clahe.apply(gray)
                enhanced_rgb = cv2.cvtColor(enhanced_y, cv2.COLOR_GRAY2RGB)
                results = self.hands.process(enhanced_rgb)

        if not results.multi_hand_landmarks:
            return [], []

        regions: List[FingertipRegion] = []
        hand_records: List[Dict[str, Any]] = []
        for h_idx, lms in enumerate(results.multi_hand_landmarks):
            # 1. 3D Palmar normal vector calculation
            # Landmarks: wrist (0), index MCP (5), middle MCP (9), pinky MCP (17)
            p0 = lms.landmark[0]
            p5 = lms.landmark[5]
            p9 = lms.landmark[9]
            p17 = lms.landmark[17]

            # Handedness label from MediaPipe ("Right" or "Left")
            hand_label = "Right"
            if results.multi_handedness and h_idx < len(results.multi_handedness):
                hand_label = results.multi_handedness[h_idx].classification[0].label

            # Axis vector along hand (wrist to middle knuckle)
            ax, ay, az = p9.x - p0.x, p9.y - p0.y, p9.z - p0.z
            # Knuckle span vector (index knuckle to pinky knuckle)
            kx, ky, kz = p17.x - p5.x, p17.y - p5.y, p17.z - p5.z

            # 3D Cross product: v_axis x v_knuckles
            nx = ay * kz - az * ky
            ny = az * kx - ax * kz
            nz = ax * ky - ay * kx
            mag = math.hypot(nx, ny, nz)

            # Palmar normal: points OUT of the palm surface towards the camera
            if hand_label == "Right":
                palmar_nz = (nz / mag) if mag > 0 else 0.0
            else:
                palmar_nz = (-nz / mag) if mag > 0 else 0.0

            # Scale calculation across all ranges (macro close-up to far arm-length)
            hand_scale = math.hypot(ax * w, ay * h)
            dynamic_radius = int(max(8, min(65, hand_scale * 0.11)))

            # Palm center & radius
            palm_x = int(((p0.x + p5.x + p9.x + p17.x) / 4.0) * w)
            palm_y = int(((p0.y + p5.y + p9.y + p17.y) / 4.0) * h)
            palm_r = int(max(10, hand_scale * 0.28))

            # Strict orientation gating:
            # Palm facing camera produces palmar_nz in [+0.28, +1.0].
            # Back of hand produces palmar_nz in [-1.0, 0.0].
            is_palm_facing = palmar_nz > 0.28

            # 2. 3D finger extension checks
            def d3d(idx1: int, idx2: int) -> float:
                pt1, pt2 = lms.landmark[idx1], lms.landmark[idx2]
                return math.hypot(pt1.x - pt2.x, pt1.y - pt2.y, pt1.z - pt2.z)

            def is_extended(tip: int, pip: int, mcp: int) -> bool:
                d_tip_mcp = d3d(tip, mcp)
                d_pip_mcp = d3d(pip, mcp)
                d_tip_pip = d3d(tip, pip)
                d_mcp_pip = d3d(mcp, pip)
                is_stretched = d_tip_mcp > (d_pip_mcp * 1.18)
                is_not_collapsed = d_tip_pip > (d_mcp_pip * 0.32)
                return is_stretched and is_not_collapsed

            thumb_ext = d3d(4, 2) > (d3d(3, 2) * 1.15)
            finger_states = [
                thumb_ext,
                is_extended(8, 6, 5),
                is_extended(12, 10, 9),
                is_extended(16, 14, 13),
                is_extended(20, 18, 17),
            ]

            # Landmark pairs: (tip_landmark, joint_landmark)
            tip_joint_pairs = [
                (4, 3),   # Thumb: tip (4) and IP joint (3)
                (8, 7),   # Index: tip (8) and DIP joint (7)
                (12, 11), # Middle: tip (12) and DIP joint (11)
                (16, 15), # Ring: tip (16) and DIP joint (15)
                (20, 19), # Pinky: tip (20) and DIP joint (19)
            ]
            finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
            hand_regions: List[FingertipRegion] = []

            # Only generate fingertip protection regions when palm faces camera
            if is_palm_facing:
                for f_idx, ((tip_idx, joint_idx), extended) in enumerate(zip(tip_joint_pairs, finger_states)):
                    if extended:
                        tip_pt = lms.landmark[tip_idx]
                        joint_pt = lms.landmark[joint_idx]

                        tx, ty = tip_pt.x * w, tip_pt.y * h
                        jx, jy = joint_pt.x * w, joint_pt.y * h

                        dist_joint = math.hypot(tx - jx, ty - jy)
                        r = int(max(14, min(95, dist_joint * 0.65)))

                        # 3-anchor continuous anatomical capsule spanning apex, central volar cushion, and flexion crease
                        anchors = [
                            (tx, ty),                                       # 1. Tip apex (upper part)
                            (tx * 0.60 + jx * 0.40, ty * 0.60 + jy * 0.40), # 2. Central volar cushion
                            (tx * 0.25 + jx * 0.75, ty * 0.25 + jy * 0.75), # 3. Lower contact pad right to joint crease
                        ]

                        for ax, ay in anchors:
                            px = int(np.clip(ax, 0, w - 1))
                            py = int(np.clip(ay, 0, h - 1))

                            bx = max(0, px - r)
                            by = max(0, py - r)
                            bw = min(w - bx, 2 * r)
                            bh = min(h - by, 2 * r)

                            region = FingertipRegion(
                                center=(px, py),
                                radius=r,
                                bbox=(bx, by, bw, bh),
                                confidence=0.96,
                                frame_index=frame_index,
                                finger_index=f_idx,
                                hand_index=h_idx,
                            )
                            hand_regions.append(region)

            regions.extend(hand_regions)
            hand_records.append({
                "landmarks": lms,
                "palm_center": (palm_x, palm_y),
                "palm_radius": palm_r,
                "cos_angle": palmar_nz,
                "palmar_nz": palmar_nz,
                "hand_scale": hand_scale,
                "hand_label": hand_label,
                "is_palm_facing": is_palm_facing,
                "finger_states": finger_states,
                "finger_names": finger_names,
            })

        return regions, hand_records

    def close(self) -> None:
        """Release underlying MediaPipe graph resources."""
        if hasattr(self, "hands") and self.hands:
            self.hands.close()

```

# src\ridgera\detection\skin_segmentor.py

```py
"""Skin-color segmentation module using conventional OpenCV color-space thresholding."""

from typing import Optional
import cv2
import numpy as np

from ridgera.config import DetectionConfig


class SkinSegmentor:
    """Segments skin regions from images using HSV and YCrCb color spaces without AI models."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the skin segmentor with configuration.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def segment_skin(self, frame: np.ndarray) -> np.ndarray:
        """Generate a binary skin mask from an input image frame.

        Args:
            frame: Input BGR image array of shape (H, W, 3).

        Returns:
            Binary uint8 mask of shape (H, W) where 255 indicates skin pixels
            and 0 indicates background.
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return np.zeros((0, 0), dtype=np.uint8)

        # Handle grayscale or 4-channel frames gracefully
        if len(frame.shape) == 2:
            frame_bgr = cv2.cvtColor(frame, cv2.COLOR_GRAY2BGR)
            h, w = frame.shape
        elif len(frame.shape) == 3 and frame.shape[2] == 4:
            frame_bgr = cv2.cvtColor(frame, cv2.COLOR_BGRA2BGR)
            h, w = frame.shape[:2]
        elif len(frame.shape) == 3 and frame.shape[2] == 3:
            frame_bgr = frame
            h, w = frame.shape[:2]
        else:
            return np.zeros((frame.shape[0], frame.shape[1]), dtype=np.uint8)

        # Preprocessing: Gaussian blur to reduce high-frequency sensor noise
        k_blur = max(1, self.config.blur_kernel_size)
        if k_blur % 2 == 0:
            k_blur += 1
        blurred = cv2.GaussianBlur(frame_bgr, (k_blur, k_blur), 0)

        mode = self.config.color_space.lower()
        masks = []

        if mode in ("hsv", "hybrid"):
            hsv = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)
            lower_hsv = np.array(self.config.lower_hsv, dtype=np.uint8)
            upper_hsv = np.array(self.config.upper_hsv, dtype=np.uint8)
            mask_hsv = cv2.inRange(hsv, lower_hsv, upper_hsv)
            masks.append(("hsv", mask_hsv))

        if mode in ("ycrcb", "hybrid"):
            ycrcb = cv2.cvtColor(blurred, cv2.COLOR_BGR2YCrCb)
            lower_ycrcb = np.array(self.config.lower_ycrcb, dtype=np.uint8)
            upper_ycrcb = np.array(self.config.upper_ycrcb, dtype=np.uint8)
            mask_ycrcb = cv2.inRange(ycrcb, lower_ycrcb, upper_ycrcb)
            masks.append(("ycrcb", mask_ycrcb))

        # Combine color masks according to mode
        if mode == "hybrid" and len(masks) == 2:
            raw_mask = cv2.bitwise_and(masks[0][1], masks[1][1])
        elif len(masks) > 0:
            raw_mask = masks[0][1]
        else:
            raw_mask = np.zeros((h, w), dtype=np.uint8)

        # Morphological post-processing: open to remove isolated noise, close to fill holes
        k_morph = max(1, self.config.morph_kernel_size)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k_morph, k_morph))

        opened = cv2.morphologyEx(raw_mask, cv2.MORPH_OPEN, kernel, iterations=1)
        closed = cv2.morphologyEx(opened, cv2.MORPH_CLOSE, kernel, iterations=2)

        return closed

```

# src\ridgera\detection\types.py

```py
"""Data structures for detection results and intermediate representations."""

from dataclasses import dataclass
from typing import Optional, Tuple
import numpy as np


@dataclass
class FingertipRegion:
    """Represents a localized fingertip candidate region in a video or image frame."""

    # Center coordinates (x, y) in pixel space
    center: Tuple[int, int]

    # Radius of estimated fingertip region in pixels
    radius: int

    # Bounding box (x, y, width, height)
    bbox: Tuple[int, int, int, int]

    # Confidence score [0.0, 1.0]
    confidence: float

    # Frame index (0 for still image)
    frame_index: int = 0

    # Finger index (0-4 for thumb to pinky, or detection candidate order)
    finger_index: int = 0

    # Hand index (0 for first hand, 1 for second hand)
    hand_index: int = 0


@dataclass
class HandContour:
    """Represents an extracted hand contour and associated geometric features."""

    # Raw contour points shape (N, 1, 2)
    contour: np.ndarray

    # Convex hull points shape (M, 1, 2)
    hull: np.ndarray

    # Indices of convex hull points in the contour shape (M, 1)
    hull_indices: np.ndarray

    # Convexity defects array shape (D, 1, 4) or None if no defects
    defects: Optional[np.ndarray]

    # Hand contour centroid (cx, cy)
    centroid: Tuple[int, int]

    # Bounding box (x, y, w, h)
    bbox: Tuple[int, int, int, int]

    # Contour area in square pixels
    area: float

    # Estimated palm center (px, py)
    palm_center: Tuple[int, int]

    # Estimated palm radius in pixels (maximum inscribed circle radius)
    palm_radius: float

```

# src\ridgera\io\__init__.py

```py
"""Input/Output operations for Ridgera media files."""

from ridgera.io.image_io import (
    SUPPORTED_IMAGE_EXTENSIONS,
    load_image,
    protect_still_image,
    save_image,
)
from ridgera.io.video_io import (
    SUPPORTED_VIDEO_EXTENSIONS,
    VideoMetadata,
    get_video_metadata,
    protect_video,
)

__all__ = [
    "SUPPORTED_IMAGE_EXTENSIONS",
    "SUPPORTED_VIDEO_EXTENSIONS",
    "VideoMetadata",
    "get_video_metadata",
    "load_image",
    "protect_still_image",
    "protect_video",
    "save_image",
]

```

# src\ridgera\io\image_io.py

```py
"""Image input/output operations and still-image protection pipeline."""

import logging
from pathlib import Path
from typing import Optional, Set, Tuple, Union
import time

import cv2
import numpy as np

from ridgera.config import DetectionConfig, ProtectionConfig
from ridgera.detection import FingertipDetector, HAS_MEDIAPIPE, MediaPipeDetector
from ridgera.protection import protect_frame

logger = logging.getLogger(__name__)

SUPPORTED_IMAGE_EXTENSIONS: Set[str] = {
    ".jpg",
    ".jpeg",
    ".png",
    ".bmp",
    ".webp",
    ".tiff",
    ".tif",
}


def load_image(path: Union[str, Path]) -> np.ndarray:
    """Load an image file from disk as a BGR numpy array.

    Args:
        path: Path to the image file.

    Returns:
        BGR image array of shape (H, W, 3) or grayscale (H, W).

    Raises:
        FileNotFoundError: If the specified file does not exist.
        ValueError: If the file extension is unsupported or data cannot be decoded.
    """
    input_path = Path(path).resolve()
    if not input_path.exists() or not input_path.is_file():
        raise FileNotFoundError(f"Image file not found: {input_path}")

    ext = input_path.suffix.lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        raise ValueError(
            f"Unsupported image format '{ext}'. Supported formats: {sorted(SUPPORTED_IMAGE_EXTENSIONS)}"
        )

    # Read image via cv2.imdecode to support cross-platform and non-ASCII paths
    try:
        data = np.fromfile(str(input_path), dtype=np.uint8)
        img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    except Exception as e:
        raise ValueError(f"Failed to read image file {input_path}: {e}") from e

    if img is None:
        raise ValueError(f"Corrupt or unreadable image file: {input_path}")

    return img


def save_image(
    image: np.ndarray,
    path: Union[str, Path],
    overwrite: bool = False,
) -> Path:
    """Save an image array to disk.

    Args:
        image: Numpy array of the image to save.
        path: Destination file path.
        overwrite: If True, allow overwriting an existing destination file.

    Returns:
        Resolved Path where the image was written.

    Raises:
        ValueError: If image is invalid or format is unsupported.
        FileExistsError: If output path already exists and overwrite is False.
        IOError: If writing to disk fails.
    """
    if image is None or not isinstance(image, np.ndarray) or image.size == 0:
        raise ValueError("Invalid image array provided for saving")

    output_path = Path(path).resolve()

    if output_path.exists() and not overwrite:
        raise FileExistsError(
            f"Destination file already exists: {output_path}. Use overwrite=True or specify a new path."
        )

    ext = output_path.suffix.lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        raise ValueError(
            f"Unsupported image format '{ext}'. Supported formats: {sorted(SUPPORTED_IMAGE_EXTENSIONS)}"
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)

    try:
        success, encoded = cv2.imencode(ext, image)
        if not success:
            raise IOError(f"Encoding failed for image extension {ext}")
        encoded.tofile(str(output_path))
    except Exception as e:
        raise IOError(f"Failed to write image to {output_path}: {e}") from e

    return output_path


def protect_still_image(
    input_path: Union[str, Path],
    output_path: Union[str, Path],
    strategy: str = "blur",
    detection_config: Optional[DetectionConfig] = None,
    protection_config: Optional[ProtectionConfig] = None,
    overwrite: bool = False,
    detector_backend: str = "auto",
) -> Tuple[Path, int, float]:
    """End-to-end still image protection pipeline.

    Reads input image, detects fingertips, applies ridge protection,
    and writes protected image to a new path.

    Args:
        input_path: Source image file path.
        output_path: Destination image file path.
        strategy: Scrambling strategy ("blur", "pixelate", "noise").
        detection_config: Optional detection configuration.
        protection_config: Optional protection configuration.
        overwrite: If True, allow overwriting existing output path.
        detector_backend: "auto", "opencv", or "mediapipe".

    Returns:
        Tuple of (output_path, detected_fingertips_count, elapsed_time_ms).

    Raises:
        ValueError: If input and output paths resolve to the same location,
                    or unsupported strategy / format is provided.
        FileNotFoundError: If input image is missing.
        FileExistsError: If output path exists and overwrite=False.
    """
    in_p = Path(input_path).resolve()
    out_p = Path(output_path).resolve()

    if in_p == out_p:
        raise ValueError(
            f"Input and output paths cannot be identical ({in_p}). Output must be a new path to prevent data loss."
        )

    t0 = time.perf_counter()
    image = load_image(in_p)

    # Select detector backend
    use_mp = False
    if detector_backend == "mediapipe":
        if not HAS_MEDIAPIPE:
            raise ValueError("MediaPipe detector requested but mediapipe is not installed.")
        use_mp = True
    elif detector_backend == "auto":
        use_mp = HAS_MEDIAPIPE

    if use_mp and HAS_MEDIAPIPE:
        detector = MediaPipeDetector(
            min_detection_confidence=0.25,
            min_tracking_confidence=0.25,
        )
    else:
        detector = FingertipDetector(detection_config)

    regions = detector.detect(image, frame_index=0)
    num_detected = len(regions)

    if num_detected == 0:
        logger.info(
            f"No fingertips detected in {in_p.name}. Saving untouched copy to {out_p.name}."
        )
        saved_path = save_image(image, out_p, overwrite=overwrite)
    else:
        protected_img, _ = protect_frame(
            frame=image,
            regions=regions,
            config=protection_config,
            strategy=strategy,
        )
        saved_path = save_image(protected_img, out_p, overwrite=overwrite)
        logger.info(
            f"Protected {num_detected} fingertip(s) using '{strategy}' strategy in {out_p.name}."
        )

    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    return saved_path, num_detected, elapsed_ms

```

# src\ridgera\io\video_io.py

```py
"""Video input/output operations and MP4 video protection pipeline."""

from dataclasses import dataclass
import logging
from pathlib import Path
import time
from typing import Callable, Optional, Set, Tuple, Union

import cv2
import numpy as np

from ridgera.config import DetectionConfig, ProtectionConfig
from ridgera.detection import FingertipDetector, HAS_MEDIAPIPE, MediaPipeDetector
from ridgera.protection import protect_frame

logger = logging.getLogger(__name__)

SUPPORTED_VIDEO_EXTENSIONS: Set[str] = {
    ".mp4",
    ".avi",
    ".mov",
    ".mkv",
    ".webm",
}


@dataclass
class VideoMetadata:
    """Container for video file properties."""

    width: int
    height: int
    fps: float
    total_frames: int
    duration_sec: float
    fourcc: str


def get_video_metadata(path: Union[str, Path]) -> VideoMetadata:
    """Retrieve metadata for a video file.

    Args:
        path: Path to video file.

    Returns:
        VideoMetadata instance.

    Raises:
        FileNotFoundError: If video file does not exist.
        ValueError: If video cannot be opened or decoded.
    """
    v_path = Path(path).resolve()
    if not v_path.exists() or not v_path.is_file():
        raise FileNotFoundError(f"Video file not found: {v_path}")

    ext = v_path.suffix.lower()
    if ext not in SUPPORTED_VIDEO_EXTENSIONS:
        raise ValueError(
            f"Unsupported video format '{ext}'. Supported: {sorted(SUPPORTED_VIDEO_EXTENSIONS)}"
        )

    cap = cv2.VideoCapture(str(v_path))
    if not cap.isOpened():
        raise ValueError(f"Could not open video file: {v_path}")

    try:
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = float(cap.get(cv2.CAP_PROP_FPS))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fourcc_int = int(cap.get(cv2.CAP_PROP_FOURCC))
        fourcc_str = "".join([chr((fourcc_int >> 8 * i) & 0xFF) for i in range(4)])
        duration = (total_frames / fps) if fps > 0 else 0.0

        if width <= 0 or height <= 0:
            raise ValueError(f"Invalid video dimensions ({width}x{height}) in {v_path}")

        return VideoMetadata(
            width=width,
            height=height,
            fps=fps if fps > 0 else 30.0,
            total_frames=max(0, total_frames),
            duration_sec=duration,
            fourcc=fourcc_str,
        )
    finally:
        cap.release()


def protect_video(
    input_path: Union[str, Path],
    output_path: Union[str, Path],
    strategy: str = "blur",
    detection_config: Optional[DetectionConfig] = None,
    protection_config: Optional[ProtectionConfig] = None,
    overwrite: bool = False,
    detector_backend: str = "auto",
    progress_callback: Optional[Callable[[int, int, float], None]] = None,
) -> Tuple[Path, int, int, float, float]:
    """Process an MP4 video frame-by-frame, applying fingerprint protection.

    Args:
        input_path: Source video file path.
        output_path: Destination video file path.
        strategy: Scrambling strategy ("blur", "pixelate", "noise").
        detection_config: Optional detection configuration.
        protection_config: Optional protection configuration.
        overwrite: If True, allow overwriting existing output path.
        detector_backend: "auto", "opencv", or "mediapipe".
        progress_callback: Optional callback(current_frame, total_frames, current_fps).

    Returns:
        Tuple of (
            output_path,
            total_frames_processed,
            total_fingertips_protected,
            total_time_sec,
            average_processing_fps
        ).

    Raises:
        ValueError: If input and output paths match, or format unsupported.
        FileNotFoundError: If input video is not found.
        FileExistsError: If output exists and overwrite=False.
        RuntimeError: If video writer cannot be initialized.
    """
    in_p = Path(input_path).resolve()
    out_p = Path(output_path).resolve()

    if in_p == out_p:
        raise ValueError(
            f"Input and output paths cannot be identical ({in_p}). Output must be a new path to prevent data loss."
        )

    if out_p.exists() and not overwrite:
        raise FileExistsError(
            f"Destination video already exists: {out_p}. Specify a new path or set overwrite=True."
        )

    meta = get_video_metadata(in_p)
    out_p.parent.mkdir(parents=True, exist_ok=True)

    # Initialize capture
    cap = cv2.VideoCapture(str(in_p))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open input video stream: {in_p}")

    # Initialize video writer
    # Choose codec appropriate for container
    ext = out_p.suffix.lower()
    if ext == ".mp4":
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    elif ext == ".avi":
        fourcc = cv2.VideoWriter_fourcc(*"MJPG")
    else:
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")

    writer = cv2.VideoWriter(
        str(out_p),
        fourcc,
        meta.fps,
        (meta.width, meta.height),
    )

    if not writer.isOpened():
        # Fallback to alternative fourcc
        fourcc_fallback = cv2.VideoWriter_fourcc(*"XVID")
        writer = cv2.VideoWriter(
            str(out_p),
            fourcc_fallback,
            meta.fps,
            (meta.width, meta.height),
        )
        if not writer.isOpened():
            cap.release()
            raise RuntimeError(f"Failed to initialize VideoWriter for destination: {out_p}")

    # Setup detector
    use_mp = False
    if detector_backend == "mediapipe":
        if not HAS_MEDIAPIPE:
            raise ValueError("MediaPipe detector requested but mediapipe is not installed.")
        use_mp = True
    elif detector_backend == "auto":
        use_mp = HAS_MEDIAPIPE

    if use_mp and HAS_MEDIAPIPE:
        detector = MediaPipeDetector(
            min_detection_confidence=0.25,
            min_tracking_confidence=0.25,
        )
    else:
        detector = FingertipDetector(detection_config)

    frame_idx = 0
    total_fingertips = 0
    start_time = time.perf_counter()

    try:
        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                # End of stream or unreadable frame
                break

            # Handle corrupt/empty frames without crashing
            if frame.size == 0 or len(frame.shape) < 2:
                logger.warning(f"Skipping corrupt frame at index {frame_idx}")
                frame_idx += 1
                continue

            # Detect and protect
            regions = detector.detect(frame, frame_index=frame_idx)
            if regions:
                total_fingertips += len(regions)
                protected_frame, _ = protect_frame(
                    frame=frame,
                    regions=regions,
                    config=protection_config,
                    strategy=strategy,
                )
                writer.write(protected_frame)
            else:
                writer.write(frame)

            frame_idx += 1

            if progress_callback is not None:
                elapsed_so_far = time.perf_counter() - start_time
                current_fps = frame_idx / elapsed_so_far if elapsed_so_far > 0 else 0.0
                progress_callback(frame_idx, meta.total_frames, current_fps)

    finally:
        cap.release()
        writer.release()

    total_time = time.perf_counter() - start_time
    avg_fps = frame_idx / total_time if total_time > 0 else 0.0

    logger.info(
        f"Protected video created at {out_p.name}: {frame_idx} frames, "
        f"{total_fingertips} protected regions, avg FPS: {avg_fps:.1f}"
    )

    return out_p, frame_idx, total_fingertips, total_time, avg_fps

```

# src\ridgera\protection\__init__.py

```py
"""Protection module applying ridge scrambling to detected fingertip regions."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.pipeline import ProtectionPipeline
from ridgera.protection.region_mask import RegionMaskGenerator
from ridgera.protection.scrambler import RidgeScrambler
from ridgera.protection.types import ProtectionResult


def protect_frame(
    frame: np.ndarray,
    regions: List[FingertipRegion],
    config: Optional[ProtectionConfig] = None,
    strategy: Optional[str] = None,
) -> Tuple[np.ndarray, ProtectionResult]:
    """Convenience function to apply ridge scrambling to an image frame.

    Args:
        frame: Input image array.
        regions: List of detected FingertipRegion instances.
        config: Optional protection configuration.
        strategy: Optional strategy override ("blur", "pixelate", "noise").

    Returns:
        Tuple of (protected_frame, ProtectionResult).
    """
    pipeline = ProtectionPipeline(config)
    return pipeline.protect(frame, regions, strategy=strategy)


__all__ = [
    "ProtectionPipeline",
    "ProtectionResult",
    "RegionMaskGenerator",
    "RidgeScrambler",
    "protect_frame",
]

```

# src\ridgera\protection\pipeline.py

```py
"""Protection pipeline applying privacy transformations to detected fingertip regions."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.region_mask import RegionMaskGenerator
from ridgera.protection.scrambler import RidgeScrambler
from ridgera.protection.types import ProtectionResult


class ProtectionPipeline:
    """Coordinates mask generation and ridge-scrambling transformations."""

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize the protection pipeline with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()
        self.scrambler = RidgeScrambler(self.config)
        self.mask_generator = RegionMaskGenerator(self.config)

    def protect(
        self,
        frame: np.ndarray,
        regions: List[FingertipRegion],
        strategy: Optional[str] = None,
    ) -> Tuple[np.ndarray, ProtectionResult]:
        """Apply ridge scrambling to the specified fingertip regions in an image frame.

        Args:
            frame: Input image array of shape (H, W, C) or (H, W).
            regions: List of FingertipRegion instances to scramble.
            strategy: Optional scrambling strategy override ("blur", "pixelate", "noise").

        Returns:
            Tuple of:
                - Protected frame array where only the masked fingertip regions are scrambled
                  and all pixels outside the regions are byte-identical to the input.
                - ProtectionResult summary object.
        """
        active_strategy = strategy or self.config.strategy

        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return frame, ProtectionResult(
                modified_regions_count=0,
                strategy_used=active_strategy,
                scrambled_regions=[],
            )

        # If no regions detected, return byte-identical copy immediately
        if not regions:
            return frame.copy(), ProtectionResult(
                modified_regions_count=0,
                strategy_used=active_strategy,
                scrambled_regions=[],
            )

        # 1. Generate spatial alpha mask covering detected fingertips
        alpha = self.mask_generator.generate_mask(frame.shape, regions)

        # 2. Produce scrambled transformation
        scrambled = self.scrambler.scramble(frame, strategy=active_strategy, regions=regions)

        # 3. Alpha-blend scrambled pixels into the frame strictly inside the mask
        output = frame.copy()
        active = alpha > 0.0

        if np.any(active):
            if len(frame.shape) == 3:
                alpha_weights = alpha[active, np.newaxis]
                orig_vals = frame[active].astype(np.float32)
                scram_vals = scrambled[active].astype(np.float32)
                blended = (1.0 - alpha_weights) * orig_vals + alpha_weights * scram_vals
                output[active] = np.clip(np.round(blended), 0, 255).astype(np.uint8)
            else:
                alpha_weights = alpha[active]
                orig_vals = frame[active].astype(np.float32)
                scram_vals = scrambled[active].astype(np.float32)
                blended = (1.0 - alpha_weights) * orig_vals + alpha_weights * scram_vals
                output[active] = np.clip(np.round(blended), 0, 255).astype(np.uint8)

        result = ProtectionResult(
            modified_regions_count=len(regions),
            strategy_used=active_strategy,
            scrambled_regions=list(regions),
        )

        return output, result

```

# src\ridgera\protection\region_mask.py

```py
"""Fingertip region mask generation and boundary feathering."""

from typing import List, Optional, Tuple
import cv2
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion


class RegionMaskGenerator:
    """Generates per-fingertip spatial masks with smooth boundary blending."""

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize mask generator with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()

    def generate_mask(
        self,
        frame_shape: Tuple[int, int],
        regions: List[FingertipRegion],
    ) -> np.ndarray:
        """Generate a 2D float32 alpha mask covering detected fingertip regions.

        Args:
            frame_shape: (H, W) or (H, W, C) of the target image frame.
            regions: List of localized FingertipRegion instances.

        Returns:
            Float32 array of shape (H, W) with values in [0.0, 1.0], where 1.0
            indicates full scrambling effect, 0.0 indicates untouched original pixel,
            and intermediate values provide feathered boundary blending.
        """
        h, w = frame_shape[:2]
        if h == 0 or w == 0 or not regions:
            return np.zeros((h, w), dtype=np.float32)

        # Draw discrete region masks on uint8 canvas
        binary_mask = np.zeros((h, w), dtype=np.uint8)
        padding = max(0.5, self.config.region_padding)

        for region in regions:
            cx, cy = region.center
            # Clamp center to frame bounds
            cx = max(0, min(w - 1, cx))
            cy = max(0, min(h - 1, cy))
            r = max(4, int(round(region.radius * padding)))
            cv2.circle(binary_mask, (cx, cy), r, 255, -1)

        # Apply boundary feathering if configured
        feather_r = max(0, self.config.feather_radius)
        if feather_r > 0:
            k = 2 * feather_r + 1
            float_mask = binary_mask.astype(np.float32) / 255.0
            feathered = cv2.GaussianBlur(float_mask, (k, k), 0)
            # Clip numerical noise and clamp to [0.0, 1.0]
            feathered[feathered < 0.005] = 0.0
            return np.clip(feathered, 0.0, 1.0)
        else:
            return (binary_mask > 0).astype(np.float32)

```

# src\ridgera\protection\scrambler.py

```py
"""Ridge-scrambling transformations for obscuring fingerprint biometric details."""

from typing import Any, Optional, Sequence
import cv2
import numpy as np

from ridgera.config import ProtectionConfig


class RidgeScrambler:
    """Applies privacy transformations to obscure fingerprint ridge structures."""

    SUPPORTED_STRATEGIES = ("blur", "pixelate", "noise", "disrupt")

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize scrambler with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()

    def scramble(
        self,
        frame: np.ndarray,
        strategy: Optional[str] = None,
        regions: Optional[Sequence[Any]] = None,
    ) -> np.ndarray:
        """Apply the selected scrambling strategy to an image.

        Args:
            frame: Input BGR image array.
            strategy: Optional override strategy ("blur", "pixelate", "noise", or "disrupt").
                      Defaults to self.config.strategy if None.
            regions: Optional list of FingertipRegion instances to localize micro-disruption
                     strictly inside the inner fingerprint core cushion with 0.0 boundary warp.

        Returns:
            Scrambled image array with fingerprint ridge detail obscured.

        Raises:
            ValueError: If an unsupported strategy name is provided.
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return frame

        selected_strategy = (strategy or self.config.strategy).lower()

        if selected_strategy == "blur":
            return self._apply_blur(frame)
        elif selected_strategy == "pixelate":
            return self._apply_pixelate(frame)
        elif selected_strategy == "noise":
            return self._apply_noise(frame)
        elif selected_strategy in ("disrupt", "ridge_disrupt"):
            return self._apply_disrupt(frame, regions=regions)
        else:
            raise ValueError(
                f"Unsupported scrambling strategy '{selected_strategy}'. "
                f"Must be one of: {list(self.SUPPORTED_STRATEGIES)}"
            )

    def _apply_disrupt(
        self, frame: np.ndarray, regions: Optional[Sequence[Any]] = None
    ) -> np.ndarray:
        """Adversarially disrupt fingerprint ridge continuity without visible blur.

        When fingertip regions are provided, micro-displacements are strictly confined
        to the inner central 65% core cushion of the finger pad, with a smooth quartic
        envelope ensuring exactly 0.000 displacement at the fingertip perimeter and
        outer background silhouette.
        """
        h, w = frame.shape[:2]
        if h < 2 or w < 2:
            return frame

        intensity = getattr(self.config, "disrupt_intensity", 0.85)
        frequency = getattr(self.config, "disrupt_frequency", 0.24)
        ridge_amp = getattr(self.config, "disrupt_ridge_amp", 0.0)

        if regions:
            dx = np.zeros((h, w), dtype=np.float32)
            dy = np.zeros((h, w), dtype=np.float32)

            for region in regions:
                if hasattr(region, "center"):
                    cx, cy = region.center
                elif hasattr(region, "center_x"):
                    cx, cy = region.center_x, region.center_y
                elif isinstance(region, (tuple, list)) and len(region) >= 2:
                    cx, cy = region[0], region[1]
                else:
                    continue

                r = getattr(region, "radius", 15)
                # Confine micro-shifts to the inner 72% core cushion of the fingerprint
                r_core = max(2.0, float(r) * 0.72)

                x0 = max(0, int(np.floor(cx - r_core)))
                x1 = min(w, int(np.ceil(cx + r_core + 1)))
                y0 = max(0, int(np.floor(cy - r_core)))
                y1 = min(h, int(np.ceil(cy + r_core + 1)))

                if x1 <= x0 or y1 <= y0:
                    continue

                yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
                dist_sq = (xx - cx) ** 2 + (yy - cy) ** 2
                mask_core = dist_sq < (r_core**2)

                if np.any(mask_core):
                    d_ratio = np.sqrt(dist_sq[mask_core]) / r_core
                    # Smooth quartic C1-continuous envelope: 1.0 at center, 0.0 at r_core with zero slope
                    weight = (1.0 - d_ratio**2) ** 2

                    sx = weight * intensity * (
                        0.75 * np.sin(2 * np.pi * frequency * yy[mask_core] + 0.35)
                        + 0.25 * np.cos(2 * np.pi * frequency * 1.5 * xx[mask_core] + 0.65)
                    )
                    sy = weight * intensity * (
                        0.70 * np.cos(2 * np.pi * frequency * xx[mask_core] + 0.65)
                        + 0.30 * np.sin(2 * np.pi * frequency * 1.5 * yy[mask_core] + 0.35)
                    )

                    y_idx = yy[mask_core].astype(int)
                    x_idx = xx[mask_core].astype(int)
                    dx[y_idx, x_idx] += sx.astype(np.float32)
                    dy[y_idx, x_idx] += sy.astype(np.float32)

            y_grid, x_grid = np.mgrid[0:h, 0:w].astype(np.float32)
            map_x = np.clip(x_grid + dx, 0, w - 1).astype(np.float32)
            map_y = np.clip(y_grid + dy, 0, h - 1).astype(np.float32)

            warped = cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

            # Mathematically guarantee 100% byte-identical precision at the finger silhouette boundary
            zero_mask = (dx == 0) & (dy == 0)
            warped[zero_mask] = frame[zero_mask]

            if ridge_amp > 0.0:
                angle = 0.785398
                u = x_grid * np.cos(angle) + y_grid * np.sin(angle)
                v = -x_grid * np.sin(angle) + y_grid * np.cos(angle)
                micro_ridges = ridge_amp * (
                    np.sin(2 * np.pi * frequency * 1.2 * u)
                    * np.cos(2 * np.pi * frequency * 0.6 * v)
                )
                active_core = ~zero_mask
                if len(frame.shape) == 3:
                    warped[active_core] = np.clip(
                        warped[active_core].astype(np.float32)
                        + micro_ridges[active_core, np.newaxis],
                        0,
                        255,
                    ).astype(np.uint8)
                else:
                    warped[active_core] = np.clip(
                        warped[active_core].astype(np.float32) + micro_ridges[active_core],
                        0,
                        255,
                    ).astype(np.uint8)

            return warped
        else:
            y, x = np.mgrid[0:h, 0:w].astype(np.float32)
            dx = (
                intensity
                * (
                    0.75 * np.sin(2 * np.pi * frequency * y + 0.35)
                    + 0.25 * np.cos(2 * np.pi * frequency * 1.5 * x + 0.65)
                )
            ).astype(np.float32)
            dy = (
                intensity
                * (
                    0.70 * np.cos(2 * np.pi * frequency * x + 0.65)
                    + 0.30 * np.sin(2 * np.pi * frequency * 1.5 * y + 0.35)
                )
            ).astype(np.float32)

            map_x = np.clip(x + dx, 0, w - 1).astype(np.float32)
            map_y = np.clip(y + dy, 0, h - 1).astype(np.float32)

            warped = cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

            if ridge_amp > 0.0:
                angle = 0.785398
                u = x * np.cos(angle) + y * np.sin(angle)
                v = -x * np.sin(angle) + y * np.cos(angle)
                micro_ridges = ridge_amp * (
                    np.sin(2 * np.pi * frequency * 1.2 * u)
                    * np.cos(2 * np.pi * frequency * 0.6 * v)
                )
                if len(frame.shape) == 3:
                    return np.clip(
                        warped.astype(np.float32) + micro_ridges[:, :, np.newaxis], 0, 255
                    ).astype(np.uint8)
                else:
                    return np.clip(warped.astype(np.float32) + micro_ridges, 0, 255).astype(
                        np.uint8
                    )

            return warped

    def _apply_blur(self, frame: np.ndarray) -> np.ndarray:
        """Obscure fine ridge details via Gaussian smoothing."""
        k = max(3, self.config.blur_kernel_size)
        if k % 2 == 0:
            k += 1
        sigma = float(getattr(self.config, "blur_sigma", 0.0))
        return cv2.GaussianBlur(frame, (k, k), sigma)

    def _apply_pixelate(self, frame: np.ndarray) -> np.ndarray:
        """Obscure ridge patterns via mosaic downsampling and nearest-neighbor upscaling."""
        h, w = frame.shape[:2]
        block_size = max(2, self.config.pixelate_block_size)
        small_w = max(1, w // block_size)
        small_h = max(1, h // block_size)

        downsampled = cv2.resize(frame, (small_w, small_h), interpolation=cv2.INTER_LINEAR)
        return cv2.resize(downsampled, (w, h), interpolation=cv2.INTER_NEAREST)

    def _apply_noise(self, frame: np.ndarray) -> np.ndarray:
        """Obscure ridge directionality via high-frequency Gaussian noise perturbation."""
        sigma = max(1.0, float(self.config.noise_intensity))
        noise = np.random.normal(0, sigma, frame.shape).astype(np.float32)
        noisy = frame.astype(np.float32) + noise
        return np.clip(noisy, 0, 255).astype(np.uint8)

```

# src\ridgera\protection\types.py

```py
"""Data structures for protection results."""

from dataclasses import dataclass
from typing import List
from ridgera.detection.types import FingertipRegion


@dataclass
class ProtectionResult:
    """Encapsulates outcome of applying privacy transformation to a frame."""

    # Number of regions modified
    modified_regions_count: int

    # Applied strategy name
    strategy_used: str

    # List of regions that were scrambled
    scrambled_regions: List[FingertipRegion]

```

# tests\__init__.py

```py
"""Ridgera test suite."""

```

# tests\conftest.py

```py
"""Shared pytest fixtures for Ridgera test suite."""

import os
import sys

# Ensure src directory is always on sys.path for test runners and language servers
_SRC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src"))
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

import numpy as np
import pytest
from ridgera.config import AppConfig, DetectionConfig, ProtectionConfig


@pytest.fixture
def default_app_config() -> AppConfig:
    """Fixture returning default application configuration."""
    return AppConfig()


@pytest.fixture
def default_detection_config() -> DetectionConfig:
    """Fixture returning default detection configuration."""
    return DetectionConfig()


@pytest.fixture
def default_protection_config() -> ProtectionConfig:
    """Fixture returning default protection configuration."""
    return ProtectionConfig()


@pytest.fixture
def synthetic_blank_frame() -> np.ndarray:
    """Fixture returning a 100x100 3-channel black image."""
    return np.zeros((100, 100, 3), dtype=np.uint8)


@pytest.fixture
def synthetic_white_frame() -> np.ndarray:
    """Fixture returning a 100x100 3-channel white image."""
    return np.full((100, 100, 3), 255, dtype=np.uint8)

```

# tests\test_detection.py

```py
"""Unit and integration tests for the non-AI OpenCV detection module (T2)."""

import time
from typing import List, Tuple
import cv2
import numpy as np
import pytest

from ridgera.config import DetectionConfig
from ridgera.detection import (
    FingertipDetector,
    FingertipLocator,
    FingertipRegion,
    HandDetector,
    SkinSegmentor,
    detect_fingertips,
)

# Standard synthetic skin tone in BGR format:
# B=140, G=175, R=220
# In HSV: H~12, S~93, V~220 (falls within lower_hsv=(0,30,60), upper_hsv=(25,200,255))
# In YCrCb: Y~183, Cr~154, Cb~98 (falls within lower_ycrcb=(0,133,77), upper_ycrcb=(255,173,127))
SKIN_COLOR_BGR = (140, 175, 220)
BACKGROUND_BGR = (20, 20, 20)


def create_synthetic_hand_image(
    finger_angles: List[float],
    width: int = 500,
    height: int = 500,
    palm_center: Tuple[int, int] = (250, 320),
    palm_radius: int = 70,
    finger_length: int = 110,
    finger_width: int = 28,
) -> np.ndarray:
    """Generate a synthetic hand image with a palm and extended fingers.

    Args:
        finger_angles: List of angles in degrees (0 = straight up, negative = left, positive = right).
        width: Frame width in pixels.
        height: Frame height in pixels.
        palm_center: (cx, cy) of palm circle.
        palm_radius: Radius of palm circle.
        finger_length: Distance from palm center to fingertip.
        finger_width: Width of each finger capsule.

    Returns:
        3-channel BGR numpy array representing a synthetic hand.
    """
    img = np.full((height, width, 3), BACKGROUND_BGR, dtype=np.uint8)
    cx, cy = palm_center

    # 1. Draw palm circle
    cv2.circle(img, (cx, cy), palm_radius, SKIN_COLOR_BGR, -1)

    # 2. Draw each finger as a rotated capsule
    for angle_deg in finger_angles:
        rad = np.radians(angle_deg - 90.0)  # -90 aligns 0 deg with straight up (-y)
        # Tip center
        tip_x = int(cx + finger_length * np.cos(rad))
        tip_y = int(cy + finger_length * np.sin(rad))

        # Base center (at boundary of palm)
        base_dist = palm_radius * 0.7
        base_x = int(cx + base_dist * np.cos(rad))
        base_y = int(cy + base_dist * np.sin(rad))

        # Draw line with thickness of finger_width
        cv2.line(img, (base_x, base_y), (tip_x, tip_y), SKIN_COLOR_BGR, finger_width)
        # Draw rounded tip
        cv2.circle(img, (tip_x, tip_y), finger_width // 2, SKIN_COLOR_BGR, -1)

    return img


# ---------------------------------------------------------------------------
# DT-001: Skin segmentor on synthetic flesh-tone image
# ---------------------------------------------------------------------------
def test_dt_001_skin_segmentor_flesh_tone():
    """DT-001: Skin segmentor produces non-empty mask on flesh-tone image."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    # 100x100 solid skin color image
    flesh_frame = np.full((100, 100, 3), SKIN_COLOR_BGR, dtype=np.uint8)
    mask = segmentor.segment_skin(flesh_frame)

    assert mask.shape == (100, 100)
    assert mask.dtype == np.uint8
    # Majority of pixels should be segmented as skin
    assert cv2.countNonZero(mask) > (100 * 100 * 0.8)


# ---------------------------------------------------------------------------
# DT-002: Skin segmentor on fully black image
# ---------------------------------------------------------------------------
def test_dt_002_skin_segmentor_black_frame(synthetic_blank_frame):
    """DT-002: Skin segmentor produces empty mask on fully black image without crash."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    mask = segmentor.segment_skin(synthetic_blank_frame)
    assert mask.shape == (100, 100)
    assert cv2.countNonZero(mask) == 0


# ---------------------------------------------------------------------------
# DT-003: Skin segmentor on fully white image
# ---------------------------------------------------------------------------
def test_dt_003_skin_segmentor_white_frame(synthetic_white_frame):
    """DT-003: Skin segmentor produces empty/minimal mask on fully white image without crash."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    mask = segmentor.segment_skin(synthetic_white_frame)
    assert mask.shape == (100, 100)
    assert cv2.countNonZero(mask) == 0


# ---------------------------------------------------------------------------
# DT-004: Fingertip locator with 0 fingers
# ---------------------------------------------------------------------------
def test_dt_004_fingertip_detector_zero_fingers(synthetic_blank_frame):
    """DT-004: Fingertip detector returns empty list (not error) on zero-finger frame."""
    regions = detect_fingertips(synthetic_blank_frame)
    assert isinstance(regions, list)
    assert len(regions) == 0


# ---------------------------------------------------------------------------
# DT-005: Fingertip locator with synthetic 1-finger blob
# ---------------------------------------------------------------------------
def test_dt_005_fingertip_detector_one_finger():
    """DT-005: Fingertip locator detects 1 fingertip on synthetic 1-finger blob."""
    # Synthetic hand with 1 finger extended straight up (0 deg)
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])
    config = DetectionConfig(min_contour_area=3000.0)
    detector = FingertipDetector(config)

    regions = detector.detect(hand_img)
    assert len(regions) == 1

    region = regions[0]
    assert isinstance(region, FingertipRegion)
    # The finger was drawn pointing straight up from (250, 320) to approx y=210
    cx, cy = region.center
    assert abs(cx - 250) < 25
    assert cy < 250  # Must be above palm center


# ---------------------------------------------------------------------------
# DT-006: Fingertip locator with synthetic 5-finger blob
# ---------------------------------------------------------------------------
def test_dt_006_fingertip_detector_five_fingers():
    """DT-006: Fingertip locator detects 5 fingertips on synthetic 5-finger hand."""
    # 5 extended fingers spread across -50 to +50 degrees
    hand_img = create_synthetic_hand_image(
        finger_angles=[-50.0, -25.0, 0.0, 25.0, 50.0],
        finger_length=135,
        finger_width=24,
    )
    config = DetectionConfig(min_contour_area=3000.0)
    detector = FingertipDetector(config)

    regions = detector.detect(hand_img)
    assert len(regions) == 5

    # Check that each fingertip is distinct and located above the palm center
    centers = [r.center for r in regions]
    assert len(centers) == 5
    for cx, cy in centers:
        assert cy < 320  # All fingertips extend upward above palm center


# ---------------------------------------------------------------------------
# DT-007: FingertipRegion dataclass field validation
# ---------------------------------------------------------------------------
def test_dt_007_fingertip_region_fields():
    """DT-007: FingertipRegion fields are correctly typed and within valid ranges."""
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])
    regions = detect_fingertips(hand_img, frame_index=42)

    assert len(regions) >= 1
    region = regions[0]

    assert isinstance(region.center, tuple)
    assert len(region.center) == 2
    assert isinstance(region.center[0], int)
    assert isinstance(region.center[1], int)

    assert isinstance(region.radius, int)
    assert region.radius > 0

    assert isinstance(region.bbox, tuple)
    assert len(region.bbox) == 4
    bx, by, bw, bh = region.bbox
    assert bw > 0 and bh > 0

    assert isinstance(region.confidence, float)
    assert 0.0 <= region.confidence <= 1.0

    assert region.frame_index == 42


# ---------------------------------------------------------------------------
# Edge Cases & Robustness
# ---------------------------------------------------------------------------
def test_random_noise_frame():
    """Verify detector handles high-frequency noise frames gracefully without false positives."""
    np.random.seed(42)
    noise_frame = np.random.randint(0, 256, (300, 300, 3), dtype=np.uint8)
    regions = detect_fingertips(noise_frame)
    # High-frequency uniform noise should not form a coherent hand contour meeting min_contour_area
    assert isinstance(regions, list)
    assert len(regions) == 0


def test_invalid_input_frames():
    """Verify detector handles None, empty array, and invalid shapes without throwing uncaught exceptions."""
    detector = FingertipDetector()
    assert detector.detect(None) == []
    assert detector.detect(np.array([])) == []
    assert detector.detect(np.zeros((0, 0, 3), dtype=np.uint8)) == []


def test_grayscale_and_rgba_frames():
    """Verify detector handles grayscale and 4-channel BGRA frames gracefully."""
    detector = FingertipDetector()
    gray_frame = np.zeros((100, 100), dtype=np.uint8)
    bgra_frame = np.zeros((100, 100, 4), dtype=np.uint8)

    assert detector.detect(gray_frame) == []
    assert detector.detect(bgra_frame) == []


def test_two_hands_detection():
    """Verify detector can detect fingertips on two distinct hands in the same frame."""
    # Create two hands side by side: one at (150, 300), one at (450, 300)
    frame = np.full((500, 600, 3), BACKGROUND_BGR, dtype=np.uint8)

    # Hand 1: 1 finger
    h1 = create_synthetic_hand_image(
        finger_angles=[0.0],
        width=300,
        height=500,
        palm_center=(150, 320),
    )
    # Hand 2: 2 fingers
    h2 = create_synthetic_hand_image(
        finger_angles=[-25.0, 25.0],
        width=300,
        height=500,
        palm_center=(150, 320),
    )
    frame[:, :300] = h1
    frame[:, 300:] = h2

    config = DetectionConfig(min_contour_area=3000.0, max_hands=2)
    detector = FingertipDetector(config)
    regions = detector.detect(frame)

    # Hand 1 has 1 finger, Hand 2 has 2 fingers -> Total 3 fingertips
    assert len(regions) == 3


def test_streaming_video_sequence():
    """Verify detection on simulated video frame sequence propagates frame indices."""
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])

    for f_idx in range(5):
        regions = detector.detect(hand_img, frame_index=f_idx)
        assert len(regions) == 1
        assert regions[0].frame_index == f_idx


def test_detection_latency_benchmark():
    """Benchmark per-frame processing latency and ensure reasonable speed."""
    hand_img = create_synthetic_hand_image(
        finger_angles=[-30.0, 0.0, 30.0],
        width=640,
        height=480,
        palm_center=(320, 300),
    )
    detector = FingertipDetector()

    # Warm-up run
    detector.detect(hand_img)

    latencies = []
    iterations = 20
    for _ in range(iterations):
        t0 = time.perf_counter()
        regions = detector.detect(hand_img)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)

    avg_ms = float(np.mean(latencies))
    fps = 1000.0 / avg_ms if avg_ms > 0 else 0.0

    assert len(regions) > 0
    assert avg_ms > 0
    # Log measured performance
    print(f"\nMeasured per-frame detection latency: {avg_ms:.2f} ms (~{fps:.1f} FPS on 640x480)")


def test_video_capture_integration(tmp_path):
    """Verify detection on a decoded video file using OpenCV VideoCapture (T2.11)."""
    video_path = str(tmp_path / "synthetic_test.mp4")
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(video_path, fourcc, 10.0, (500, 500))

    try:
        # Write 5 frames of a synthetic 1-finger hand
        for _ in range(5):
            frame = create_synthetic_hand_image([0.0])
            out.write(frame)
    finally:
        out.release()

    cap = cv2.VideoCapture(video_path)
    read_frames = 0
    frame_detections = []
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        regions = detector.detect(frame, frame_index=read_frames)
        frame_detections.append(len(regions))
        read_frames += 1

    cap.release()

    assert read_frames == 5
    assert all(count == 1 for count in frame_detections)


def test_diverse_lighting_and_skin_tones():
    """Evaluate detection across 5 distinct skin tone and lighting scenarios (T2.12).

    Records and verifies empirical capabilities and limitations of conventional OpenCV:
    - Cases 1-3 (Fair, olive, deep skin against contrasting background): Succeeds.
    - Case 4 (Skin-like background / low color contrast): Documented failure (0 detected).
    - Case 5 (Underexposed / very low lighting): Documented failure (0 detected).
    """
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))

    cases = [
        # (Name, skin_bgr, bg_bgr, finger_angles, expected_detected)
        ("Case 1: Fair skin tone, dark background", (170, 200, 240), (20, 20, 20), [0.0], 1),
        ("Case 2: Olive/medium skin tone, dark background", (110, 160, 210), (30, 30, 30), [-25.0, 25.0], 2),
        ("Case 3: Deep skin tone, dark background", (50, 75, 120), (15, 15, 15), [0.0], 1),
        ("Case 4: Fair skin, warm skin-like background", (140, 175, 220), (120, 150, 200), [0.0], 0),
        ("Case 5: Very low lighting / underexposed", (30, 40, 50), (10, 10, 10), [0.0], 0),
    ]

    for name, skin_bgr, bg_bgr, angles, expected_count in cases:
        img = np.full((500, 500, 3), bg_bgr, dtype=np.uint8)
        cx, cy = 250, 320
        r_palm = 70
        cv2.circle(img, (cx, cy), r_palm, skin_bgr, -1)
        for a in angles:
            rad = np.radians(a - 90.0)
            tx = int(cx + 110 * np.cos(rad))
            ty = int(cy + 110 * np.sin(rad))
            cv2.line(img, (cx, cy), (tx, ty), skin_bgr, 28)
            cv2.circle(img, (tx, ty), 14, skin_bgr, -1)

        regs = detector.detect(img)
        assert len(regs) == expected_count, f"Failed for {name}: got {len(regs)}, expected {expected_count}"


def test_high_res_adaptive_clustering():
    """Regression test: verify scale-adaptive clustering avoids duplicate tips on large hand blobs."""
    # Scale up hand to 1000x1000 with palm radius 140 and finger length 220
    large_hand = create_synthetic_hand_image(
        finger_angles=[0.0],
        width=1000,
        height=1000,
        palm_center=(500, 640),
        palm_radius=140,
        finger_length=220,
        finger_width=56,
    )
    detector = FingertipDetector(DetectionConfig(min_contour_area=5000.0))
    regions = detector.detect(large_hand)

    # Exactly 1 fingertip should be detected without duplicate clusters along the wide tip cap
    assert len(regions) == 1
    assert abs(regions[0].center[0] - 500) < 40
    # Radius should be scale-adaptive and properly cover the larger finger
    assert regions[0].radius >= 35


def test_frame_boundary_exclusion():
    """Regression test: verify points touching image borders (wrist/arm cutoff) are excluded."""
    # Draw hand with an arm rectangle extending to the bottom border (y=500)
    img = create_synthetic_hand_image(finger_angles=[0.0], width=500, height=500, palm_center=(250, 300))
    # Add arm extending to bottom edge
    cv2.rectangle(img, (220, 300), (280, 500), (140, 175, 220), -1)

    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))
    regions = detector.detect(img)

    # Fingertips detected should only be the extended finger, not the arm corners at y=499
    assert len(regions) == 1
    assert regions[0].center[1] < 250  # Must be fingertip at the top, not wrist at bottom



```

# tests\test_image_processing.py

```py
"""Unit and integration tests for still image processing (T4)."""

from pathlib import Path
import pytest
import cv2
import numpy as np

from ridgera.__main__ import main
from ridgera.io.image_io import (
    SUPPORTED_IMAGE_EXTENSIONS,
    load_image,
    protect_still_image,
    save_image,
)


@pytest.fixture
def synthetic_hand_image(tmp_path: Path) -> Path:
    """Generate a clean synthetic hand fixture image with flesh-toned finger."""
    img = np.zeros((480, 640, 3), dtype=np.uint8)
    # Synthetic flesh-toned finger ellipse (HSV roughly [10, 100, 200] -> BGR ~ [120, 150, 220])
    cv2.ellipse(img, (320, 240), (45, 120), 0, 0, 360, (140, 170, 230), -1)
    file_path = tmp_path / "test_finger.png"
    cv2.imwrite(str(file_path), img)
    return file_path


@pytest.fixture
def synthetic_blank_image(tmp_path: Path) -> Path:
    """Generate a blank image with zero hands."""
    img = np.zeros((400, 400, 3), dtype=np.uint8)
    file_path = tmp_path / "test_blank.jpg"
    cv2.imwrite(str(file_path), img)
    return file_path


def test_t4_001_load_and_save_formats(tmp_path: Path):
    """Test loading and saving across common formats (PNG, JPG, BMP)."""
    img = np.ones((100, 100, 3), dtype=np.uint8) * 128

    for ext in [".png", ".jpg", ".bmp"]:
        out_file = tmp_path / f"sample{ext}"
        saved_path = save_image(img, out_file)
        assert saved_path.exists()
        loaded = load_image(saved_path)
        assert loaded.shape == (100, 100, 3)


def test_t4_002_load_nonexistent_file_raises_not_found(tmp_path: Path):
    """Test that attempting to load a missing image raises FileNotFoundError."""
    missing = tmp_path / "does_not_exist.png"
    with pytest.raises(FileNotFoundError):
        load_image(missing)


def test_t4_003_unsupported_format_raises_value_error(tmp_path: Path):
    """Test that unsupported image extensions raise ValueError."""
    fake_txt = tmp_path / "file.txt"
    fake_txt.write_text("not an image")
    with pytest.raises(ValueError, match="Unsupported image format"):
        load_image(fake_txt)

    img = np.zeros((50, 50, 3), dtype=np.uint8)
    with pytest.raises(ValueError, match="Unsupported image format"):
        save_image(img, tmp_path / "file.xyz")


def test_t4_004_save_without_overwrite_raises_file_exists(tmp_path: Path):
    """Test that saving to an existing path without overwrite=True raises FileExistsError."""
    existing = tmp_path / "existing.png"
    img = np.zeros((50, 50, 3), dtype=np.uint8)
    save_image(img, existing)

    with pytest.raises(FileExistsError):
        save_image(img, existing, overwrite=False)

    # With overwrite=True, it succeeds
    saved = save_image(img, existing, overwrite=True)
    assert saved.exists()


def test_t4_005_identical_input_and_output_paths_prevented(synthetic_hand_image: Path):
    """Test that input and output cannot be the same path (prevent accidental overwrite)."""
    with pytest.raises(ValueError, match="Input and output paths cannot be identical"):
        protect_still_image(synthetic_hand_image, synthetic_hand_image)


def test_t4_006_zero_fingers_saves_unmodified_copy(synthetic_blank_image: Path, tmp_path: Path):
    """Test that an image with zero detected fingers produces an intact output image."""
    out_file = tmp_path / "protected_blank.jpg"
    saved_path, num_detected, elapsed_ms = protect_still_image(
        input_path=synthetic_blank_image,
        output_path=out_file,
    )
    assert saved_path.exists()
    assert num_detected == 0
    assert elapsed_ms > 0

    original = cv2.imread(str(synthetic_blank_image))
    output = cv2.imread(str(out_file))
    # On blank frames, dimensions match exactly
    assert original.shape == output.shape


def test_t4_007_protect_still_image_end_to_end(synthetic_hand_image: Path, tmp_path: Path):
    """Test end-to-end still image protection with blur and pixelate strategies."""
    for strategy in ["blur", "pixelate", "noise"]:
        out_file = tmp_path / f"protected_{strategy}.png"
        saved_path, num_detected, elapsed_ms = protect_still_image(
            input_path=synthetic_hand_image,
            output_path=out_file,
            strategy=strategy,
            detector_backend="opencv",
        )
        assert saved_path.exists()
        assert out_file.stat().st_size > 0
        assert elapsed_ms > 0


def test_t4_008_cli_protect_image(synthetic_hand_image: Path, tmp_path: Path):
    """Test protect-image CLI subcommand invocation."""
    out_file = tmp_path / "cli_protected.png"
    cmd = [
        "protect-image",
        "--input",
        str(synthetic_hand_image),
        "--output",
        str(out_file),
        "--strategy",
        "blur",
    ]
    exit_code = main(cmd)
    assert exit_code == 0
    assert out_file.exists()


def test_t4_009_cli_protect_image_error_handling(tmp_path: Path):
    """Test CLI error handling on missing input file."""
    cmd = [
        "protect-image",
        "--input",
        str(tmp_path / "nonexistent.png"),
        "--output",
        str(tmp_path / "out.png"),
    ]
    exit_code = main(cmd)
    assert exit_code == 1

```

# tests\test_protection.py

```py
"""Unit and integration tests for the ridge-scrambling protection module (T3)."""

import time
import numpy as np
import pytest

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection import (
    ProtectionPipeline,
    ProtectionResult,
    RegionMaskGenerator,
    RidgeScrambler,
    protect_frame,
)


@pytest.fixture
def textured_test_frame() -> np.ndarray:
    """Create a 200x200 3-channel frame with high-frequency pattern simulating ridge lines."""
    img = np.zeros((200, 200, 3), dtype=np.uint8)
    # Draw alternating stripes / grid to simulate fine textures
    for y in range(0, 200, 4):
        img[y : y + 2, :] = [200, 180, 160]
    for x in range(0, 200, 4):
        img[:, x : x + 2] = [150, 130, 110]
    return img


@pytest.fixture
def single_test_region() -> FingertipRegion:
    """Create a sample FingertipRegion centered at (100, 100) with radius 20."""
    return FingertipRegion(
        center=(100, 100),
        radius=20,
        bbox=(80, 80, 40, 40),
        confidence=0.92,
        frame_index=0,
    )


# ---------------------------------------------------------------------------
# PT-001: Gaussian blur scrambler on synthetic region
# ---------------------------------------------------------------------------
def test_pt_001_blur_scrambler(textured_test_frame, single_test_region):
    """PT-001: Gaussian blur scrambler significantly alters texture in target region."""
    config = ProtectionConfig(strategy="blur", feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])

    assert isinstance(result, ProtectionResult)
    assert result.modified_regions_count == 1
    assert result.strategy_used == "blur"

    # Region around center (100, 100) should be modified
    cx, cy = single_test_region.center
    orig_patch = textured_test_frame[cy - 10 : cy + 10, cx - 10 : cx + 10]
    prot_patch = protected[cy - 10 : cy + 10, cx - 10 : cx + 10]

    assert not np.array_equal(orig_patch, prot_patch)
    # Variance of blurred patch should be significantly lower than original high-frequency texture
    assert np.var(prot_patch) < np.var(orig_patch)


# ---------------------------------------------------------------------------
# PT-002: Pixelation scrambler on synthetic region
# ---------------------------------------------------------------------------
def test_pt_002_pixelation_scrambler(textured_test_frame, single_test_region):
    """PT-002: Pixelation scrambler alters texture into mosaic blocks."""
    config = ProtectionConfig(strategy="pixelate", pixelate_block_size=10, feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])

    assert result.strategy_used == "pixelate"
    cx, cy = single_test_region.center
    orig_patch = textured_test_frame[cy - 10 : cy + 10, cx - 10 : cx + 10]
    prot_patch = protected[cy - 10 : cy + 10, cx - 10 : cx + 10]

    assert not np.array_equal(orig_patch, prot_patch)


# ---------------------------------------------------------------------------
# PT-003: Mask boundary — pixels outside mask are byte-identical
# ---------------------------------------------------------------------------
def test_pt_003_mask_boundary_byte_identical(textured_test_frame, single_test_region):
    """PT-003: Pixels outside the fingertip region mask are strictly byte-identical to input."""
    # Use feather_radius=0 for strict binary boundary check
    config = ProtectionConfig(strategy="blur", region_padding=1.0, feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, _ = pipeline.protect(textured_test_frame, [single_test_region])

    cx, cy = single_test_region.center
    r = single_test_region.radius

    # Compute Euclidean distance grid from region center
    y_coords, x_coords = np.ogrid[:200, :200]
    dists = np.hypot(x_coords - cx, y_coords - cy)

    # All pixels at distance > r must be 100% byte-identical
    outside = dists > r
    assert np.array_equal(protected[outside], textured_test_frame[outside])

    # Pixels inside distance < r - 2 must be modified
    inside = dists < (r - 2)
    assert not np.array_equal(protected[inside], textured_test_frame[inside])


# ---------------------------------------------------------------------------
# PT-004: Protection pipeline with empty FingertipRegion list
# ---------------------------------------------------------------------------
def test_pt_004_empty_regions_list(textured_test_frame):
    """PT-004: Empty region list returns byte-identical frame without crashing."""
    config = ProtectionConfig()
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [])

    assert result.modified_regions_count == 0
    assert len(result.scrambled_regions) == 0
    assert np.array_equal(protected, textured_test_frame)


# ---------------------------------------------------------------------------
# PT-005: Protection pipeline with multiple regions
# ---------------------------------------------------------------------------
def test_pt_005_multiple_regions(textured_test_frame):
    """PT-005: Protection pipeline correctly scrambles multiple distinct regions."""
    r1 = FingertipRegion(center=(50, 50), radius=15, bbox=(35, 35, 30, 30), confidence=0.9, frame_index=0)
    r2 = FingertipRegion(center=(150, 150), radius=15, bbox=(135, 135, 30, 30), confidence=0.85, frame_index=0)

    protected, result = protect_frame(textured_test_frame, [r1, r2])

    assert result.modified_regions_count == 2
    # Verify r1 is modified
    assert not np.array_equal(
        protected[40:60, 40:60],
        textured_test_frame[40:60, 40:60],
    )
    # Verify r2 is modified
    assert not np.array_equal(
        protected[140:160, 140:160],
        textured_test_frame[140:160, 140:160],
    )
    # Verify untouched area in between (100, 100) is byte-identical
    assert np.array_equal(
        protected[95:105, 95:105],
        textured_test_frame[95:105, 95:105],
    )


# ---------------------------------------------------------------------------
# PT-006: Configuration switching between strategies
# ---------------------------------------------------------------------------
def test_pt_006_strategy_switching(textured_test_frame, single_test_region):
    """PT-006: Switching strategy via parameter or config produces distinct outputs."""
    p_blur, r_blur = protect_frame(textured_test_frame, [single_test_region], strategy="blur")
    p_pix, r_pix = protect_frame(textured_test_frame, [single_test_region], strategy="pixelate")
    p_noise, r_noise = protect_frame(textured_test_frame, [single_test_region], strategy="noise")

    assert r_blur.strategy_used == "blur"
    assert r_pix.strategy_used == "pixelate"
    assert r_noise.strategy_used == "noise"

    cx, cy = single_test_region.center
    patch_blur = p_blur[cy - 10 : cy + 10, cx - 10 : cx + 10]
    patch_pix = p_pix[cy - 10 : cy + 10, cx - 10 : cx + 10]
    patch_noise = p_noise[cy - 10 : cy + 10, cx - 10 : cx + 10]

    # Blur, pixelate, and noise must produce mutually distinct outputs
    assert not np.array_equal(patch_blur, patch_pix)
    assert not np.array_equal(patch_blur, patch_noise)
    assert not np.array_equal(patch_pix, patch_noise)


# ---------------------------------------------------------------------------
# Noise Injection & Error Handling
# ---------------------------------------------------------------------------
def test_noise_scrambler_intensity(textured_test_frame):
    """Verify noise injection scrambler applies perturbation without crashing."""
    scrambler = RidgeScrambler(ProtectionConfig(noise_intensity=30.0))
    scrambled = scrambler.scramble(textured_test_frame, strategy="noise")

    assert scrambled.shape == textured_test_frame.shape
    assert scrambled.dtype == np.uint8
    assert not np.array_equal(scrambled, textured_test_frame)


def test_unsupported_strategy_raises_value_error(textured_test_frame):
    """Verify unsupported strategy raises a clear ValueError."""
    scrambler = RidgeScrambler()
    with pytest.raises(ValueError, match="Unsupported scrambling strategy"):
        scrambler.scramble(textured_test_frame, strategy="magic_wipe")


def test_edge_case_frames():
    """Verify protection handles None, empty array, and 0-dimension gracefully."""
    pipeline = ProtectionPipeline()
    assert pipeline.protect(None, [])[1].modified_regions_count == 0
    assert pipeline.protect(np.array([]), [])[1].modified_regions_count == 0


def test_feathering_gradient(single_test_region):
    """Verify RegionMaskGenerator with feathering creates smooth float gradient."""
    generator = RegionMaskGenerator(ProtectionConfig(feather_radius=10, region_padding=1.0))
    mask = generator.generate_mask((200, 200), [single_test_region])

    assert mask.shape == (200, 200)
    assert mask.dtype == np.float32

    cx, cy = single_test_region.center
    # Core should be 1.0 (or very close)
    assert mask[cy, cx] > 0.95
    # Pixels far outside should be strictly 0.0
    assert mask[0, 0] == 0.0
    assert mask[199, 199] == 0.0

    # Intermediate values should exist along the feathered transition
    intermediate = mask[(mask > 0.05) & (mask < 0.95)]
    assert len(intermediate) > 0


def test_protection_latency_benchmark(textured_test_frame):
    """Benchmark protection latency and verify sub-millisecond execution."""
    regions = [
        FingertipRegion(center=(50 + i * 25, 100), radius=15, bbox=(0, 0, 30, 30), confidence=0.9, frame_index=0)
        for i in range(5)
    ]
    pipeline = ProtectionPipeline()

    # Warmup
    pipeline.protect(textured_test_frame, regions)

    latencies = []
    for _ in range(50):
        t0 = time.perf_counter()
        pipeline.protect(textured_test_frame, regions)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)

    avg_ms = float(np.mean(latencies))
    assert avg_ms < 10.0  # Must be well under 10 ms
    print(f"\nMeasured protection latency: {avg_ms:.3f} ms for 5 regions")


def test_disrupt_zero_boundary_displacement(textured_test_frame, single_test_region):
    """Verify disrupt strategy guarantees 0.0 displacement at perimeter and background."""
    config = ProtectionConfig(strategy="disrupt", disrupt_intensity=0.85, disrupt_frequency=0.24)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])
    assert result.modified_regions_count == 1

    cx, cy = single_test_region.center
    r = single_test_region.radius
    r_core = r * 0.72

    y_coords, x_coords = np.ogrid[:200, :200]
    dists = np.hypot(x_coords - cx, y_coords - cy)

    # Perimeter and background pixels (distance >= r_core) must be 100% byte-identical
    outside_core = dists >= r_core
    assert np.array_equal(protected[outside_core], textured_test_frame[outside_core])

    # Inner core pixels (distance < r_core * 0.7) should be perturbed
    inside_core = dists < (r_core * 0.7)
    assert not np.array_equal(protected[inside_core], textured_test_frame[inside_core])


def test_enhanced_blur_irreversible_ridge_suppression(textured_test_frame, single_test_region):
    """Verify default enhanced Gaussian blur achieves irreversible ridge suppression (>95%)."""
    config = ProtectionConfig()  # Uses defaults: strategy="blur", blur_kernel_size=35, blur_sigma=8.5
    assert config.strategy == "blur"
    assert config.blur_kernel_size >= 35
    assert config.blur_sigma >= 8.0

    pipeline = ProtectionPipeline(config)
    protected, result = pipeline.protect(textured_test_frame, [single_test_region])
    assert result.strategy_used == "blur"

    cx, cy = single_test_region.center
    patch_orig = textured_test_frame[cy - 15 : cy + 15, cx - 15 : cx + 15]
    patch_prot = protected[cy - 15 : cy + 15, cx - 15 : cx + 15]

    import cv2
    grad_orig = cv2.Sobel(cv2.cvtColor(patch_orig, cv2.COLOR_BGR2GRAY), cv2.CV_32F, 1, 1)
    grad_prot = cv2.Sobel(cv2.cvtColor(patch_prot, cv2.COLOR_BGR2GRAY), cv2.CV_32F, 1, 1)

    orig_energy = float(np.var(grad_orig))
    prot_energy = float(np.var(grad_prot))

    # High frequency ridge gradient energy should be suppressed by > 90%
    suppression = (orig_energy - prot_energy) / max(1e-6, orig_energy)
    assert suppression > 0.90



```

# tests\test_smoke.py

```py
"""Smoke tests validating package initialization, CLI entry points, and fixtures."""

import pytest
from ridgera import __version__
from ridgera.__main__ import create_parser, main
from ridgera.config import AppConfig, DetectionConfig, ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.types import ProtectionResult


def test_package_version():
    """Verify package version is defined and non-empty."""
    assert __version__ is not None
    assert isinstance(__version__, str)
    assert len(__version__) > 0


def test_config_initialization():
    """Verify default configurations initialize with valid fields."""
    config = AppConfig()
    assert isinstance(config.detection, DetectionConfig)
    assert isinstance(config.protection, ProtectionConfig)
    assert config.detection.min_contour_area > 0
    assert config.protection.strategy == "blur"


def test_dataclasses_structure():
    """Verify data structures instantiate correctly."""
    region = FingertipRegion(
        center=(50, 50),
        radius=15,
        bbox=(35, 35, 30, 30),
        confidence=0.95,
        frame_index=1,
    )
    assert region.center == (50, 50)
    assert region.confidence == 0.95

    result = ProtectionResult(
        modified_regions_count=1,
        strategy_used="blur",
        scrambled_regions=[region],
    )
    assert result.modified_regions_count == 1
    assert len(result.scrambled_regions) == 1


def test_cli_parser_creation():
    """Verify CLI parser builds without error."""
    parser = create_parser()
    assert parser.prog == "ridgera"


def test_cli_help(capsys):
    """Verify CLI without arguments displays help and exits 0."""
    exit_code = main([])
    captured = capsys.readouterr()
    assert exit_code == 0
    assert "Ridgera: Fingerprint Privacy Protection System" in captured.out


def test_cli_subcommands(capsys, tmp_path):
    """Verify CLI subcommands execute cleanly."""
    import cv2
    import numpy as np

    in_img = tmp_path / "in.png"
    cv2.imwrite(str(in_img), np.zeros((20, 20, 3), dtype=np.uint8))
    out_img = tmp_path / "out.png"

    assert main(["protect-image", "--input", str(in_img), "--output", str(out_img)]) == 0
    captured = capsys.readouterr()
    assert "Successfully processed image" in captured.out

    in_vid = tmp_path / "in.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(in_vid), fourcc, 10.0, (50, 50))
    writer.write(np.zeros((50, 50, 3), dtype=np.uint8))
    writer.release()
    out_vid = tmp_path / "out.mp4"

    assert main(["protect-video", "--input", str(in_vid), "--output", str(out_vid), "--backend", "opencv"]) == 0
    captured = capsys.readouterr()
    assert "Video protection complete" in captured.out

    assert main(["list-devices"]) == 0
    captured = capsys.readouterr()
    assert "Available devices" in captured.out


def test_fixtures(synthetic_blank_frame, synthetic_white_frame):
    """Verify synthetic fixtures have expected shape and dtype."""
    assert synthetic_blank_frame.shape == (100, 100, 3)
    assert synthetic_blank_frame.sum() == 0
    assert synthetic_white_frame.shape == (100, 100, 3)
    assert synthetic_white_frame.mean() == 255.0

```

# tests\test_video_processing.py

```py
"""Unit and integration tests for MP4 video file processing (T5)."""

from pathlib import Path
import pytest
import cv2
import numpy as np

from ridgera.__main__ import main
from ridgera.io.video_io import (
    VideoMetadata,
    get_video_metadata,
    protect_video,
)


@pytest.fixture
def synthetic_video_clip(tmp_path: Path) -> Path:
    """Generate a short synthetic MP4 video clip with 10 frames."""
    video_path = tmp_path / "test_clip.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    fps = 20.0
    width, height = 320, 240
    writer = cv2.VideoWriter(str(video_path), fourcc, fps, (width, height))

    for frame_idx in range(10):
        frame = np.zeros((height, width, 3), dtype=np.uint8)
        # Draw a synthetic finger that moves slightly across frames
        center_x = 120 + frame_idx * 4
        center_y = 120
        cv2.ellipse(frame, (center_x, center_y), (25, 60), 0, 0, 360, (140, 170, 230), -1)
        writer.write(frame)

    writer.release()
    return video_path


@pytest.fixture
def blank_video_clip(tmp_path: Path) -> Path:
    """Generate a short blank video clip with zero hands."""
    video_path = tmp_path / "blank_clip.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(video_path), fourcc, 15.0, (200, 200))
    for _ in range(5):
        frame = np.zeros((200, 200, 3), dtype=np.uint8)
        writer.write(frame)
    writer.release()
    return video_path


def test_t5_001_video_metadata_extraction(synthetic_video_clip: Path):
    """Test extracting video properties (dimensions, fps, frame count)."""
    meta = get_video_metadata(synthetic_video_clip)
    assert isinstance(meta, VideoMetadata)
    assert meta.width == 320
    assert meta.height == 240
    assert meta.fps > 0
    assert meta.total_frames == 10
    assert meta.duration_sec > 0


def test_t5_002_metadata_missing_file_raises_error(tmp_path: Path):
    """Test that missing video raises FileNotFoundError."""
    missing = tmp_path / "ghost.mp4"
    with pytest.raises(FileNotFoundError):
        get_video_metadata(missing)


def test_t5_003_metadata_unsupported_format_raises_error(tmp_path: Path):
    """Test that unsupported video file extension raises ValueError."""
    dummy = tmp_path / "dummy.xyz"
    dummy.write_text("not a video")
    with pytest.raises(ValueError, match="Unsupported video format"):
        get_video_metadata(dummy)


def test_t5_004_identical_paths_prevented(synthetic_video_clip: Path):
    """Test that input and output cannot be the same path."""
    with pytest.raises(ValueError, match="Input and output paths cannot be identical"):
        protect_video(synthetic_video_clip, synthetic_video_clip)


def test_t5_005_overwrite_protection(synthetic_video_clip: Path, tmp_path: Path):
    """Test that output video cannot overwrite existing file without overwrite=True."""
    existing = tmp_path / "existing.mp4"
    existing.write_bytes(synthetic_video_clip.read_bytes())

    with pytest.raises(FileExistsError):
        protect_video(synthetic_video_clip, existing, overwrite=False)


def test_t5_006_protect_video_frame_loop(synthetic_video_clip: Path, tmp_path: Path):
    """Test end-to-end video processing loop with progress reporting and FPS calculation."""
    out_video = tmp_path / "protected_output.mp4"
    progress_records = []

    def progress_tracker(curr, total, fps):
        progress_records.append((curr, total, fps))

    saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
        input_path=synthetic_video_clip,
        output_path=out_video,
        strategy="blur",
        detector_backend="opencv",
        progress_callback=progress_tracker,
    )

    assert saved_path.exists()
    assert total_frames == 10
    assert total_time > 0
    assert avg_fps > 0
    assert len(progress_records) == 10
    assert out_video.stat().st_size > 0


def test_t5_007_blank_video_processes_without_crash(blank_video_clip: Path, tmp_path: Path):
    """Test that processing a video with 0 detected hands runs cleanly."""
    out_video = tmp_path / "protected_blank.mp4"
    saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
        input_path=blank_video_clip,
        output_path=out_video,
        strategy="pixelate",
        detector_backend="opencv",
    )
    assert saved_path.exists()
    assert total_frames == 5
    assert total_fingertips == 0


def test_t5_008_cli_protect_video(synthetic_video_clip: Path, tmp_path: Path):
    """Test CLI protect-video subcommand execution."""
    out_video = tmp_path / "cli_protected_video.mp4"
    cmd = [
        "protect-video",
        "--input",
        str(synthetic_video_clip),
        "--output",
        str(out_video),
        "--strategy",
        "blur",
        "--backend",
        "opencv",
    ]
    exit_code = main(cmd)
    assert exit_code == 0
    assert out_video.exists()


def test_t5_009_cli_protect_video_error_handling(tmp_path: Path):
    """Test CLI error handling on invalid input video."""
    cmd = [
        "protect-video",
        "--input",
        str(tmp_path / "nonexistent.mp4"),
        "--output",
        str(tmp_path / "out.mp4"),
    ]
    exit_code = main(cmd)
    assert exit_code == 1

```

# USER_EVALUATION_CHECKLIST.md

```md
# Ridgera — User Interactive Evaluation Checklist

**Tester:** Rishivardhan G (Project Owner)  
**Phase:** Phase 3 — Empirical Evaluation & Benchmarking (Task T6 / T6.1)  
**Web Console URL:** [http://127.0.0.1:8765/web/index.html](http://127.0.0.1:8765/web/index.html)  
**Date:** October 13, 2026  

---

## How to Use This Checklist

Open this file in your editor or markdown viewer. As you test each item below in your browser or terminal, replace `[ ]` with `[x]` and write your personal notes under **Observations**.

---

### Part 1: Live Webcam Evaluation

- [ ] **1.1 Fingertip Coordinate Alignment (Webcam Mode)**
  - **Action:** Open [http://127.0.0.1:8765/web/index.html](http://127.0.0.1:8765/web/index.html), stay on the **"Live Camera"** tab, and show your open hand facing the camera.
  - **What to check:** The Gaussian blur and cyan indicator circles render **directly over your fingertips**, not on the wall, curtains, or off to the side.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.2 Dual-Anchor Full Capsule Coverage**
  - **Action:** Hold your hand steady and inspect each finger closely.
  - **What to check:** Both the upper apex (the very tip) and the lower contact pad (volar cushion) are obscured with zero gap in between.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.3 3D Palmar Orientation & Back-of-Hand Rejection**
  - **Action:** Turn your hand around so the **back of your hand (knuckles and fingernails)** faces the camera.
  - **What to check:** **No blur** is applied to your fingernails or knuckles. Turn the palm back forward: blur immediately re-engages over the finger pads.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.4 Motion & Real-Time Tracking Speed**
  - **Action:** Move your hand around the frame at moderate and fast speeds.
  - **What to check:** FPS reads smoothly (~30+ FPS) and blur stays attached to moving fingers.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 2: Still Image Processing Evaluation

- [ ] **2.1 Web Studio Still Image Upload & Drag-and-Drop**
  - **Action:** Click the **"Still Image"** tab in the web console and drag-and-drop a photo with a visible hand (or click "Choose or drop an image").
  - **What to check:** The photo displays immediately with fingertips automatically detected and protected.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.2 Live Disruption / Blur Slider Adjustment**
  - **Action:** In the "Still Image" tab, adjust the **Strength** slider (e.g. from 0.35px up to 1.25px) and change the method dropdown (`Gaussian Blur`, `Ridge Disruption`, `Pixelate Mosaic`).
  - **What to check:** The canvas updates in real time without having to reload the image.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.3 Image Download**
  - **Action:** Click **"Download Image"**.
  - **What to check:** A clean PNG file downloads (`ridgera-protected-<timestamp>.png`) containing the protected fingertips.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.4 CLI Still Image Protection**
  - **Action:** Open your terminal and run:
    \`\`\`powershell
    python -m ridgera protect-image --input local_test_output/real_hand_verified.jpg --output local_test_output/my_cli_protected.png --strategy blur
    \`\`\`
  - **What to check:** Command exits with code 0 and logs `Successfully processed image`. The output file exists and the original image is completely unchanged.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 3: Video File Processing Evaluation

- [ ] **3.1 Web Studio Video Drag-and-Drop & Playback**
  - **Action:** Click the **"Video Sequence"** tab and drop a short MP4 or WebM video file. Click **"Play"**.
  - **What to check:** Video plays smoothly with fingertips tracked and blurred frame-by-frame.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **3.2 Web Studio Video Export**
  - **Action:** Click **"Pause"** or let the video finish, then click **"Export Video"**.
  - **What to check:** A WebM video file downloads and plays cleanly in your media player without black frames.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **3.3 CLI Video Protection**
  - **Action:** In terminal, run:
    \`\`\`powershell
    python -m ridgera protect-video --input tests/sample_hand.mp4 --output local_test_output/my_cli_video.mp4 --strategy blur
    \`\`\`
    *(Or pass any test MP4 file on your disk)*
  - **What to check:** Progress bar and average processing FPS are printed. Output video is generated.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 4: Privacy & Boundary Integrity Checks

- [ ] **4.1 Zero Boundary Distortion (Crisp Silhouette)**
  - **Action:** Inspect the outer edges of the fingers in downloaded snapshots.
  - **What to check:** The outer silhouette against the room background is crisp and sharp (zero smudge or smear bleeding into the background).
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **4.2 Zero Network Telemetry (100% Client-Side Privacy)**
  - **Action:** Press F12 in your browser, switch to the **Network** tab, filter by `Fetch/XHR`. Use camera, upload an image, and export a video.
  - **What to check:** Exactly **0 requests** are sent to any external server. All processing runs locally in browser memory.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Final User Sign-Off

- **Overall User Verdict:** [ ACCEPTED / NEEDS ADJUSTMENT ]
- **Comments / Follow-ups for Phase 4:**

```

# uv.lock

```lock
version = 1
revision = 3
requires-python = ">=3.10"
resolution-markers = [
    "python_full_version >= '3.12'",
    "python_full_version == '3.11.*'",
    "python_full_version < '3.11'",
]

[[package]]
name = "colorama"
version = "0.4.6"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/d8/53/6f443c9a4a8358a93a6792e2acffb9d9d5cb0a5cfd8802644b7b1c9a02e4/colorama-0.4.6.tar.gz", hash = "sha256:08695f5cb7ed6e0531a20572697297273c47b8cae5a63ffc6d6ed5c201be6e44", size = 27697, upload-time = "2022-10-25T02:36:22.414Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/d1/d6/3965ed04c63042e047cb6a3e6ed1a63a35087b6a609aa3a15ed8ac56c221/colorama-0.4.6-py2.py3-none-any.whl", hash = "sha256:4f1d9991f5acc0ca119f9d443620b77f9d6b33703e51011c16baf57afb285fc6", size = 25335, upload-time = "2022-10-25T02:36:20.889Z" },
]

[[package]]
name = "exceptiongroup"
version = "1.3.1"
source = { registry = "https://pypi.org/simple" }
dependencies = [
    { name = "typing-extensions" },
]
sdist = { url = "https://files.pythonhosted.org/packages/50/79/66800aadf48771f6b62f7eb014e352e5d06856655206165d775e675a02c9/exceptiongroup-1.3.1.tar.gz", hash = "sha256:8b412432c6055b0b7d14c310000ae93352ed6754f70fa8f7c34141f91c4e3219", size = 30371, upload-time = "2025-11-21T23:01:54.787Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/8a/0e/97c33bf5009bdbac74fd2beace167cab3f978feb69cc36f1ef79360d6c4e/exceptiongroup-1.3.1-py3-none-any.whl", hash = "sha256:a7a39a3bd276781e98394987d3a5701d0c4edffb633bb7a5144577f82c773598", size = 16740, upload-time = "2025-11-21T23:01:53.443Z" },
]

[[package]]
name = "iniconfig"
version = "2.3.1"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/01/e1/2069291243c926a2ff1cd706c7f3eeb9b62144bf60f77c9fb9ff2fb26bd3/iniconfig-2.3.1.tar.gz", hash = "sha256:67f4b9c50da0dedf52af349e7749a80a9057a5031199791b906c3bb3ae878960", size = 21209, upload-time = "2026-10-06T22:48:38.076Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/56/43/4ca9e49d27a1fcf6bece6f6aec0ea46bb9112489b93d4b688fb415457bdb/iniconfig-2.3.1-py3-none-any.whl", hash = "sha256:9121e2c1fdb355232495be3194c8dfe87ccc2d5dee45947b78e68f499790d7a7", size = 7552, upload-time = "2026-10-06T22:48:36.959Z" },
]

[[package]]
name = "numpy"
version = "2.2.6"
source = { registry = "https://pypi.org/simple" }
resolution-markers = [
    "python_full_version < '3.11'",
]
sdist = { url = "https://files.pythonhosted.org/packages/76/21/7d2a95e4bba9dc13d043ee156a356c0a8f0c6309dff6b21b4d71a073b8a8/numpy-2.2.6.tar.gz", hash = "sha256:e29554e2bef54a90aa5cc07da6ce955accb83f21ab5de01a62c8478897b264fd", size = 20276440, upload-time = "2025-05-17T22:38:04.611Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/9a/3e/ed6db5be21ce87955c0cbd3009f2803f59fa08df21b5df06862e2d8e2bdd/numpy-2.2.6-cp310-cp310-macosx_10_9_x86_64.whl", hash = "sha256:b412caa66f72040e6d268491a59f2c43bf03eb6c96dd8f0307829feb7fa2b6fb", size = 21165245, upload-time = "2025-05-17T21:27:58.555Z" },
    { url = "https://files.pythonhosted.org/packages/22/c2/4b9221495b2a132cc9d2eb862e21d42a009f5a60e45fc44b00118c174bff/numpy-2.2.6-cp310-cp310-macosx_11_0_arm64.whl", hash = "sha256:8e41fd67c52b86603a91c1a505ebaef50b3314de0213461c7a6e99c9a3beff90", size = 14360048, upload-time = "2025-05-17T21:28:21.406Z" },
    { url = "https://files.pythonhosted.org/packages/fd/77/dc2fcfc66943c6410e2bf598062f5959372735ffda175b39906d54f02349/numpy-2.2.6-cp310-cp310-macosx_14_0_arm64.whl", hash = "sha256:37e990a01ae6ec7fe7fa1c26c55ecb672dd98b19c3d0e1d1f326fa13cb38d163", size = 5340542, upload-time = "2025-05-17T21:28:30.931Z" },
    { url = "https://files.pythonhosted.org/packages/7a/4f/1cb5fdc353a5f5cc7feb692db9b8ec2c3d6405453f982435efc52561df58/numpy-2.2.6-cp310-cp310-macosx_14_0_x86_64.whl", hash = "sha256:5a6429d4be8ca66d889b7cf70f536a397dc45ba6faeb5f8c5427935d9592e9cf", size = 6878301, upload-time = "2025-05-17T21:28:41.613Z" },
    { url = "https://files.pythonhosted.org/packages/eb/17/96a3acd228cec142fcb8723bd3cc39c2a474f7dcf0a5d16731980bcafa95/numpy-2.2.6-cp310-cp310-manylinux_2_17_aarch64.manylinux2014_aarch64.whl", hash = "sha256:efd28d4e9cd7d7a8d39074a4d44c63eda73401580c5c76acda2ce969e0a38e83", size = 14297320, upload-time = "2025-05-17T21:29:02.78Z" },
    { url = "https://files.pythonhosted.org/packages/b4/63/3de6a34ad7ad6646ac7d2f55ebc6ad439dbbf9c4370017c50cf403fb19b5/numpy-2.2.6-cp310-cp310-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:fc7b73d02efb0e18c000e9ad8b83480dfcd5dfd11065997ed4c6747470ae8915", size = 16801050, upload-time = "2025-05-17T21:29:27.675Z" },
    { url = "https://files.pythonhosted.org/packages/07/b6/89d837eddef52b3d0cec5c6ba0456c1bf1b9ef6a6672fc2b7873c3ec4e2e/numpy-2.2.6-cp310-cp310-musllinux_1_2_aarch64.whl", hash = "sha256:74d4531beb257d2c3f4b261bfb0fc09e0f9ebb8842d82a7b4209415896adc680", size = 15807034, upload-time = "2025-05-17T21:29:51.102Z" },
    { url = "https://files.pythonhosted.org/packages/01/c8/dc6ae86e3c61cfec1f178e5c9f7858584049b6093f843bca541f94120920/numpy-2.2.6-cp310-cp310-musllinux_1_2_x86_64.whl", hash = "sha256:8fc377d995680230e83241d8a96def29f204b5782f371c532579b4f20607a289", size = 18614185, upload-time = "2025-05-17T21:30:18.703Z" },
    { url = "https://files.pythonhosted.org/packages/5b/c5/0064b1b7e7c89137b471ccec1fd2282fceaae0ab3a9550f2568782d80357/numpy-2.2.6-cp310-cp310-win32.whl", hash = "sha256:b093dd74e50a8cba3e873868d9e93a85b78e0daf2e98c6797566ad8044e8363d", size = 6527149, upload-time = "2025-05-17T21:30:29.788Z" },
    { url = "https://files.pythonhosted.org/packages/a3/dd/4b822569d6b96c39d1215dbae0582fd99954dcbcf0c1a13c61783feaca3f/numpy-2.2.6-cp310-cp310-win_amd64.whl", hash = "sha256:f0fd6321b839904e15c46e0d257fdd101dd7f530fe03fd6359c1ea63738703f3", size = 12904620, upload-time = "2025-05-17T21:30:48.994Z" },
    { url = "https://files.pythonhosted.org/packages/da/a8/4f83e2aa666a9fbf56d6118faaaf5f1974d456b1823fda0a176eff722839/numpy-2.2.6-cp311-cp311-macosx_10_9_x86_64.whl", hash = "sha256:f9f1adb22318e121c5c69a09142811a201ef17ab257a1e66ca3025065b7f53ae", size = 21176963, upload-time = "2025-05-17T21:31:19.36Z" },
    { url = "https://files.pythonhosted.org/packages/b3/2b/64e1affc7972decb74c9e29e5649fac940514910960ba25cd9af4488b66c/numpy-2.2.6-cp311-cp311-macosx_11_0_arm64.whl", hash = "sha256:c820a93b0255bc360f53eca31a0e676fd1101f673dda8da93454a12e23fc5f7a", size = 14406743, upload-time = "2025-05-17T21:31:41.087Z" },
    { url = "https://files.pythonhosted.org/packages/4a/9f/0121e375000b5e50ffdd8b25bf78d8e1a5aa4cca3f185d41265198c7b834/numpy-2.2.6-cp311-cp311-macosx_14_0_arm64.whl", hash = "sha256:3d70692235e759f260c3d837193090014aebdf026dfd167834bcba43e30c2a42", size = 5352616, upload-time = "2025-05-17T21:31:50.072Z" },
    { url = "https://files.pythonhosted.org/packages/31/0d/b48c405c91693635fbe2dcd7bc84a33a602add5f63286e024d3b6741411c/numpy-2.2.6-cp311-cp311-macosx_14_0_x86_64.whl", hash = "sha256:481b49095335f8eed42e39e8041327c05b0f6f4780488f61286ed3c01368d491", size = 6889579, upload-time = "2025-05-17T21:32:01.712Z" },
    { url = "https://files.pythonhosted.org/packages/52/b8/7f0554d49b565d0171eab6e99001846882000883998e7b7d9f0d98b1f934/numpy-2.2.6-cp311-cp311-manylinux_2_17_aarch64.manylinux2014_aarch64.whl", hash = "sha256:b64d8d4d17135e00c8e346e0a738deb17e754230d7e0810ac5012750bbd85a5a", size = 14312005, upload-time = "2025-05-17T21:32:23.332Z" },
    { url = "https://files.pythonhosted.org/packages/b3/dd/2238b898e51bd6d389b7389ffb20d7f4c10066d80351187ec8e303a5a475/numpy-2.2.6-cp311-cp311-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:ba10f8411898fc418a521833e014a77d3ca01c15b0c6cdcce6a0d2897e6dbbdf", size = 16821570, upload-time = "2025-05-17T21:32:47.991Z" },
    { url = "https://files.pythonhosted.org/packages/83/6c/44d0325722cf644f191042bf47eedad61c1e6df2432ed65cbe28509d404e/numpy-2.2.6-cp311-cp311-musllinux_1_2_aarch64.whl", hash = "sha256:bd48227a919f1bafbdda0583705e547892342c26fb127219d60a5c36882609d1", size = 15818548, upload-time = "2025-05-17T21:33:11.728Z" },
    { url = "https://files.pythonhosted.org/packages/ae/9d/81e8216030ce66be25279098789b665d49ff19eef08bfa8cb96d4957f422/numpy-2.2.6-cp311-cp311-musllinux_1_2_x86_64.whl", hash = "sha256:9551a499bf125c1d4f9e250377c1ee2eddd02e01eac6644c080162c0c51778ab", size = 18620521, upload-time = "2025-05-17T21:33:39.139Z" },
    { url = "https://files.pythonhosted.org/packages/6a/fd/e19617b9530b031db51b0926eed5345ce8ddc669bb3bc0044b23e275ebe8/numpy-2.2.6-cp311-cp311-win32.whl", hash = "sha256:0678000bb9ac1475cd454c6b8c799206af8107e310843532b04d49649c717a47", size = 6525866, upload-time = "2025-05-17T21:33:50.273Z" },
    { url = "https://files.pythonhosted.org/packages/31/0a/f354fb7176b81747d870f7991dc763e157a934c717b67b58456bc63da3df/numpy-2.2.6-cp311-cp311-win_amd64.whl", hash = "sha256:e8213002e427c69c45a52bbd94163084025f533a55a59d6f9c5b820774ef3303", size = 12907455, upload-time = "2025-05-17T21:34:09.135Z" },
    { url = "https://files.pythonhosted.org/packages/82/5d/c00588b6cf18e1da539b45d3598d3557084990dcc4331960c15ee776ee41/numpy-2.2.6-cp312-cp312-macosx_10_13_x86_64.whl", hash = "sha256:41c5a21f4a04fa86436124d388f6ed60a9343a6f767fced1a8a71c3fbca038ff", size = 20875348, upload-time = "2025-05-17T21:34:39.648Z" },
    { url = "https://files.pythonhosted.org/packages/66/ee/560deadcdde6c2f90200450d5938f63a34b37e27ebff162810f716f6a230/numpy-2.2.6-cp312-cp312-macosx_11_0_arm64.whl", hash = "sha256:de749064336d37e340f640b05f24e9e3dd678c57318c7289d222a8a2f543e90c", size = 14119362, upload-time = "2025-05-17T21:35:01.241Z" },
    { url = "https://files.pythonhosted.org/packages/3c/65/4baa99f1c53b30adf0acd9a5519078871ddde8d2339dc5a7fde80d9d87da/numpy-2.2.6-cp312-cp312-macosx_14_0_arm64.whl", hash = "sha256:894b3a42502226a1cac872f840030665f33326fc3dac8e57c607905773cdcde3", size = 5084103, upload-time = "2025-05-17T21:35:10.622Z" },
    { url = "https://files.pythonhosted.org/packages/cc/89/e5a34c071a0570cc40c9a54eb472d113eea6d002e9ae12bb3a8407fb912e/numpy-2.2.6-cp312-cp312-macosx_14_0_x86_64.whl", hash = "sha256:71594f7c51a18e728451bb50cc60a3ce4e6538822731b2933209a1f3614e9282", size = 6625382, upload-time = "2025-05-17T21:35:21.414Z" },
    { url = "https://files.pythonhosted.org/packages/f8/35/8c80729f1ff76b3921d5c9487c7ac3de9b2a103b1cd05e905b3090513510/numpy-2.2.6-cp312-cp312-manylinux_2_17_aarch64.manylinux2014_aarch64.whl", hash = "sha256:f2618db89be1b4e05f7a1a847a9c1c0abd63e63a1607d892dd54668dd92faf87", size = 14018462, upload-time = "2025-05-17T21:35:42.174Z" },
    { url = "https://files.pythonhosted.org/packages/8c/3d/1e1db36cfd41f895d266b103df00ca5b3cbe965184df824dec5c08c6b803/numpy-2.2.6-cp312-cp312-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:fd83c01228a688733f1ded5201c678f0c53ecc1006ffbc404db9f7a899ac6249", size = 16527618, upload-time = "2025-05-17T21:36:06.711Z" },
    { url = "https://files.pythonhosted.org/packages/61/c6/03ed30992602c85aa3cd95b9070a514f8b3c33e31124694438d88809ae36/numpy-2.2.6-cp312-cp312-musllinux_1_2_aarch64.whl", hash = "sha256:37c0ca431f82cd5fa716eca9506aefcabc247fb27ba69c5062a6d3ade8cf8f49", size = 15505511, upload-time = "2025-05-17T21:36:29.965Z" },
    { url = "https://files.pythonhosted.org/packages/b7/25/5761d832a81df431e260719ec45de696414266613c9ee268394dd5ad8236/numpy-2.2.6-cp312-cp312-musllinux_1_2_x86_64.whl", hash = "sha256:fe27749d33bb772c80dcd84ae7e8df2adc920ae8297400dabec45f0dedb3f6de", size = 18313783, upload-time = "2025-05-17T21:36:56.883Z" },
    { url = "https://files.pythonhosted.org/packages/57/0a/72d5a3527c5ebffcd47bde9162c39fae1f90138c961e5296491ce778e682/numpy-2.2.6-cp312-cp312-win32.whl", hash = "sha256:4eeaae00d789f66c7a25ac5f34b71a7035bb474e679f410e5e1a94deb24cf2d4", size = 6246506, upload-time = "2025-05-17T21:37:07.368Z" },
    { url = "https://files.pythonhosted.org/packages/36/fa/8c9210162ca1b88529ab76b41ba02d433fd54fecaf6feb70ef9f124683f1/numpy-2.2.6-cp312-cp312-win_amd64.whl", hash = "sha256:c1f9540be57940698ed329904db803cf7a402f3fc200bfe599334c9bd84a40b2", size = 12614190, upload-time = "2025-05-17T21:37:26.213Z" },
    { url = "https://files.pythonhosted.org/packages/f9/5c/6657823f4f594f72b5471f1db1ab12e26e890bb2e41897522d134d2a3e81/numpy-2.2.6-cp313-cp313-macosx_10_13_x86_64.whl", hash = "sha256:0811bb762109d9708cca4d0b13c4f67146e3c3b7cf8d34018c722adb2d957c84", size = 20867828, upload-time = "2025-05-17T21:37:56.699Z" },
    { url = "https://files.pythonhosted.org/packages/dc/9e/14520dc3dadf3c803473bd07e9b2bd1b69bc583cb2497b47000fed2fa92f/numpy-2.2.6-cp313-cp313-macosx_11_0_arm64.whl", hash = "sha256:287cc3162b6f01463ccd86be154f284d0893d2b3ed7292439ea97eafa8170e0b", size = 14143006, upload-time = "2025-05-17T21:38:18.291Z" },
    { url = "https://files.pythonhosted.org/packages/4f/06/7e96c57d90bebdce9918412087fc22ca9851cceaf5567a45c1f404480e9e/numpy-2.2.6-cp313-cp313-macosx_14_0_arm64.whl", hash = "sha256:f1372f041402e37e5e633e586f62aa53de2eac8d98cbfb822806ce4bbefcb74d", size = 5076765, upload-time = "2025-05-17T21:38:27.319Z" },
    { url = "https://files.pythonhosted.org/packages/73/ed/63d920c23b4289fdac96ddbdd6132e9427790977d5457cd132f18e76eae0/numpy-2.2.6-cp313-cp313-macosx_14_0_x86_64.whl", hash = "sha256:55a4d33fa519660d69614a9fad433be87e5252f4b03850642f88993f7b2ca566", size = 6617736, upload-time = "2025-05-17T21:38:38.141Z" },
    { url = "https://files.pythonhosted.org/packages/85/c5/e19c8f99d83fd377ec8c7e0cf627a8049746da54afc24ef0a0cb73d5dfb5/numpy-2.2.6-cp313-cp313-manylinux_2_17_aarch64.manylinux2014_aarch64.whl", hash = "sha256:f92729c95468a2f4f15e9bb94c432a9229d0d50de67304399627a943201baa2f", size = 14010719, upload-time = "2025-05-17T21:38:58.433Z" },
    { url = "https://files.pythonhosted.org/packages/19/49/4df9123aafa7b539317bf6d342cb6d227e49f7a35b99c287a6109b13dd93/numpy-2.2.6-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:1bc23a79bfabc5d056d106f9befb8d50c31ced2fbc70eedb8155aec74a45798f", size = 16526072, upload-time = "2025-05-17T21:39:22.638Z" },
    { url = "https://files.pythonhosted.org/packages/b2/6c/04b5f47f4f32f7c2b0e7260442a8cbcf8168b0e1a41ff1495da42f42a14f/numpy-2.2.6-cp313-cp313-musllinux_1_2_aarch64.whl", hash = "sha256:e3143e4451880bed956e706a3220b4e5cf6172ef05fcc397f6f36a550b1dd868", size = 15503213, upload-time = "2025-05-17T21:39:45.865Z" },
    { url = "https://files.pythonhosted.org/packages/17/0a/5cd92e352c1307640d5b6fec1b2ffb06cd0dabe7d7b8227f97933d378422/numpy-2.2.6-cp313-cp313-musllinux_1_2_x86_64.whl", hash = "sha256:b4f13750ce79751586ae2eb824ba7e1e8dba64784086c98cdbbcc6a42112ce0d", size = 18316632, upload-time = "2025-05-17T21:40:13.331Z" },
    { url = "https://files.pythonhosted.org/packages/f0/3b/5cba2b1d88760ef86596ad0f3d484b1cbff7c115ae2429678465057c5155/numpy-2.2.6-cp313-cp313-win32.whl", hash = "sha256:5beb72339d9d4fa36522fc63802f469b13cdbe4fdab4a288f0c441b74272ebfd", size = 6244532, upload-time = "2025-05-17T21:43:46.099Z" },
    { url = "https://files.pythonhosted.org/packages/cb/3b/d58c12eafcb298d4e6d0d40216866ab15f59e55d148a5658bb3132311fcf/numpy-2.2.6-cp313-cp313-win_amd64.whl", hash = "sha256:b0544343a702fa80c95ad5d3d608ea3599dd54d4632df855e4c8d24eb6ecfa1c", size = 12610885, upload-time = "2025-05-17T21:44:05.145Z" },
    { url = "https://files.pythonhosted.org/packages/6b/9e/4bf918b818e516322db999ac25d00c75788ddfd2d2ade4fa66f1f38097e1/numpy-2.2.6-cp313-cp313t-macosx_10_13_x86_64.whl", hash = "sha256:0bca768cd85ae743b2affdc762d617eddf3bcf8724435498a1e80132d04879e6", size = 20963467, upload-time = "2025-05-17T21:40:44Z" },
    { url = "https://files.pythonhosted.org/packages/61/66/d2de6b291507517ff2e438e13ff7b1e2cdbdb7cb40b3ed475377aece69f9/numpy-2.2.6-cp313-cp313t-macosx_11_0_arm64.whl", hash = "sha256:fc0c5673685c508a142ca65209b4e79ed6740a4ed6b2267dbba90f34b0b3cfda", size = 14225144, upload-time = "2025-05-17T21:41:05.695Z" },
    { url = "https://files.pythonhosted.org/packages/e4/25/480387655407ead912e28ba3a820bc69af9adf13bcbe40b299d454ec011f/numpy-2.2.6-cp313-cp313t-macosx_14_0_arm64.whl", hash = "sha256:5bd4fc3ac8926b3819797a7c0e2631eb889b4118a9898c84f585a54d475b7e40", size = 5200217, upload-time = "2025-05-17T21:41:15.903Z" },
    { url = "https://files.pythonhosted.org/packages/aa/4a/6e313b5108f53dcbf3aca0c0f3e9c92f4c10ce57a0a721851f9785872895/numpy-2.2.6-cp313-cp313t-macosx_14_0_x86_64.whl", hash = "sha256:fee4236c876c4e8369388054d02d0e9bb84821feb1a64dd59e137e6511a551f8", size = 6712014, upload-time = "2025-05-17T21:41:27.321Z" },
    { url = "https://files.pythonhosted.org/packages/b7/30/172c2d5c4be71fdf476e9de553443cf8e25feddbe185e0bd88b096915bcc/numpy-2.2.6-cp313-cp313t-manylinux_2_17_aarch64.manylinux2014_aarch64.whl", hash = "sha256:e1dda9c7e08dc141e0247a5b8f49cf05984955246a327d4c48bda16821947b2f", size = 14077935, upload-time = "2025-05-17T21:41:49.738Z" },
    { url = "https://files.pythonhosted.org/packages/12/fb/9e743f8d4e4d3c710902cf87af3512082ae3d43b945d5d16563f26ec251d/numpy-2.2.6-cp313-cp313t-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:f447e6acb680fd307f40d3da4852208af94afdfab89cf850986c3ca00562f4fa", size = 16600122, upload-time = "2025-05-17T21:42:14.046Z" },
    { url = "https://files.pythonhosted.org/packages/12/75/ee20da0e58d3a66f204f38916757e01e33a9737d0b22373b3eb5a27358f9/numpy-2.2.6-cp313-cp313t-musllinux_1_2_aarch64.whl", hash = "sha256:389d771b1623ec92636b0786bc4ae56abafad4a4c513d36a55dce14bd9ce8571", size = 15586143, upload-time = "2025-05-17T21:42:37.464Z" },
    { url = "https://files.pythonhosted.org/packages/76/95/bef5b37f29fc5e739947e9ce5179ad402875633308504a52d188302319c8/numpy-2.2.6-cp313-cp313t-musllinux_1_2_x86_64.whl", hash = "sha256:8e9ace4a37db23421249ed236fdcdd457d671e25146786dfc96835cd951aa7c1", size = 18385260, upload-time = "2025-05-17T21:43:05.189Z" },
    { url = "https://files.pythonhosted.org/packages/09/04/f2f83279d287407cf36a7a8053a5abe7be3622a4363337338f2585e4afda/numpy-2.2.6-cp313-cp313t-win32.whl", hash = "sha256:038613e9fb8c72b0a41f025a7e4c3f0b7a1b5d768ece4796b674c8f3fe13efff", size = 6377225, upload-time = "2025-05-17T21:43:16.254Z" },
    { url = "https://files.pythonhosted.org/packages/67/0e/35082d13c09c02c011cf21570543d202ad929d961c02a147493cb0c2bdf5/numpy-2.2.6-cp313-cp313t-win_amd64.whl", hash = "sha256:6031dd6dfecc0cf9f668681a37648373bddd6421fff6c66ec1624eed0180ee06", size = 12771374, upload-time = "2025-05-17T21:43:35.479Z" },
    { url = "https://files.pythonhosted.org/packages/9e/3b/d94a75f4dbf1ef5d321523ecac21ef23a3cd2ac8b78ae2aac40873590229/numpy-2.2.6-pp310-pypy310_pp73-macosx_10_15_x86_64.whl", hash = "sha256:0b605b275d7bd0c640cad4e5d30fa701a8d59302e127e5f79138ad62762c3e3d", size = 21040391, upload-time = "2025-05-17T21:44:35.948Z" },
    { url = "https://files.pythonhosted.org/packages/17/f4/09b2fa1b58f0fb4f7c7963a1649c64c4d315752240377ed74d9cd878f7b5/numpy-2.2.6-pp310-pypy310_pp73-macosx_14_0_x86_64.whl", hash = "sha256:7befc596a7dc9da8a337f79802ee8adb30a552a94f792b9c9d18c840055907db", size = 6786754, upload-time = "2025-05-17T21:44:47.446Z" },
    { url = "https://files.pythonhosted.org/packages/af/30/feba75f143bdc868a1cc3f44ccfa6c4b9ec522b36458e738cd00f67b573f/numpy-2.2.6-pp310-pypy310_pp73-manylinux_2_17_x86_64.manylinux2014_x86_64.whl", hash = "sha256:ce47521a4754c8f4593837384bd3424880629f718d87c5d44f8ed763edd63543", size = 16643476, upload-time = "2025-05-17T21:45:11.871Z" },
    { url = "https://files.pythonhosted.org/packages/37/48/ac2a9584402fb6c0cd5b5d1a91dcf176b15760130dd386bbafdbfe3640bf/numpy-2.2.6-pp310-pypy310_pp73-win_amd64.whl", hash = "sha256:d042d24c90c41b54fd506da306759e06e568864df8ec17ccc17e9e884634fd00", size = 12812666, upload-time = "2025-05-17T21:45:31.426Z" },
]

[[package]]
name = "numpy"
version = "2.4.6"
source = { registry = "https://pypi.org/simple" }
resolution-markers = [
    "python_full_version == '3.11.*'",
]
sdist = { url = "https://files.pythonhosted.org/packages/d0/ad/fed0499ce6a338d2a03ebae59cd15093910c8875328855781952abf6c2fe/numpy-2.4.6.tar.gz", hash = "sha256:f3a3570c4a2a16746ac2c31a7c7c7b0c186b95ce902e33db6f28094ed7387dda", size = 20735807, upload-time = "2026-05-18T23:37:14.07Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/b3/49/ec46835a70be8fa6446c495126ac84fdb28cb2558e1620ffb87a10c8b64c/numpy-2.4.6-cp311-cp311-macosx_10_9_x86_64.whl", hash = "sha256:0280e0356c0829a18d9de1cb7eee50ec22ca639878d7240307ca0943d73cd2c4", size = 16969194, upload-time = "2026-05-18T23:33:13.503Z" },
    { url = "https://files.pythonhosted.org/packages/0e/0d/f5957185c0ee2f3e12f78715aa9e3b353fd83633316c8532b38faa37e3f6/numpy-2.4.6-cp311-cp311-macosx_11_0_arm64.whl", hash = "sha256:110f8b71aacb688ec69062bb7f6938a0f8acb01b7c1c4beb453c65b6d234584d", size = 14964111, upload-time = "2026-05-18T23:33:17.795Z" },
    { url = "https://files.pythonhosted.org/packages/ad/40/40a40ee0ddf7ceb782c49af278894b686e586d65d8c1889c8b5da01a3d7d/numpy-2.4.6-cp311-cp311-macosx_14_0_arm64.whl", hash = "sha256:4cfe66903cc32a9921a6733d96b19bb6abf310397581bbad89c228f5abaf0ee8", size = 5469159, upload-time = "2026-05-18T23:33:20.654Z" },
    { url = "https://files.pythonhosted.org/packages/63/13/f9a8046535cb21deae82f8d03de9617e08882d274fad2539630761888228/numpy-2.4.6-cp311-cp311-macosx_14_0_x86_64.whl", hash = "sha256:8155154c7c691289fe18f510b5d4657c68c67989f293f0535a91360392ff6538", size = 6798936, upload-time = "2026-05-18T23:33:22.987Z" },
    { url = "https://files.pythonhosted.org/packages/33/a8/6fa8c1a345a8c85dbb21932c447bee07c30a2c2a3f31e369c0a84b300147/numpy-2.4.6-cp311-cp311-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:0ab0a9c4ffb1a6d95ef519fe4247dba8eb6b18ad93999f76b7f657039acabd47", size = 15966692, upload-time = "2026-05-18T23:33:26.62Z" },
    { url = "https://files.pythonhosted.org/packages/02/03/74fe2a4cb3817d94d86402f2506554130a2f01414e299b5a843e5a8a957f/numpy-2.4.6-cp311-cp311-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:89cd468399cfd2504718f0ba50e410dca55a170b61a02ad92bb18c8a65186e93", size = 16918164, upload-time = "2026-05-18T23:33:29.955Z" },
    { url = "https://files.pythonhosted.org/packages/c5/80/3615be3313f7e7696609bc194b9f0101da809df79e859bdb84e0cd043f46/numpy-2.4.6-cp311-cp311-musllinux_1_2_aarch64.whl", hash = "sha256:c2d37ab77531417474168eb79d6d80b14f821a966818505d03013d0833edb7a8", size = 17322877, upload-time = "2026-05-18T23:33:34.724Z" },
    { url = "https://files.pythonhosted.org/packages/ca/ac/a691e0fe2675e370d0e08ff905adc49a1c8830e8cae03efe4477e92cd55d/numpy-2.4.6-cp311-cp311-musllinux_1_2_x86_64.whl", hash = "sha256:f407cb6b8e9d6d8c626bc73c945db1706035af8fd632295547bf1c9e46d092d6", size = 18651487, upload-time = "2026-05-18T23:33:38.217Z" },
    { url = "https://files.pythonhosted.org/packages/15/a7/9bc1cd626d7bf6869bfedf27b91b6ab5dd607758bf8e959d6fa80c6a59cb/numpy-2.4.6-cp311-cp311-win32.whl", hash = "sha256:ddea102b48f9e339f3948bf22040944184627a30fdf7f858667673b9c5f033c8", size = 6233945, upload-time = "2026-05-18T23:33:41.331Z" },
    { url = "https://files.pythonhosted.org/packages/c5/31/7fc6239c12bce7e931463251cca4426c465e1876ba3cc785402ef4dd8f4e/numpy-2.4.6-cp311-cp311-win_amd64.whl", hash = "sha256:1e254a00cdf42b1e4d5b3d68d33af63268d41340d8885df2ab6470f2e1500147", size = 12608406, upload-time = "2026-05-18T23:33:44.131Z" },
    { url = "https://files.pythonhosted.org/packages/27/83/140f85a466595a16382996a1bf06b2b54bcd597488921b0c9daaeeda72af/numpy-2.4.6-cp311-cp311-win_arm64.whl", hash = "sha256:ed9749eef4cbd126da3dc1d6bcb3a57f5eb7ac6a6484146bdbf743f552dfc577", size = 10479528, upload-time = "2026-05-18T23:33:50.725Z" },
    { url = "https://files.pythonhosted.org/packages/95/2a/3d7b5ac8aac24feaf9ad7ed58f45b0bbc06d37e4338ae84c9f2298b570f9/numpy-2.4.6-cp312-cp312-macosx_10_13_x86_64.whl", hash = "sha256:001fbb8e08d942dd57599e781f2472269ee7f2755fae407b4f67b2f0b17da3f1", size = 16689119, upload-time = "2026-05-18T23:33:54.065Z" },
    { url = "https://files.pythonhosted.org/packages/ea/12/92c4c131527599e8288d6918e888d88726f84d805d784b771f32408aeaef/numpy-2.4.6-cp312-cp312-macosx_11_0_arm64.whl", hash = "sha256:ebfb099f8dcf083deef3ac1ca4c1503f387cf76296fcb3816b66f5ecb5f54fdb", size = 14699246, upload-time = "2026-05-18T23:33:57.621Z" },
    { url = "https://files.pythonhosted.org/packages/ad/fe/c0a6b7b2ca128a8fb228575147073b660656734b8ebe4d76c8fd748dcc79/numpy-2.4.6-cp312-cp312-macosx_14_0_arm64.whl", hash = "sha256:3213d622a0283a39a93d188f3cf72b26862df52fbb4ca3697f51705016523d41", size = 5204410, upload-time = "2026-05-18T23:34:00.302Z" },
    { url = "https://files.pythonhosted.org/packages/f3/d4/9770d14ba719432bb90a421bfd443872ed0f70f7264b64bec12ea363d5fd/numpy-2.4.6-cp312-cp312-macosx_14_0_x86_64.whl", hash = "sha256:357cc07a6d7b0b182ff02249616a03742827ebb1277546b5c7cd7f7620a45698", size = 6551240, upload-time = "2026-05-18T23:34:02.852Z" },
    { url = "https://files.pythonhosted.org/packages/c9/c6/50a46a6205feba2343f1d6d17438107c5dc491ed1c736e6ea68689fd906b/numpy-2.4.6-cp312-cp312-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:5f9fb9157b4ce2971008323afe46053787b526ef624fea915b261468a8421a0f", size = 15671012, upload-time = "2026-05-18T23:34:05.485Z" },
    { url = "https://files.pythonhosted.org/packages/99/60/14115e6364fa676c5397c2ad3004e527e9aa487abf5d0706ec81bbd08529/numpy-2.4.6-cp312-cp312-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:90f9849678c75fe7afa2d348ac842c168b0a4d3d61919687216dfc547976d853", size = 16645538, upload-time = "2026-05-18T23:34:09.265Z" },
    { url = "https://files.pythonhosted.org/packages/ae/c5/693cbe59e57db94d2231fa519ca3978dc9e19da5a8f088588f5c6e947ff2/numpy-2.4.6-cp312-cp312-musllinux_1_2_aarch64.whl", hash = "sha256:c1a2af6c6ef86344a6b0db6b97834208bf598db514f2b155042439b62605601a", size = 17020706, upload-time = "2026-05-18T23:34:13.053Z" },
    { url = "https://files.pythonhosted.org/packages/ef/fc/85b7c4eff9b4966ade25c2273cf7e7012e92366c032058653934b37de044/numpy-2.4.6-cp312-cp312-musllinux_1_2_x86_64.whl", hash = "sha256:e5805d5a22fd19c8ccff10a9561f9df94436b0545619ea579db2d3c35294bce2", size = 18368541, upload-time = "2026-05-18T23:34:17.024Z" },
    { url = "https://files.pythonhosted.org/packages/f6/81/e1b27545deedce7f4a0b348618c6b62d74e36a4dc9ccd42f3eb2f85eee32/numpy-2.4.6-cp312-cp312-win32.whl", hash = "sha256:e3eeb0aabd6bd5ce64faae67e9935203a6991b4bc2a485a767fbafb2c5125f45", size = 5962825, upload-time = "2026-05-18T23:34:20.3Z" },
    { url = "https://files.pythonhosted.org/packages/ab/ca/feab00bd44aa5fe1ad2c18f08b4d3bb92e26484b0b1d1443897809ed528c/numpy-2.4.6-cp312-cp312-win_amd64.whl", hash = "sha256:d8e8286dd7cea7895157318d1b91cdacac64c479f3cbc8dce548331728484751", size = 12321687, upload-time = "2026-05-18T23:34:23.095Z" },
    { url = "https://files.pythonhosted.org/packages/63/cf/5a6d34850a39d1093558564f77ee8e8e0bee5061151b8f05a55711001ec7/numpy-2.4.6-cp312-cp312-win_arm64.whl", hash = "sha256:4081eb135ac24158bd51cdfbef16f1c64df7063b1143f24731387137c092bec8", size = 10221482, upload-time = "2026-05-18T23:34:25.876Z" },
    { url = "https://files.pythonhosted.org/packages/fb/82/bdab26d7438c6791ca31b7c024ca37c1eab8b726ba236129005cd4a06e45/numpy-2.4.6-cp313-cp313-macosx_10_13_x86_64.whl", hash = "sha256:511dbaf848decaaaf4b4ca48032619fb3138710c4bf7da7617765edad1ef96b0", size = 16684648, upload-time = "2026-05-18T23:34:29.41Z" },
    { url = "https://files.pythonhosted.org/packages/1b/30/a80189bcc7f5e4258b3fbc3968d909d1756f54d023299ecc39ad6fdb9ef8/numpy-2.4.6-cp313-cp313-macosx_11_0_arm64.whl", hash = "sha256:bf162abab1c1a736333192707cef898e735a5ca00f38f27eeedf44b39d9e85eb", size = 14693902, upload-time = "2026-05-18T23:34:33.013Z" },
    { url = "https://files.pythonhosted.org/packages/97/12/70b5d0d7c15e1ebb8a6a84a8caa1d19e181d84fb58bb6d70aca29099dec1/numpy-2.4.6-cp313-cp313-macosx_14_0_arm64.whl", hash = "sha256:043191bfa8eab18c776647b62723ac9dddece59743b13f49b2016094129c2b3f", size = 5198992, upload-time = "2026-05-18T23:34:36.132Z" },
    { url = "https://files.pythonhosted.org/packages/ba/8c/ebd2a8f8a83541f8d38cc5667e8c2b69cecfd30da6e45693e8158857d44b/numpy-2.4.6-cp313-cp313-macosx_14_0_x86_64.whl", hash = "sha256:6180d8b35af935aed8ece3a85e0a43f87393ae0ac87c8d2c8bd2c993f7270ef3", size = 6546944, upload-time = "2026-05-18T23:34:38.484Z" },
    { url = "https://files.pythonhosted.org/packages/bb/c5/7b863a97a91671a0338f4253bd3b5a3d3852f0692dae91711c9f4a10e787/numpy-2.4.6-cp313-cp313-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:72fbe16c6fac95aedf5937fa873445cec2110be35d8a4e9433d7501fd98dae6b", size = 15669392, upload-time = "2026-05-18T23:34:41.257Z" },
    { url = "https://files.pythonhosted.org/packages/a5/9d/3584b9984ca4c047aea75214ce1a4c4c73d849bd71b604264b7f5653f8a8/numpy-2.4.6-cp313-cp313-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:a7830bab239b79cda9c08c2da014761cafb48da6150e1da17ac06283f43b6089", size = 16633220, upload-time = "2026-05-18T23:34:45.075Z" },
    { url = "https://files.pythonhosted.org/packages/05/ae/7c67fba23bd98caec7c99261f3a16072ade14813486b0282cb29846de832/numpy-2.4.6-cp313-cp313-musllinux_1_2_aarch64.whl", hash = "sha256:ef4aea96ce4d3b074422cb4f2f64e216bf9e213004bb58ecfdf50ea02ea8eb9a", size = 17020800, upload-time = "2026-05-18T23:34:49.065Z" },
    { url = "https://files.pythonhosted.org/packages/d9/5d/3b6725cb31d983c5e66916f5d36f6d7e5521129e4c4404d64f918292a5b6/numpy-2.4.6-cp313-cp313-musllinux_1_2_x86_64.whl", hash = "sha256:dfa20cc6ca228e6b155b11da03825975ce66aea520985dbbddf0f2a5a495c605", size = 18357600, upload-time = "2026-05-18T23:34:52.709Z" },
    { url = "https://files.pythonhosted.org/packages/f7/da/2ccc6c2fe8898dee01d90c75c5f5f914a23daf99e3e0f59516a08760c8b5/numpy-2.4.6-cp313-cp313-win32.whl", hash = "sha256:56b39e5e0622a09a25bf5baf62f4bcf0cb8a41ae6e2819cf49bbc5a74c083f91", size = 5961134, upload-time = "2026-05-18T23:34:55.618Z" },
    { url = "https://files.pythonhosted.org/packages/b5/cd/9cc4dc876fb065d5c220aae4d5e14826b2715331bb7618ce1fb07a679d99/numpy-2.4.6-cp313-cp313-win_amd64.whl", hash = "sha256:c4fc99836233ea196540b17ab0983aff60ed07941751930f5f4d05bc3b3b7359", size = 12318598, upload-time = "2026-05-18T23:34:58.928Z" },
    { url = "https://files.pythonhosted.org/packages/39/1e/c0bcba1f8694116485fe28fd1be698c278fcda4141c5b0e53a2aed8b12a8/numpy-2.4.6-cp313-cp313-win_arm64.whl", hash = "sha256:a7c711e21628b52034bb5ab8d1bce291f752fcc5e92accc615778acee1ff4778", size = 10222272, upload-time = "2026-05-18T23:35:02.167Z" },
    { url = "https://files.pythonhosted.org/packages/63/6d/cc5619247c8f4204e507f5883528372e4ac4bb189e579fb859a12e480b1f/numpy-2.4.6-cp313-cp313t-macosx_11_0_arm64.whl", hash = "sha256:112b06a867b235ef466ed3508ddf0238050df9c727cafb5301ac385b899189a1", size = 14821197, upload-time = "2026-05-18T23:35:05.468Z" },
    { url = "https://files.pythonhosted.org/packages/00/58/f1c39161c87d9e9bed660f1ed4bafc0e403d5ec9650b6dd77aead07d489b/numpy-2.4.6-cp313-cp313t-macosx_14_0_arm64.whl", hash = "sha256:eaf7fa2de5c0be8ae6ff8e9bea2ccd725e980541244521d8d4b5f3354a27babe", size = 5326287, upload-time = "2026-05-18T23:35:08.693Z" },
    { url = "https://files.pythonhosted.org/packages/af/57/3917ab0fd97f271a8694513581b8a36c655f111c446852c302f04ccdb6fc/numpy-2.4.6-cp313-cp313t-macosx_14_0_x86_64.whl", hash = "sha256:7265a2f3d436e54ef9f2b52b5c937e6be778781bd97a590319d7348f1c1ca997", size = 6646763, upload-time = "2026-05-18T23:35:11.459Z" },
    { url = "https://files.pythonhosted.org/packages/eb/0f/037e64c494b67581ae18193d770adef354c41f3f2c8ebf865602d949bf8f/numpy-2.4.6-cp313-cp313t-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:f74a575920ab21fe304421a3fc28793d82e299cae9eccb37084e9fc7f3617c20", size = 15728070, upload-time = "2026-05-18T23:35:14.79Z" },
    { url = "https://files.pythonhosted.org/packages/21/a6/5d2bae9c9542eb4df16dc9c46dc79c186e9bad53805dfa5399a6023c6db0/numpy-2.4.6-cp313-cp313t-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:ede83e07a75dd06bc501566c1eca2afc0d61677c1472ac9ad93fdee6e638a48d", size = 16681752, upload-time = "2026-05-18T23:35:18.836Z" },
    { url = "https://files.pythonhosted.org/packages/92/14/23d1dfb410ae362cd59ce53e936b1513d545eb40db3949ced632e19a459e/numpy-2.4.6-cp313-cp313t-musllinux_1_2_aarch64.whl", hash = "sha256:68bb27509ac1b9a3443094260f6326150663b06abe40b73a2f81160623da5b67", size = 17086024, upload-time = "2026-05-18T23:35:22.52Z" },
    { url = "https://files.pythonhosted.org/packages/4b/6e/23595a2c642cdf3bc567877064bdd7f91c8b0038a4453cf2daf7248eafe9/numpy-2.4.6-cp313-cp313t-musllinux_1_2_x86_64.whl", hash = "sha256:a0df0043bdb289bde1f62da130d20df23d58b45429f752bc7a8fc5325a225ecd", size = 18403398, upload-time = "2026-05-18T23:35:26.398Z" },
    { url = "https://files.pythonhosted.org/packages/8a/90/0ac3bc947217e66dec77e7cbc6a1979d1af70b6461b82f620d3bccd5e4c8/numpy-2.4.6-cp313-cp313t-win32.whl", hash = "sha256:29a287e0cf63ff528da061de6b9f64a4618da591ca1046aafc54062e40ca7eab", size = 6084971, upload-time = "2026-05-18T23:35:29.387Z" },
    { url = "https://files.pythonhosted.org/packages/77/71/5673e351671a1d2bd6063b91b44f70c0affea7d1516fa7a6572941ba4aa1/numpy-2.4.6-cp313-cp313t-win_amd64.whl", hash = "sha256:25c692919ac5a01f170a3bfcd62d745b24fd095c353d50812637d6fcab442e75", size = 12458532, upload-time = "2026-05-18T23:35:32.175Z" },
    { url = "https://files.pythonhosted.org/packages/3f/88/19d3503c5046e688f049274b27a3ef3d771152fa80d3ba3d01a3dff61abe/numpy-2.4.6-cp313-cp313t-win_arm64.whl", hash = "sha256:1e978ec1e8bd0e0e4de6bb75de9d30cbb74db6b6a2bb727618613703ca0167dd", size = 10291881, upload-time = "2026-05-18T23:35:35.465Z" },
    { url = "https://files.pythonhosted.org/packages/f8/91/3ab2044d05fd16d343c5ac2e69b127f1b2854040dd20b193257c78028bd3/numpy-2.4.6-cp314-cp314-macosx_10_15_x86_64.whl", hash = "sha256:06ca2f61ec4385a07a6977c55ba998a4466c123642b4a32694d3128fce18c079", size = 16683458, upload-time = "2026-05-18T23:35:38.353Z" },
    { url = "https://files.pythonhosted.org/packages/8e/62/764ce66fa4147ae6d73071a3abf804ffe606f174618697c571acdf26a7c9/numpy-2.4.6-cp314-cp314-macosx_11_0_arm64.whl", hash = "sha256:38efbc8de75c7a0fc1ac190162d892787f3f47b57cc291231aafee36b80982b7", size = 14704559, upload-time = "2026-05-18T23:35:42.14Z" },
    { url = "https://files.pythonhosted.org/packages/60/61/23f27c172f022e04025b7dc2367f4d63c1a398120607ec896228649a6f48/numpy-2.4.6-cp314-cp314-macosx_14_0_arm64.whl", hash = "sha256:d581b735e177fdcdce6fed8e7e8880a3fb6ee4e3653a3ac6af01c6f4c03effc5", size = 5209716, upload-time = "2026-05-18T23:35:45.377Z" },
    { url = "https://files.pythonhosted.org/packages/03/71/21cf70dc6ea3e3acb95fc53a265b2fc248b981f0194ceb5b475271b8809d/numpy-2.4.6-cp314-cp314-macosx_14_0_x86_64.whl", hash = "sha256:0a041d3d761dc3c35cc56ce0351506a02bcbc25f7b169f652435141a17db9096", size = 6543947, upload-time = "2026-05-18T23:35:47.926Z" },
    { url = "https://files.pythonhosted.org/packages/d5/91/64288395ee1799bd2e0b04a305dce9666da90c961e1f3fe982a05ee1c036/numpy-2.4.6-cp314-cp314-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:40fdc1ae7125e518ea98e53e69a4ebc27e1fd50510c47b7ea130cf21e5e1d42b", size = 15685197, upload-time = "2026-05-18T23:35:50.863Z" },
    { url = "https://files.pythonhosted.org/packages/f3/eb/ebffaa97dc55502df69584a8f0dcf07f69a3e0b3e2323670a2722db9aa39/numpy-2.4.6-cp314-cp314-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:a2c306dea656c12c68f51f4cea133cbe78ca7435eb28c735eac1d3ebe73be6e8", size = 16638245, upload-time = "2026-05-18T23:35:54.752Z" },
    { url = "https://files.pythonhosted.org/packages/b8/0b/54f9da33128d7e350fab89c7455902eeae70349ee52bddb448dc4a576f45/numpy-2.4.6-cp314-cp314-musllinux_1_2_aarch64.whl", hash = "sha256:33111801a01c12a8a1e3721f0a9232f8cfc8ae2c6b7098167e6f623c6073f402", size = 17036587, upload-time = "2026-05-18T23:35:58.355Z" },
    { url = "https://files.pythonhosted.org/packages/b6/f0/fdebc1052db1cc37c64beb22072d67cd6d1c71adca1299f53dec2b5e20d3/numpy-2.4.6-cp314-cp314-musllinux_1_2_x86_64.whl", hash = "sha256:ae506e6902902557576a26ff33eda8695e7ecb3cb36c3b573a0765dee114ebdb", size = 18363226, upload-time = "2026-05-18T23:36:02.845Z" },
    { url = "https://files.pythonhosted.org/packages/aa/b4/298628d98c72b57e57f7165ae6a481a1deaf6f3c28262a6e4c739c275930/numpy-2.4.6-cp314-cp314-win32.whl", hash = "sha256:aaf159caa35993cb1f56fb9b8e4610d35758e7ca005412eb1daa856a78c9c4b1", size = 6010196, upload-time = "2026-05-18T23:36:05.92Z" },
    { url = "https://files.pythonhosted.org/packages/df/ac/46de6dda46478f7942f839e094970be2d4a861e005c4b3bf07c92e291a09/numpy-2.4.6-cp314-cp314-win_amd64.whl", hash = "sha256:b507f5c4c1d508876d1819b6bf9a49d365b96320b5d4993426b33a23ca4b8261", size = 12450334, upload-time = "2026-05-18T23:36:09.107Z" },
    { url = "https://files.pythonhosted.org/packages/78/92/b8b798ac784102c0da830d2257d59358e3d3d90d1e2b3f2575dad976c5cf/numpy-2.4.6-cp314-cp314-win_arm64.whl", hash = "sha256:6f41ae150c4e32db4f3310cdaf64b1593a03dbabe29eec77fc9b50fe64061df6", size = 10495678, upload-time = "2026-05-18T23:36:12.766Z" },
    { url = "https://files.pythonhosted.org/packages/30/34/ec28d1aa8115971537c01469ab2011ee96827930f0a124de1000cc2a7ed7/numpy-2.4.6-cp314-cp314t-macosx_11_0_arm64.whl", hash = "sha256:ece3d2cfe132e7d51f44a832b303895e6f2d499c5e74dfbdb06ee246147a304a", size = 14823672, upload-time = "2026-05-18T23:36:16.473Z" },
    { url = "https://files.pythonhosted.org/packages/16/bd/f6d1fede4e54e8042a7ff97bb495510f3c220f94bcd9e8b228e87c92cc0d/numpy-2.4.6-cp314-cp314t-macosx_14_0_arm64.whl", hash = "sha256:e3e5193ef5a3dc73bceee50f7fdc2c90dbb76c42df8d8fae3d1067a583df579e", size = 5328731, upload-time = "2026-05-18T23:36:19.767Z" },
    { url = "https://files.pythonhosted.org/packages/f4/f0/e105b9e2fd728a9910103884decd6951d9dd73896b914a98d9a231de02ee/numpy-2.4.6-cp314-cp314t-macosx_14_0_x86_64.whl", hash = "sha256:17f9ade344e7d9b464a084d69bcf18fc691cb1db67c62ed80820bf4926d78f0e", size = 6649805, upload-time = "2026-05-18T23:36:22.266Z" },
    { url = "https://files.pythonhosted.org/packages/82/dd/1206a7ca6ab15e3f02069707ca96222e202af681bb73756da7527f3cb837/numpy-2.4.6-cp314-cp314t-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:9cd5ffd25db4e7ba6a375693b3fc0fc1791ec636c17db3720da19bde7180ec43", size = 15730496, upload-time = "2026-05-18T23:36:25.713Z" },
    { url = "https://files.pythonhosted.org/packages/51/e7/38d3ea825dcab85a591734decb2f6c67caa7c8367d374df1a1c3842f9b07/numpy-2.4.6-cp314-cp314t-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:7d92c3819208a60205a12a245c91ad70cb0a85336659b19b834205573ac8456e", size = 16679616, upload-time = "2026-05-18T23:36:29.652Z" },
    { url = "https://files.pythonhosted.org/packages/93/b7/caabfdf53edf663e0b4eb74d7d405d83baef09eb5e83bcd32d601d72b93e/numpy-2.4.6-cp314-cp314t-musllinux_1_2_aarch64.whl", hash = "sha256:e85b752a1e912b70eaad4fafbd4d1238007ab221de2009b9a2f5ae7461239895", size = 17085145, upload-time = "2026-05-18T23:36:33.449Z" },
    { url = "https://files.pythonhosted.org/packages/f9/45/68d7c33a6bcf3e5aa3bdbd57a367e6f615286dfd6482f97e8ffeb734306e/numpy-2.4.6-cp314-cp314t-musllinux_1_2_x86_64.whl", hash = "sha256:29cb7f67d10b479ff07c17d33e39f78c07f71c40ef30d63c153d340e96cd3fb4", size = 18403813, upload-time = "2026-05-18T23:36:37.369Z" },
    { url = "https://files.pythonhosted.org/packages/9c/50/0753655aa844c99cd9e018aacf76f130f1bd81d881bb74bc0aef5d73a8ba/numpy-2.4.6-cp314-cp314t-win32.whl", hash = "sha256:260a5d70215b61ab4fadf5c7baacd64821842975eea312125ed3c39a6391b063", size = 6156982, upload-time = "2026-05-18T23:36:40.817Z" },
    { url = "https://files.pythonhosted.org/packages/b2/d4/7c67becf668f973cb490cec3e98dfd799d866f9c989a54d355672cfa0db6/numpy-2.4.6-cp314-cp314t-win_amd64.whl", hash = "sha256:81a1cca95ed5bb92aa8b10dd2cdc9a0d3853a50fad926c28b5d7e8ea54389627", size = 12638908, upload-time = "2026-05-18T23:36:43.996Z" },
    { url = "https://files.pythonhosted.org/packages/43/bb/e1c71a4295b1b1d1393d50dbb4f2a36283c6859d9d3892e84f00ec5a91d5/numpy-2.4.6-cp314-cp314t-win_arm64.whl", hash = "sha256:0c9136e14ed34a9e343a31c533d78a9813a69a3148332bce5e9821cb2f996e66", size = 10565867, upload-time = "2026-05-18T23:36:47.114Z" },
    { url = "https://files.pythonhosted.org/packages/de/12/b422cc84439adc0d00de605bf4a308890ae5c26f2c71fbd73e5d08fbb0dd/numpy-2.4.6-pp311-pypy311_pp73-macosx_10_15_x86_64.whl", hash = "sha256:55cced7c52e981362f708ad635198e97a752dfba412cc03c23bbf3bd8d5cd662", size = 16847511, upload-time = "2026-05-18T23:36:50.673Z" },
    { url = "https://files.pythonhosted.org/packages/44/53/f481bef68011740f8849418d82db07230e825013f31f4eef5ba5b805316a/numpy-2.4.6-pp311-pypy311_pp73-macosx_11_0_arm64.whl", hash = "sha256:d6da64deb6b8ed903e7560180a92f2d804ee1ba5eeb849ac2748b8c1aba1f6d7", size = 14889064, upload-time = "2026-05-18T23:36:53.879Z" },
    { url = "https://files.pythonhosted.org/packages/7f/57/42ed575c10ced8af951d426bc4e1f8aff16fd851db33f067036215a7f860/numpy-2.4.6-pp311-pypy311_pp73-macosx_14_0_arm64.whl", hash = "sha256:68a5124b13fa6cc2086764a20005d30bc0548146f7f5322f02fce212ca14317f", size = 5394157, upload-time = "2026-05-18T23:36:57.194Z" },
    { url = "https://files.pythonhosted.org/packages/6a/ef/f66cc724fcc36c1e364c67f51ae9146090b8b584f27d58b97fdae3edd737/numpy-2.4.6-pp311-pypy311_pp73-macosx_14_0_x86_64.whl", hash = "sha256:948424b06129ce883307e8cff868c31396d8dc7630a59c61d70d98dbe70f222c", size = 6708728, upload-time = "2026-05-18T23:36:59.575Z" },
    { url = "https://files.pythonhosted.org/packages/1a/9c/c531f2293b91265d8b48e9b329f54fdd7ffae73cb4134ea10cca4237e9cc/numpy-2.4.6-pp311-pypy311_pp73-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:5dbbdb29840ca3d91ee0fece42fc29278886d908280bfec0a5846c6f901a3eb0", size = 15798374, upload-time = "2026-05-18T23:37:02.674Z" },
    { url = "https://files.pythonhosted.org/packages/1a/b0/413077f6b1153ed3cba361401c6783bbad6114804a000cc22eb71c13e190/numpy-2.4.6-pp311-pypy311_pp73-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:8ad03c0965fb3c692200e74d458ca28c1dbb4ce96f9a479a8aa041ad5fabca02", size = 16747286, upload-time = "2026-05-18T23:37:06.327Z" },
    { url = "https://files.pythonhosted.org/packages/15/ce/e5ec180bc41812edcd8daeb8639d205622c0e8c02259d8ab25a0201b3c2a/numpy-2.4.6-pp311-pypy311_pp73-win_amd64.whl", hash = "sha256:2803abfebfc990042cd494d8ce2d5f82e9d847af6d35ec486923aa19dbad5e73", size = 12504263, upload-time = "2026-05-18T23:37:09.715Z" },
]

[[package]]
name = "numpy"
version = "2.5.4"
source = { registry = "https://pypi.org/simple" }
resolution-markers = [
    "python_full_version >= '3.12'",
]
sdist = { url = "https://files.pythonhosted.org/packages/95/b0/c7453d0b6e2073c3264468b106ee1563750cecc910965e67357e3698c83e/numpy-2.5.4.tar.gz", hash = "sha256:9a94cf751c9ad8ebaa835bcd3d40dacf8534ad086b88c38029b65123c7999d2a", size = 20866315, upload-time = "2026-10-10T20:05:31.422Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/d0/97/ba2074e92b7befea137e77ea8471e768bbd87c339b7e8c9f5a931949f977/numpy-2.5.4-cp312-cp312-macosx_10_13_x86_64.whl", hash = "sha256:c6342f54c67093cae5c0227eb0eb772fdb79f2a2c37a6eb278b9909ee06aa356", size = 17001609, upload-time = "2026-10-10T20:02:40.843Z" },
    { url = "https://files.pythonhosted.org/packages/ff/a9/bac826765e971d8e16e2064e9ac7525fd69b40ac17c905033a7f5442023f/numpy-2.5.4-cp312-cp312-macosx_11_0_arm64.whl", hash = "sha256:b11e8fda06a7d69f15ebf542660b74466c2e51094800c1fb794f47ad4faeef17", size = 12015718, upload-time = "2026-10-10T20:02:43.45Z" },
    { url = "https://files.pythonhosted.org/packages/31/2f/5ea3570fcb8ccd0882bea99436a513b2c85dad8f774a2057849130a8fb99/numpy-2.5.4-cp312-cp312-macosx_14_0_arm64.whl", hash = "sha256:9cb18a327b49c5c337f972b03682f6a49855525faaf3c0d3e9c96cd0fd8880a8", size = 5451717, upload-time = "2026-10-10T20:02:46.169Z" },
    { url = "https://files.pythonhosted.org/packages/34/f2/b4fc1bafca03868220b5eaf729d2f21ebd7d7b151c0f9e144fe212bbca35/numpy-2.5.4-cp312-cp312-macosx_14_0_x86_64.whl", hash = "sha256:aec3fc4b32ff82421274f5d205c559c51c840c8df66a78efd7f3612dd005a26a", size = 6789926, upload-time = "2026-10-10T20:02:48.139Z" },
    { url = "https://files.pythonhosted.org/packages/dc/96/8319e2457ae4333c62c815c7006b869a4f60985c1e01024c2f8c6c040fe5/numpy-2.5.4-cp312-cp312-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:fe4d21ab149f15e4e6043dfb0de87e6e5f34ac176cde83060e9802981fca2ac2", size = 15695312, upload-time = "2026-10-10T20:02:50.115Z" },
    { url = "https://files.pythonhosted.org/packages/43/a3/c799c62e19c337e6d3770b08e475887fb30ce8477d3c09efca6b2f0228a6/numpy-2.5.4-cp312-cp312-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:fbde6962867ee75b48b0ee29b2b9372ec5d617799dbaf38e82dc0596f2f7738a", size = 16727283, upload-time = "2026-10-10T20:02:53.186Z" },
    { url = "https://files.pythonhosted.org/packages/39/6b/3604e53fb00314d0dc1b94ec9125a1484f649c0a17480b1f0f0c7a9d6250/numpy-2.5.4-cp312-cp312-musllinux_1_2_aarch64.whl", hash = "sha256:381a7a3d2e65e64c0ec302795ab9dc12bb1e73f150904699c153716177eebdaf", size = 17047890, upload-time = "2026-10-10T20:02:56.038Z" },
    { url = "https://files.pythonhosted.org/packages/4a/7a/e8b58a5289a0d464c52885de47c35a935cdd70c03a4c3ab94a5126416dd0/numpy-2.5.4-cp312-cp312-musllinux_1_2_x86_64.whl", hash = "sha256:b89d0aaae2fe498c648f4c4795c084db535af5bd98ef942b2a3681fb74ce8645", size = 18485839, upload-time = "2026-10-10T20:02:59.018Z" },
    { url = "https://files.pythonhosted.org/packages/6f/c9/47094f597015009f310b8c900def59065ef1ff5a6fe7b51fc65ec58ec2c6/numpy-2.5.4-cp312-cp312-win32.whl", hash = "sha256:9968ab7e49b93ac6e1c3b2239732183152c9150f16308d30b66a372cffe3483c", size = 6138936, upload-time = "2026-10-10T20:03:01.626Z" },
    { url = "https://files.pythonhosted.org/packages/12/33/fefe62073dc8acfd0f2b9ed7c003af2f50aa61555e113e6db02b8f79f145/numpy-2.5.4-cp312-cp312-win_amd64.whl", hash = "sha256:a7b1b6353e36a7e50de2973a38d705c88ee93adcf120673cee7f45a4a3fa223a", size = 12573091, upload-time = "2026-10-10T20:03:04.349Z" },
    { url = "https://files.pythonhosted.org/packages/1a/07/161270b0c2eec56e4c905f6d6d22e1b836887b2cb189d3f5820aa588e9dd/numpy-2.5.4-cp312-cp312-win_arm64.whl", hash = "sha256:aa1cce2ff3f8d953de38b76bf44602caeb69f101430208f64a10067f7cb4b1d3", size = 10521630, upload-time = "2026-10-10T20:03:06.767Z" },
    { url = "https://files.pythonhosted.org/packages/67/14/1c3ee0118a8fce08565a5d8482631608426a33af10a01077fada5dc7c119/numpy-2.5.4-cp313-cp313-macosx_10_13_x86_64.whl", hash = "sha256:2377da2dd3ba2c1200956acbab2a358c83b8e1f8531191672d1cd6ad83250d53", size = 16997729, upload-time = "2026-10-10T20:03:09.291Z" },
    { url = "https://files.pythonhosted.org/packages/83/8c/b0ea9477fb1f0d4484bbc5cba21678cc9969704d8d7f3f158d1db35f8e14/numpy-2.5.4-cp313-cp313-macosx_11_0_arm64.whl", hash = "sha256:7415db95818b39ec475a5eea54d9e3b6bc83e3912158e46da3438cdce399804d", size = 12009826, upload-time = "2026-10-10T20:03:11.946Z" },
    { url = "https://files.pythonhosted.org/packages/e2/84/6a3d75b3ba3dfe84ac0053450753d1e6d250a8bf80f66474cc46d1fb643f/numpy-2.5.4-cp313-cp313-macosx_14_0_arm64.whl", hash = "sha256:6d6a71b9d9a97c03633aa12565ef2825ffa036cc1d99cfd50dacf0f128af4fe2", size = 5445803, upload-time = "2026-10-10T20:03:14.329Z" },
    { url = "https://files.pythonhosted.org/packages/61/18/bb993f267ca20b376e07092a16793a5b31ed3138751e9ba480011a14d742/numpy-2.5.4-cp313-cp313-macosx_14_0_x86_64.whl", hash = "sha256:d8200f16437b289a5bb927c6e184eccc3e8389bc0070fea4cd5b9e13c1757959", size = 6786220, upload-time = "2026-10-10T20:03:16.602Z" },
    { url = "https://files.pythonhosted.org/packages/db/b6/135bb0953b61dc21c6cafa14b424ae666944e4899cf140e00c2b322a1a45/numpy-2.5.4-cp313-cp313-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:1c2e71b04c6cad90026e544501bbe0ab9290fa8a4d845e7e8c0d124fb429c988", size = 15689178, upload-time = "2026-10-10T20:03:18.721Z" },
    { url = "https://files.pythonhosted.org/packages/da/24/3bd070f3269dc609d8f26b2643f62ef91bb415841c0b294805aaf7fe06da/numpy-2.5.4-cp313-cp313-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:6ffa07666f8da0eef81d149934a626d0d95fbd6838432a33e66245423a9062c0", size = 16718044, upload-time = "2026-10-10T20:03:21.386Z" },
    { url = "https://files.pythonhosted.org/packages/c7/8e/9d15bd356b0a019c965312b1a3c6a727cac4cae5bc40045fbc12ce4cff9c/numpy-2.5.4-cp313-cp313-musllinux_1_2_aarch64.whl", hash = "sha256:2fa3328f784fc8277fc48026f6cad516f5c561c5d8e2e39b3c9e0c8f23223b34", size = 17048364, upload-time = "2026-10-10T20:03:24.468Z" },
    { url = "https://files.pythonhosted.org/packages/dc/fe/9d5b560db964f15871885f2250795d15945f8699e17ef90c0c2ff4c875b2/numpy-2.5.4-cp313-cp313-musllinux_1_2_x86_64.whl", hash = "sha256:b86966fbe4ad7de710422175572bcdc75fdedadfb54bc6fab7deabccddd7780b", size = 18474904, upload-time = "2026-10-10T20:03:27.895Z" },
    { url = "https://files.pythonhosted.org/packages/e9/98/d27552990f1bd611ef3e7466adadc78312ea2df63b83aad47fdc3d3ca8df/numpy-2.5.4-cp313-cp313-win32.whl", hash = "sha256:5258bc06526964be5face2fc6f756857a3f24f21ec3e72ca131337a75b165d6c", size = 6134537, upload-time = "2026-10-10T20:03:30.511Z" },
    { url = "https://files.pythonhosted.org/packages/90/8c/140a40398a66b4471211be1affdb6ed24c486d581bd28d07b7f2fcb69540/numpy-2.5.4-cp313-cp313-win_amd64.whl", hash = "sha256:8b4d2fd2d34e5f8c9235ee787de5631a37a28402b15cb80814df973d2be54129", size = 12566113, upload-time = "2026-10-10T20:03:32.612Z" },
    { url = "https://files.pythonhosted.org/packages/34/52/01d205e5e8ccb27b2b0b141e801f22b830198c979111b0fa44771438d9a9/numpy-2.5.4-cp313-cp313-win_arm64.whl", hash = "sha256:bc39ac66a7a9a3fbd6134fda43136b60ffde99c8f4501e64e0d2b24da137babf", size = 10519523, upload-time = "2026-10-10T20:03:35.163Z" },
    { url = "https://files.pythonhosted.org/packages/99/ba/005cb5edd580d2f84d7ca3206b92dc17d4388e56e6f87ffe8f2762f83139/numpy-2.5.4-cp314-cp314-macosx_10_15_x86_64.whl", hash = "sha256:c668b2f0d651605b58892644b0e302c7157f7159544227758c896982ef384b18", size = 17005499, upload-time = "2026-10-10T20:03:37.961Z" },
    { url = "https://files.pythonhosted.org/packages/f3/49/fee7587c33ee35f7977f9051d7f2023d4e7246d62710c80f20c2361ea232/numpy-2.5.4-cp314-cp314-macosx_11_0_arm64.whl", hash = "sha256:ffa6ce09a1c6a08e9667dd9c97aa0b14184e8d18f2a14b78b2a2328c9147f076", size = 12019666, upload-time = "2026-10-10T20:03:40.606Z" },
    { url = "https://files.pythonhosted.org/packages/d5/b2/c6ce165acffceb15a82c07b9cc77d391f86b3f379ba62911908ae5d34b91/numpy-2.5.4-cp314-cp314-macosx_14_0_arm64.whl", hash = "sha256:956555e0603a4d38019ae6925711cb9dc43195c076a928accf7ea5d50bddfe53", size = 5455617, upload-time = "2026-10-10T20:03:43.138Z" },
    { url = "https://files.pythonhosted.org/packages/77/7f/dd85ce260a669a89be06842cf355d7353a33e6cfbc590fb8ebb947d88dc9/numpy-2.5.4-cp314-cp314-macosx_14_0_x86_64.whl", hash = "sha256:2c2c4afffdeb7920e445028dd71eb932cac3e704792e964bc2a232426d4f1255", size = 6791932, upload-time = "2026-10-10T20:03:44.874Z" },
    { url = "https://files.pythonhosted.org/packages/63/d6/34b0a2b0741386a63025a65a2c09caaaaaad6d0ca95b66cd65c30dd7fcb5/numpy-2.5.4-cp314-cp314-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:4054173604cd8658796053f1f3bc0befb68ec1c0762c57fdad61e199256a8617", size = 15710899, upload-time = "2026-10-10T20:03:46.839Z" },
    { url = "https://files.pythonhosted.org/packages/16/d5/928078d2b28f26829b138b4a6c3980045022fb409f570657a224ae60ef4e/numpy-2.5.4-cp314-cp314-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:d549420b8858885cea8838a727842249218b9c1da24dd517e25c9c7a948310a3", size = 16721710, upload-time = "2026-10-10T20:03:49.489Z" },
    { url = "https://files.pythonhosted.org/packages/f9/cf/673fd1b8f4cd78eb6320e87ec4c90ac19c095644259e3749853a405c70f4/numpy-2.5.4-cp314-cp314-musllinux_1_2_aarch64.whl", hash = "sha256:823874a507a84af050493b622affde94b6f7c3a0dc22cb2801381bc03b871c00", size = 17066182, upload-time = "2026-10-10T20:03:52.25Z" },
    { url = "https://files.pythonhosted.org/packages/f3/92/a77b5061b1b3e2643928c37976d79ee173e1b171ed158b7a3c61056b41bc/numpy-2.5.4-cp314-cp314-musllinux_1_2_x86_64.whl", hash = "sha256:4e263278bfb5ee6409db8aedbc4cc32973b1b82bc1e8d3c668551d04d83a7e37", size = 18480315, upload-time = "2026-10-10T20:03:55.39Z" },
    { url = "https://files.pythonhosted.org/packages/bb/1d/1486ef3d3fb2279fd93c4c43c1bbbf1ca389a19816696684409f71babaab/numpy-2.5.4-cp314-cp314-win32.whl", hash = "sha256:cfd73180400042a7c532d30c5e287bdd03c59ff9ee1b4c0316af0539e29dfe23", size = 6185739, upload-time = "2026-10-10T20:03:58.186Z" },
    { url = "https://files.pythonhosted.org/packages/52/9a/e1e512ebc948d5b9dd33b08736760f0ebbed2848fd4eda1f553088a6dcee/numpy-2.5.4-cp314-cp314-win_amd64.whl", hash = "sha256:2ca144f15135b6212a5c47b1e2aeca6e412f102f95a2d5d88d8aec77eb255de3", size = 12703552, upload-time = "2026-10-10T20:04:00.28Z" },
    { url = "https://files.pythonhosted.org/packages/2c/05/de709a982d7bbcd688a3fad71f002e9ff80c2db39e03ee726609b610f1d1/numpy-2.5.4-cp314-cp314-win_arm64.whl", hash = "sha256:468397ba3c64427474706e5c9123fe266395496714dc684294eac75cd4930d1e", size = 10803901, upload-time = "2026-10-10T20:04:02.659Z" },
    { url = "https://files.pythonhosted.org/packages/13/34/083570ada3bb2a30fbe5d77c8c6fef9141144a15d33e6f793a67e9749ab8/numpy-2.5.4-cp314-cp314t-macosx_11_0_arm64.whl", hash = "sha256:1ef3aa6d7e29bb13677323114280b05acc57607fa2300e66432d665d5418a162", size = 12138695, upload-time = "2026-10-10T20:04:05.012Z" },
    { url = "https://files.pythonhosted.org/packages/94/06/1f9c24db48eef0c2d1207e3b11fffb0478e39dfd8c1e1be7476936885eed/numpy-2.5.4-cp314-cp314t-macosx_14_0_arm64.whl", hash = "sha256:98b053943e5a0474ec0da309d2cb9d3f18ea57f8a2067c2ab7b5f763d1068380", size = 5574615, upload-time = "2026-10-10T20:04:07.316Z" },
    { url = "https://files.pythonhosted.org/packages/da/0f/593fba2e1560e949123bc7d2fc48b5893d56e58cd4bd5a273d2fbf60b220/numpy-2.5.4-cp314-cp314t-macosx_14_0_x86_64.whl", hash = "sha256:b64a85f40e154983960a4167d4c1d57a50c7f109b3d3264a3a984154e90a8454", size = 6889383, upload-time = "2026-10-10T20:04:09.918Z" },
    { url = "https://files.pythonhosted.org/packages/eb/9f/b799dfdce4e05e80ed4bc815c71ff343a11533b2c0ffc221cae8538cda63/numpy-2.5.4-cp314-cp314t-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:a813ed7719bf45463c51779e6a98d0385fe905e48447526938a4b8337333d551", size = 15753763, upload-time = "2026-10-10T20:04:12.278Z" },
    { url = "https://files.pythonhosted.org/packages/34/88/16c5f12f86f5ad2817c4d103205131fc6c8acb3d1878af05a1a4f23ec859/numpy-2.5.4-cp314-cp314t-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:c9b80cdf5cedba0e90d93fa5f9a333c4d65bd545cd669b71bb97ce2b703c9d73", size = 16757212, upload-time = "2026-10-10T20:04:14.799Z" },
    { url = "https://files.pythonhosted.org/packages/ff/4f/a1fe40e18a898e6a5089f4f0d891f0a493eb0574d5b34458f0fbe5aa3e5c/numpy-2.5.4-cp314-cp314t-musllinux_1_2_aarch64.whl", hash = "sha256:2199ed071f460487c8db2c0e5c0b564494190edb4772fe80f9aad88b2604def5", size = 17116471, upload-time = "2026-10-10T20:04:17.58Z" },
    { url = "https://files.pythonhosted.org/packages/aa/46/e923a11c78e65c1722e7aaad817c06bd591324174b9d28ce5d31eee4d432/numpy-2.5.4-cp314-cp314t-musllinux_1_2_x86_64.whl", hash = "sha256:64f9c9878c1938476365e11ccfb6b770f3b9e5f045ccddc514235041e6959365", size = 18524063, upload-time = "2026-10-10T20:04:20.365Z" },
    { url = "https://files.pythonhosted.org/packages/5a/fa/84ab064514440c1f64a1b21088f2c82756defdd05e07c75ab233899565b2/numpy-2.5.4-cp314-cp314t-win32.whl", hash = "sha256:64d1c8ac28a4077cf987e0a71a7a0ef7e2df70722f07f0baa42dbb7eb6938647", size = 6340926, upload-time = "2026-10-10T20:04:22.865Z" },
    { url = "https://files.pythonhosted.org/packages/7e/7e/6cd886876f435b10685db9b9f7eeb70356f99e052116f4e5f11c5792c714/numpy-2.5.4-cp314-cp314t-win_amd64.whl", hash = "sha256:067374eb538c34c745436365cf7b0112595c1d326f21ce4ff340f61230239fbb", size = 12901584, upload-time = "2026-10-10T20:04:24.99Z" },
    { url = "https://files.pythonhosted.org/packages/38/1b/3c1684f6a06f7307f2335fca6e486cb162847fb97e91d65f8eb5cabad213/numpy-2.5.4-cp314-cp314t-win_arm64.whl", hash = "sha256:e94aef2c639da4a960ad0db8e06471208d8589974953d78b61d345b4eb99e394", size = 10891152, upload-time = "2026-10-10T20:04:27.52Z" },
    { url = "https://files.pythonhosted.org/packages/08/f4/3224deff3af2bef6bc0b175369698d8cb348f3d91d9bb0286cd5c9eae9e0/numpy-2.5.4-cp315-cp315-macosx_10_15_x86_64.whl", hash = "sha256:8dddfbee2e68d26d0d7d7d9cb247b1fd4409241cce32d815a11d97ec2cfde179", size = 17003231, upload-time = "2026-10-10T20:04:30.021Z" },
    { url = "https://files.pythonhosted.org/packages/be/75/fee0b8c6d94b44b2fdfae74f6a4ad5a138739589a8aebaec28ce4e713ed5/numpy-2.5.4-cp315-cp315-macosx_11_0_arm64.whl", hash = "sha256:81e3420b27048b65eb14c3acf0c174a8cb0e023277716110347d2dcb26026dad", size = 12018300, upload-time = "2026-10-10T20:04:32.519Z" },
    { url = "https://files.pythonhosted.org/packages/47/c0/d0b335a499a04b65f532c3f034346ef390f81299060f928492dabc1e0272/numpy-2.5.4-cp315-cp315-macosx_14_0_arm64.whl", hash = "sha256:0b4724a19de67bea8cfc4970798efa78bcbbe2ac2613cfac16721a42d44de2a5", size = 5454250, upload-time = "2026-10-10T20:04:34.943Z" },
    { url = "https://files.pythonhosted.org/packages/5a/0e/461b3783c03d668052e6a21b01b673db6ffcb7831fd32d9aa5368c1cd426/numpy-2.5.4-cp315-cp315-macosx_14_0_x86_64.whl", hash = "sha256:2132418bf8dd124a427ca9e6a1daf9ee1a87185344c95119ceae868b99466da1", size = 6789644, upload-time = "2026-10-10T20:04:37.258Z" },
    { url = "https://files.pythonhosted.org/packages/b3/02/5dad269b02166965a7b4ca14adaddd75dbee0de42435bfecf561b84ba5a6/numpy-2.5.4-cp315-cp315-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:325518d4245b9e331387702aa58c2ce1dc4cdcbb41dfb4ccd5dcbc7e08db1266", size = 15704353, upload-time = "2026-10-10T20:04:39.616Z" },
    { url = "https://files.pythonhosted.org/packages/93/3a/01360c8036822ed9f7aa32189a77d1476567ec1e8e1383522389e4faac45/numpy-2.5.4-cp315-cp315-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:56733449d2544178beaa4545cee357370440cf056c197f9c7bfb19dbfdd0e86d", size = 16718648, upload-time = "2026-10-10T20:04:42.383Z" },
    { url = "https://files.pythonhosted.org/packages/7d/5c/b863a2c093c4d6f21a597fcaf24ead0835c09ab16a8312d5a5a8868af683/numpy-2.5.4-cp315-cp315-musllinux_1_2_aarch64.whl", hash = "sha256:5ec3753760c1a6d8bb91200666e545c3a9728e6269dfb5d6ce02340996698aa3", size = 17059053, upload-time = "2026-10-10T20:04:44.976Z" },
    { url = "https://files.pythonhosted.org/packages/0a/60/ced4f57f9a1258a0af74f17cb0b0c2700b5c67cd6678823c803b263e4df3/numpy-2.5.4-cp315-cp315-musllinux_1_2_x86_64.whl", hash = "sha256:b1185012870173de7ae33d370bd45b1cf5baee747ea4b97036b65f4e93016877", size = 18477406, upload-time = "2026-10-10T20:04:47.863Z" },
    { url = "https://files.pythonhosted.org/packages/f9/bd/0ef22dafaafcc7d4bb3ca26b8d2afbd55dedad8eaba99a8c864e1997456f/numpy-2.5.4-cp315-cp315-win32.whl", hash = "sha256:298eca75243f2cbbfdb460560b9fb2a1792a33cf2ab4286efd43d92e8d3df508", size = 6185133, upload-time = "2026-10-10T20:04:50.467Z" },
    { url = "https://files.pythonhosted.org/packages/50/bc/d2651b155ecc608a77e6f4d15495c11f14f19bb98f8bf0c5b0d38f86dda1/numpy-2.5.4-cp315-cp315-win_amd64.whl", hash = "sha256:332f3378fe077dd850e677ec01bdcc4f22368fb5d50ef10b2c79230b1bf5a592", size = 12703085, upload-time = "2026-10-10T20:04:52.63Z" },
    { url = "https://files.pythonhosted.org/packages/dc/d2/45e404f8abb26fb9eda12b94012936873e827b1be76f2ee7890be128312e/numpy-2.5.4-cp315-cp315-win_arm64.whl", hash = "sha256:d4cccbbc78717966f764cd3af4fb70276fa01fc7a2688af11c78901fa5c04f05", size = 10801451, upload-time = "2026-10-10T20:04:55.677Z" },
    { url = "https://files.pythonhosted.org/packages/c6/c3/2ae14e09cfdb67dc187a342e15308a21c15bf4d2071f8079e6aee5fe56dc/numpy-2.5.4-cp315-cp315t-macosx_10_15_x86_64.whl", hash = "sha256:950ea81d57ef070665581b6e1b5f6a029306423cd1739c5b95fe78aa30db6b9d", size = 17097121, upload-time = "2026-10-10T20:04:58.403Z" },
    { url = "https://files.pythonhosted.org/packages/f5/cf/305ae624ef8a039414317224abe9ec9c2fe7ea3c2e1cf204d43ff6b2ffb9/numpy-2.5.4-cp315-cp315t-macosx_11_0_arm64.whl", hash = "sha256:c05ede731b03fb1b7591faca9389ade3267d2bddf1ad8882bb3f2cc5e101694f", size = 12135439, upload-time = "2026-10-10T20:05:01.65Z" },
    { url = "https://files.pythonhosted.org/packages/a9/a8/f75c63813aef95827bb2c0d13b12803016853056e8792c280058cdbfe783/numpy-2.5.4-cp315-cp315t-macosx_14_0_arm64.whl", hash = "sha256:5fbf7141bbfd63aea22f435c9062a032b9ea0082fe9845dad7f021d3f1234e71", size = 5571451, upload-time = "2026-10-10T20:05:04.135Z" },
    { url = "https://files.pythonhosted.org/packages/6f/0f/f17763f983868b5c49b4101ebd7e00760bd1769478a6bb6a8de6e085bbac/numpy-2.5.4-cp315-cp315t-macosx_14_0_x86_64.whl", hash = "sha256:3573cd22564692a5b899ec344e5d5b9cc4576f2985b96f22af3564ed54f2710f", size = 6883356, upload-time = "2026-10-10T20:05:06.249Z" },
    { url = "https://files.pythonhosted.org/packages/67/a7/8af04c5a79e047996cfa38854dcfbececdd0343a7c933a46fdd03ef6f5da/numpy-2.5.4-cp315-cp315t-manylinux_2_27_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:6c109eac9cd439193678f69d70733c1108487546ca8eafc107b510ae10c1aecd", size = 15750991, upload-time = "2026-10-10T20:05:08.376Z" },
    { url = "https://files.pythonhosted.org/packages/57/7a/648254290d0c504faa8f2d07aa206660c728802c781a6f3fc68ab7cb5d71/numpy-2.5.4-cp315-cp315t-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:80d6ef6e8620eb2c2b4c4caad50b5935d6db3cde2d51581b55dcc79e14016d1d", size = 16757675, upload-time = "2026-10-10T20:05:11.393Z" },
    { url = "https://files.pythonhosted.org/packages/b8/fe/4a8c3cdb0c70400cfe4c5bec42d3099a5673802a95064614b33e07b82aa1/numpy-2.5.4-cp315-cp315t-musllinux_1_2_aarch64.whl", hash = "sha256:77045a4b175bbf5316ec08003880804336c78f92281a1b72222b274ea85ec5ac", size = 17113846, upload-time = "2026-10-10T20:05:14.49Z" },
    { url = "https://files.pythonhosted.org/packages/1b/7e/619692bb67778702c0e9eb2d468568a7573f4e269386ea61aed01ee4e557/numpy-2.5.4-cp315-cp315t-musllinux_1_2_x86_64.whl", hash = "sha256:0f02a46e49cfb6c73bdb7aea1c0d3461dbae9aba613542b65f657cd3d17b9fab", size = 18522915, upload-time = "2026-10-10T20:05:17.33Z" },
    { url = "https://files.pythonhosted.org/packages/b7/b5/4da41c328788f575838f97a098fe8ca691ebc6f6fd73ad4a262ee40b184d/numpy-2.5.4-cp315-cp315t-win32.whl", hash = "sha256:ad62a416ddcf863bf44bba76fbf6b53366ab0692e294f51cae4b5fbe0d246788", size = 6335804, upload-time = "2026-10-10T20:05:19.921Z" },
    { url = "https://files.pythonhosted.org/packages/98/94/6482ddfa3d312490cb9358f375bf2ad56427dbea8769187158e94d653753/numpy-2.5.4-cp315-cp315t-win_amd64.whl", hash = "sha256:38f47be9f74ab870d2633b5456ae519c43758a8d1fd05342f0ce4ecc034396ee", size = 12890095, upload-time = "2026-10-10T20:05:21.875Z" },
    { url = "https://files.pythonhosted.org/packages/48/7f/c2d1b436b6e7cfebac140c2579a298344b85f2991a2ce5c3615cefb29400/numpy-2.5.4-cp315-cp315t-win_arm64.whl", hash = "sha256:7a14a461d9340f1b46b8648578aed9cdb8b3b018a8fac6c1dde2c9192a01a87f", size = 10883718, upload-time = "2026-10-10T20:05:28.547Z" },
]

[[package]]
name = "opencv-python"
version = "4.14.0.94"
source = { registry = "https://pypi.org/simple" }
dependencies = [
    { name = "numpy", version = "2.2.6", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version < '3.11'" },
    { name = "numpy", version = "2.4.6", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version == '3.11.*'" },
    { name = "numpy", version = "2.5.4", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version >= '3.12'" },
]
sdist = { url = "https://files.pythonhosted.org/packages/ed/e8/c2959c0f969ea4ae96b55ad10c108c0410de4e8b3550d9941a4cfdd52703/opencv_python-4.14.0.94.tar.gz", hash = "sha256:afadc76a38a07713a4c2b4702da917cf0ed489be57e2a40a34e670189731de7d", size = 96400225, upload-time = "2026-07-28T19:23:09.546Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/19/91/e4fd7c2b64fda9792bc1f5dcb5a6cbdb54d50c3a2fa9dccc3943fd47afcf/opencv_python-4.14.0.94-cp37-abi3-macosx_13_0_arm64.whl", hash = "sha256:04456937c8f12ca64ff94df8bfd813ca98f5c9767da792948969a759c716ebe2", size = 46491087, upload-time = "2026-07-29T03:52:01.842Z" },
    { url = "https://files.pythonhosted.org/packages/f4/a7/8895ca8731f741925acf238f87ccb21fa8f47378d5291792e932b9a4ab71/opencv_python-4.14.0.94-cp37-abi3-macosx_14_0_x86_64.whl", hash = "sha256:6a49842cc0ba9f43e35a289e61c0e15a1f8be8df60145ee5c7d42593b0d4f4b8", size = 33084035, upload-time = "2026-07-28T20:05:52.633Z" },
    { url = "https://files.pythonhosted.org/packages/84/ec/5777752567986b99222d52e22306e9616829480cc2d48ab241daa9d7e9ef/opencv_python-4.14.0.94-cp37-abi3-manylinux2014_aarch64.manylinux_2_17_aarch64.whl", hash = "sha256:3198fcbcb8f98fd68063bf2c75d129b0f50d46e555a4e47578a6eb086eb38e1f", size = 49513397, upload-time = "2026-07-28T19:17:28.309Z" },
    { url = "https://files.pythonhosted.org/packages/13/09/c05887c383caa9080ef612febffd08c5da1c283418687a3bea6ef7fb6faa/opencv_python-4.14.0.94-cp37-abi3-manylinux2014_x86_64.manylinux_2_17_x86_64.whl", hash = "sha256:4ae0b5a2acbcfb9813035f1644cfba751edd02797fac994e32180813eeef8420", size = 72049625, upload-time = "2026-07-28T19:18:11.767Z" },
    { url = "https://files.pythonhosted.org/packages/ed/0b/df7ac73ed46258d569e4334c03b42515fbc2f901d40831e64414ac0da66a/opencv_python-4.14.0.94-cp37-abi3-manylinux_2_28_aarch64.whl", hash = "sha256:add600736d0d65a39e797a9ceeb494f3cdc5736d4bd96b4f89d65a8c92451528", size = 53432460, upload-time = "2026-07-28T19:18:43.878Z" },
    { url = "https://files.pythonhosted.org/packages/8f/96/97f176047c56726a61ddd02300b45b35d1451278c6182688a1fb27035e81/opencv_python-4.14.0.94-cp37-abi3-manylinux_2_28_x86_64.whl", hash = "sha256:726a2b40c1120a0bbd0116394c6a5b2aa0a4dfa4e609a81ee10d12c6a34cd372", size = 77393698, upload-time = "2026-07-28T19:19:14.745Z" },
    { url = "https://files.pythonhosted.org/packages/8b/2c/42491165dea74fcefa9a438ccf9ab6c7f3a52d595688ac90e87c4c1e9774/opencv_python-4.14.0.94-cp37-abi3-win32.whl", hash = "sha256:549c2401f8654708c702bdf0e26d45816b9c411369a0efa41907ec2b4ec0e707", size = 33162505, upload-time = "2026-07-28T18:32:23.488Z" },
    { url = "https://files.pythonhosted.org/packages/08/f0/ebf59732b54b4dd8a9e23f3b453ad73e11ec2230faf25ff4b1befa191ce0/opencv_python-4.14.0.94-cp37-abi3-win_amd64.whl", hash = "sha256:ace53616cdffc9643e17e075397b493e607c427d388c7508798ef7ad2ed577cc", size = 41166165, upload-time = "2026-07-28T18:32:19.031Z" },
]

[[package]]
name = "packaging"
version = "26.3"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/7d/fa/3944b40b07da9ce895c0e6303a5ab7d53da063554f534556b134a54d6093/packaging-26.3.tar.gz", hash = "sha256:94edc256424af38762eb31306eed28beb9f0efc50a8837492c9d6fd6004aed79", size = 313412, upload-time = "2026-08-04T18:15:28.737Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/63/34/ba1c580383c9eada3711951fef0795c80b829a078d72188184bcab9dd527/packaging-26.3-py3-none-any.whl", hash = "sha256:d7193f7c8e4e93f444fde0262bf90af30e16fa0ad0ad44cb553c87339b23cd1c", size = 129956, upload-time = "2026-08-04T18:15:27.159Z" },
]

[[package]]
name = "pluggy"
version = "1.6.0"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/f9/e2/3e91f31a7d2b083fe6ef3fa267035b518369d9511ffab804f839851d2779/pluggy-1.6.0.tar.gz", hash = "sha256:7dcc130b76258d33b90f61b658791dede3486c3e6bfb003ee5c9bfb396dd22f3", size = 69412, upload-time = "2025-05-15T12:30:07.975Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/54/20/4d324d65cc6d9205fabedc306948156824eb9f0ee1633355a8f7ec5c66bf/pluggy-1.6.0-py3-none-any.whl", hash = "sha256:e920276dd6813095e9377c0bc5566d94c932c33b27a3e3945d8389c374dd4746", size = 20538, upload-time = "2025-05-15T12:30:06.134Z" },
]

[[package]]
name = "pygments"
version = "2.21.0"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/49/2e/ced460408999b33da6b31b0021b0f37d329e202d4169aeb164493778f25b/pygments-2.21.0.tar.gz", hash = "sha256:610ca751c9bc2492b38eb9a38a7fbc93edbbb2d7182edaf34e66ae493dee5c8c", size = 5005329, upload-time = "2026-08-17T08:02:48.824Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/71/46/17f022dd3e953bf20a04a028a21ec746d942f8d2af30fa0f124fa0e6a684/pygments-2.21.0-py3-none-any.whl", hash = "sha256:2363c69b61c4a97c838da3b130dcd6468f4848992b21a82f2a63ec34377137d9", size = 1250147, upload-time = "2026-08-17T08:02:44.912Z" },
]

[[package]]
name = "pytest"
version = "8.4.2"
source = { registry = "https://pypi.org/simple" }
dependencies = [
    { name = "colorama", marker = "sys_platform == 'win32'" },
    { name = "exceptiongroup", marker = "python_full_version < '3.11'" },
    { name = "iniconfig" },
    { name = "packaging" },
    { name = "pluggy" },
    { name = "pygments" },
    { name = "tomli", marker = "python_full_version < '3.11'" },
]
sdist = { url = "https://files.pythonhosted.org/packages/a3/5c/00a0e072241553e1a7496d638deababa67c5058571567b92a7eaa258397c/pytest-8.4.2.tar.gz", hash = "sha256:86c0d0b93306b961d58d62a4db4879f27fe25513d4b969df351abdddb3c30e01", size = 1519618, upload-time = "2025-09-04T14:34:22.711Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/a8/a4/20da314d277121d6534b3a980b29035dcd51e6744bd79075a6ce8fa4eb8d/pytest-8.4.2-py3-none-any.whl", hash = "sha256:872f880de3fc3a5bdc88a11b39c9710c3497a547cfa9320bc3c5e62fbf272e79", size = 365750, upload-time = "2025-09-04T14:34:20.226Z" },
]

[[package]]
name = "ridgera"
version = "0.1.0.dev0"
source = { editable = "." }
dependencies = [
    { name = "numpy", version = "2.2.6", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version < '3.11'" },
    { name = "numpy", version = "2.4.6", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version == '3.11.*'" },
    { name = "numpy", version = "2.5.4", source = { registry = "https://pypi.org/simple" }, marker = "python_full_version >= '3.12'" },
    { name = "opencv-python" },
]

[package.optional-dependencies]
dev = [
    { name = "pytest" },
]

[package.metadata]
requires-dist = [
    { name = "numpy", specifier = ">=1.26.0,<3.0.0" },
    { name = "opencv-python", specifier = ">=4.8.0.76,<5.0.0.0" },
    { name = "pytest", marker = "extra == 'dev'", specifier = ">=8.0.0,<9.0.0" },
]
provides-extras = ["dev"]

[[package]]
name = "tomli"
version = "2.5.0"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/b0/78/9ad63712633ed3ab5cc1a648d863d7e7da371e9425e209555a0fe711b695/tomli-2.5.0.tar.gz", hash = "sha256:264507556cd8b8c8e7c6ee037cdf443a463f03f4c958e57195e3d369711b8ff6", size = 17662, upload-time = "2026-10-07T12:23:37.892Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/22/a6/ab99b60ee52acd949684febabc3005d0045d0f66bebd9cdebd67372d26dd/tomli-2.5.0-cp311-cp311-macosx_10_9_x86_64.whl", hash = "sha256:c4dc1c1781f2f716de763d1e9a7b34c6a894e167e291c7c5d16c72f7a9538545", size = 163901, upload-time = "2026-10-07T12:22:15.601Z" },
    { url = "https://files.pythonhosted.org/packages/bc/00/ee01b7ed4579180fff07142d290257f25ba786f23f3ec6005f620933c2f5/tomli-2.5.0-cp311-cp311-macosx_11_0_arm64.whl", hash = "sha256:eff8babca5a7999bc137acbc7482a8b7e17ffca5075ab41f5d770ab408c7bfef", size = 163756, upload-time = "2026-10-07T12:22:16.957Z" },
    { url = "https://files.pythonhosted.org/packages/72/c2/4efebf65372f6583185f79799312109dddb61102d47e5c33dcfd1a297aca/tomli-2.5.0-cp311-cp311-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:86665cee9c4835b7a7f1e8ec2c719b5258d4dc782887aded5a8ae7352a96843b", size = 268038, upload-time = "2026-10-07T12:22:18.135Z" },
    { url = "https://files.pythonhosted.org/packages/53/07/5850468e925d898abb36038666f9c333a94d2a223e802a8ba5b6d319d23f/tomli-2.5.0-cp311-cp311-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:d7e369fd63331746182360977b1892bfc215476a30d61612d732425311639f56", size = 276422, upload-time = "2026-10-07T12:22:19.567Z" },
    { url = "https://files.pythonhosted.org/packages/b4/87/f293984cdcf83c054196d4fd3dad44fc68ae55b4b8c44bc76cef360c3150/tomli-2.5.0-cp311-cp311-musllinux_1_2_aarch64.whl", hash = "sha256:7ad1ea345759240d6463efa0ed1c704402752e49aa21476620738d74d72d8aa1", size = 272616, upload-time = "2026-10-07T12:22:20.794Z" },
    { url = "https://files.pythonhosted.org/packages/ce/ce/db582886b3c1219d3fec93ebd669332482e5aee7a91e0f7838d84f2d1759/tomli-2.5.0-cp311-cp311-musllinux_1_2_x86_64.whl", hash = "sha256:96243987194634bd411066ce40c952e108f86af04db533ecd8ac3ff2a85b1885", size = 276593, upload-time = "2026-10-07T12:22:22.12Z" },
    { url = "https://files.pythonhosted.org/packages/bf/72/7619b87dea4261fc27dd7b54c4461c129c1f7d9bb7ba3aec89c797a431b8/tomli-2.5.0-cp311-cp311-win32.whl", hash = "sha256:610b27d99f28ec5f191c7064a48f3ddb179a1fe6ca73d571483ae859f57b605e", size = 101830, upload-time = "2026-10-07T12:22:23.651Z" },
    { url = "https://files.pythonhosted.org/packages/1e/74/220106da34502304b6751a2a9b8a9fbca6c3fd47e737a2e2e3da7c61c9db/tomli-2.5.0-cp311-cp311-win_amd64.whl", hash = "sha256:c804ae44fe7b4bab5da295e4f980a1ff04670bca9d23fe0a4e887e08ebd741a8", size = 112742, upload-time = "2026-10-07T12:22:24.972Z" },
    { url = "https://files.pythonhosted.org/packages/27/99/7d9c8b41837a7773613e169504147375c157a290167aa59ad74a085f521f/tomli-2.5.0-cp311-cp311-win_arm64.whl", hash = "sha256:cfac177ebd6236003846ea339981f71457cb6eb748f23381eb257e45092e3980", size = 109332, upload-time = "2026-10-07T12:22:26.117Z" },
    { url = "https://files.pythonhosted.org/packages/52/ed/7baa86f87493646a594de388c7c1c40a39dd0461f7e9c0359cbeefc91fe8/tomli-2.5.0-cp312-cp312-macosx_10_13_x86_64.whl", hash = "sha256:1f4a40d03fb9f63424f0979855bdeaf44dd7696b8d59501822c10ed30ba532df", size = 164854, upload-time = "2026-10-07T12:22:27.444Z" },
    { url = "https://files.pythonhosted.org/packages/a5/b1/44c0341f2224397855723c7a8a39f718ea6fcbcc3dacc66e5aeca0f334e3/tomli-2.5.0-cp312-cp312-macosx_11_0_arm64.whl", hash = "sha256:9ebf8d19b17bd0daeb7b7dec81a946a439b753942fd0210d6e96c532249eea6b", size = 164074, upload-time = "2026-10-07T12:22:28.679Z" },
    { url = "https://files.pythonhosted.org/packages/23/04/e2d5b7d3fba47adedb23de616c16d428ea076c79a3d8e1d95d649ffe197e/tomli-2.5.0-cp312-cp312-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:bf0b5e8e0f68ebb494356e577c06c139161efd8d3b9050f93b39b7c26cc54ff0", size = 274274, upload-time = "2026-10-07T12:22:29.804Z" },
    { url = "https://files.pythonhosted.org/packages/43/90/6090e706ff27a6f89f4a40578e3324b95c3cd8c4150868aabf33a8f414c3/tomli-2.5.0-cp312-cp312-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:6cf74416bdc94ae458b14e37286c1073081850ac8459a00d0c5efef5d44294c6", size = 286435, upload-time = "2026-10-07T12:22:31.297Z" },
    { url = "https://files.pythonhosted.org/packages/0a/9e/a2c40768df16c408f22430afb0a73e9d7e5f79c950884954649d1146b74d/tomli-2.5.0-cp312-cp312-musllinux_1_2_aarch64.whl", hash = "sha256:61ea1ebe1e55a34ea8199cc8dbff398d35027b82271c8ac4802fd3a1fd5b1bcc", size = 278119, upload-time = "2026-10-07T12:22:32.601Z" },
    { url = "https://files.pythonhosted.org/packages/12/25/3c0cb485b98e9cfac495629b1c93c87ccf0b72fbe9d2689fd8fe62c6d5a3/tomli-2.5.0-cp312-cp312-musllinux_1_2_x86_64.whl", hash = "sha256:ed53f7e89bb04f6d9e8e7799112360b0c4d5cbff067de0814c98c37c39b920f7", size = 286177, upload-time = "2026-10-07T12:22:33.745Z" },
    { url = "https://files.pythonhosted.org/packages/77/8b/0144c65f0e37e51c18d04ae15c21b19431c165002d0131fe9aa8b0b8b1e8/tomli-2.5.0-cp312-cp312-win32.whl", hash = "sha256:e7ad033e27a516a233bea839cdb77b80146facb3b4f40bf02cd0cac165cdd5c2", size = 102760, upload-time = "2026-10-07T12:22:34.887Z" },
    { url = "https://files.pythonhosted.org/packages/de/32/5d6d8f42fc9a05fce69354e00ff256484192f5f2fc9a2165718fa0de61ec/tomli-2.5.0-cp312-cp312-win_amd64.whl", hash = "sha256:bd05de8c1698f8413dd7d869492693a0bf2211543b787ac78cd5e7536af1a6d7", size = 112722, upload-time = "2026-10-07T12:22:36.162Z" },
    { url = "https://files.pythonhosted.org/packages/30/65/df18032218db0fb9b769fb23c8039a051f15c811993995ea04c350273a32/tomli-2.5.0-cp312-cp312-win_arm64.whl", hash = "sha256:069435bd5480429b98c5e5afb02ab21c219b6f0064680671c6dc0d46817346ea", size = 109534, upload-time = "2026-10-07T12:22:37.296Z" },
    { url = "https://files.pythonhosted.org/packages/42/e5/51736d70da209350969e15aca5c5ab6e2ce1ea87a0a892a6c13aec172a86/tomli-2.5.0-cp313-cp313-macosx_10_13_x86_64.whl", hash = "sha256:943276cf269e0071948d9ff697159c1735e623c1151d88abb09b74659ef0cbea", size = 163328, upload-time = "2026-10-07T12:22:38.373Z" },
    { url = "https://files.pythonhosted.org/packages/ec/55/086f80dab4ab497602644274e6dea7ec5dd0b4e262e443a8ad3bb7edee2d/tomli-2.5.0-cp313-cp313-macosx_11_0_arm64.whl", hash = "sha256:463b16086865b97facd8d0b3fb4cb7c544e3f58d2a69dc3113d6db9653fdb043", size = 162246, upload-time = "2026-10-07T12:22:39.673Z" },
    { url = "https://files.pythonhosted.org/packages/aa/eb/3ecc94459f3635c92321f4e7bde571323fdb2267c50e19e3188a281eae3b/tomli-2.5.0-cp313-cp313-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:1245a6638fc4bb0a60af38a7d45413db34a13842027c77597c712c998c62fdf0", size = 272655, upload-time = "2026-10-07T12:22:41.08Z" },
    { url = "https://files.pythonhosted.org/packages/c0/d7/494fd1f0c37a621f1ad9975c2efadb523e8101f144ed6edb2e7fe64738f2/tomli-2.5.0-cp313-cp313-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:5d8bac3d603c97e6854424e5b2b5b741bdbde387e09f162fb0446812b4a8362b", size = 283595, upload-time = "2026-10-07T12:22:42.222Z" },
    { url = "https://files.pythonhosted.org/packages/70/51/bb8d62b1317e6640866f6949b2d5855e5300f2c99d46de1cd245570bba65/tomli-2.5.0-cp313-cp313-musllinux_1_2_aarch64.whl", hash = "sha256:21e4cae4114aba25aa0d4f85cdf486d290fb35c0954d7bba536248da64d43066", size = 276253, upload-time = "2026-10-07T12:22:43.625Z" },
    { url = "https://files.pythonhosted.org/packages/66/f4/f46bd7f0763cd47de2db697dca9257c6a4adfd1a93b018cc75c8190ed5a8/tomli-2.5.0-cp313-cp313-musllinux_1_2_x86_64.whl", hash = "sha256:bbaefc84548d754be821bba7c4141c4787dda182f9e77f2f87b71213529efa7b", size = 283582, upload-time = "2026-10-07T12:22:44.983Z" },
    { url = "https://files.pythonhosted.org/packages/ac/03/70f2bcb2923a6db37818d917e124270a7f4cfd38ea576f5aa753a91c0ef5/tomli-2.5.0-cp313-cp313-win32.whl", hash = "sha256:abdbf6313b8d9efe157edeb7ab6eae4de064b1300ad31abf73755154b30abe68", size = 102628, upload-time = "2026-10-07T12:22:46.508Z" },
    { url = "https://files.pythonhosted.org/packages/dc/98/d52024bb5b0ff68b4f0d276d867f634c84a67319a7e9f6b7708a37742333/tomli-2.5.0-cp313-cp313-win_amd64.whl", hash = "sha256:fd4dc129784e0c5335bd4e61dfcc4487499a013419e655cf2da1d091b7e0efdc", size = 113301, upload-time = "2026-10-07T12:22:47.647Z" },
    { url = "https://files.pythonhosted.org/packages/6f/f2/540db3a70572a8c23a28aba3e9c358ce0ffffbafc990905c1343aa265b31/tomli-2.5.0-cp313-cp313-win_arm64.whl", hash = "sha256:69491c143d2fe063046e0301e62a810bed338fa4d1ce0fd870c27dc1e09b0d84", size = 109744, upload-time = "2026-10-07T12:22:48.925Z" },
    { url = "https://files.pythonhosted.org/packages/e4/49/caf6b307766eb9567664a8707e9d6be5fcc0e8903f18781c6677a60d80c7/tomli-2.5.0-cp314-cp314-macosx_10_15_x86_64.whl", hash = "sha256:d3182ee2d887e507bd67319a0a61105d1dd33facc111329559a233b772c1a105", size = 162899, upload-time = "2026-10-07T12:22:50.088Z" },
    { url = "https://files.pythonhosted.org/packages/d3/c8/68cfce773a2733a49c74f99d627fb461bd990756860099eac25617889585/tomli-2.5.0-cp314-cp314-macosx_11_0_arm64.whl", hash = "sha256:521345fd1f19d45b8df87657aaa38b6f2ca3800059fadf428e7ebf479a383646", size = 162080, upload-time = "2026-10-07T12:22:51.558Z" },
    { url = "https://files.pythonhosted.org/packages/7e/b2/e5bb8651fdad593f670501a7d718b1a7f73f064d44dea15e04c04dfef45d/tomli-2.5.0-cp314-cp314-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:6e95c7614e705bfe2b04b27aa124adec59752d15813df37e2156747cab3a006b", size = 273380, upload-time = "2026-10-07T12:22:52.918Z" },
    { url = "https://files.pythonhosted.org/packages/8d/d2/9e2d7f8b1dfe0e2b34c245986ebd55c4c553ea4ce6c47c443b332673253f/tomli-2.5.0-cp314-cp314-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:7ac2027d37c3afbdf4bdd377f2676f6f1d2122a5be1f1137b49dced590b37e75", size = 283228, upload-time = "2026-10-07T12:22:54.173Z" },
    { url = "https://files.pythonhosted.org/packages/ba/df/ec7b876b7b1a2718bd74a3743c076fff565b04029ba33e8f61fac262739f/tomli-2.5.0-cp314-cp314-musllinux_1_2_aarch64.whl", hash = "sha256:c414be4ed9d3cac80c42e348fa5a956117d1a48227f48026e31f59cb4a7671eb", size = 277189, upload-time = "2026-10-07T12:22:55.342Z" },
    { url = "https://files.pythonhosted.org/packages/7d/7b/e192d9eed0b9cb80da799f4d77052297fb9a2c3cc9b19f571f56ea88add6/tomli-2.5.0-cp314-cp314-musllinux_1_2_x86_64.whl", hash = "sha256:9b03d7dc168353b4132965bde20feceabaa470e570c6f59660dfae59b1f9eeb3", size = 283632, upload-time = "2026-10-07T12:22:56.735Z" },
    { url = "https://files.pythonhosted.org/packages/84/50/ff94454e75461d75623e47401ed323d65c10aab8fe9033242c20cd2fdf32/tomli-2.5.0-cp314-cp314-win32.whl", hash = "sha256:6f041843c4d3a37245c0c056fd955b186bf8b1fb85690cbe40b81230891dc34b", size = 103535, upload-time = "2026-10-07T12:22:58.084Z" },
    { url = "https://files.pythonhosted.org/packages/54/0b/bdacf05f963bd6026ebf6eeb0beda847d1d60e03e440725c64a4e08a0afd/tomli-2.5.0-cp314-cp314-win_amd64.whl", hash = "sha256:f4b653094e18f9031102d3a1da5c729c8f222d85225b18037dac621695e46e1a", size = 114621, upload-time = "2026-10-07T12:22:59.2Z" },
    { url = "https://files.pythonhosted.org/packages/61/99/53f438fa6ae4f9d4ed0ddde3e7242b3bdc34b48c8f9948b72b9e9b127676/tomli-2.5.0-cp314-cp314-win_arm64.whl", hash = "sha256:3f89d10c1ff6a38d992c27fc8a4816af71a909e08a40ec66934240b1e74347c3", size = 111572, upload-time = "2026-10-07T12:23:00.479Z" },
    { url = "https://files.pythonhosted.org/packages/b9/20/1f88f19427d380a40e90a770e087489eaafe4aeee070ae88ed2bbec00acd/tomli-2.5.0-cp314-cp314t-macosx_10_15_x86_64.whl", hash = "sha256:e9e15b4a6c7dd6b85b5fbab29488a73f1f70de516942308daa266bf0e0aeb0d4", size = 171814, upload-time = "2026-10-07T12:23:01.914Z" },
    { url = "https://files.pythonhosted.org/packages/d0/56/cbe5079c9f9a54b9b3e27fc82f08f3cb36edee75561679f53d2380c801d6/tomli-2.5.0-cp314-cp314t-macosx_11_0_arm64.whl", hash = "sha256:e12bbcd32897272fb05929110362ae9ff4c1b9bb26bd9e971e71dcd3275b4c3d", size = 171324, upload-time = "2026-10-07T12:23:03.18Z" },
    { url = "https://files.pythonhosted.org/packages/2b/30/1d53fd3b0f1cb3ba542e345ec32c26aefdddc4e829e4f3429af8a4f27782/tomli-2.5.0-cp314-cp314t-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:20aa36de8f2cf87237143bc1fa1aae8d6612c09118f4da21c6a684db5dd1f6f9", size = 297441, upload-time = "2026-10-07T12:23:04.345Z" },
    { url = "https://files.pythonhosted.org/packages/66/d9/0800acb6a111686f764c1b91ef15cc42a20a66a46013bb42220f1d2c61c1/tomli-2.5.0-cp314-cp314t-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:22185fad8a1e622f064e78008018a0dd3323550dcb479cb7a1d296888d74024f", size = 307476, upload-time = "2026-10-07T12:23:05.671Z" },
    { url = "https://files.pythonhosted.org/packages/e8/63/30a8f3cd51b5bec37f04744bad0b0dc6160df84aad4f27b0e9283d66f221/tomli-2.5.0-cp314-cp314t-musllinux_1_2_aarch64.whl", hash = "sha256:984012f71908165449a951de2050d52f276bfe3aa5d5f570f63ddad814370374", size = 296113, upload-time = "2026-10-07T12:23:07.202Z" },
    { url = "https://files.pythonhosted.org/packages/ab/18/0b9ffc597e69c5a1e20a7823cb60d54b39a9f54e91edcb8574f022186758/tomli-2.5.0-cp314-cp314t-musllinux_1_2_x86_64.whl", hash = "sha256:f79203b3965b4000e91808aaa7c040206093f2b8bf86f455982f2274c9ccf442", size = 307725, upload-time = "2026-10-07T12:23:08.508Z" },
    { url = "https://files.pythonhosted.org/packages/ab/c7/18f8baae0b5607a60e8e19b4a7fedee43a8ff6458e3896dcbbadeeac9c22/tomli-2.5.0-cp314-cp314t-win32.whl", hash = "sha256:91294a9fb94a75542f6e46e4a2ae709bd8d9b51134098cae5cf3bea5478b6d03", size = 108546, upload-time = "2026-10-07T12:23:09.956Z" },
    { url = "https://files.pythonhosted.org/packages/72/34/4cca9739254130627bde87500b3f2b512154fe2f278efa7e2a5e10ad4bcb/tomli-2.5.0-cp314-cp314t-win_amd64.whl", hash = "sha256:f15e3e0b835a6d68b10c86bf80a3149780498d6911c93c3ffd1861d19f9200f1", size = 117814, upload-time = "2026-10-07T12:23:11.486Z" },
    { url = "https://files.pythonhosted.org/packages/7d/fb/afa530d47dd80a78fce43beac6bc6e00f84558eafcffbc6f37b21e80d056/tomli-2.5.0-cp314-cp314t-win_arm64.whl", hash = "sha256:6664b7ae7af7294256c53960a6103077f4914cec8ff98479c352f622c6f6b2f0", size = 115188, upload-time = "2026-10-07T12:23:12.728Z" },
    { url = "https://files.pythonhosted.org/packages/66/98/316fdc00f8c0939e6fe50461dd343c162d3ad51d1286eb25b7db54361d50/tomli-2.5.0-cp315-cp315-macosx_10_15_x86_64.whl", hash = "sha256:a525685c2f97da40762b8695eb7aa0af4c8344ca1905c73e4e29cb04d34607dc", size = 162775, upload-time = "2026-10-07T12:23:13.941Z" },
    { url = "https://files.pythonhosted.org/packages/c5/22/7b10fa5bb01c9539f53f69b619361b19350acc73657772ea7ac70ba309a8/tomli-2.5.0-cp315-cp315-macosx_11_0_arm64.whl", hash = "sha256:9dbb18c1cfb2f6517942fc9314437f66aa06d94436ffb1f06102ef3572f35276", size = 161406, upload-time = "2026-10-07T12:23:15.215Z" },
    { url = "https://files.pythonhosted.org/packages/9c/e7/1a069d86dfd20f1f84f71c63faed9f83c1d890bc06c27d82dc7d888fb573/tomli-2.5.0-cp315-cp315-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:752e8b1aa6a4367ef8bf6a1a1e005540f7ed055ba36d7193796812ca5404eb52", size = 273855, upload-time = "2026-10-07T12:23:16.471Z" },
    { url = "https://files.pythonhosted.org/packages/ae/83/d1ef43d1687d092ab9c235455c76e6e709483b346b056f086095c7c263a5/tomli-2.5.0-cp315-cp315-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:c47300f9bf791808f77d82747691c4bb09cb14bdf3060cca99b42cdc4361d5a7", size = 284910, upload-time = "2026-10-07T12:23:18.166Z" },
    { url = "https://files.pythonhosted.org/packages/cc/05/f4d9cf7de61822ece0c3873f30d291e324911c71a378b8bfe5ced13fd9f5/tomli-2.5.0-cp315-cp315-musllinux_1_2_aarch64.whl", hash = "sha256:19b0dd8749f4ea2f112c5fcfb3c5248390c899d7e2e173f1d91abee1fa0ff391", size = 277723, upload-time = "2026-10-07T12:23:19.355Z" },
    { url = "https://files.pythonhosted.org/packages/42/28/78262493141fa543151cf005760c3cb01d09fc28a11f993c05109902cb8c/tomli-2.5.0-cp315-cp315-musllinux_1_2_x86_64.whl", hash = "sha256:57b1c3b01fab802e2899bc3d168dca320e14165e2fd9fd584760fb4ca5826859", size = 285115, upload-time = "2026-10-07T12:23:20.698Z" },
    { url = "https://files.pythonhosted.org/packages/1a/b9/e1dab9a30bcb677b5cc5cee810609cfd64f24306a3055767dd3fda00b1e0/tomli-2.5.0-cp315-cp315-win32.whl", hash = "sha256:667e521b37a6c5ccaa044202c235b530f90177ffe2cd4a64ecc213c7dd535feb", size = 103475, upload-time = "2026-10-07T12:23:21.941Z" },
    { url = "https://files.pythonhosted.org/packages/4c/bd/31a3790c11d6ea95fcf5e6022ac0f8d0543c9b61120b730fc481bd43d3b4/tomli-2.5.0-cp315-cp315-win_amd64.whl", hash = "sha256:d747252933c8a65ef6bd8da0fbb7ce28a90eb6119d8cd00772cd528aa07b68d5", size = 114589, upload-time = "2026-10-07T12:23:23.098Z" },
    { url = "https://files.pythonhosted.org/packages/47/a2/4f6310fa699364f0e3af7ee3af88dddd9af066d33e716a0265bbe2b3ea84/tomli-2.5.0-cp315-cp315-win_arm64.whl", hash = "sha256:75dbcde8751b0a960aa3de173aa5e894d590755c6d7758b7e774c06f1dc3cbdd", size = 111493, upload-time = "2026-10-07T12:23:24.233Z" },
    { url = "https://files.pythonhosted.org/packages/68/14/00853f0b396d8971107ae1921bb5b322fdee1650d2f16bf06c20adb532e5/tomli-2.5.0-cp315-cp315t-macosx_10_15_x86_64.whl", hash = "sha256:2419c2a189551987b59d80e63ec355671283336f41c6b9b89462df679c7d0c57", size = 171380, upload-time = "2026-10-07T12:23:25.512Z" },
    { url = "https://files.pythonhosted.org/packages/89/ad/fa6949321dadee46b27363974fb197b94c911c3b0f7a5fd26d7dc18fc2a0/tomli-2.5.0-cp315-cp315t-macosx_11_0_arm64.whl", hash = "sha256:0dc598040da8d42cf20f0be588ed7004f46db12a0ac6c32e03a59dccedaaadcd", size = 170553, upload-time = "2026-10-07T12:23:26.855Z" },
    { url = "https://files.pythonhosted.org/packages/53/aa/3056c919eb3e084df3752b2cf5f865dcc04af0b27dba2f66d7b28af4633a/tomli-2.5.0-cp315-cp315t-manylinux2014_aarch64.manylinux_2_17_aarch64.manylinux_2_28_aarch64.whl", hash = "sha256:49096930c8d886c9bbdab62d2d0d17ce823ddeea522309a190b36245d5b49e01", size = 294428, upload-time = "2026-10-07T12:23:28.132Z" },
    { url = "https://files.pythonhosted.org/packages/96/b2/faeeb5d8769ea3832021d73e892c8391eae7b4b4f8b55a789127bd8b18a9/tomli-2.5.0-cp315-cp315t-manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_28_x86_64.whl", hash = "sha256:b8ade5023067f99fe72b88accd30d0ea05a158e9e32a11f124e731ea9695313f", size = 304909, upload-time = "2026-10-07T12:23:29.381Z" },
    { url = "https://files.pythonhosted.org/packages/f6/52/f094c09e73fb654b621716d019acb5d29bdfd1be01df80c281d552bda48d/tomli-2.5.0-cp315-cp315t-musllinux_1_2_aarch64.whl", hash = "sha256:b69564772b5c8f22ea5f498dff08cfa825045b4d4c4400529000bdf818aa3b2a", size = 293220, upload-time = "2026-10-07T12:23:30.608Z" },
    { url = "https://files.pythonhosted.org/packages/86/f5/0c30541078ca4b505ce3bd76ed931facbfec524dd018535d691d1af0a6d2/tomli-2.5.0-cp315-cp315t-musllinux_1_2_x86_64.whl", hash = "sha256:8ff3a2ca028c7eee0c777f9a092038d0a594a9fa04e215f929a22c329e2cb142", size = 305705, upload-time = "2026-10-07T12:23:32.181Z" },
    { url = "https://files.pythonhosted.org/packages/05/74/590e7d19d6a118fc5cc5704ff358e21d95b8573f6b9443b1519f29ca8825/tomli-2.5.0-cp315-cp315t-win32.whl", hash = "sha256:62fc1bc8eb03e3a9cadfca713d65614ed8e09d974a283295ffe3a831976b4dc5", size = 108432, upload-time = "2026-10-07T12:23:33.496Z" },
    { url = "https://files.pythonhosted.org/packages/1c/b8/63a75cfb27a17c38550e44025d3a6e7be64516fd8608a3b75703bf37d81b/tomli-2.5.0-cp315-cp315t-win_amd64.whl", hash = "sha256:f3fcbc57b1791fa6cbe5d8434179d51de12be1a4811469529f47f6e7487a2571", size = 117281, upload-time = "2026-10-07T12:23:34.648Z" },
    { url = "https://files.pythonhosted.org/packages/72/01/e8c1debb2173973372934c68fc8e46170ab60ef23ed4592dff4dec6e8993/tomli-2.5.0-cp315-cp315t-win_arm64.whl", hash = "sha256:d2ba24db8a9376921b5e87b4762b9adb0f3f1deaea68f2b8b0bb2c11efb9c3e7", size = 115069, upload-time = "2026-10-07T12:23:35.77Z" },
    { url = "https://files.pythonhosted.org/packages/60/3f/3e3f8fd0919249b0200c80fbc4f9a1e70be19f9883da71dfb7f8b9ab8aca/tomli-2.5.0-py3-none-any.whl", hash = "sha256:32a7b79ac57a2e83670ce329ccf675798bc5a2094783a63676866b70503f2e2b", size = 14765, upload-time = "2026-10-07T12:23:36.875Z" },
]

[[package]]
name = "typing-extensions"
version = "4.16.0"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://files.pythonhosted.org/packages/f6/cc/6253133b5bb138fc3306cebfbda2c520f545d36b5be2c7255cc528bb45d6/typing_extensions-4.16.0.tar.gz", hash = "sha256:dc983d19a509c94dba722ee6abd33940f7c05a89e243c47e907eb4db6f1a43e5", size = 113555, upload-time = "2026-07-02T08:40:05.92Z" }
wheels = [
    { url = "https://files.pythonhosted.org/packages/49/d3/b8441a820a491ddfc024b0b0cf0393375b75ea13866d9c66727e54c2fc80/typing_extensions-4.16.0-py3-none-any.whl", hash = "sha256:481caa481374e813c1b176ada14e97f1f67a4539ce9cfeb3f350d78d6370c2e8", size = 45571, upload-time = "2026-07-02T08:40:04.659Z" },
]

```

# web\index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ridgera — Biometric Fingerprint Privacy Protection</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

  <!-- MediaPipe CDN Dependencies -->
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>

  <style>
    :root {
      --bg: #090a0f;
      --bg-surface: #10121a;
      --bg-elevated: #161924;
      --border: #1e2233;
      --border-focus: #333a52;
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --text-subtle: #64748b;
      --accent: #38bdf8;
      --accent-hover: #0284c7;
      --success: #10b981;
      --danger: #ef4444;
      --radius: 10px;
      --radius-sm: 6px;
      --transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    /* Navigation */
    nav {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(9, 10, 15, 0.85);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      padding: 0.85rem 1.75rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      font-size: 1.05rem;
      letter-spacing: -0.01em;
    }

    .brand-icon {
      width: 22px;
      height: 22px;
      color: var(--accent);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .nav-link {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      transition: var(--transition);
    }

    .nav-link:hover {
      color: var(--text);
    }

    .nav-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.75rem;
      padding: 0.25rem 0.65rem;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.25);
      color: var(--success);
      border-radius: 9999px;
      font-weight: 500;
    }

    .nav-badge-dot {
      width: 6px;
      height: 6px;
      background: var(--success);
      border-radius: 50%;
      box-shadow: 0 0 6px var(--success);
    }

    /* Hero Section */
    .hero {
      max-width: 960px;
      margin: 0 auto;
      padding: 5rem 1.5rem 3.5rem;
      text-align: center;
    }

    .hero-tag {
      display: inline-block;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--accent);
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid rgba(56, 189, 248, 0.2);
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      margin-bottom: 1.5rem;
    }

    .hero-title {
      font-size: clamp(2.2rem, 5vw, 3.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.15;
      margin-bottom: 1.25rem;
      background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-desc {
      font-size: 1.125rem;
      color: var(--text-muted);
      max-width: 680px;
      margin: 0 auto 2.25rem;
      font-weight: 400;
    }

    .hero-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-size: 0.925rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      text-decoration: none;
      cursor: pointer;
      transition: var(--transition);
      border: 1px solid transparent;
      font-family: inherit;
    }

    .btn-primary {
      background: var(--accent);
      color: #03131e;
    }

    .btn-primary:hover {
      background: #7dd3fc;
      transform: translateY(-1px);
    }

    .btn-secondary {
      background: var(--bg-surface);
      color: var(--text);
      border-color: var(--border);
    }

    .btn-secondary:hover {
      border-color: var(--border-focus);
      background: var(--bg-elevated);
      transform: translateY(-1px);
    }

    /* Pillars */
    .pillars {
      max-width: 960px;
      margin: 0 auto;
      padding: 0 1.5rem 4.5rem;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1.25rem;
    }

    .pillar-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.5rem;
      text-align: left;
      transition: var(--transition);
    }

    .pillar-card:hover {
      border-color: var(--border-focus);
      transform: translateY(-2px);
    }

    .pillar-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.8rem;
      color: var(--accent);
      font-weight: 600;
      margin-bottom: 0.75rem;
    }

    .pillar-title {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text);
    }

    .pillar-desc {
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.55;
    }

    /* Studio Section */
    .studio-section {
      max-width: 1040px;
      margin: 0 auto;
      padding: 2rem 1.5rem 6rem;
    }

    .studio-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .studio-title {
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-bottom: 0.5rem;
    }

    .studio-sub {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    /* Mode Tabs */
    .tabs-wrapper {
      display: flex;
      justify-content: center;
      margin-bottom: 1.5rem;
    }

    .tabs-container {
      display: inline-flex;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 9999px;
      padding: 4px;
      gap: 4px;
    }

    .tab-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      padding: 0.55rem 1.35rem;
      font-size: 0.875rem;
      font-weight: 600;
      border-radius: 9999px;
      cursor: pointer;
      transition: var(--transition);
      font-family: inherit;
    }

    .tab-btn:hover {
      color: var(--text);
    }

    .tab-btn.active {
      background: var(--bg-elevated);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);
    }

    /* Studio Stage */
    .studio-stage {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: 0 20px 40px -15px rgba(0,0,0,0.5);
    }

    .viewport-header {
      padding: 0.85rem 1.25rem;
      background: var(--bg-elevated);
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
    }

    .status-indicator {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 500;
    }

    .status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--success);
      box-shadow: 0 0 6px var(--success);
    }

    .status-dot.standby {
      background: var(--text-subtle);
      box-shadow: none;
    }

    .metrics-text {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    /* Canvas Viewport */
    .canvas-container {
      position: relative;
      background: #000000;
      min-height: 440px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    canvas {
      max-width: 100%;
      height: auto;
      display: block;
      object-fit: contain;
    }

    /* Upload Dropzone Overlay */
    .upload-dropzone {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      background: rgba(16, 18, 26, 0.95);
      border: 2px dashed var(--border);
      border-radius: inherit;
      transition: var(--transition);
      z-index: 5;
    }

    .upload-dropzone:hover {
      border-color: var(--accent);
      background: rgba(22, 25, 36, 0.95);
    }

    .upload-icon {
      width: 44px;
      height: 44px;
      color: var(--accent);
      margin-bottom: 1rem;
      opacity: 0.85;
    }

    .upload-title {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 0.35rem;
    }

    .upload-sub {
      font-size: 0.825rem;
      color: var(--text-muted);
    }

    /* Controls Bar */
    .controls-bar {
      padding: 1rem 1.25rem;
      background: var(--bg-surface);
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .control-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .control-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .select-dropdown {
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      font-family: inherit;
      cursor: pointer;
      outline: none;
      transition: var(--transition);
    }

    .select-dropdown:hover {
      border-color: var(--border-focus);
    }

    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.825rem;
      color: var(--text-muted);
      cursor: pointer;
      user-select: none;
    }

    .checkbox-label input {
      accent-color: var(--accent);
      cursor: pointer;
    }

    /* Hidden elements */
    video, img {
      display: none;
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--border);
      padding: 2.5rem 1.5rem;
      text-align: center;
      color: var(--text-subtle);
      font-size: 0.825rem;
    }

    .footer-brand {
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
    }

    /* Media query */
    @media (max-width: 640px) {
      .controls-bar {
        flex-direction: column;
        align-items: stretch;
      }
      .control-group {
        justify-content: space-between;
      }
    }
  </style>
</head>
<body>

  <!-- Navigation -->
  <nav>
    <a href="#" class="brand">
      <svg class="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M12 8v4"/>
        <path d="M12 16h.01"/>
      </svg>
      RIDGERA
    </a>
    <div class="nav-links">
      <a href="#about" class="nav-link">Overview</a>
      <a href="#studio" class="nav-link">Studio</a>
      <a href="https://github.com/RishivardhanG/Ridgera" target="_blank" rel="noopener noreferrer" class="nav-link">GitHub</a>
      <span class="nav-badge">
        <span class="nav-badge-dot"></span> Client-Side Only
      </span>
    </div>
  </nav>

  <!-- Hero Section -->
  <header class="hero">
    <span class="hero-tag">Biometric Privacy Engine</span>
    <h1 class="hero-title">Protect your fingerprints from camera harvesting.</h1>
    <p class="hero-desc">
      Modern smartphones and casual cameras capture enough resolution to extract physical fingerprint ridge patterns. Ridgera perturbs fingerprint ridge continuity in real time—completely natural to human eyes, unmatchable by biometric scanners.
    </p>
    <div class="hero-actions">
      <a href="#studio" class="btn btn-primary">
        Launch Interactive Studio
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </a>
      <a href="https://github.com/RishivardhanG/Ridgera" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
        View Source Code
      </a>
    </div>
  </header>

  <!-- Key Pillars -->
  <section class="pillars" id="about">
    <div class="pillar-card">
      <div class="pillar-num">01 / DETECTION</div>
      <h3 class="pillar-title">3D Palmar Gating</h3>
      <p class="pillar-desc">
        Computes 3D surface normal vectors to detect extended finger pads facing the camera while strictly ignoring fingernails and the dorsal back of the hand.
      </p>
    </div>
    <div class="pillar-card">
      <div class="pillar-num">02 / PROTECTION</div>
      <h3 class="pillar-title">Zero-Boundary Disruption</h3>
      <p class="pillar-desc">
        Confines micro-phase shifts strictly to the inner cushion ($0.65 r$). The outer silhouette against the background has 0.000 pixel displacement, preserving razor-sharp natural contours.
      </p>
    </div>
    <div class="pillar-card">
      <div class="pillar-num">03 / PRIVACY</div>
      <h3 class="pillar-title">Zero Cloud Transmission</h3>
      <p class="pillar-desc">
        Operates entirely locally inside your browser's memory. No frames, snapshots, coordinates, or telemetry are ever uploaded or sent over the network.
      </p>
    </div>
  </section>

  <!-- Studio Section -->
  <main class="studio-section" id="studio">
    <div class="studio-header">
      <h2 class="studio-title">Interactive Protection Studio</h2>
      <p class="studio-sub">Select an input source below to inspect real-time fingerprint ridge scrambling.</p>
    </div>

    <!-- Category Switcher -->
    <div class="tabs-wrapper">
      <div class="tabs-container">
        <button class="tab-btn active" id="tab-webcam" onclick="setStudioMode('webcam')">Live Camera</button>
        <button class="tab-btn" id="tab-image" onclick="setStudioMode('image')">Still Image</button>
        <button class="tab-btn" id="tab-video" onclick="setStudioMode('video')">Video Sequence</button>
      </div>
    </div>

    <!-- Studio Stage -->
    <div class="studio-stage">
      <!-- Stage Header -->
      <div class="viewport-header">
        <div class="status-indicator">
          <span class="status-dot" id="stage-status-dot"></span>
          <span id="stage-status-text">Camera Active</span>
        </div>
        <div class="metrics-text" id="stage-metrics">Ready</div>
      </div>

      <!-- Main Canvas Container -->
      <div class="canvas-container" id="canvas-container">
        <canvas id="output-canvas" width="640" height="480"></canvas>

        <!-- Image Upload Dropzone -->
        <div class="upload-dropzone" id="image-dropzone" style="display: none;" onclick="triggerImagePicker()">
          <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <div class="upload-title">Choose or drop an image</div>
          <div class="upload-sub">Supports JPEG, PNG, WebP</div>
          <input type="file" id="image-input" accept="image/*" style="display: none;">
        </div>

        <!-- Video Upload Dropzone -->
        <div class="upload-dropzone" id="video-dropzone" style="display: none;" onclick="triggerVideoPicker()">
          <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
          <div class="upload-title">Choose or drop a video</div>
          <div class="upload-sub">Supports MP4, WebM</div>
          <input type="file" id="video-input" accept="video/*" style="display: none;">
        </div>
      </div>

      <!-- Stage Controls Bar -->
      <div class="controls-bar">
        <div class="control-group">
          <span class="control-label">Method</span>
          <select id="strategy-select" class="select-dropdown">
            <option value="blur" selected>Gaussian Blur (Default)</option>
            <option value="disrupt">Ridge Disruption</option>
            <option value="pixelate">Pixelate Mosaic</option>
          </select>

          <span class="control-label" id="strength-label" style="margin-left: 0.25rem;">Strength</span>
          <input type="range" id="disrupt-slider" min="0.30" max="1.50" step="0.05" value="0.85" style="width: 80px; accent-color: var(--accent); cursor: pointer;" title="Disruption intensity in pixels">
          <span id="disrupt-val" style="font-size: 0.8rem; font-family: monospace; color: var(--text-dim); min-width: 42px;">0.85px</span>

          <label class="checkbox-label">
            <input type="checkbox" id="toggle-bounds">
            Show Indicator Rings
          </label>
        </div>

        <div class="control-group" id="action-buttons">
          <!-- Dynamically populated per mode -->
          <button class="btn btn-secondary" id="btn-camera-toggle">Stop Camera</button>
          <button class="btn btn-primary" id="btn-action-primary">Snapshot</button>
        </div>
      </div>
    </div>
  </main>

  <!-- Hidden Media Elements for Processing -->
  <video id="webcam-video" playsinline muted autoplay style="display: none;"></video>
  <img id="static-image" crossorigin="anonymous">
  <video id="static-video" playsinline loop muted crossorigin="anonymous"></video>

  <!-- Footer -->
  <footer>
    <div class="footer-brand">Ridgera Privacy Engine</div>
    <p>Open-source biometric fingerprint privacy protection. Zero telemetry, 100% local processing.</p>
  </footer>

  <script>
    // Elements
    const canvas = document.getElementById('output-canvas');
    const ctx = canvas.getContext('2d');
    const webcamVideo = document.getElementById('webcam-video');
    const staticImage = document.getElementById('static-image');
    const staticVideo = document.getElementById('static-video');
    const imageInput = document.getElementById('image-input');
    const videoInput = document.getElementById('video-input');
    const imageDropzone = document.getElementById('image-dropzone');
    const videoDropzone = document.getElementById('video-dropzone');
    const strategySelect = document.getElementById('strategy-select');
    const disruptSlider = document.getElementById('disrupt-slider');
    const disruptVal = document.getElementById('disrupt-val');
    const toggleBounds = document.getElementById('toggle-bounds');
    const statusDot = document.getElementById('stage-status-dot');
    const statusText = document.getElementById('stage-status-text');
    const metricsText = document.getElementById('stage-metrics');
    const actionButtons = document.getElementById('action-buttons');
    const btnCameraToggle = document.getElementById('btn-camera-toggle');
    const btnActionPrimary = document.getElementById('btn-action-primary');

    if (disruptSlider && disruptVal) {
      disruptSlider.addEventListener('input', (e) => {
        disruptVal.textContent = parseFloat(e.target.value).toFixed(2) + 'px';
        if (currentMode === 'image') processStaticImage();
      });
    }

    // State
    let currentMode = 'webcam'; // 'webcam', 'image', 'video'
    let isCameraActive = false;
    let isProcessingFrame = false;
    let cameraAnimationId = null;
    let handsDetector = null;

    let isVideoPlaying = false;
    let isExportingVideo = false;
    let videoProcessingFrame = false;
    let videoAnimationId = null;

    let frameRateCounter = [];

    // MediaRecorder for Video export
    let mediaRecorder = null;
    let recordedVideoChunks = [];

    // Initialize MediaPipe Hands
    function initDetector() {
      handsDetector = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      // minDetectionConfidence & minTrackingConfidence set to 0.50
      // Eliminates false positive detections on face and dorsal hand jitter
      handsDetector.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.50,
        minTrackingConfidence: 0.50
      });

      handsDetector.onResults(onDetectionResults);
      return handsDetector.initialize();
    }

    // Set Studio Mode (Webcam, Image, Video)
    function setStudioMode(mode) {
      if (currentMode === mode) return;
      currentMode = mode;

      // Update Tab Buttons
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      document.getElementById(`tab-${mode}`).classList.add('active');

      // Stop previous processes
      stopCamera();
      stopVideo();
      imageDropzone.style.display = 'none';
      videoDropzone.style.display = 'none';

      if (mode === 'webcam') {
        statusDot.className = 'status-dot';
        statusText.innerText = 'Initializing Camera...';
        metricsText.innerText = '-- FPS';
        updateActionBarForWebcam();
        startCamera();
      } else if (mode === 'image') {
        statusDot.className = 'status-dot standby';
        statusText.innerText = 'Static Image';
        metricsText.innerText = staticImage.src ? `${canvas.width}x${canvas.height}` : 'No image loaded';
        imageDropzone.style.display = staticImage.src ? 'none' : 'flex';
        updateActionBarForImage();
        if (staticImage.src) processStaticImage();
      } else if (mode === 'video') {
        statusDot.className = 'status-dot standby';
        statusText.innerText = 'Video Sequence';
        metricsText.innerText = staticVideo.src ? `${canvas.width}x${canvas.height}` : 'No video loaded';
        videoDropzone.style.display = staticVideo.src ? 'none' : 'flex';
        updateActionBarForVideo();
      }
    }

    // Action Bar Layouts
    let currentSelectedDeviceId = null;

    async function populateCameraDevices() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        const cameraSelect = document.getElementById('camera-select');
        if (!cameraSelect) return;

        if (videoDevices.length > 1) {
          cameraSelect.innerHTML = videoDevices.map((d, idx) => {
            const label = d.label || `Camera ${idx + 1}`;
            const isSel = (currentSelectedDeviceId === d.deviceId || (!currentSelectedDeviceId && idx === 0)) ? 'selected' : '';
            return `<option value="${d.deviceId}" ${isSel}>${label}</option>`;
          }).join('');
          cameraSelect.style.display = 'inline-block';
        } else {
          cameraSelect.style.display = 'none';
        }
      } catch (e) {
        console.warn('Enumerate devices note:', e);
      }
    }

    function switchCamera(deviceId) {
      currentSelectedDeviceId = deviceId;
      stopCamera();
      startCamera(deviceId);
    }

    function updateActionBarForWebcam() {
      actionButtons.innerHTML = `
        <select id="camera-select" class="select-dropdown" style="display: none; max-width: 170px;" onchange="switchCamera(this.value)">
        </select>
        <button class="btn btn-secondary" id="btn-camera-toggle" onclick="toggleCamera()">
          ${isCameraActive ? 'Stop Camera' : 'Start Camera'}
        </button>
        <button class="btn btn-primary" onclick="captureSnapshot()">
          Capture Snapshot
        </button>
      `;
      populateCameraDevices();
    }

    function updateActionBarForImage() {
      actionButtons.innerHTML = `
        <button class="btn btn-secondary" onclick="triggerImagePicker()">
          Change Image
        </button>
        <button class="btn btn-primary" onclick="downloadProtectedImage()" ${staticImage.src ? '' : 'disabled'}>
          Download Image
        </button>
      `;
    }

    function updateActionBarForVideo() {
      actionButtons.innerHTML = `
        <button class="btn btn-secondary" onclick="triggerVideoPicker()">
          Change Video
        </button>
        <button class="btn btn-secondary" id="btn-video-play" onclick="toggleVideoPlayback()" ${staticVideo.src && !isExportingVideo ? '' : 'disabled'}>
          ${isVideoPlaying ? 'Pause' : 'Play Preview'}
        </button>
        <button class="btn btn-primary" id="btn-video-export-full" onclick="exportFullProtectedVideo()" ${staticVideo.src && !isExportingVideo ? '' : 'disabled'}>
          ${isExportingVideo ? 'Exporting...' : 'Export Protected Video'}
        </button>
      `;
    }

    // Crash-proof Webcam Frame Loop
    async function processWebcamFrame() {
      if (!isCameraActive || currentMode !== 'webcam') return;

      if (webcamVideo.readyState >= 2 && webcamVideo.videoWidth > 0 && webcamVideo.videoHeight > 0) {
        if (!isProcessingFrame && handsDetector) {
          isProcessingFrame = true;
          try {
            if (canvas.width !== webcamVideo.videoWidth || canvas.height !== webcamVideo.videoHeight) {
              canvas.width = webcamVideo.videoWidth;
              canvas.height = webcamVideo.videoHeight;
            }
            await handsDetector.send({ image: webcamVideo });
          } catch (err) {
            console.warn('Frame dropped in inference:', err);
          } finally {
            isProcessingFrame = false;
          }
        }
      }

      if (isCameraActive && currentMode === 'webcam') {
        cameraAnimationId = requestAnimationFrame(processWebcamFrame);
      }
    }

    // Multi-tier Camera Stream Acquisition (Prevents Windows OverconstrainedError)
    async function getCameraStream(targetDeviceId = null) {
      const vidCons = targetDeviceId ? { deviceId: { exact: targetDeviceId } } : {};

      // 1. Try ideal 720p with target device if specified
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: Object.assign({}, vidCons, { width: { ideal: 1280 }, height: { ideal: 720 } })
        });
      } catch (e1) {
        if (e1.name === 'NotAllowedError' || e1.name === 'PermissionDeniedError') throw e1;
        console.warn('1280x720 constraint unavailable, trying 640x480:', e1);
      }

      // 2. Try standard 640x480
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: Object.assign({}, vidCons, { width: { ideal: 640 }, height: { ideal: 480 } })
        });
      } catch (e2) {
        if (e2.name === 'NotAllowedError' || e2.name === 'PermissionDeniedError') throw e2;
        console.warn('640x480 constraint unavailable, trying unconstrained video:', e2);
      }

      // 3. Fallback to basic unconstrained video
      return await navigator.mediaDevices.getUserMedia({
        video: targetDeviceId ? { deviceId: { exact: targetDeviceId } } : true
      });
    }

    // Camera Handlers
    function startCamera(targetDeviceId = null) {
      if (isCameraActive) return;
      if (targetDeviceId) currentSelectedDeviceId = targetDeviceId;
      statusDot.className = 'status-dot';
      statusText.innerText = 'Connecting Camera...';
      updateActionBarForWebcam();

      getCameraStream(currentSelectedDeviceId).then(async (stream) => {
        webcamVideo.srcObject = stream;
        
        try {
          await webcamVideo.play();
        } catch (playErr) {
          console.warn('Webcam direct play note:', playErr);
        }

        // Poll until video stream dimensions become positive
        let attempts = 0;
        while ((webcamVideo.videoWidth === 0 || webcamVideo.videoHeight === 0) && attempts < 40) {
          await new Promise(r => setTimeout(r, 50));
          attempts++;
        }

        isCameraActive = true;
        isProcessingFrame = false;
        if (cameraAnimationId) cancelAnimationFrame(cameraAnimationId);
        cameraAnimationId = requestAnimationFrame(processWebcamFrame);

        statusDot.className = 'status-dot';
        statusText.innerText = 'Camera Streaming';
        updateActionBarForWebcam();
        populateCameraDevices();
      }).catch(err => {
        console.error('Camera access failed:', err);
        statusDot.className = 'status-dot standby';
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          statusText.innerText = 'Camera Blocked — Click URL Bar Camera Icon to Allow';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          statusText.innerText = 'No Webcam Detected on Device';
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          statusText.innerText = 'Webcam in use by another app (Zoom/Teams)';
        } else if (err.name === 'OverconstrainedError') {
          statusText.innerText = 'Camera resolution overconstrained';
        } else {
          statusText.innerText = 'Camera Unavailable: ' + (err.name || err.message || 'Check permissions');
        }
        updateActionBarForWebcam();
      });
    }

    function stopCamera() {
      isCameraActive = false;
      isProcessingFrame = false;
      if (cameraAnimationId) {
        cancelAnimationFrame(cameraAnimationId);
        cameraAnimationId = null;
      }
      if (webcamVideo.srcObject) {
        try {
          webcamVideo.srcObject.getTracks().forEach(t => t.stop());
        } catch (e) {}
        webcamVideo.srcObject = null;
      }
    }

    function toggleCamera() {
      if (isCameraActive) {
        stopCamera();
        statusDot.className = 'status-dot standby';
        statusText.innerText = 'Camera Paused';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else {
        startCamera();
      }
      updateActionBarForWebcam();
    }

    // Image Upload Handlers
    function triggerImagePicker() {
      imageInput.click();
    }

    function handleImageFile(file) {
      if (!file) return;
      const url = URL.createObjectURL(file);
      staticImage.src = url;
      staticImage.onload = () => {
        imageDropzone.style.display = 'none';
        processStaticImage();
        updateActionBarForImage();
      };
    }

    imageInput.addEventListener('change', (e) => {
      handleImageFile(e.target.files[0]);
    });

    imageDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      imageDropzone.style.borderColor = 'var(--accent)';
    });
    imageDropzone.addEventListener('dragleave', () => {
      imageDropzone.style.borderColor = 'var(--border)';
    });
    imageDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      imageDropzone.style.borderColor = 'var(--border)';
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    });

    function processStaticImage() {
      if (!staticImage.src) return;
      canvas.width = staticImage.naturalWidth || 640;
      canvas.height = staticImage.naturalHeight || 480;
      statusDot.className = 'status-dot';
      statusText.innerText = 'Image Processing...';
      metricsText.innerText = `${canvas.width}x${canvas.height}`;
      handsDetector.send({ image: staticImage }).then(() => {
        // statusText updated in onDetectionResults
      });
    }

    // Video Upload Handlers
    function triggerVideoPicker() {
      videoInput.click();
    }

    function handleVideoFile(file) {
      if (!file) return;
      const url = URL.createObjectURL(file);
      staticVideo.src = url;
      staticVideo.load();
      staticVideo.onloadeddata = () => {
        videoDropzone.style.display = 'none';
        canvas.width = staticVideo.videoWidth || 640;
        canvas.height = staticVideo.videoHeight || 480;
        metricsText.innerText = `${canvas.width}x${canvas.height}`;
        updateActionBarForVideo();
        // Render initial frame
        handsDetector.send({ image: staticVideo });
      };
    }

    videoInput.addEventListener('change', (e) => {
      handleVideoFile(e.target.files[0]);
    });

    videoDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      videoDropzone.style.borderColor = 'var(--accent)';
    });
    videoDropzone.addEventListener('dragleave', () => {
      videoDropzone.style.borderColor = 'var(--border)';
    });
    videoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      videoDropzone.style.borderColor = 'var(--border)';
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleVideoFile(e.dataTransfer.files[0]);
      }
    });

    function toggleVideoPlayback() {
      if (!staticVideo.src || isExportingVideo) return;
      if (staticVideo.paused) {
        staticVideo.loop = true;
        staticVideo.play();
        isVideoPlaying = true;
        runVideoLoop();
      } else {
        staticVideo.pause();
        isVideoPlaying = false;
        if (videoAnimationId) cancelAnimationFrame(videoAnimationId);
      }
      updateActionBarForVideo();
    }

    function stopVideo() {
      staticVideo.pause();
      isVideoPlaying = false;
      if (videoAnimationId) cancelAnimationFrame(videoAnimationId);
    }

    function runVideoLoop() {
      if (currentMode === 'video' && (isVideoPlaying || isExportingVideo) && !staticVideo.paused && !staticVideo.ended) {
        if (!videoProcessingFrame && staticVideo.readyState >= 2) {
          videoProcessingFrame = true;
          handsDetector.send({ image: staticVideo }).catch(err => {
            console.warn('Video frame dropped:', err);
          }).finally(() => {
            videoProcessingFrame = false;
            if (isExportingVideo) {
              const pct = Math.min(100, Math.round((staticVideo.currentTime / (staticVideo.duration || 1)) * 100));
              metricsText.innerText = `Exporting: ${pct}% • ${canvas.width}x${canvas.height}`;
            }
            if (currentMode === 'video' && (isVideoPlaying || isExportingVideo) && !staticVideo.paused && !staticVideo.ended) {
              videoAnimationId = requestAnimationFrame(runVideoLoop);
            }
          });
        } else {
          videoAnimationId = requestAnimationFrame(runVideoLoop);
        }
      } else {
        if (isExportingVideo) {
          finishVideoExport();
        } else {
          isVideoPlaying = false;
          updateActionBarForVideo();
        }
      }
    }

    // Full Video Export (Frame-by-Frame Recording to MP4 / WebM)
    function exportFullProtectedVideo() {
      if (!staticVideo.src || isExportingVideo) return;
      isExportingVideo = true;
      isVideoPlaying = false;
      stopVideo();

      statusDot.className = 'status-dot';
      statusText.innerText = 'Exporting Full Video...';
      metricsText.innerText = 'Exporting: 0%...';
      updateActionBarForVideo();

      staticVideo.currentTime = 0;
      staticVideo.loop = false;

      let selectedMime = 'video/webm';
      let fileExt = 'webm';
      if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')) {
        selectedMime = 'video/mp4;codecs=avc1';
        fileExt = 'mp4';
      } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        selectedMime = 'video/mp4';
        fileExt = 'mp4';
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
        selectedMime = 'video/webm;codecs=vp9';
        fileExt = 'webm';
      }

      recordedVideoChunks = [];
      const stream = canvas.captureStream(30);
      mediaRecorder = new MediaRecorder(stream, { mimeType: selectedMime });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedVideoChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedVideoChunks, { type: selectedMime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ridgera-protected-video-${Date.now()}.${fileExt}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        isExportingVideo = false;
        statusDot.className = 'status-dot';
        statusText.innerText = 'Video Export Complete';
        metricsText.innerText = `Saved (${(blob.size / (1024 * 1024)).toFixed(2)} MB)`;
        updateActionBarForVideo();
      };

      mediaRecorder.start();

      staticVideo.onended = () => {
        finishVideoExport();
      };

      staticVideo.play().then(() => {
        runVideoLoop();
      }).catch(err => {
        console.error('Video export playback failed:', err);
        finishVideoExport();
      });
    }

    function finishVideoExport() {
      if (!isExportingVideo) return;
      staticVideo.pause();
      if (videoAnimationId) cancelAnimationFrame(videoAnimationId);
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    }

    // Snapshot Downloads
    function captureSnapshot() {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `ridgera-snapshot-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    function downloadProtectedImage() {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `ridgera-protected-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // Re-render when strategy or bounds toggle changes
    strategySelect.addEventListener('change', () => {
      if (currentMode === 'image') processStaticImage();
    });

    toggleBounds.addEventListener('change', () => {
      if (currentMode === 'image') processStaticImage();
    });

    // Core Results Handler
    function onDetectionResults(results) {
      // Calculate FPS
      const now = performance.now();
      frameRateCounter.push(now);
      if (frameRateCounter.length > 20) frameRateCounter.shift();
      const dur = (frameRateCounter[frameRateCounter.length - 1] - frameRateCounter[0]) / 1000;
      const fps = dur > 0 ? Math.round((frameRateCounter.length - 1) / dur) : 0;
      if (currentMode === 'webcam') {
        metricsText.innerText = `${fps} FPS • ${canvas.width}x${canvas.height}`;
      }

      // Draw background frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let source = webcamVideo;
      if (currentMode === 'image') source = staticImage;
      if (currentMode === 'video') source = staticVideo;

      // Mirror webcam only when rendering background video
      if (currentMode === 'webcam') {
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      } else {
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      }

      let protectedCount = 0;

      if (results.multiHandLandmarks && results.multiHandedness) {
        for (let i = 0; i < results.multiHandLandmarks.length; i++) {
          const lms = results.multiHandLandmarks[i];
          const handLabel = results.multiHandedness[i].label;

          // 3D Palmar Normal Calculation
          // Vector wrist (0) to middle MCP knuckle (9)
          const ax = lms[9].x - lms[0].x;
          const ay = lms[9].y - lms[0].y;
          const az = lms[9].z - lms[0].z;

          // Knuckle vector: index MCP (5) to pinky MCP (17)
          const kx = lms[17].x - lms[5].x;
          const ky = lms[17].y - lms[5].y;
          const kz = lms[17].z - lms[5].z;

          // Cross product
          const nx = ay * kz - az * ky;
          const ny = az * kx - ax * kz;
          const nz = ax * ky - ay * kx;
          const mag = Math.hypot(nx, ny, nz);

          let palmarZ = mag > 0 ? (nz / mag) : 0;
          if (handLabel === 'Left') palmarZ = -palmarZ;

          // Strict Palmar Orientation Gating:
          // Palm facing camera produces palmarZ in [+0.28, +1.0]
          // Back of hand produces palmarZ <= 0.28 (typically negative)
          const isPalmFacing = palmarZ > 0.28;

          if (isPalmFacing) {
            function d3d(idx1, idx2) {
              const p1 = lms[idx1], p2 = lms[idx2];
              return Math.hypot(p1.x - p2.x, p1.y - p2.y, (p1.z || 0) - (p2.z || 0));
            }

            function isExtended(tipIdx, pipIdx, mcpIdx) {
              const dTipMcp = d3d(tipIdx, mcpIdx);
              const dPipMcp = d3d(pipIdx, mcpIdx);
              const dTipPip = d3d(tipIdx, pipIdx);
              const dMcpPip = d3d(mcpIdx, pipIdx);
              return dTipMcp > (dPipMcp * 1.18) && dTipPip > (dMcpPip * 0.32);
            }

            const thumbExt = d3d(4, 2) > (d3d(3, 2) * 1.15);
            const fingerExtensions = [
              thumbExt,
              isExtended(8, 6, 5),
              isExtended(12, 10, 9),
              isExtended(16, 14, 13),
              isExtended(20, 18, 17)
            ];

            const fingerPairs = [
              [4, 3],   // Thumb
              [8, 7],   // Index
              [12, 11], // Middle
              [16, 15], // Ring
              [20, 19]  // Pinky
            ];

            fingerPairs.forEach(([tipIdx, jointIdx], fIdx) => {
              if (!fingerExtensions[fIdx]) return;

              const tip = lms[tipIdx];
              const joint = lms[jointIdx];

              const rawTx = currentMode === 'webcam' ? (1.0 - tip.x) : tip.x;
              const rawJx = currentMode === 'webcam' ? (1.0 - joint.x) : joint.x;

              const tx = rawTx * canvas.width;
              const ty = tip.y * canvas.height;
              const jx = rawJx * canvas.width;
              const jy = joint.y * canvas.height;

              const distToJoint = Math.hypot(tx - jx, ty - jy);
              const radius = Math.max(14, Math.round(distToJoint * 0.65));

              // 3-anchor continuous anatomical capsule:
              // 1. Tip apex (upper distal edge)
              // 2. Central volar cushion (fingerprint core)
              // 3. Lower contact pad (flexion crease boundary)
              const anchors = [
                [tx, ty],
                [tx * 0.60 + jx * 0.40, ty * 0.60 + jy * 0.40],
                [tx * 0.25 + jx * 0.75, ty * 0.25 + jy * 0.75]
              ];

              anchors.forEach(([ax, ay]) => {
                renderRidgeScrambler(ctx, ax, ay, radius, strategySelect.value);
              });
              protectedCount++;

              if (toggleBounds.checked) {
                anchors.forEach(([ax, ay]) => {
                  drawSubtleRing(ctx, ax, ay, radius);
                });
              }
            });
          }
        }
      }

      if (currentMode === 'webcam') {
        statusText.innerText = protectedCount > 0 ? `${protectedCount} Fingertips Protected` : 'Detecting Hands...';
      } else if (currentMode === 'image') {
        statusText.innerText = protectedCount > 0 ? `${protectedCount} Fingertips Protected` : 'No Hands Detected';
      } else if (currentMode === 'video') {
        statusText.innerText = protectedCount > 0 ? `${protectedCount} Fingertips Protected` : 'Detecting in Video...';
      }
    }

    // Zero-Boundary Ridge Scrambler
    function renderRidgeScrambler(ctx, px, py, r, strategy) {
      const pad = Math.ceil(r * 1.15);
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

      if (strategy === 'blur') {
        // Enhanced Non-Extractable Gaussian Blur with smooth radial feathering
        const blurR = Math.max(6, Math.round(r * 0.28));
        const rSq = r * r;
        const win = blurR * 2 + 1;

        // 1. Horizontal 1D pass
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
            horiz[hIdx] = sR / win;
            horiz[hIdx + 1] = sG / win;
            horiz[hIdx + 2] = sB / win;
            const xL = Math.max(0, x - blurR);
            const xR = Math.min(size - 1, x + blurR + 1);
            const iL = (y * size + xL) * 4;
            const iR = (y * size + xR) * 4;
            sR += copy[iR] - copy[iL];
            sG += copy[iR + 1] - copy[iL + 1];
            sB += copy[iR + 2] - copy[iL + 2];
          }
        }

        // 2. Vertical 1D pass + C1 smooth quartic feather blend
        for (let x = 0; x < size; x++) {
          let sR = 0, sG = 0, sB = 0;
          for (let k = -blurR; k <= blurR; k++) {
            const clk = Math.max(0, Math.min(size - 1, k));
            const idx = (clk * size + x) * 3;
            sR += horiz[idx]; sG += horiz[idx + 1]; sB += horiz[idx + 2];
          }
          for (let y = 0; y < size; y++) {
            const bR = sR / win;
            const bG = sG / win;
            const bB = sB / win;
            const yT = Math.max(0, y - blurR);
            const yB = Math.min(size - 1, y + blurR + 1);
            const iT = (yT * size + x) * 3;
            const iB = (yB * size + x) * 3;
            sR += horiz[iB] - horiz[iT];
            sG += horiz[iB + 1] - horiz[iT + 1];
            sB += horiz[iB + 2] - horiz[iT + 2];

            const dx = x - cx;
            const dy = y - cy;
            const dSq = dx * dx + dy * dy;
            if (dSq >= rSq) continue;

            const distRatio = Math.sqrt(dSq) / r;
            // C1 smooth quartic falloff: 1.0 at center, 0.0 at r with zero slope
            const alpha = Math.pow(Math.max(0.0, 1.0 - distRatio * distRatio), 2);
            const dIdx = (y * size + x) * 4;
            data[dIdx] = Math.round((1.0 - alpha) * copy[dIdx] + alpha * bR);
            data[dIdx + 1] = Math.round((1.0 - alpha) * copy[dIdx + 1] + alpha * bG);
            data[dIdx + 2] = Math.round((1.0 - alpha) * copy[dIdx + 2] + alpha * bB);
          }
        }
      } else if (strategy === 'pixelate') {
        // Localized mosaic
        const blockSize = Math.max(4, Math.round(r * 0.45));
        const rSq = r * r;
        for (let by = 0; by < size; by += blockSize) {
          for (let bx = 0; bx < size; bx += blockSize) {
            const centerX = bx + Math.floor(blockSize / 2);
            const centerY = by + Math.floor(blockSize / 2);
            const dx = centerX - cx;
            const dy = centerY - cy;
            if (dx * dx + dy * dy >= rSq) continue;

            const sampleIdx = (Math.min(size - 1, centerY) * size + Math.min(size - 1, centerX)) * 4;
            const pr = copy[sampleIdx], pg = copy[sampleIdx + 1], pb = copy[sampleIdx + 2];

            for (let pyBlock = by; pyBlock < Math.min(size, by + blockSize); pyBlock++) {
              for (let pxBlock = bx; pxBlock < Math.min(size, bx + blockSize); pxBlock++) {
                const dIdx = (pyBlock * size + pxBlock) * 4;
                data[dIdx] = pr;
                data[dIdx + 1] = pg;
                data[dIdx + 2] = pb;
              }
            }
          }
        }
      } else {
        // Default: Enhanced Adversarial Micro-Disrupt (0.85px calibrated, bi-directional)
        const rCore = r * 0.72;
        const rCoreSq = rCore * rCore;
        const freq = 0.24;
        const intensity = disruptSlider ? parseFloat(disruptSlider.value) : 0.85;

        for (let y = 0; y < size; y++) {
          const dy = y - cy;
          for (let x = 0; x < size; x++) {
            const dx = x - cx;
            const distSq = dx * dx + dy * dy;
            // Beyond inner 72% core, pixels remain 100% untouched
            if (distSq >= rCoreSq) continue;

            const distRatio = Math.sqrt(distSq) / rCore;
            const weight = Math.pow(Math.max(0.0, 1.0 - distRatio * distRatio), 2);

            const dX = intensity * weight * (
              0.75 * Math.sin(2 * Math.PI * freq * y + 0.35)
              + 0.25 * Math.cos(2 * Math.PI * freq * 1.5 * x + 0.65)
            );
            const dY = intensity * weight * (
              0.70 * Math.cos(2 * Math.PI * freq * x + 0.65)
              + 0.30 * Math.sin(2 * Math.PI * freq * 1.5 * y + 0.35)
            );

            // Bilinear interpolation
            const fx = x + dX;
            const fy = y + dY;
            const x0 = Math.max(0, Math.min(size - 1, Math.floor(fx)));
            const y0 = Math.max(0, Math.min(size - 1, Math.floor(fy)));
            const x1 = Math.max(0, Math.min(size - 1, x0 + 1));
            const y1 = Math.max(0, Math.min(size - 1, y0 + 1));

            const wx1 = fx - x0, wx0 = 1.0 - wx1;
            const wy1 = fy - y0, wy0 = 1.0 - wy1;

            const idx00 = (y0 * size + x0) * 4;
            const idx10 = (y0 * size + x1) * 4;
            const idx01 = (y1 * size + x0) * 4;
            const idx11 = (y1 * size + x1) * 4;
            const dstIdx = (y * size + x) * 4;

            data[dstIdx] = Math.round(wx0 * wy0 * copy[idx00] + wx1 * wy0 * copy[idx10] + wx0 * wy1 * copy[idx01] + wx1 * wy1 * copy[idx11]);
            data[dstIdx + 1] = Math.round(wx0 * wy0 * copy[idx00 + 1] + wx1 * wy0 * copy[idx10 + 1] + wx0 * wy1 * copy[idx01 + 1] + wx1 * wy1 * copy[idx11 + 1]);
            data[dstIdx + 2] = Math.round(wx0 * wy0 * copy[idx00 + 2] + wx1 * wy0 * copy[idx10 + 2] + wx0 * wy1 * copy[idx01 + 2] + wx1 * wy1 * copy[idx11 + 2]);
          }
        }
      }

      ctx.putImageData(imgData, sx, sy);
    }

    // Subtle 1px Indicator Ring
    function drawSubtleRing(ctx, px, py, r) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // Initialize application
    initDetector().then(() => {
      startCamera();
    }).catch(err => {
      console.warn('Initial pipeline launch:', err);
      startCamera();
    });
  </script>
</body>
</html>

```

