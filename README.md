# Ridgera

**Open-source, cross-platform fingerprint privacy protection system.**

Ridgera is designed to intercept live video from a physical camera, detect visible hands and fingertips in each frame, apply a localized ridge-scrambling effect to detected fingertip regions, and stream the protected video through a virtual camera device to video conferencing software and browsers.

> **Privacy Statement:** Ridgera aims to reduce the risk of fingerprint biometric data capture from live video feeds. It does not claim guaranteed prevention of biometric extraction. Protection efficacy must be independently measured and evaluated.

---

## Architecture and Workflow

```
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
```

---

## Current Development Status

* **Status:** Active Development — Phases 1–3 complete; Phase 7 (AI) in progress.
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
```bash
git clone https://github.com/RishivardhanG/Ridgera.git
cd Ridgera
```

### 2. Create and activate a virtual environment
```bash
# On Windows (PowerShell / Command Prompt):
python -m venv .venv
.venv\Scripts\activate

# On Linux / macOS:
python -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e .
```

### 4. Verify installation (Smoke Test)
```bash
# Verify CLI entry point:
python -m ridgera --help

# Run automated tests:
pytest tests/ -v
```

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

## Core Authors & Research Team

Ridgera is developed and maintained by:

| Contributor | Role | GitHub |
|---|---|---|
| **Rishivardhan G** | Principal Architect & Computer Vision Lead | [![GitHub](https://img.shields.io/badge/GitHub-RishivardhanG-181717?logo=github)](https://github.com/RishivardhanG) |
| **Daiwik Meesala** | Deep Learning Architect & Generative AI Lead | [![GitHub](https://img.shields.io/badge/GitHub-daiwikmeesala-181717?logo=github)](https://github.com/daiwikmeesala) |

See [AUTHORS.md](AUTHORS.md) for detailed architectural roles and research contributions.

---

## Contributing

Please review [CONTRIBUTING.md](CONTRIBUTING.md) before submitting pull requests or making modifications. Development follows a strictly verified, one-task-at-a-time protocol.

---

## License

**MIT License** — Copyright (c) 2026 Rishivardhan G & Daiwik Meesala.  
See [LICENSE](LICENSE) for full terms.
