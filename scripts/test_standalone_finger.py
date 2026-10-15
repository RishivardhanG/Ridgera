"""Interactive Webcam Test for Standalone Fingertip Detector on RTX 3060.

Run this to verify standalone fingers entering from any angle with 0 face/ear false positives!
"""

import time
import cv2
import numpy as np

from ridgera.detection.yolo_detector import YOLOStandaloneDetector
from ridgera.protection import protect_frame


def draw_green_centerer(frame: np.ndarray, cx: int, cy: int, r: int, label: str):
    """Draw precision green target reticle on detected fingertip."""
    # Outer ring
    cv2.circle(frame, (cx, cy), r, (16, 185, 129), 2, cv2.LINE_AA)
    # Inner dot
    cv2.circle(frame, (cx, cy), 3, (16, 185, 129), -1)

    # Precision crosshairs
    tick = 6
    cv2.line(frame, (cx - tick, cy), (cx + tick, cy), (56, 189, 248), 1, cv2.LINE_AA)
    cv2.line(frame, (cx, cy - tick), (cx, cy + tick), (56, 189, 248), 1, cv2.LINE_AA)

    # Status pill
    tag_y = max(20, cy - r - 8)
    cv2.rectangle(frame, (cx - 50, tag_y - 14), (cx + 50, tag_y + 4), (10, 14, 20), -1)
    cv2.rectangle(frame, (cx - 50, tag_y - 14), (cx + 50, tag_y + 4), (16, 185, 129), 1)
    cv2.putText(frame, label, (cx - 46, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (240, 240, 240), 1, cv2.LINE_AA)


def run_test():
    print("=" * 65)
    print("   RIDGERA — STANDALONE FINGERTIP AI TEST (RTX 3060)")
    print("=" * 65)
    print("[*] Initializing YOLO Standalone Detector...")

    detector = YOLOStandaloneDetector(conf_threshold=0.35)
    print(f"[*] Execution Provider: {detector.active_provider}")
    print("[*] Opening Webcam...")

    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("[ERROR] Could not open webcam.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    window_name = "Ridgera Standalone Fingertip AI"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    frame_times = []
    print("[*] Camera Active! Press [Q] or [ESC] to quit.")
    print("=" * 65)

    try:
        while True:
            t0 = time.perf_counter()
            ret, frame = cap.read()
            if not ret or frame is None:
                continue

            frame = cv2.flip(frame, 1)

            # 1. Detect standalone fingertips
            t_det0 = time.perf_counter()
            regions = detector.detect(frame)
            latency_ms = (time.perf_counter() - t_det0) * 1000.0

            # 2. Scramble detected fingerprint ridges
            if regions:
                display_frame, _ = protect_frame(frame, regions, strategy="blur")
            else:
                display_frame = frame.copy()

            # 3. Draw Green Centerer on each detected fingertip
            for idx, r in enumerate(regions):
                cx, cy = r.center
                bx, by, bw, bh = r.bbox
                cv2.rectangle(display_frame, (bx, by), (bx + bw, by + bh), (56, 189, 248), 1, cv2.LINE_AA)
                draw_green_centerer(
                    display_frame,
                    cx, cy, r.radius,
                    f"FINGER [{int(r.confidence * 100)}%]"
                )

            # 4. Telemetry overlay
            t_end = time.perf_counter()
            frame_times.append(t_end)
            if len(frame_times) > 30:
                frame_times.pop(0)
            fps = (len(frame_times) - 1) / (frame_times[-1] - frame_times[0]) if len(frame_times) > 1 else 0.0

            cv2.rectangle(display_frame, (0, 0), (1280, 42), (10, 14, 20), -1)
            cv2.putText(
                display_frame,
                f"AI PROVIDER: {detector.active_provider} | {fps:.1f} FPS | LATENCY: {latency_ms:.1f}ms",
                (18, 27),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (56, 189, 248),
                2,
                cv2.LINE_AA
            )

            status_text = f"{len(regions)} FINGERTIP(S) DETECTED" if regions else "SHOW ANY STANDALONE FINGER"
            status_col = (16, 185, 129) if regions else (140, 140, 140)
            cv2.putText(
                display_frame,
                status_text,
                (880, 27),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                status_col,
                2,
                cv2.LINE_AA
            )

            cv2.imshow(window_name, display_frame)

            key = cv2.waitKey(1) & 0xFF
            if key in (ord('q'), ord('Q'), 27):
                break

    finally:
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    run_test()