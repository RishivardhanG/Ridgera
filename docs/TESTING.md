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

```bash
cd <repo-root>
source .venv/bin/activate       # Linux / macOS
.venv\Scripts\activate          # Windows

pytest tests/ -v
pytest tests/ -v --tb=short     # shorter traceback on failure
pytest tests/test_detection.py  # run a specific module
```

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

```bash
# Intended (not yet runnable):
python scripts/evaluate_detection.py --dataset <path-to-labeled-dataset>
python scripts/evaluate_protection.py --dataset <path-to-labeled-dataset>
```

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

```bash
# Intended:
python scripts/benchmark.py --input sample.mp4 --iterations 3
```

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
   ```bash
   git clone https://github.com/RishivardhanG/Ridgera.git
   cd Ridgera
   ```
3. **Environment Setup:** Follow only the documented setup instructions in `README.md`:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux / macOS:
   source .venv/bin/activate
   ```
4. **Install:** Run the standard installation command:
   ```bash
   pip install -r requirements.txt
   # Or when pyproject.toml is configured:
   pip install -e .
   ```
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

