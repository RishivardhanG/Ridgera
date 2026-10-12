# Ridgera — Development Roadmap

**Last updated:** 2026-10-12  
**Note:** This roadmap shows phases and dependencies. It does not contain guaranteed completion dates.

---

## Dependency Graph

```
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
```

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

