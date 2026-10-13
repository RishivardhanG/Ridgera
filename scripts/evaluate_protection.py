"""Quantitative evaluation of fingerprint ridge scrambling effectiveness (Task T6).

Measures:
1. High-frequency gradient energy attenuation (Sobel gradient magnitude)
2. Ridge sharpness suppression (Laplacian variance)
3. Minutiae candidate suppression (Harris / Shi-Tomasi feature count)
4. Strict zero-boundary displacement verification (byte-level diff outside mask)
Across selectable strategies: "blur", "pixelate", "noise".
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

from ridgera.detection.types import FingertipRegion
from ridgera.protection import protect_frame

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
logger = logging.getLogger("evaluate_protection")


@dataclass
class ProtectionBenchmark:
    strategy: str
    pre_gradient_energy: float
    post_gradient_energy: float
    gradient_attenuation_pct: float
    pre_laplacian_var: float
    post_laplacian_var: float
    laplacian_attenuation_pct: float
    pre_minutiae_candidates: int
    post_minutiae_candidates: int
    minutiae_reduction_pct: float
    outer_boundary_pixel_diff: int
    mean_execution_ms: float


def compute_gradient_energy(crop: np.ndarray) -> float:
    """Compute total high-frequency Sobel gradient energy."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    return float(np.mean(sobelx**2 + sobely**2))


def compute_laplacian_variance(crop: np.ndarray) -> float:
    """Compute Laplacian variance (measure of ridge sharpness and contrast)."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def count_minutiae_candidates(crop: np.ndarray) -> int:
    """Detect minutiae candidate points using Shi-Tomasi corner detection."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) if len(crop.shape) == 3 else crop
    corners = cv2.goodFeaturesToTrack(
        image=gray,
        maxCorners=500,
        qualityLevel=0.02,
        minDistance=4,
        blockSize=5,
    )
    return len(corners) if corners is not None else 0


def generate_synthetic_fingerprint_fixture() -> Tuple[np.ndarray, FingertipRegion]:
    """Synthesize a high-contrast fingerprint ridge pattern inside a finger pad."""
    h, w = 480, 640
    frame = np.full((h, w, 3), 40, dtype=np.uint8)  # Dark background

    center = (320, 240)
    radius = 35

    # Draw flesh base pad
    cv2.circle(frame, center, radius, (140, 170, 230), -1)

    # Draw fine fingerprint ridges (sinusoidal concentric rings simulating friction ridges)
    y_coords, x_coords = np.ogrid[:h, :w]
    dist_from_center = np.hypot(x_coords - center[0], y_coords - center[1])
    mask = dist_from_center <= (radius - 2)

    ridge_pattern = (np.sin(dist_from_center * 1.25) * 60).astype(np.int16)
    for c in range(3):
        channel = frame[:, :, c].astype(np.int16)
        channel[mask] = np.clip(channel[mask] + ridge_pattern[mask], 0, 255)
        frame[:, :, c] = channel.astype(np.uint8)

    region = FingertipRegion(
        center=center,
        radius=radius,
        bbox=(center[0] - radius, center[1] - radius, radius * 2, radius * 2),
        confidence=0.98,
        frame_index=0,
    )

    return frame, region


