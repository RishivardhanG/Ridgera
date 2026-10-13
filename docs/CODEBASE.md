# Ridgera — Codebase Reference

**Last updated:** 2026-10-12  
**Maintained by:** All contributing models and developers  
**Update rule:** Update this file whenever a meaningful architectural or repository change occurs.

> **Legend used throughout this document:**
> - `[CURRENT]` — Exists and has been verified in the repository
> - `[PLANNED]` — Designed but not yet implemented
> - `[UNVERIFIED]` — Referenced but not confirmed by inspection

---

## 1. Project Purpose

Ridgera is an open-source, cross-platform fingerprint privacy protection system.

It intercepts video from a physical camera, detects fingers and fingertips in each frame, applies a ridge-scrambling effect to the detected fingertip regions, and streams the processed video through a virtual camera device. Compatible applications (video conferencing tools, browsers) select the Ridgera virtual camera instead of the physical camera.

**Privacy goal:** Reduce the risk of fingerprint biometric data being captured from a live video stream. Ridgera does not claim to prevent fingerprint extraction with certainty; protection effectiveness must be independently evaluated.

---

## 2. Repository State (as of 2026-10-13)

**Git status:** Initialized on branch `main`. Root commit created (`e38fab9`).  
**Remote:** `https://github.com/RishivardhanG/Ridgera.git`  
**Existing files:** `[CURRENT]` Documentation, workspace skill at `.agents/skills/ridgera-task-executor/SKILL.md`, `.github/workflows/ci.yml`, `pyproject.toml`, `requirements.txt`.  
**Existing source files:** `[CURRENT]` `src/ridgera/` package layout (`__init__.py`, `__main__.py`, `config.py`, `detection/types.py`, `protection/types.py`, `io/__init__.py`).  
**Tests:** `[CURRENT]` `tests/` directory with `conftest.py` and `test_smoke.py` (7 tests passing).  
**HTML prototype:** `[CURRENT]` None found.  
**Dependencies installed:** `[CURRENT]` Python 3.12.10, NumPy 2.5.4, OpenCV 4.14.0.94, Pytest 9.1.1 in `.venv`.

---

## 3. Intended Repository Structure `[PLANNED]`

```
Ridgera/
├── .agents/
│   └── skills/
│       └── ridgera-task-executor/
│           └── SKILL.md          # [CURRENT] Task execution skill for AI models
├── .github/
│   └── workflows/
│       ├── ci.yml                # [PLANNED] Multi-platform CI workflow
│       └── release.yml           # [PLANNED] Automated release workflow
├── src/
│   └── ridgera/
│       ├── __init__.py
│       ├── __main__.py           # CLI entry point
│       ├── config.py             # Application configuration
│       ├── detection/
│       │   ├── __init__.py
│       │   ├── types.py          # FingertipRegion dataclass
│       │   ├── skin_segmentor.py # Skin-color mask generation
│       │   ├── hand_detector.py  # Hand/finger contour extraction
│       │   ├── fingertip_locator.py  # Fingertip coordinate estimation
│       │   └── ai/               # Future AI detection path (T15–T16)
│       ├── protection/
│       │   ├── __init__.py
│       │   ├── types.py          # Protection config types
│       │   ├── region_mask.py    # Per-fingertip masks
│       │   ├── scrambler.py      # Ridge-scrambling strategies
│       │   └── pipeline.py       # Combines detection + scrambling
│       ├── io/
│       │   ├── __init__.py
│       │   ├── image_io.py       # JPEG/PNG load and save
│       │   └── video_io.py       # MP4 read and write
│       ├── virtual_camera/
│       │   ├── __init__.py
│       │   ├── windows/          # DirectShow / MediaFoundation
│       │   ├── linux/            # V4L2 loopback
│       │   └── macos/            # AVFoundation DAL plugin
│       └── ui/                   # Desktop GUI (T7)
├── tests/
│   ├── conftest.py
│   ├── test_detection.py
│   ├── test_protection.py
│   ├── test_image_processing.py
│   └── test_video_processing.py
├── scripts/
│   ├── evaluate_detection.py
│   └── evaluate_protection.py
├── docs/
│   ├── AI_MODEL_PLAN.md
│   ├── PLATFORM_SUPPORT.md
│   ├── SESSION_HANDOFF.md
│   ├── EVALUATION_RESULTS.md    # Created during T6
│   └── DATASET_REVIEW.md        # Created during T14
├── samples/                      # Test/demo images (no real biometrics)
├── packaging/
│   ├── windows/
│   ├── linux/
│   └── macos/
├── TODO.md
├── CODEBASE.md
├── ROADMAP.md
├── PROJECT_SPEC.md
├── TECHNICAL_DECISIONS.md
├── TESTING.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── README.md
├── LICENSE                       # [PLANNED] Open-source license (T22)
├── pyproject.toml
├── requirements.txt
└── .gitignore
```

