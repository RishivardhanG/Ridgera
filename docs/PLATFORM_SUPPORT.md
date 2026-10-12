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
```bash
# 1. Install kernel module (Debian/Ubuntu):
sudo apt-get install v4l2loopback-dkms

# 2. Add current user to video group:
sudo usermod -aG video $USER
# (Log out and log back in for group membership to take effect)

# 3. Load module with exclusive caps for WebRTC / browser compatibility:
sudo modprobe v4l2loopback devices=1 video_nr=10 card_label="Ridgera" exclusive_caps=1
```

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

