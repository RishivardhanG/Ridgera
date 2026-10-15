# Ridgera — Authors & Contributors

This file formally documents authorship, architectural roles, and research contributions to the Ridgera project.

---

## Core Authors & Research Team

Ridgera was conceived, designed, and built by the following co-creators:

---

### Rishivardhan G
**Role:** Principal Architect & Computer Vision Lead  
**GitHub:** [@RishivardhanG](https://github.com/RishivardhanG)  
**Contributions:**
- Project conception and privacy threat model design
- Non-AI OpenCV detection engine (T2): skin segmentation, convex hull analysis, palmar-normal back-of-hand rejection
- Ridge-scrambling protection engine (T3): Enhanced Non-Extractable Gaussian Blur (`k=35`, `σ=8.5`), quartic `C¹` feathering, zero-boundary displacement guarantee
- Architecture Decision Records TD-01 through TD-09
- PolyU Contactless 2D Fingerprint dataset integration (T14)
- YOLOv8n detector training pipeline design (T15)
- Core repository structure, CI/CD design, and documentation framework
- Project Lead

---

### Daiwik Meesala
**Role:** Deep Learning Architect & Generative AI Lead  
**GitHub:** [@daiwikmeesala](https://github.com/daiwikmeesala)  
**Contributions:**
- Generative Synthetic Ridge Replacement architecture (TD-10)
- 4K-resolution U-Net generator design for photorealistic ridge inpainting
- Camera Field Effect Sensor Profiling system (TD-11): Adaptive Lens MTF calibration, dither pattern matching
- RTX 3060 (12 GB VRAM) training infrastructure and GPU pipeline optimization
- AI Model Plan (T15): training environment, ONNX export pipeline, INT8 quantization strategy
- PolyU dataset 1400×900 preprocessing pipeline (`scripts/prepare_polyu_dataset.py`)
- Deep learning evaluation and cross-platform ONNX Runtime integration (T16)

---

## Contributor Guidelines

Ridgera welcomes contributions from the community. Please review [CONTRIBUTING.md](CONTRIBUTING.md) before submitting pull requests or issues.

All contributors must agree to the project's [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) (when published).

---

## Attribution Notice

When citing or referencing Ridgera in academic work, publications, or derivative systems, please attribute:

> Rishivardhan G & Daiwik Meesala. *Ridgera: Open-Source Cross-Platform Fingerprint Privacy Protection System.* 2026. https://github.com/RishivardhanG/Ridgera

---

*This file is maintained alongside [pyproject.toml](pyproject.toml) and [README.md](README.md). Update whenever a new significant contributor joins the project.*