---

## 4. Current Implementation Status

### Detection Module `[CURRENT]`

- **Status:** Implemented and verified in Task T2.
- **Approach:** Non-AI conventional OpenCV pipeline:
  - `SkinSegmentor` (`src/ridgera/detection/skin_segmentor.py`): Multi-color space segmentation (HSV + YCrCb hybrid), Gaussian smoothing, and morphological open/close operations.
  - `HandDetector` (`src/ridgera/detection/hand_detector.py`): External contour extraction filtered by `min_contour_area`, spatial centroid calculation, convex hull generation, convexity defect calculation, and palm center/radius estimation via Euclidean Distance Transform (Maximum Inscribed Circle).
  - `FingertipLocator` (`src/ridgera/detection/fingertip_locator.py`): Radial distance thresholding ($> 1.15 \times R_{palm}$), convexity defect valley analysis, candidate peak clustering by `cluster_distance`, and macro-contour angle verification ($< 105^\circ$ or high radial extension).
  - `FingertipDetector` (`src/ridgera/detection/__init__.py`): High-level detector coordinating all three stages, handling both single frames and video streams. Convenience entry point `detect_fingertips(frame, config, frame_index)`.
- **Data Types (`src/ridgera/detection/types.py`):**
  - `FingertipRegion`: `center: Tuple[int, int]`, `radius: int`, `bbox: Tuple[int, int, int, int]`, `confidence: float`, `frame_index: int`.
  - `HandContour`: `contour`, `hull`, `hull_indices`, `defects`, `centroid`, `bbox`, `area`, `palm_center`, `palm_radius`.
- **Performance:** Measured at ~4.4 ms per frame (~225 FPS) on 640x480 test resolution on Windows (Python 3.12).
- **Edge-case safety:** Gracefully returns empty list `[]` without exceptions on black frames, white frames, random noise, grayscale frames, and 4-channel BGRA.
- **Known limitations:**
  - Highly sensitive to background colors that match human skin tones (e.g. warm wood, leather).
  - Fails under severely underexposed / dark lighting conditions where V channel falls below threshold.
  - Requires visible contrast between hand and background.

### Protection Module `[CURRENT]`

- **Status:** Implemented and verified in Task T3.
- **Approach:**
  - `RegionMaskGenerator` (`src/ridgera/protection/region_mask.py`): Generates per-fingertip float32 alpha masks with configurable `region_padding` and smooth Gaussian boundary `feather_radius`.
  - `RidgeScrambler` (`src/ridgera/protection/scrambler.py`): Implements three distinct selectable ridge-scrambling strategies:
    - `"blur"`: Gaussian smoothing suppressing high-frequency ridge detail and pores.
    - `"pixelate"`: Mosaic downsampling and nearest-neighbor reconstruction destroying minutiae lines.
    - `"noise"`: Zero-mean Gaussian perturbation disrupting ridge phase and gradient direction.
  - `ProtectionPipeline` (`src/ridgera/protection/pipeline.py`): Coordinates mask generation, strategy scrambling, and strict alpha blending.
  - Convenience entry point: `protect_frame(frame, regions, config, strategy)` in `src/ridgera/protection/__init__.py`.
