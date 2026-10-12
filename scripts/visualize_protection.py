"""Visual inspector and live streaming utility for Ridgera fingertip protection.

Supports:
1. Live Interactive Video Mode (--live):
   Streams webcam at 30+ FPS, performs real-time fingertip detection, applies
   selectable ridge scrambling (blur, pixelate, noise), renders live HUD telemetry,
   and allows interactive strategy switching via keyboard.
2. Still Image Mode (default for image files or --snapshot):
   Loads an image or captures a single webcam frame and saves a side-by-side
   before/after comparison image.
"""

import argparse
import os
import sys
import time
from typing import Dict, List, Optional, Tuple
import cv2
import numpy as np

from ridgera.config import AppConfig
from ridgera.detection import FingertipDetector
from ridgera.detection.types import FingertipRegion
from ridgera.protection import ProtectionPipeline


class JitterFilterEMA:
    """Exponential Moving Average (EMA) smoother for fingertip coordinates.

    Inspired by the Ridgera web prototype reference (alpha=0.40). Eliminates
    inter-frame camera jitter for stable boundary masking.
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
                        finger_index=r.finger_index,
                        hand_index=r.hand_index,
                    )
                )

        return smoothed_regions


def run_live_protection(
    camera_index: int = 0,
    strategy: str = "blur",
    mirror: bool = True,
    config: Optional[AppConfig] = None,
) -> int:
    """Run real-time continuous webcam detection and ridge scrambling in an OpenCV window."""
    app_cfg = config or AppConfig()
    detector = FingertipDetector(app_cfg.detection)
    pipeline = ProtectionPipeline(app_cfg.protection)
    smoother = JitterFilterEMA(alpha=0.40)

    print("=" * 65)
    print("   RIDGERA — LIVE DETECTION & SCRAMBLING STREAM (PHASE 1)")
    print("=" * 65)
    print(f"[*] Opening webcam device {camera_index}...")

    # On Windows, try DirectShow first for fast startup
    cap = cv2.VideoCapture(camera_index, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(camera_index)

    if not cap.isOpened():
        print(f"Error: Could not open camera device {camera_index}.", file=sys.stderr)
        return 1

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    window_name = "Ridgera Live Protection Engine — Phase 1"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    strategies = ["blur", "pixelate", "noise"]
    current_strat_idx = strategies.index(strategy) if strategy in strategies else 0
    show_hud = True
    frame_times: List[float] = []

    print("[*] Stream active! Keyboard Controls:")
    print("      [Q] / [ESC] : Quit")
    print("      [S]         : Cycle Scrambler (Blur -> Pixelate -> Noise)")
    print("      [B]         : Switch to Gaussian Blur")
    print("      [P]         : Switch to Pixelate")
    print("      [N]         : Switch to Gaussian Noise")
    print("      [M]         : Toggle Horizontal Mirroring")
    print("      [H]         : Toggle HUD Overlay")
    print("      [SPACE]     : Save Snapshot to local_test_output/")
    print("=" * 65)

    try:
        while True:
            t_start = time.perf_counter()
            ret, frame = cap.read()
            if not ret or frame is None:
                print("Warning: Dropped camera frame.", file=sys.stderr)
                time.sleep(0.01)
                continue

            if mirror:
                frame = cv2.flip(frame, 1)

            # 1. Detection
            t_det0 = time.perf_counter()
            raw_regions = detector.detect(frame)
            regions = smoother.smooth(raw_regions)
            t_det = (time.perf_counter() - t_det0) * 1000.0

            # 2. Protection
            cur_strat = strategies[current_strat_idx]
            t_prot0 = time.perf_counter()
            display_frame, prot_result = pipeline.protect(frame, regions, strategy=cur_strat)
            t_prot = (time.perf_counter() - t_prot0) * 1000.0

            # 3. Calculate FPS & Latency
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

            # 4. Optional HUD telemetry overlay
            if show_hud:
                # Top telemetry banner
                h_img, w_img = display_frame.shape[:2]
                banner = display_frame.copy()
                cv2.rectangle(banner, (0, 0), (w_img, 42), (8, 10, 16), -1)
                cv2.addWeighted(banner, 0.75, display_frame, 0.25, 0, display_frame)

                # Status & metrics text
                strat_text = f"MODE: {cur_strat.upper()}"
                cv2.putText(display_frame, strat_text, (15, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (14, 165, 233), 2)

                fps_text = f"{fps:.1f} FPS"
                cv2.putText(display_frame, fps_text, (190, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (16, 185, 129), 2)

                lat_text = f"LAT: {total_latency:.1f}ms (det:{t_det:.1f}ms | scr:{t_prot:.1f}ms)"
                cv2.putText(display_frame, lat_text, (300, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (200, 200, 200), 1)

                hands_text = f"{len(regions)} PRINT(S)"
                hands_col = (16, 185, 129) if regions else (140, 140, 140)
                cv2.putText(display_frame, hands_text, (w_img - 130, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.55, hands_col, 2)

                # Draw diagnostic circular guides around active prints
                for r in regions:
                    cv2.circle(display_frame, r.center, r.radius, (14, 165, 233), 1, cv2.LINE_AA)
                    cv2.circle(display_frame, r.center, 2, (14, 165, 233), -1)

                # Bottom control guide
                cv2.rectangle(display_frame, (0, h_img - 24), (w_img, h_img), (8, 10, 16), -1)
                guide_text = "[Q] Quit | [S] Strategy | [B] Blur | [P] Pixel | [N] Noise | [M] Mirror | [SPACE] Snapshot"
                cv2.putText(display_frame, guide_text, (15, h_img - 7), cv2.FONT_HERSHEY_SIMPLEX, 0.40, (180, 180, 180), 1)

            cv2.imshow(window_name, display_frame)

            # Key controls
            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), ord("Q"), 27):  # Q or ESC
                print("[*] Stream terminated by user.")
                break
            elif key in (ord("s"), ord("S")):
                current_strat_idx = (current_strat_idx + 1) % len(strategies)
                print(f"[*] Switched scrambling strategy to: {strategies[current_strat_idx]}")
            elif key in (ord("b"), ord("B")):
                current_strat_idx = strategies.index("blur")
                print("[*] Strategy set to: blur")
            elif key in (ord("p"), ord("P")):
                current_strat_idx = strategies.index("pixelate")
                print("[*] Strategy set to: pixelate")
            elif key in (ord("n"), ord("N")):
                current_strat_idx = strategies.index("noise")
                print("[*] Strategy set to: noise")
            elif key in (ord("m"), ord("M")):
                mirror = not mirror
                print(f"[*] Mirror mode: {'ON' if mirror else 'OFF'}")
            elif key in (ord("h"), ord("H")):
                show_hud = not show_hud
            elif key == ord(" "):  # SPACE to snapshot
                os.makedirs("local_test_output", exist_ok=True)
                snapshot_name = f"local_test_output/live_snapshot_{int(time.time())}.jpg"
                cv2.imwrite(snapshot_name, display_frame)
                print(f"[*] Saved live snapshot to: {snapshot_name}")

    finally:
        cap.release()
        cv2.destroyAllWindows()

    return 0


def run_visual_protection(
    input_source: str,
    output_path: Optional[str] = None,
    strategy: str = "blur",
    side_by_side: bool = True,
    live: bool = False,
    config: Optional[AppConfig] = None,
) -> int:
    """Run full detection + protection on still image or live stream."""
    if live or (input_source.lower() in ("webcam", "0") and output_path is None):
        return run_live_protection(
            camera_index=0,
            strategy=strategy,
            mirror=True,
            config=config,
        )

    # Still image or single webcam snapshot processing
    app_cfg = config or AppConfig()
    detector = FingertipDetector(app_cfg.detection)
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

    regions = detector.detect(frame)
    print(f"Detected {len(regions)} fingertip regions.")
    for i, r in enumerate(regions):
        print(f"  Fingertip {i + 1}: center={r.center}, radius={r.radius}, confidence={r.confidence:.2f}")

    protected, result = pipeline.protect(frame, regions, strategy=strategy)
    print(f"Scrambling complete: {result.modified_regions_count} regions modified using strategy '{strategy}'.")

    dest = output_path or f"local_test_output/protected_{strategy}.jpg"
    os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)

    if side_by_side:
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
        "--strategy",
        "-s",
        default="blur",
        choices=["blur", "pixelate", "noise"],
        help="Scrambling method (default: blur)",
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
            side_by_side=not args.single,
            live=args.live,
        )
    )


if __name__ == "__main__":
    main()
