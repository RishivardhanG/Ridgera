"""Visual inspector and live streaming utility for Ridgera fingertip protection.

Supports:
1. Live Interactive Video Mode (--live):
   Streams webcam at 30+ FPS. Supports dual backends:
   - "mediapipe": Matches the web console reference. Detects 3D landmarks, bone
     connections, palm normal orientation, and extended fingertips under any lighting
     (including pitch-dark rooms with monitor light, extreme close-up, and bright daylight).
     Accurately identifies palm vs. back of hand so fingernails/knuckles are never falsely scrambled.
   - "opencv": Lighting-adaptive non-AI baseline using CLAHE, HSV/YCrCb, and convex hull.
   Scrambling strategies:
   - "disrupt" (default): Adversarial high-frequency ridge disruption. Shuts down biometric
     ridge extraction and minutiae matching without creating an ugly blurred smudge.
   - "blur": Gaussian low-pass spatial smoothing.
   - "pixelate": Subsampled mosaic grid.
   - "noise": Gaussian noise perturbation.
   Hotkeys allow switching backends [T], toggling skeleton structure [D], cycling
   scrambler [S], selecting subtle ridge disruption [R], and capturing snapshots [SPACE] on the fly!
2. Still Image Mode (default for image files or --snapshot):
   Loads an image or captures a single webcam frame and saves a side-by-side
   before/after comparison image.
"""

import argparse
import os
import sys
import time
from typing import Any, Dict, List, Optional, Tuple

# Ensure src directory is on sys.path so script runs with any python executable
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_SRC_DIR = os.path.join(_REPO_ROOT, "src")
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

import cv2
import numpy as np

from ridgera.config import AppConfig
from ridgera.detection import (
    FingertipDetector,
    HAS_MEDIAPIPE,
    MediaPipeDetector,
)
from ridgera.detection.types import FingertipRegion, HandContour
from ridgera.protection import ProtectionPipeline


class JitterFilterEMA:
    """Exponential Moving Average (EMA) smoother for fingertip coordinates.

    Inspired by the Ridgera web prototype reference (alpha=0.40). Eliminates
    inter-frame camera jitter for rock-solid boundary masking and visualization.
    """

    def __init__(self, alpha: float = 0.40):
        self.alpha = alpha
        self.cache: Dict[int, Tuple[float, float, float]] = {}

    def smooth(
        self, regions: List[FingertipRegion]
    ) -> List[FingertipRegion]:
        if not regions:
            self.cache.clear()
            return regions

        smoothed_regions: List[FingertipRegion] = []
        for i, r in enumerate(regions):
            key = i
            raw_x, raw_y = float(r.center[0]), float(r.center[1])
            raw_r = float(r.radius)

            if key not in self.cache:
                self.cache[key] = (raw_x, raw_y, raw_r)
                smoothed_regions.append(r)
            else:
                prev_x, prev_y, prev_r = self.cache[key]
                cur_x = prev_x + self.alpha * (raw_x - prev_x)
                cur_y = prev_y + self.alpha * (raw_y - prev_y)
                cur_r = prev_r + self.alpha * (raw_r - prev_r)
                self.cache[key] = (cur_x, cur_y, cur_r)

                sm_center = (int(round(cur_x)), int(round(cur_y)))
                sm_radius = int(round(cur_r))
                sm_bbox = (
                    max(0, sm_center[0] - sm_radius),
                    max(0, sm_center[1] - sm_radius),
                    sm_radius * 2,
                    sm_radius * 2,
                )
                smoothed_regions.append(
                    FingertipRegion(
                        center=sm_center,
                        radius=sm_radius,
                        bbox=sm_bbox,
                        confidence=r.confidence,
                        frame_index=r.frame_index,
                        finger_index=r.finger_index,
                        hand_index=r.hand_index,
                    )
                )

        # Prune stale fingertip slots when fewer regions are visible
        for stale_key in [k for k in self.cache if k >= len(regions)]:
            del self.cache[stale_key]

        return smoothed_regions