- **Integrity Guarantee:** Pixels outside the alpha mask are strictly byte-identical to the original input. Empty region lists return byte-identical copies without re-encoding.
- **Performance:** Measured at ~1.46 ms per frame for 5 fingertip regions on Windows (Python 3.12).
- **Safety & Limitations:** Obscures visual ridge texture; quantitative resistance against biometric extractors is evaluated in Task T6.

### Image I/O `[CURRENT]`

- **Status:** Implemented and verified in Task T4.
- **Approach:**
  - `load_image` and `save_image` in `src/ridgera/io/image_io.py` supporting JPEG, PNG, BMP, WebP, and TIFF.
  - Safe file writes: prevents silent overwrites unless explicitly requested via `overwrite=True`. Disallows identical input/output paths.
  - `protect_still_image`: End-to-end processing pipeline coordinating detection and scrambling with graceful fallback when 0 fingers are found.
  - CLI subcommand: `ridgera protect-image --input <path> --output <path> [--strategy <blur|pixelate|noise>] [--overwrite]`.
  - Verified across 9 unit and integration tests in `tests/test_image_processing.py`.

### Video I/O `[CURRENT]`

- **Status:** Implemented and verified in Task T5.
- **Approach:**
  - `get_video_metadata` and `protect_video` in `src/ridgera/io/video_io.py` using OpenCV `VideoCapture` and `VideoWriter`.
  - Frame-by-frame streaming loop with live progress reporting and elapsed time / FPS metrics.
  - Resilient frame handling: skips corrupt or zero-size frames without crashing.
  - Safe file writes: prevents overwriting source video without explicit `--overwrite` flag.
  - CLI subcommand: `ridgera protect-video --input <path> --output <path> [--strategy <blur|pixelate|noise>] [--overwrite]`.
  - Verified across 9 unit and integration tests in `tests/test_video_processing.py`.

### Web Studio `[CURRENT]`

- **Status:** Implemented and verified in Task T5.1 (`web/index.html`).
- **Approach:**
  - Single-page zero-telemetry studio categorized into Live Camera, Still Image, and Video Sequence.
  - 100% client-side privacy guarantee: no images, frames, or telemetry sent across the network.
  - Direct canvas video recording and export for processed video streams.

### Virtual Camera `[PLANNED]`

- **Windows:** DirectShow (COM/C++) or MediaFoundation — `[UNVERIFIED]` — research required (T8).
- **Linux:** V4L2 loopback kernel module — `[PLANNED]` — Python write path (T10).
- **macOS:** AVFoundation DAL plugin or Camera Extension (macOS 13+) — `[UNVERIFIED]` — research required (T12).

### GUI Application `[PLANNED]`

- Framework not yet chosen (T7.1).
- Will wrap image and video processing with a file-open/save UI.
- Windows-first implementation.

### AI Detection Path `[PLANNED — T14–T16]`

- Not implemented.
- Will be evaluated only after the non-AI baseline (T6) has been measured.
- Pretrained neural network frameworks must not be introduced before T14.

---

## 5. Frame-Processing Pipeline `[PLANNED]`

```
Physical camera frame (BGR numpy array)
    |
    v
[Detection Module]
    skin_segmentor.py  →  binary skin mask
    hand_detector.py   →  hand contours
    fingertip_locator.py → List[FingertipRegion]
    |
    v
[Protection Module]
    region_mask.py     →  per-fingertip mask
    scrambler.py       →  ridge-scrambling applied to masked regions
    pipeline.py        →  composites result onto original frame
    |
    v
Protected frame (BGR numpy array)
    |
    +-- Image I/O (save to file)  -- or --  Video I/O (write to VideoWriter)
    +-- Virtual Camera (stream to OS virtual device)
```

