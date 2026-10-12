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

