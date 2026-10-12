"""Visual inspector utility for Ridgera fingertip detection.

Loads an input image or webcam frame, executes the non-AI detection pipeline,
annotates detected hands, palm centers, and fingertip regions, and saves the result.
"""

import argparse
import os
import sys
from typing import Optional
import cv2
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection import FingertipDetector


def run_visual_detection(
    input_source: str,
    output_path: Optional[str] = None,
    config: Optional[DetectionConfig] = None,
) -> int:
    """Run detection and save annotated visualization.

    Args:
        input_source: Path to an image file or "webcam" / "0".
        output_path: Output file path for the annotated image.
        config: Optional detection configuration.

    Returns:
        Exit code: 0 on success, 1 on failure.
    """
    cfg = config or DetectionConfig()
    detector = FingertipDetector(cfg)

    # 1. Acquire frame
    if input_source.lower() in ("webcam", "0"):
        print("Opening webcam...")
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("Error: Could not open webcam device 0.", file=sys.stderr)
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

    # 2. Run detection pipeline stages
    mask = detector.skin_segmentor.segment_skin(frame)
    hands = detector.hand_detector.detect_hands(mask)
    regions = detector.detect(frame)

    skin_pixels = cv2.countNonZero(mask) if len(mask.shape) == 2 else 0
    skin_pct = (skin_pixels / (h * w)) * 100.0

    print(f"Skin mask coverage: {skin_pct:.2f}% ({skin_pixels} pixels)")
    print(f"Hands detected: {len(hands)}")
    for i, hand in enumerate(hands):
        print(f"  Hand {i + 1}: area={hand.area:.1f}, palm_center={hand.palm_center}, palm_radius={hand.palm_radius:.1f}")

    print(f"Fingertip regions detected: {len(regions)}")
    for j, region in enumerate(regions):
        print(f"  Fingertip {j + 1}: center={region.center}, radius={region.radius}, bbox={region.bbox}, confidence={region.confidence:.3f}")

    # 3. Annotate visualization
    vis = frame.copy()

    # Draw hand contours (green) and palm center circles (blue)
    for hand in hands:
        cv2.drawContours(vis, [hand.contour], -1, (0, 220, 0), 2)
        cv2.circle(vis, hand.palm_center, int(hand.palm_radius), (255, 100, 0), 2)
        cv2.circle(vis, hand.palm_center, 4, (255, 100, 0), -1)

    # Draw detected fingertip regions (red circle + orange bounding box)
    for region in regions:
        cx, cy = region.center
        cv2.circle(vis, (cx, cy), region.radius, (0, 0, 255), 2)
        cv2.circle(vis, (cx, cy), 4, (0, 255, 255), -1)
        bx, by, bw, bh = region.bbox
        cv2.rectangle(vis, (bx, by), (bx + bw, by + bh), (0, 140, 255), 2)
        label = f"{region.confidence:.2f}"
        cv2.putText(
            vis,
            label,
            (bx, max(18, by - 6)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (0, 255, 255),
            1,
            cv2.LINE_AA,
        )

    # 4. Save output
    dest = output_path or "local_test_output/visualized_detection.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)
    cv2.imwrite(dest, vis)
    print(f"Annotated visualization saved to: {dest}")

    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Ridgera Fingertip Detection Visual Inspector")
    parser.add_argument("--input", "-i", default="webcam", help="Path to input image or 'webcam'")
    parser.add_argument("--output", "-o", default=None, help="Path for output annotated image")
    args = parser.parse_args()

    sys.exit(run_visual_detection(args.input, args.output))


if __name__ == "__main__":
    main()
