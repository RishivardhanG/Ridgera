"""Visual inspector utility for Ridgera fingertip protection and ridge scrambling.

Loads an input image or webcam frame, detects visible fingertips, applies
the requested ridge-scrambling strategy (blur, pixelate, noise), and saves
the protected result or a side-by-side comparison image.
"""

import argparse
import os
import sys
from typing import Optional
import cv2
import numpy as np

from ridgera.config import AppConfig
from ridgera.detection import FingertipDetector
from ridgera.protection import ProtectionPipeline


def run_visual_protection(
    input_source: str,
    output_path: Optional[str] = None,
    strategy: str = "blur",
    side_by_side: bool = True,
    config: Optional[AppConfig] = None,
) -> int:
    """Run full detection + protection and save result.

    Args:
        input_source: Image file path or "webcam".
        output_path: Output file path.
        strategy: "blur", "pixelate", or "noise".
        side_by_side: If True, outputs a side-by-side before/after comparison.
        config: Optional AppConfig instance.

    Returns:
        0 on success, 1 on failure.
    """
    app_cfg = config or AppConfig()
    detector = FingertipDetector(app_cfg.detection)
    pipeline = ProtectionPipeline(app_cfg.protection)

    # 1. Acquire frame
    if input_source.lower() in ("webcam", "0"):
        print("Opening webcam...")
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("Error: Could not open webcam device.", file=sys.stderr)
            return 1
        ret, frame = cap.read()
        cap.release()
        if not ret or frame is None:
            print("Error: Failed to read frame from webcam.", file=sys.stderr)
            return 1
    else:
        if not os.path.isfile(input_source):
            print(f"Error: Input file not found: {input_source}", file=sys.stderr)
            return 1
        frame = cv2.imread(input_source)
        if frame is None:
            print(f"Error: Failed to decode image file: {input_source}", file=sys.stderr)
            return 1

    h, w = frame.shape[:2]
    print(f"Input dimensions: {w}x{h}")

    # 2. Detect fingertips
    regions = detector.detect(frame)
    print(f"Detected {len(regions)} fingertip regions.")
    for i, r in enumerate(regions):
        print(f"  Fingertip {i + 1}: center={r.center}, radius={r.radius}, confidence={r.confidence:.2f}")

    # 3. Apply protection
    protected, result = pipeline.protect(frame, regions, strategy=strategy)
    print(f"Scrambling complete: {result.modified_regions_count} regions modified using strategy '{strategy}'.")

    # 4. Prepare output image
    dest = output_path or f"local_test_output/protected_{strategy}.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)

    if side_by_side:
        # Create marked original for comparison
        marked_orig = frame.copy()
        for r in regions:
            cv2.circle(marked_orig, r.center, r.radius, (0, 0, 255), 2)
            cv2.putText(
                marked_orig,
                f"DETECTED ({r.confidence:.2f})",
                (r.bbox[0], max(18, r.bbox[1] - 6)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 0, 255),
                1,
                cv2.LINE_AA,
            )

        # Label both halves
        cv2.putText(marked_orig, "ORIGINAL + DETECTION", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        cv2.putText(protected, f"PROTECTED ({strategy.upper()})", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

        comparison = np.hstack([marked_orig, protected])
        cv2.imwrite(dest, comparison)
        print(f"Saved side-by-side comparison to: {dest}")
    else:
        cv2.imwrite(dest, protected)
        print(f"Saved protected image to: {dest}")

    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Ridgera Fingertip Ridge Scrambling Visual Inspector")
    parser.add_argument("--input", "-i", default="webcam", help="Path to input image or 'webcam'")
    parser.add_argument("--output", "-o", default=None, help="Output image file path")
    parser.add_argument(
        "--strategy",
        "-s",
        default="blur",
        choices=["blur", "pixelate", "noise"],
        help="Scrambling method (default: blur)",
    )
    parser.add_argument(
        "--single",
        action="store_true",
        help="Output protected image only (default outputs side-by-side comparison)",
    )
    args = parser.parse_args()

    sys.exit(
        run_visual_protection(
            input_source=args.input,
            output_path=args.output,
            strategy=args.strategy,
            side_by_side=not args.single,
        )
    )


if __name__ == "__main__":
    main()