def evaluate_protection_strategy(
    strategy: str,
    iterations: int = 50,
) -> ProtectionBenchmark:
    """Evaluate scrambling performance and boundary preservation for a strategy."""
    raw_frame, region = generate_synthetic_fingerprint_fixture()
    cx, cy = region.center
    r = region.radius
    crop_pre = raw_frame[cy - r : cy + r, cx - r : cx + r]

    pre_energy = compute_gradient_energy(crop_pre)
    pre_laplacian = compute_laplacian_variance(crop_pre)
    pre_minutiae = count_minutiae_candidates(crop_pre)

    latencies: List[float] = []
    protected_frame = None

    for _ in range(iterations):
        t0 = time.perf_counter()
        protected_frame, _ = protect_frame(
            raw_frame,
            [region],
            strategy=strategy,
        )
        latencies.append((time.perf_counter() - t0) * 1000.0)

    crop_post = protected_frame[cy - r : cy + r, cx - r : cx + r]
    post_energy = compute_gradient_energy(crop_post)
    post_laplacian = compute_laplacian_variance(crop_post)
    post_minutiae = count_minutiae_candidates(crop_post)

    grad_atten = ((pre_energy - post_energy) / pre_energy * 100.0) if pre_energy > 0 else 0.0
    lapl_atten = ((pre_laplacian - post_laplacian) / pre_laplacian * 100.0) if pre_laplacian > 0 else 0.0
    minu_atten = ((pre_minutiae - post_minutiae) / pre_minutiae * 100.0) if pre_minutiae > 0 else 0.0

    # Strict outer boundary check: pixels at distance > r * 1.5 must be byte-identical
    h, w = raw_frame.shape[:2]
    y_idx, x_idx = np.ogrid[:h, :w]
    outer_mask = np.hypot(x_idx - cx, y_idx - cy) > (r * 1.35)
    outer_diff = int(np.sum(raw_frame[outer_mask] != protected_frame[outer_mask]))

    return ProtectionBenchmark(
        strategy=strategy,
        pre_gradient_energy=round(pre_energy, 2),
        post_gradient_energy=round(post_energy, 2),
        gradient_attenuation_pct=round(grad_atten, 2),
        pre_laplacian_var=round(pre_laplacian, 2),
        post_laplacian_var=round(post_laplacian, 2),
        laplacian_attenuation_pct=round(lapl_atten, 2),
        pre_minutiae_candidates=pre_minutiae,
        post_minutiae_candidates=post_minutiae,
        minutiae_reduction_pct=round(minu_atten, 2),
        outer_boundary_pixel_diff=outer_diff,
        mean_execution_ms=round(float(np.mean(latencies)), 2),
    )


def run_protection_evaluation(output_json: Optional[Path] = None) -> Dict[str, ProtectionBenchmark]:
    """Run protection benchmarks for all standard scrambling strategies."""
    strategies = ["blur", "pixelate", "noise"]
    results: Dict[str, ProtectionBenchmark] = {}

    print("\n" + "=" * 70)
    print("      RIDGERA PROTECTION BENCHMARK REPORT (TASK T6)")
    print("=" * 70)

    for strat in strategies:
        bench = evaluate_protection_strategy(strat)
        results[strat] = bench
        print(f"\nStrategy: '{strat.upper()}'")
        print(f"  Gradient Energy:        {bench.pre_gradient_energy} -> {bench.post_gradient_energy} (Attenuation: {bench.gradient_attenuation_pct}%)")
        print(f"  Laplacian Sharpness:    {bench.pre_laplacian_var} -> {bench.post_laplacian_var} (Attenuation: {bench.laplacian_attenuation_pct}%)")
        print(f"  Minutiae Candidates:    {bench.pre_minutiae_candidates} -> {bench.post_minutiae_candidates} (Reduction: {bench.minutiae_reduction_pct}%)")
        print(f"  Outer Pixel Distortion: {bench.outer_boundary_pixel_diff} pixels changed (Target: 0)")
        print(f"  Mean Processing Time:   {bench.mean_execution_ms} ms")

    print("\n" + "=" * 70 + "\n")

    if output_json:
        serialized = {k: asdict(v) for k, v in results.items()}
        output_json.write_text(json.dumps(serialized, indent=2))
        logger.info(f"Saved protection benchmark report to {output_json}")

    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate Ridgera fingerprint scrambling efficacy.")
    parser.add_argument("--output", "-o", type=Path, default=None, help="Path to save JSON benchmark report")
    args = parser.parse_args()
    run_protection_evaluation(args.output)
