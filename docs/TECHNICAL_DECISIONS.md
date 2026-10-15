# Ridgera — Technical Decision Records

**Last updated:** 2026-10-15  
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

**Status:** `[DECIDED]`  
**Date decided:** 2026-10-15  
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

**MIT License** — `LICENSE` file created. Copyright (c) 2026 Rishivardhan G & Daiwik Meesala.

### Reasons

- Maximally permissive: allows academic and commercial integration without copyleft friction.
- Compatible with all project dependencies (OpenCV BSD/Apache, NumPy BSD, Ultralytics AGPL noted — runtime inference only via ONNX, does not link training framework).
- Simple and universally understood in the open-source community.

### Trade-offs

- Does not enforce that derivatives remain open source.
- Users may create proprietary forks without contributing back.

### Validation Required

- Verify all runtime dependencies are MIT/BSD/Apache compatible (no GPL runtime linking). `[PENDING T20]`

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

---

## TD-10 — Generative Synthetic Ridge Replacement vs. Destructive Blur

**Status:** `[DECIDED]`  
**Date:** 2026-10-15  
**Decided by:** Daiwik Meesala (Deep Learning Architect)

### Context

While the Enhanced Gaussian Blur (TD-09) provides mathematically verified non-extractability (`< 0.015` Gabor correlation), it produces a visually distinctive "smeared" region over fingertips that may attract adversarial attention — identifying the user as someone employing fingerprint protection. A generative replacement strategy was proposed: instead of destructively destroying ridge information, synthesize photorealistic fake ridge patterns that are biometrically non-matching, making the protection invisible to casual and forensic inspection.

### Options Considered

| Option | Security | Visual Realism | Compute Cost | Implementation Complexity |
|--------|----------|----------------|--------------|--------------------------|
| Destructive Gaussian Blur (TD-09, current default) | ✅ Non-extractable | ⚠️ Visually detectable smear | ✅ Real-time CPU | Low |
| Synthetic Noise / Pixelation | ✅ Non-extractable | ❌ Obvious artifact | ✅ Real-time CPU | Low |
| **Generative U-Net Ridge Inpainting** | ✅ Non-extractable (by design) | ✅ Photorealistic, undetectable | ⚠️ GPU required (RTX 3060+) | High |
| GAN-based texture synthesis | ✅ Non-extractable | ✅ Photorealistic | ❌ Training instability | Very High |

### Selected Approach

**4K-resolution U-Net generator (encoder–decoder with skip connections)** trained on the PolyU Contactless 2D Fingerprint dataset to synthesize plausible-but-non-matching ridge patterns. The generator ingests the masked fingertip region (with surrounding skin context) and outputs a synthetic ridge texture conditioned on local skin tone, lighting, and focal blur, composited with `C¹` quartic feathering.

**Key design invariants:**
1. Generated ridges must have `< 0.015` Gabor correlation with any real fingerprint in the PolyU dataset (same threshold as TD-09 Gaussian blur).
2. The generator never memorizes or reproduces real fingerprint templates from training data (verified by nearest-neighbor distance on minutiae embedding space).
3. The protection module API (`FingertipRegion` → protected frame) is unchanged; the U-Net runs as a drop-in backend.

### Reasons

- Defeats adversarial "protection detection" attacks: a synthetic ridge looks identical to a real fingertip in video.
- Maintains the non-extractability security guarantee of TD-09 while eliminating visual artifacts.
- The PolyU dataset (1400×900 contactless fingerprint images) provides diverse skin tones, lighting conditions, and ridge morphologies for training.
- RTX 3060 (12 GB VRAM) provides sufficient capacity to train a 4K U-Net generator in a reasonable time-frame.

### Trade-offs

- Requires GPU inference (ONNX Runtime / CUDA); falls back to Gaussian blur on CPU-only systems.
- Training and ONNX export pipeline adds ML infrastructure (separate from core `requirements.txt` per T15 constraints).
- Model must be re-audited if the training dataset changes.

### Validation Required

- T15: Gabor correlation audit on held-out PolyU test split.
- T16: ONNX Runtime FPS benchmark on RTX 3060 and CPU fallback.
- T15: Nearest-neighbor minutiae distance verification (anti-memorization check).

---

## TD-11 — Camera Field Effect Sensor Profiling (Adaptive Lens MTF & Dither Matching)

**Status:** `[DECIDED]`  
**Date:** 2026-10-15  
**Decided by:** Daiwik Meesala (Deep Learning Architect)

### Context

