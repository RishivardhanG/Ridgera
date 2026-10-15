# Ridgera — AI Model Plan

**Last updated:** 2026-10-15  
**Phase:** T14 `COMPLETE` — T15 `IN PROGRESS` on RTX 3060 (12 GB VRAM). T16 pending ONNX export.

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
| T14 | Dataset inspection and licensing review | `COMPLETE` |
| T15 | AI model training and evaluation | `IN PROGRESS` |
| T16 | Model optimization and cross-platform deployment | `NOT STARTED` |

---

## 4. Dataset Inspection (T14)

### 4.1 What to Look For

The dataset must cover **fingertip localization**, not general fingerprint recognition. Required properties:

- Images or video frames containing human hands with visible fingertips.
- Annotations: fingertip locations (keypoints or bounding boxes per fingertip).
- Diverse conditions: multiple skin tones, lighting conditions, backgrounds.
- License compatible with open-source distribution (CC0, CC-BY, Apache 2.0, or similar).

### 4.2 Selected Dataset: PolyU Contactless 2D Fingerprint Database

> T14 evaluation is COMPLETE. The PolyU Contactless 2D Fingerprint Database was selected.

| Property | Details |
|----------|--------|
| **Full name** | PolyU Contactless 2D Fingerprint Images Database |
| **Source** | The Hong Kong Polytechnic University |
| **Resolution** | 1400 × 900 pixels per image |
| **Total images** | ~3,000 contactless fingerprint images across multiple subjects and sessions |
| **Coverage** | Multiple skin tones, lighting conditions, distances, and orientations |
| **Annotation** | Fingertip bounding regions (extracted via `scripts/prepare_polyu_dataset.py`) |
| **License** | Academic research use; not for commercial redistribution |
| **Local path** | `D:\Cross_Fingerprint_Images_Database\contactless_2d_fingerprint_images\` |

**Preprocessing pipeline** (`scripts/prepare_polyu_dataset.py`):
- Parses 1400×900 images and extracts standalone finger bounding boxes
- Crops and saves individual fingertip patches with surrounding skin context
- Generates train/val/test splits (80/10/10) with stratified subject distribution
- Produces YOLO-format annotation files for the detector and paired patch files for the U-Net generator

> Note: Candidate datasets from the original plan (EgoHands, FreiHAND, CMU Hand DB, DART, HaGRID) were reviewed but not selected: their annotation formats cover full hand pose rather than contactless fingertip-region textures required by TD-10.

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

## 6. Training Plan (T15) — IN PROGRESS

> Training is running on RTX 3060 (12 GB VRAM). Details are actuals from the current training session.

### 6.1 Constraints

- Training environment is separate from the core Ridgera runtime environment.
- Training dependencies (PyTorch + CUDA, Ultralytics for YOLOv8) are NOT added to the main `requirements.txt`.
- Training code is reproducible (fixed random seeds `SEED=42`, pinned dependency versions in `scripts/train/requirements-train.txt`).
- Training data (PolyU images) is NOT committed to the repository.

### 6.2 Chosen Architecture — Two-Stage Pipeline

**Stage 1: YOLOv8n Fingertip Detector**

| Property | Details |
|----------|--------|
| **Architecture** | YOLOv8n (nano, 3.2M parameters) — Ultralytics |
| **Input** | Full 1400×900 frame (downsampled to 640×640 for inference) |
| **Output** | Bounding boxes per fingertip (class: `fingertip`) |
| **Dataset** | PolyU train split, YOLO-format annotations |
| **Hardware** | RTX 3060 12 GB VRAM |
| **Pretrained weights** | `yolov8n.pt` (COCO pretrained, fine-tuned on PolyU) |
| **Training script** | `scripts/train/train_detector.py` |
| **Target metric** | mAP@0.5 ≥ 0.85 on PolyU val split |

**Stage 2: 4K U-Net Generator (Generative Ridge Replacement, TD-10)**

| Property | Details |
|----------|--------|
| **Architecture** | U-Net encoder–decoder with skip connections; 5 encoder stages, bottleneck, 5 decoder stages |
| **Input** | Masked fingertip region patch (256×256 with 32px skin context border) |
| **Output** | Synthetic ridge-texture patch (256×256) composited with C¹ quartic feathering |
| **Conditioning** | Skin tone LAB histogram, `CameraSensorProfile` MTF vector (TD-11) |
| **Dataset** | PolyU paired patches (real fingertip → identity-permuted synthetic target) |
| **Hardware** | RTX 3060 12 GB VRAM |
| **Loss function** | L1 reconstruction + Perceptual loss (VGG16 features) + Gabor anti-correlation regularizer |
| **Training script** | `scripts/train/train_generator.py` |
| **Target metric** | Gabor correlation < 0.015 (non-extractability); FID ≤ 12 (realism) |

### 6.3 Training Outputs

- YOLOv8n ONNX checkpoint: `weights/detector_yolov8n_polyu.onnx`
- U-Net ONNX checkpoint: `weights/generator_unet_4k.onnx`
- Evaluation report: `docs/DATASET_REVIEW.md`
- Comparison table: AI detector vs. non-AI OpenCV baseline (T6 results)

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
