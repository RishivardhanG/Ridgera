"""Quantitative evaluation of fingertip detection accuracy and latency (Task T6).

Measures Precision, Recall, False Positive Rate, and per-frame latency
for conventional OpenCV FingertipDetector and MediaPipeDetector.
"""

import argparse
from dataclasses import asdict, dataclass
import json
import logging
from pathlib import Path
import time
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np

from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
logger = logging.getLogger("evaluate_detection")


@dataclass
class DetectionMetrics:
    total_images: int
    true_positives: int
    false_positives: int
    false_negatives: int
    precision: float
    recall: float
    f1_score: float
    mean_latency_ms: float
    min_latency_ms: float
    max_latency_ms: float
    failure_cases: List[str]


def generate_evaluation_set(output_dir: Path) -> List[Tuple[Path, int]]:
    """Generate standardized synthetic test cases with ground-truth fingertip counts."""
    output_dir.mkdir(parents=True, exist_ok=True)
    cases: List[Tuple[Path, int]] = []

    # 1. Single finger flesh tone on dark background (1 fingertip)
    img1 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img1, (320, 240), (45, 130), 0, 0, 360, (140, 170, 230), -1)
    p1 = output_dir / "eval_01_single_finger.png"
    cv2.imwrite(str(p1), img1)
    cases.append((p1, 1))

    # 2. Blank frame with zero hands (0 fingertips)
    img2 = np.zeros((480, 640, 3), dtype=np.uint8)
    p2 = output_dir / "eval_02_blank_black.png"
    cv2.imwrite(str(p2), img2)
    cases.append((p2, 0))

    # 3. Random noise background without hands (0 fingertips)
    rng = np.random.default_rng(42)
    img3 = rng.integers(0, 256, (480, 640, 3), dtype=np.uint8)
    p3 = output_dir / "eval_03_random_noise.png"
    cv2.imwrite(str(p3), img3)
    cases.append((p3, 0))

    # 4. Two spread fingers (2 fingertips)
    img4 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img4, (260, 220), (35, 110), -20, 0, 360, (140, 170, 230), -1)
    cv2.ellipse(img4, (380, 220), (35, 110), 20, 0, 360, (140, 170, 230), -1)
    p4 = output_dir / "eval_04_two_fingers.png"
    cv2.imwrite(str(p4), img4)
    cases.append((p4, 2))

    # 5. Skin-toned background (Hard case for color segmentation - documented failure case)
    img5 = np.ones((480, 640, 3), dtype=np.uint8) * np.array([120, 150, 210], dtype=np.uint8)
    p5 = output_dir / "eval_05_skin_tone_background.png"
    cv2.imwrite(str(p5), img5)
    cases.append((p5, 0))

    # 6. Low lighting / underexposed frame with finger
    img6 = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.ellipse(img6, (320, 240), (40, 100), 0, 0, 360, (25, 30, 45), -1)
    p6 = output_dir / "eval_06_underexposed_finger.png"
    cv2.imwrite(str(p6), img6)
    cases.append((p6, 1))

    return cases


def evaluate_detector(
    detector_name: str,
    test_cases: List[Tuple[Path, int]],
) -> DetectionMetrics:
    """Run detection evaluation on a set of labeled test images."""
    if detector_name == "mediapipe":
        if not HAS_MEDIAPIPE:
            raise RuntimeError("MediaPipe is not installed")
        detector = MediaPipeDetector()
    else:
        detector = FingertipDetector()

    tp = 0
    fp = 0
    fn = 0
    latencies: List[float] = []
    failure_cases: List[str] = []

    for path, ground_truth in test_cases:
        frame = cv2.imread(str(path))
        if frame is None:
            continue

        t0 = time.perf_counter()
        regions = detector.detect(frame)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        latencies.append(elapsed_ms)

        detected_count = len(regions)

        if ground_truth == 0:
            if detected_count == 0:
                pass  # Correct rejection
            else:
                fp += detected_count
                failure_cases.append(
                    f"{path.name}: Expected 0 fingers, falsely detected {detected_count}"
                )
        else:
            if detected_count == ground_truth:
                tp += detected_count
            elif detected_count < ground_truth:
                tp += detected_count
                fn += (ground_truth - detected_count)
                failure_cases.append(
                    f"{path.name}: Missed {ground_truth - detected_count} finger(s) (detected {detected_count}/{ground_truth})"
                )
            else:
                tp += ground_truth
                fp += (detected_count - ground_truth)
                failure_cases.append(
                    f"{path.name}: Over-detected {detected_count - ground_truth} false finger(s)"
                )

    precision = tp / (tp + fp) if (tp + fp) > 0 else 1.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0

    return DetectionMetrics(
        total_images=len(test_cases),
        true_positives=tp,
        false_positives=fp,
        false_negatives=fn,
        precision=float(precision),
        recall=float(recall),
        f1_score=float(f1),
        mean_latency_ms=float(np.mean(latencies)) if latencies else 0.0,
        min_latency_ms=float(np.min(latencies)) if latencies else 0.0,
        max_latency_ms=float(np.max(latencies)) if latencies else 0.0,
        failure_cases=failure_cases,
    )


def run_evaluation(output_json: Optional[Path] = None) -> Dict[str, DetectionMetrics]:
    """Execute complete evaluation suite and return results."""
    eval_dir = Path("local_test_output/evaluation_dataset").resolve()
    test_cases = generate_evaluation_set(eval_dir)

    results: Dict[str, DetectionMetrics] = {}

    logger.info("Evaluating Conventional OpenCV FingertipDetector...")
    cv_metrics = evaluate_detector("opencv", test_cases)
    results["opencv"] = cv_metrics

    if HAS_MEDIAPIPE:
        logger.info("Evaluating MediaPipeDetector...")
        mp_metrics = evaluate_detector("mediapipe", test_cases)
        results["mediapipe"] = mp_metrics

    # Print Report
    print("\n" + "=" * 65)
    print("      RIDGERA DETECTION BENCHMARK REPORT (TASK T6)")
    print("=" * 65)
    for name, m in results.items():
        print(f"\nBackend: {name.upper()}")
        print(f"  Total Test Cases:    {m.total_images}")
        print(f"  True Positives (TP): {m.true_positives}")
        print(f"  False Positives(FP): {m.false_positives}")
        print(f"  False Negatives(FN): {m.false_negatives}")
        print(f"  Precision:           {m.precision:.3f}")
        print(f"  Recall:              {m.recall:.3f}")
        print(f"  F1 Score:            {m.f1_score:.3f}")
        print(f"  Mean Latency:        {m.mean_latency_ms:.2f} ms")
        print(f"  Latency Range:       [{m.min_latency_ms:.2f} ms - {m.max_latency_ms:.2f} ms]")
        print(f"  Failure Cases:       {len(m.failure_cases)}")
        for fc in m.failure_cases:
            print(f"    - {fc}")
    print("\n" + "=" * 65 + "\n")

    if output_json:
        serialized = {k: asdict(v) for k, v in results.items()}
        output_json.write_text(json.dumps(serialized, indent=2))
        logger.info(f"Saved detection report to {output_json}")

    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate Ridgera detection accuracy and latency.")
    parser.add_argument("--output", "-o", type=Path, default=None, help="Path to save JSON evaluation report")
    args = parser.parse_args()
    run_evaluation(args.output)