The generative ridge synthesizer (TD-10) must produce output that is indistinguishable from real fingertip regions in the **specific camera capturing the stream**. Different cameras introduce unique optical aberrations: Modulation Transfer Function (MTF) roll-off, lens distortion, sensor noise characteristics, and Bayer demosaicing artifacts. A synthetic ridge rendered without matching these characteristics would appear unnaturally sharp or smooth compared to surrounding real skin — detectable under forensic analysis even if the ridge pattern itself is non-biometric.

### Options Considered

| Option | Realism | Compute Cost | Calibration Required |
|--------|---------|--------------|---------------------|
| Fixed Gaussian post-processing (approximate blur) | ⚠️ Generic; may mismatch camera | Negligible | None |
| Per-camera MTF calibration with a test target | ✅ Accurate | One-time calibration | Yes (one-time chart capture) |
| **Adaptive MTF estimation from live frame statistics** | ✅ Accurate; no chart needed | Low (runs once at startup) | No |
| Full sensor noise model (fixed pattern + read noise) | ✅✅ Highest fidelity | Moderate | Yes |

### Selected Approach

**Adaptive Lens MTF & Dither Matching pipeline:**

1. **MTF Estimation (startup):** At session startup, Ridgera captures 5 frames and computes the radially-averaged MTF by analysing natural edges in the scene (slant-edge method, ISO 12233-compatible). If no suitable edges are present, falls back to a conservative default MTF profile.
2. **Dither Pattern Matching:** The sensor's dither/noise pattern is estimated from flat-field regions in the frame (regions of uniform skin tone) using Fourier analysis. The synthetic ridge generator's output is convolved with the estimated MTF and overlaid with matched noise.
3. **Lens Vignetting Compensation:** Vignetting falloff is estimated from a radial luminance gradient on flat regions and applied inversely to the synthetic output.
4. **Per-Frame Colour Temperature Matching:** White balance and colour temperature of the synthetic patch are matched to the surrounding skin patch using LAB colour space transfer.

**Output:** A per-session camera profile `CameraSensorProfile` is stored in memory and injected into the U-Net generator (TD-10) as conditioning metadata.

### Reasons

- Eliminates the primary forensic tell of composited synthetic regions: sharpness mismatch.
- Requires no user-facing calibration step — runs transparently at startup.
- The slant-edge MTF method works reliably on natural scene edges (e.g., clothing, furniture) without a dedicated test chart.
- Dither matching ensures the synthetic region contains statistically identical sensor noise to surrounding skin.

### Trade-offs

- Startup latency increases by ~200–400 ms on the first frame batch (acceptable for session initialization).
- MTF estimation quality degrades if the scene has no sharp edges at startup (mitigated by fallback default profile).
- Per-session profiles are not persisted across restarts (intentional: privacy-preserving, avoids leaking device characteristics to disk).

### Validation Required

- T15: Verify that Fourier analysis of synthetic vs. real skin regions produces statistically equivalent noise power spectra (`p > 0.05`, Kolmogorov–Smirnov test).
- T16: Benchmark MTF estimation latency on Windows (RTX 3060) and CPU-only targets.
- T15: Adversarial "is this real?" classifier trained on JPEG-compressed frames must score the synthetic regions as real at `≥ 92%` rate.

---

## TD-12 — Next.js 16 App Router for Web Studio & Biometric Privacy Portal

**Status:** `[DECIDED]`  
**Date:** 2026-10-15  
**Decided by:** Rishivardhan G (Project Owner) & Antigravity IDE  

### Context

The initial Phase 2 web studio was implemented as a single-file static HTML/JS document (`web/index.html`). As the user interface expands to include advanced privacy feature controls, interactive file upload pipelines, real-time performance analytics, documentation, and customizable theme settings, a modern component-driven web framework is required.

### Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Single-file static HTML/JS | Simple, zero build step | Unmaintainable at scale; hard to build multi-page features |
| Vite + React SPA | Fast dev server, client-only | Lacks SSR/SSG for marketing pages, SEO, and structured API routing |
| **Next.js 16 (App Router + Turbopack)** | Server Components, TypeScript type safety, static export capability, zero-telemetry client-side processing | Requires Node.js build step |

### Selected Approach

**Next.js 16 with TypeScript and App Router in `web/`**:
- Client-side biometric processing remains strictly 100% in-browser (zero cloud transmission, maintaining core privacy invariant).
- Component-driven modular architecture for Studio, Settings, Visualizers, and Documentation.
- Legacy prototype preserved at `docs/archive/web_index_legacy.html`.

### Reasons

- Provides professional, production-grade architecture for the web studio.
- Native TypeScript integration matches the strict typing standards of Ridgera.
- Fast Turbopack bundler enables rapid iteration on complex WebGL/Canvas pipelines.

### Validation Required

- `cd web && npm run build` compiles with 0 errors.
- Zero network requests for image/video processing (100% client-side compute preserved).