---

## 6. Module Boundaries and Interfaces

| Module | Input | Output | Notes |
|--------|-------|--------|-------|
| `skin_segmentor` | BGR frame (numpy array) | Binary mask (numpy array) | Configurable HSV/YCrCb thresholds |
| `hand_detector` | BGR frame + mask | List of contours | Returns empty list when no hand present |
| `fingertip_locator` | Contours | `List[FingertipRegion]` | Confidence score per fingertip |
| `region_mask` | `List[FingertipRegion]` + frame shape | List of per-fingertip masks | Elliptical or polygon masks |
| `scrambler` | Frame + mask + config | Modified frame | Strategy: blur, pixelate, noise, etc. |
| `pipeline` | Frame + `List[FingertipRegion]` + config | Protected frame | Calls region_mask and scrambler |

All interfaces use numpy arrays and plain Python data classes. No framework coupling at module boundaries.

---

## 7. Virtual Camera Architecture `[PLANNED]`

### Windows

- **Option A:** DirectShow filter (C++ COM component, compiled DLL) — feeds processed frames to applications via the DirectShow graph.
- **Option B:** MediaFoundation virtual device (Windows 10 1903+, requires C++/WinRT or COM).
- **Option C:** Integration with an existing virtual camera driver (e.g., OBS VirtualCam) via its API.
- Decision: `[OPEN]` — See `TECHNICAL_DECISIONS.md` TD-04.

### Linux

- `v4l2loopback` kernel module creates a `/dev/videoN` loopback device.
- Python writes processed frames to the device file using `fcntl` or `v4l2py`.
- Requires the kernel module to be loaded; Ridgera must fail gracefully if it is not.

### macOS

- **Option A:** Camera DAL (Device Abstraction Layer) plugin — requires code signing and notarization.
- **Option B:** ScreenCaptureKit virtual camera (macOS 14+).
- **Option C:** `CoreMediaIO` Camera Extension (macOS 13+).
- Decision: `[OPEN]` — See `TECHNICAL_DECISIONS.md` TD-05.

---

## 8. Python / C++ Interface `[PLANNED — T17]`

- Python is the primary language for all current implementation tasks.
- C++ is considered only where profiling shows a measurable bottleneck (T17).
- If C++ is introduced, the interface will use **pybind11** (preferred) or `ctypes`.
- C++ code will live in `src/ridgera/cpp/` with a separate `CMakeLists.txt`.
- No C++ code is present or planned before T17.

For virtual camera implementations that require C++ (Windows DirectShow, macOS DAL), the C++ component will be a separate compiled artifact called from Python via subprocess or ctypes.

---

## 9. Technologies and Dependencies

### Current (installed and verified)

| Package | Purpose | Verified Version | Status |
|---------|---------|------------------|--------|
| Python | Runtime environment | 3.12.10 | `[CURRENT]` |
| `numpy` | Array operations | 2.5.4 | `[CURRENT]` |
| `opencv-python` | Computer vision engine | 4.14.0.94 | `[CURRENT]` |
| `pytest` | Test suite framework | 9.1.1 | `[CURRENT]` |

### Potential Future Dependencies (not yet decided)

| Package | Purpose | Decision |
|---------|---------|---------|
| `ffmpeg` (CLI) | Audio preservation in video processing | Deferred to T5 |
| `pybind11` | Python/C++ bridge | Deferred to T17 |
| `onnxruntime` | AI model inference | Deferred to T16 |
| `PySide6` / `PyQt6` | Windows GUI | Deferred to T7 |
| `v4l2py` | Linux V4L2 writes | Deferred to T10 |

### Dependency Rules

