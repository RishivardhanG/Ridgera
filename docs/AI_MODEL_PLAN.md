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

```
[Configuration]
  detection_backend: "opencv" | "ai"
```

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
