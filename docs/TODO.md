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

**Status:** `COMPLETE`  
**Objective:** Identify and evaluate training data for AI-based fingertip detection.  
**Completed:** 2026-10-15  
**Dependencies:** T6 `COMPLETE` (evaluation of non-AI baseline complete)

> PolyU Contactless 2D Fingerprint Database selected. All subtasks verified.

### Subtasks

- [x] T14.1 — Identify candidate datasets (hand pose, fingertip, or fingerprint-region datasets)
- [x] T14.2 — Review licenses for open-source compatibility
- [x] T14.3 — Assess whether datasets cover the task (fingertip localization, not full fingerprint recognition)
- [x] T14.4 — Document annotation format and quality
- [x] T14.5 — Recommend dataset(s) or flag need for custom annotation
- [x] T14.6 — Update `docs/AI_MODEL_PLAN.md` with findings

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

**Status:** `IN PROGRESS`  
**Objective:** Train and evaluate an AI model for fingertip detection.  
**Hardware:** RTX 3060 12 GB VRAM  
**Dependencies:** T14 `COMPLETE`

### Subtasks

- [x] T15.1 — Set up ML training environment (separate from core Ridgera dependencies)
- [x] T15.2 — Implement training pipeline
- [ ] T15.3 — Train baseline model (YOLOv8n detector + 4K U-Net generator)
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

