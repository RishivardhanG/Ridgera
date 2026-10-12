"""Visual inspector utility for Ridgera fingertip detection.

Loads an input image or webcam frame, executes fingertip detection via
MediaPipe (with 3D skeleton & palm orientation) and adaptive OpenCV,
annotates detected hands, palm centers, and fingertip regions, and saves the result.
"""

import argparse
import os
import sys
from typing import Any, Dict, List, Optional
import cv2
import numpy as np

# Ensure src directory is on sys.path
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_SRC_DIR = os.path.join(_REPO_ROOT, "src")
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

from ridgera.config import DetectionConfig
from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)
from ridgera.detection.types import FingertipRegion, HandContour


def draw_mediapipe_skeleton(
    vis: np.ndarray,
    hand_records: List[Dict[str, Any]],
) -> None:
    """Draw MediaPipe skeletal bones and landmarks on visualization frame."""
    h, w = vis.shape[:2]
    connections = [
        (0, 1), (1, 2), (2, 3), (3, 4),        # Thumb
        (0, 5), (5, 6), (6, 7), (7, 8),        # Index
        (5, 9), (9, 10), (10, 11), (11, 12),   # Middle
        (9, 13), (13, 14), (14, 15), (15, 16), # Ring
        (13, 17), (17, 18), (18, 19), (19, 20),# Pinky
        (0, 17),                               # Base palm
    ]

    for record in hand_records:
        lms = record.get("landmarks")
        if not lms:
            continue

        is_palm = record.get("is_palm_facing", True)
        line_color = (14, 165, 233) if is_palm else (60, 80, 220)
        joint_color = (0, 255, 204) if is_palm else (100, 120, 240)

        for idx1, idx2 in connections:
            pt1 = lms.landmark[idx1]
            pt2 = lms.landmark[idx2]
            p1_px = (int(pt1.x * w), int(pt1.y * h))
            p2_px = (int(pt2.x * w), int(pt2.y * h))
            cv2.line(vis, p1_px, p2_px, line_color, 2, cv2.LINE_AA)

        for pt in lms.landmark:
            px = int(pt.x * w)
            py = int(pt.y * h)
            cv2.circle(vis, (px, py), 3, joint_color, -1)

        px, py = record.get("palm_center", (0, 0))
        pr = record.get("palm_radius", 15)
        cv2.circle(vis, (px, py), pr, line_color, 2, cv2.LINE_AA)
        cv2.circle(vis, (px, py), 4, line_color, -1)


def run_visual_detection(
    input_source: str,
    output_path: Optional[str] = None,
    backend: str = "auto",
    config: Optional[DetectionConfig] = None,
) -> int:
    """Run detection and save annotated visualization.

    Args:
        input_source: Path to an image file or "webcam" / "0".
        output_path: Output file path for the annotated image.
        backend: Detection backend ('auto', 'mediapipe', 'opencv').
        config: Optional detection configuration.

    Returns:
        Exit code: 0 on success, 1 on failure.
    """
    cfg = config or DetectionConfig()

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

    # 2. Run detection pipeline with dual backend & seamless fallback
    regions: List[FingertipRegion] = []
    hand_records: List[Dict[str, Any]] = []
    cv_hands: List[HandContour] = []
    active_mode = "opencv"

    if backend in ("auto", "mediapipe") and HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(static_image_mode=True, min_detection_confidence=0.15)
            regions, hand_records = mp_detector.detect_with_hands(frame)
            active_mode = "mediapipe"
        except Exception as e:
            print(f"[*] MediaPipe detection notice: {e}")
            regions, hand_records = [], []

        # Seamless fallback if MediaPipe detected 0 hands (e.g. macro / cropped fingertip photo)
        if not regions:
            cv_detector = FingertipDetector(cfg)
            regions, cv_hands = cv_detector.detect_with_hands(frame)
            active_mode = "opencv (fallback)"
    else:
        cv_detector = FingertipDetector(cfg)
        regions, cv_hands = cv_detector.detect_with_hands(frame)
        active_mode = "opencv"

    print(f"Active backend: {active_mode}")
    print(f"Fingertip regions detected: {len(regions)}")
    for j, region in enumerate(regions):
        print(
            f"  Fingertip {j + 1}: center={region.center}, radius={region.radius}, "
            f"bbox={region.bbox}, confidence={region.confidence:.3f}"
        )

    # 3. Annotate visualization
    vis = frame.copy()

    # Draw structural guides
    if hand_records:
        draw_mediapipe_skeleton(vis, hand_records)
    elif cv_hands:
        for hand in cv_hands:
            if hand.contour is not None and len(hand.contour) > 0:
                cv2.drawContours(vis, [hand.contour], -1, (0, 220, 0), 2)
            cv2.circle(vis, hand.palm_center, int(hand.palm_radius), (255, 100, 0), 2)
            cv2.circle(vis, hand.palm_center, 4, (255, 100, 0), -1)

    # Draw detected fingertip regions (protective ring + bounding box + confidence badge)
    finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
    for region in regions:
        cx, cy = region.center
        r = region.radius
        cv2.circle(vis, (cx, cy), r, (16, 185, 129), 2, cv2.LINE_AA)
        cv2.circle(vis, (cx, cy), 3, (16, 185, 129), -1)

        bx, by, bw, bh = region.bbox
        cv2.rectangle(vis, (bx, by), (bx + bw, by + bh), (0, 140, 255), 1, cv2.LINE_AA)

        fname = finger_names[region.finger_index] if 0 <= region.finger_index < len(finger_names) else f"TIP {region.finger_index + 1}"
        label = f"{fname} ({int(region.confidence * 100)}%)"
        tag_y = max(18, cy - r - 8)
        cv2.rectangle(vis, (cx - 45, tag_y - 14), (cx + 45, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(vis, (cx - 45, tag_y - 14), (cx + 45, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(
            vis,
            label,
            (cx - 42, tag_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.36,
            (240, 240, 240),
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
    parser.add_argument(
        "--backend",
        "-b",
        default="auto",
        choices=["auto", "mediapipe", "opencv"],
        help="Detection backend: 'auto' (MediaPipe with OpenCV fallback), 'mediapipe', or 'opencv'",
    )
    args = parser.parse_args()

    sys.exit(run_visual_detection(args.input, args.output, backend=args.backend))


if __name__ == "__main__":
    main()