- Pin all dependency versions in `requirements.txt` or `pyproject.toml`.
- Do not add dependencies not present in the dependency file.
- Do not silently introduce ML frameworks before T14.
- Prefer packages available via PyPI without system-level installation.

---

## 10. Build and Execution Instructions `[VERIFIED]`

Commands verified working on development machine (Windows 10/11, Python 3.12.10):

```bash
# Setup virtual environment and install dependencies:
python -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate       # Linux / macOS
pip install -r requirements.txt
pip install -e .

# Run automated tests:
pytest tests/ -v

# Run CLI entry point:
python -m ridgera --help
python -m ridgera --version
ridgera list-devices
```

---

## 11. Testing Strategy

See `TESTING.md` for full details.

- Unit tests: `pytest tests/` — no real biometric data in test fixtures.
- Integration tests: run against synthetic or sample media files.
- Performance tests: measure actual FPS; do not assume targets.
- Manual tests: documented in `docs/SESSION_HANDOFF.md` after each task.

---

## 12. Coding Conventions

- **Python style:** PEP 8; enforced with `ruff` or `flake8` (tool TBD in T1).
- **Type hints:** Required on all public functions and class methods.
- **Docstrings:** Google-style docstrings on all public modules, classes, and functions.
- **No global state** — all configuration passed explicitly through function parameters or a config object.
- **No silent failures** — functions must raise typed exceptions or return a result type; callers handle errors.
- **No network calls** in the core processing modules.

---

## 13. Error-Handling Expectations

- Detection failure (no fingers): return an empty list, log at INFO level.
- Frame decode failure: log at WARNING level and skip the frame; do not crash.
- Missing virtual camera device: raise a typed exception with a user-friendly message; do not silently continue.
- Configuration validation: fail fast at startup with a clear error message; do not silently use defaults that hide misconfiguration.

---

## 14. Performance Requirements `[UNVERIFIED — targets TBD after T6]`

Performance targets will be set after the non-AI implementation has been measured in T6. The following are goals, not commitments:

- Real-time processing target: >= 15 FPS on the virtual camera path (target subject to revision).
- Offline video processing: faster-than-real-time preferred but not required.
- Memory: no frame accumulation — process and discard each frame.

---

## 15. Privacy and Data-Handling Rules

- No biometric data (fingerprint images, extracted minutiae) is ever committed to the repository.
- No biometric data is transmitted over a network.
- All processing is local and offline.
- Test fixtures use synthetic images only, or licensed sample images that do not contain real fingerprint data.
- Log messages must not include raw pixel data from hand or fingertip regions.
- **Repository Hygiene:** No absolute local machine paths (e.g. `C:\Users\...` or `d:\...`), credentials, API keys, or temporary build/cache artifacts are permitted in committed files.

---

## 16. Known Limitations `[CURRENT]`

- Nothing has been implemented yet.
- Detection will be sensitive to lighting conditions, skin tone, and background complexity (inherent limitation of conventional OpenCV approach).
- Scrambling effectiveness has not been evaluated; no claim of biometric protection is made at this stage.
- Not all video conferencing applications can be intercepted by a virtual camera.

---

## 17. Related Documentation

| File | Purpose |
|------|---------|
| `TODO.md` | Task management, status, and acceptance criteria |
| `ROADMAP.md` | High-level phase plan |
| `PROJECT_SPEC.md` | Functional and non-functional requirements |
| `TECHNICAL_DECISIONS.md` | Architectural decision records |
| `TESTING.md` | Test methodology |
| `CONTRIBUTING.md` | Contributor workflow |
| `CHANGELOG.md` | Change log |
| `docs/AI_MODEL_PLAN.md` | AI training phase plan |
| `docs/PLATFORM_SUPPORT.md` | Platform-specific virtual camera details |
| `docs/SESSION_HANDOFF.md` | Current state for session resumption |
| `.agents/skills/ridgera-task-executor/SKILL.md` | Workspace task execution protocol for AI models |