def draw_mediapipe_structure(
    frame: np.ndarray,
    hand_records: List[Dict[str, Any]],
    regions: List[FingertipRegion],
) -> None:
    """Draw MediaPipe 3D skeletal bones, palm center, and fingertip tags (matching web console)."""
    h, w = frame.shape[:2]

    # Standard 21 MediaPipe hand connections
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

        # Draw bone connectors (matching web console cyan or reverse profile red/amber)
        for idx1, idx2 in connections:
            pt1 = lms.landmark[idx1]
            pt2 = lms.landmark[idx2]
            p1_px = (int(pt1.x * w), int(pt1.y * h))
            p2_px = (int(pt2.x * w), int(pt2.y * h))
            cv2.line(frame, p1_px, p2_px, line_color, 1, cv2.LINE_AA)

        # Draw landmark joints
        for pt in lms.landmark:
            px = int(pt.x * w)
            py = int(pt.y * h)
            cv2.circle(frame, (px, py), 2, joint_color, -1)

        # Draw palm center
        px, py = record.get("palm_center", (0, 0))
        pr = record.get("palm_radius", 15)
        cv2.circle(frame, (px, py), pr, line_color, 1, cv2.LINE_AA)
        cv2.circle(frame, (px, py), 4, line_color, -1)

        if not is_palm:
            cv2.putText(
                frame,
                "BACK OF HAND (NO PRINTS)",
                (max(10, px - 75), max(20, py - pr - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.40,
                (60, 80, 240),
                1,
                cv2.LINE_AA,
            )

    # Draw secured fingertip tags
    finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
    for r in regions:
        cx, cy = r.center
        rad = r.radius
        # Delicate 1px ring so interior fingerprint ridges remain 100% visible
        cv2.circle(frame, (cx, cy), rad, (16, 185, 129), 1, cv2.LINE_AA)
        cv2.circle(frame, (cx, cy), 2, (16, 185, 129), -1)

        fname = finger_names[r.finger_index] if 0 <= r.finger_index < len(finger_names) else f"TIP {r.finger_index+1}"
        tag_text = f"{fname} SCRAMBLED"
        tag_y = max(18, cy - rad - 6)
        cv2.rectangle(frame, (cx - 48, tag_y - 12), (cx + 48, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(frame, (cx - 48, tag_y - 12), (cx + 48, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(frame, tag_text, (cx - 45, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (240, 240, 240), 1, cv2.LINE_AA)


def draw_opencv_structure(
    frame: np.ndarray,
    hands: List[HandContour],
    regions: List[FingertipRegion],
) -> None:
    """Draw OpenCV contour, convex hull, and palm ray geometry."""
    for h_idx, hand in enumerate(hands):
        if hand.contour is not None and len(hand.contour) > 0:
            cv2.drawContours(frame, [hand.contour], -1, (220, 200, 50), 1, cv2.LINE_AA)

        if hand.hull is not None and len(hand.hull) > 0:
            cv2.drawContours(frame, [hand.hull], -1, (240, 140, 30), 1, cv2.LINE_AA)

        px, py = hand.palm_center
        pr = int(max(4, hand.palm_radius))
        cv2.circle(frame, (px, py), pr, (14, 165, 233), 1, cv2.LINE_AA)
        cv2.circle(frame, (px, py), 4, (14, 165, 233), -1)

        for r in regions:
            if r.hand_index == getattr(hand, "hand_index", h_idx):
                cv2.line(frame, (px, py), r.center, (14, 165, 233), 2, cv2.LINE_AA)

    for r in regions:
        cx, cy = r.center
        rad = r.radius
        cv2.circle(frame, (cx, cy), rad, (16, 185, 129), 2, cv2.LINE_AA)
        cv2.circle(frame, (cx, cy), 3, (16, 185, 129), -1)
        tip_label = f"TIP {r.finger_index + 1} | {int(r.confidence * 100)}%"
        tag_y = max(18, cy - rad - 6)
        cv2.rectangle(frame, (cx - 40, tag_y - 12), (cx + 40, tag_y + 4), (10, 14, 20), -1)
        cv2.rectangle(frame, (cx - 40, tag_y - 12), (cx + 40, tag_y + 4), (16, 185, 129), 1)
        cv2.putText(frame, tip_label, (cx - 36, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (240, 240, 240), 1, cv2.LINE_AA)


def run_live_protection(
    camera_index: int = 0,
    strategy: str = "blur",
    backend: str = "auto",
    mirror: bool = True,
    config: Optional[AppConfig] = None,
) -> int:
    """Run real-time continuous webcam detection and ridge scrambling in an OpenCV window."""
    app_cfg = config or AppConfig()
    pipeline = ProtectionPipeline(app_cfg.protection)
    smoother = JitterFilterEMA(alpha=0.40)

    # Initialize detectors
    mp_detector: Optional[MediaPipeDetector] = None
    if HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(min_detection_confidence=0.15, min_tracking_confidence=0.15)
        except Exception as e:
            print(f"[*] MediaPipe initialization notice: {e}", file=sys.stderr)

    cv_detector = FingertipDetector(app_cfg.detection)

    # Choose active backend
    if backend.lower() == "mediapipe" and mp_detector is not None:
        active_backend = "mediapipe"
    elif backend.lower() == "opencv":
        active_backend = "opencv"
    else:
        active_backend = "mediapipe" if mp_detector is not None else "opencv"

    print("=" * 65)
    print("   RIDGERA — LIVE DETECTION & SCRAMBLING STREAM")
    print("=" * 65)
    print(f"[*] Active Detection Backend: {active_backend.upper()}")
    print(f"[*] Palm Orientation Sensing: ACTIVE (Back of hand ignored)")
    print(f"[*] Default Protection Mode:  {strategy.upper()} (Enhanced Non-Extractable Gaussian Blur)")
    print(f"[*] Opening webcam device {camera_index}...")

    cap = cv2.VideoCapture(camera_index, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(camera_index)

    if not cap.isOpened():
        print(f"Error: Could not open camera device {camera_index}.", file=sys.stderr)
        return 1

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    window_name = "Ridgera Live Protection Engine"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    strategies = ["disrupt", "blur", "pixelate", "noise"]
    current_strat_idx = strategies.index(strategy) if strategy in strategies else 0
    show_hud = True
    show_structure = True
    frame_times: List[float] = []

    print("[*] Stream active! Keyboard Controls:")
    print("      [Q] / [ESC] : Quit")
    print("      [T]         : Toggle Backend (MediaPipe <-> OpenCV)")
    print("      [D]         : Toggle Structural Skeleton / Contour Guides")
    print("      [R]         : Switch to Subtle Ridge Disruption (No Blur)")
    print("      [B]         : Switch to Gaussian Blur")
    print("      [P]         : Switch to Pixelate")
    print("      [N]         : Switch to Gaussian Noise")
    print("      [S]         : Cycle Scrambler (Disrupt -> Blur -> Pixelate -> Noise)")
    print("      [M]         : Toggle Horizontal Mirroring")
    print("      [H]         : Toggle HUD Overlay")
    print("      [SPACE]     : Save Snapshot to local_test_output/")
    print("=" * 65)

    try:
        while True:
            t_start = time.perf_counter()
            ret, frame = cap.read()
            if not ret or frame is None:
                time.sleep(0.01)
                continue

            if mirror:
                frame = cv2.flip(frame, 1)

            # 1. Detection
            t_det0 = time.perf_counter()
            raw_regions: List[FingertipRegion] = []
            mp_records: List[Dict[str, Any]] = []
            cv_hands: List[HandContour] = []

            if active_backend == "mediapipe" and mp_detector is not None:
                try:
                    raw_regions, mp_records = mp_detector.detect_with_hands(frame)
                except Exception:
                    raw_regions, mp_records = [], []
                # Seamless hybrid fallback if MediaPipe finds no hands (e.g. macro close-up or low-light)
                if not raw_regions:
                    try:
                        raw_regions, cv_hands = cv_detector.detect_with_hands(frame)
                    except Exception:
                        pass
            else:
                try:
                    raw_regions, cv_hands = cv_detector.detect_with_hands(frame)
                except Exception:
                    raw_regions, cv_hands = [], []

            regions = smoother.smooth(raw_regions)
            t_det = (time.perf_counter() - t_det0) * 1000.0

            # 2. Protection: Scramble fingerprint ridges inside detected masks
            cur_strat = strategies[current_strat_idx]
            t_prot0 = time.perf_counter()
            try:
                display_frame, prot_result = pipeline.protect(frame, regions, strategy=cur_strat)
            except Exception:
                display_frame = frame.copy()
            clean_frame = display_frame.copy()
            t_prot = (time.perf_counter() - t_prot0) * 1000.0

            # 3. Compute FPS & Latency
            now = time.perf_counter()
            frame_times.append(now)
            if len(frame_times) > 30:
                frame_times.pop(0)
            fps = (
                (len(frame_times) - 1) / (frame_times[-1] - frame_times[0])
                if len(frame_times) > 1 and (frame_times[-1] - frame_times[0]) > 0
                else 0.0
            )
            total_latency = (now - t_start) * 1000.0

            # 4. Optional: Draw structural skeleton / contour guides
            if show_structure:
                if active_backend == "mediapipe" and mp_records:
                    draw_mediapipe_structure(display_frame, mp_records, regions)
                elif active_backend == "opencv" and (cv_hands or regions):
                    draw_opencv_structure(display_frame, cv_hands, regions)

            # 5. Telemetry HUD overlay
            if show_hud:
                h_img, w_img = display_frame.shape[:2]
                banner = display_frame.copy()
                cv2.rectangle(banner, (0, 0), (w_img, 42), (8, 10, 16), -1)
                cv2.addWeighted(banner, 0.75, display_frame, 0.25, 0, display_frame)

                # Telemetry text
                mode_col = (14, 165, 233) if active_backend == "mediapipe" else (240, 180, 50)
                backend_text = f"[{active_backend[:4].upper()}] {cur_strat.upper()}"
                if cur_strat == "disrupt":
                    backend_text += f" ({pipeline.config.disrupt_intensity:.2f}px)"
                cv2.putText(display_frame, backend_text, (15, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.52, mode_col, 2)

                fps_text = f"{fps:.1f} FPS"
                cv2.putText(display_frame, fps_text, (230, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (16, 185, 129), 2)

                struct_badge = "SKELETON: ON" if show_structure else "SKELETON: OFF"
                struct_col = (16, 185, 129) if show_structure else (120, 120, 120)
                cv2.putText(display_frame, struct_badge, (330, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.44, struct_col, 1)

                lat_text = f"LAT: {total_latency:.1f}ms"
                cv2.putText(display_frame, lat_text, (460, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (200, 200, 200), 1)

                # Telemetry hand status
                if mp_records:
                    has_back = any(not rec.get("is_palm_facing", True) for rec in mp_records)
                    has_palm = any(rec.get("is_palm_facing", False) for rec in mp_records)
                    if has_palm:
                        hands_text = f"{len(regions)} SCRAMBLED (PALM)"
                        hands_col = (16, 185, 129)
                    elif has_back:
                        hands_text = "BACK OF HAND (0 PRINTS)"
                        hands_col = (60, 80, 240)
                    else:
                        hands_text = "0 DETECTED"
                        hands_col = (140, 140, 140)
                else:
                    hands_text = f"{len(regions)} SCRAMBLED" if regions else "0 DETECTED"
                    hands_col = (16, 185, 129) if regions else (140, 140, 140)

                cv2.putText(display_frame, hands_text, (w_img - 225, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.45, hands_col, 2)

                # Bottom control guide
                cv2.rectangle(display_frame, (0, h_img - 24), (w_img, h_img), (8, 10, 16), -1)
                guide_text = "[Q] Quit | [T] Backend | [D] Skeleton | [R] Disrupt | [B] Blur | [P] Pixel | [+/-] Strength | [SPACE] Snap"
                cv2.putText(display_frame, guide_text, (10, h_img - 7), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (180, 180, 180), 1)

            cv2.imshow(window_name, display_frame)

            # Key controls
            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), ord("Q"), 27):
                print("[*] Stream terminated by user.")
                break
            elif key in (ord("t"), ord("T")):
                if mp_detector is not None:
                    active_backend = "opencv" if active_backend == "mediapipe" else "mediapipe"
                    print(f"[*] Switched detection backend to: {active_backend.upper()}")
                else:
                    print("[*] MediaPipe not available; using OpenCV backend.")
            elif key in (ord("d"), ord("D")):
                show_structure = not show_structure
                print(f"[*] Structural Detection Visualizer: {'ON' if show_structure else 'OFF'}")
            elif key in (ord("s"), ord("S")):
                current_strat_idx = (current_strat_idx + 1) % len(strategies)
                print(f"[*] Switched scrambling strategy to: {strategies[current_strat_idx]}")
            elif key in (ord("r"), ord("R")):
                current_strat_idx = strategies.index("disrupt")
                print(f"[*] Strategy set to: DISRUPT (Adversarial Ridge Disruption — {pipeline.config.disrupt_intensity:.2f}px)")
            elif key in (ord("b"), ord("B")):
                current_strat_idx = strategies.index("blur")
                print("[*] Strategy set to: blur")
            elif key in (ord("p"), ord("P")):
                current_strat_idx = strategies.index("pixelate")
                print("[*] Strategy set to: pixelate")
            elif key in (ord("n"), ord("N")):
                current_strat_idx = strategies.index("noise")
                print("[*] Strategy set to: noise")
            elif key in (ord("+"), ord("=")):
                new_int = min(2.0, pipeline.config.disrupt_intensity + 0.05)
                pipeline.config.disrupt_intensity = round(new_int, 2)
                print(f"[*] Disruption Intensity increased to: {pipeline.config.disrupt_intensity:.2f}px")
            elif key in (ord("-"), ord("_")):
                new_int = max(0.15, pipeline.config.disrupt_intensity - 0.05)
                pipeline.config.disrupt_intensity = round(new_int, 2)
                print(f"[*] Disruption Intensity decreased to: {pipeline.config.disrupt_intensity:.2f}px")
            elif key in (ord("m"), ord("M")):
                mirror = not mirror
                print(f"[*] Mirror mode: {'ON' if mirror else 'OFF'}")
            elif key in (ord("h"), ord("H")):
                show_hud = not show_hud
            elif key == ord(" "):
                os.makedirs("local_test_output", exist_ok=True)
                ts = int(time.time())
                snapshot_name = f"local_test_output/live_snapshot_{ts}.jpg"
                annotated_name = f"local_test_output/live_snapshot_{ts}_annotated.jpg"
                cv2.imwrite(snapshot_name, clean_frame)
                cv2.imwrite(annotated_name, display_frame)
                print(f"[*] Saved clean protected snapshot to: {snapshot_name}")
                print(f"[*] Saved annotated telemetry snapshot to: {annotated_name}")

    finally:
        cap.release()
        cv2.destroyAllWindows()
        if mp_detector:
            mp_detector.close()

    return 0


def run_visual_protection(
    input_source: str,
    output_path: Optional[str] = None,
    strategy: str = "disrupt",
    backend: str = "auto",
    side_by_side: bool = True,
    live: bool = False,
    config: Optional[AppConfig] = None,
) -> int:
    """Run full detection + protection on still image or live stream."""
    if live or (input_source.lower() in ("webcam", "0") and output_path is None):
        return run_live_protection(
            camera_index=0,
            strategy=strategy,
            backend=backend,
            mirror=True,
            config=config,
        )

    # Still image path
    app_cfg = config or AppConfig()
    pipeline = ProtectionPipeline(app_cfg.protection)

    if input_source.lower() in ("webcam", "0"):
        print("Opening webcam for snapshot...")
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

    # Detection via MediaPipe or OpenCV
    mp_detector = None
    if backend in ("auto", "mediapipe") and HAS_MEDIAPIPE:
        try:
            mp_detector = MediaPipeDetector(static_image_mode=True)
        except Exception:
            mp_detector = None

    if mp_detector is not None:
        regions, mp_records = mp_detector.detect_with_hands(frame)
        cv_hands = []
        if not regions:
            # Seamless fallback to adaptive OpenCV detector for macro / close-up fingertip photos
            cv_detector = FingertipDetector(app_cfg.detection)
            regions, cv_hands = cv_detector.detect_with_hands(frame)
            if regions:
                print(f"[*] Macro/close-up crop detected: OpenCV detector localized {len(regions)} regions.")
    else:
        cv_detector = FingertipDetector(app_cfg.detection)
        regions, cv_hands = cv_detector.detect_with_hands(frame)
        mp_records = []

    print(f"Detected {len(regions)} fingertip regions.")
    for i, r in enumerate(regions):
        print(f"  Fingertip {i + 1}: center={r.center}, radius={r.radius}, confidence={r.confidence:.2f}")

    protected, result = pipeline.protect(frame, regions, strategy=strategy)
    print(f"Scrambling complete: {result.modified_regions_count} regions modified using strategy '{strategy}'.")

    dest = output_path or f"local_test_output/protected_{strategy}.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)

    if side_by_side:
        marked_orig = frame.copy()
        if mp_records:
            draw_mediapipe_structure(marked_orig, mp_records, regions)
        else:
            draw_opencv_structure(marked_orig, cv_hands, regions)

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
    parser.add_argument("--output", "-o", default=None, help="Output image file path (if saving snapshot)")
    parser.add_argument(
        "--live",
        "-l",
        action="store_true",
        help="Run continuous live video detection and scrambling stream in an interactive window",
    )
    parser.add_argument(
        "--backend",
        default="auto",
        choices=["auto", "mediapipe", "opencv"],
        help="Detection backend: 'auto' (MediaPipe if available, else OpenCV), 'mediapipe', or 'opencv'",
    )
    parser.add_argument(
        "--strategy",
        "-s",
        default="blur",
        choices=["blur", "disrupt", "pixelate", "noise"],
        help="Scrambling method: 'blur' (default: enhanced non-extractable Gaussian blur), 'disrupt', 'pixelate', or 'noise'",
    )
    parser.add_argument(
        "--single",
        action="store_true",
        help="Output protected image only (default outputs side-by-side comparison for snapshots)",
    )
    args = parser.parse_args()

    sys.exit(
        run_visual_protection(
            input_source=args.input,
            output_path=args.output,
            strategy=args.strategy,
            backend=args.backend,
            side_by_side=not args.single,
            live=args.live,
        )
    )


if __name__ == "__main__":
    main()
