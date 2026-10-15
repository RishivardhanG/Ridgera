"""Standalone Fingertip Detector & Tracker (Webcam).

Accurately detects isolated fingers, pointing gestures, and close-ups
entering from any edge without requiring a full palm or wrist.
"""

import time
import cv2
import numpy as np


def detect_standalone_fingers(frame: np.ndarray):
    """Detect lone/isolated fingers using skin segmentation and contour curvature."""
    h, w = frame.shape[:2]
    
    # 1. Dual Color-Space Skin Segmentation (HSV + YCrCb)
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    ycrcb = cv2.cvtColor(frame, cv2.COLOR_BGR2YCrCb)

    mask_hsv = cv2.inRange(hsv, np.array([0, 30, 60]), np.array([25, 200, 255]))
    mask_ycrcb = cv2.inRange(ycrcb, np.array([0, 133, 77]), np.array([255, 173, 127]))
    skin = cv2.bitwise_and(mask_hsv, mask_ycrcb)

    # Clean noise
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, kernel, iterations=1)
    skin = cv2.morphologyEx(skin, cv2.MORPH_CLOSE, kernel, iterations=2)

    # 2. Exclude Face & Head Area (Upper central region oval)
    # Fingers usually enter from bottom, sides, or chest area
    face_mask = np.ones((h, w), dtype=np.uint8) * 255
    head_cx, head_cy = w // 2, int(h * 0.35)
    cv2.ellipse(face_mask, (head_cx, head_cy), (int(w * 0.20), int(h * 0.30)), 0, 0, 360, 0, -1)
    skin_fingers = cv2.bitwise_and(skin, skin, mask=face_mask)

    # 3. Find Cylindrical Finger Contours
    contours, _ = cv2.findContours(skin_fingers, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    fingers = []

    for c in contours:
        area = cv2.contourArea(c)
        if area < 1200 or area > 75000:
            continue

        # Check aspect ratio: standalone fingers are elongated cylinders
        rect = cv2.minAreaRect(c)
        (rw, rh) = rect[1]
        length = max(rw, rh)
        width = min(rw, rh)
        if width == 0:
            continue
        aspect_ratio = length / width

        # Fingers must be elongated (aspect ratio > 1.6)
        if aspect_ratio < 1.6:
            continue

        # Find the highest/most extended point along the cylinder (the apex)
        # Find extreme points
        ext_top = tuple(c[c[:, :, 1].argmin()][0])
        ext_bot = tuple(c[c[:, :, 1].argmax()][0])
        ext_left = tuple(c[c[:, :, 0].argmin()][0])
        ext_right = tuple(c[c[:, :, 0].argmax()][0])

        # If finger extends from bottom or side, apex is the point farthest from base
        hull = cv2.convexHull(c, returnPoints=True)
        if len(hull) < 4:
            continue

        # Find apex with maximum curvature (sharpest turn)
        hull_pts = hull.reshape(-1, 2)
        # Sort hull points by distance from centroid
        m = cv2.moments(c)
        if m["m00"] == 0:
            continue
        mcx, mcy = int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"])

        dists = [np.hypot(pt[0] - mcx, pt[1] - mcy) for pt in hull_pts]
        max_idx = int(np.argmax(dists))
        apex = tuple(hull_pts[max_idx])

        # Check apex radius
        finger_radius = int(np.clip(width * 0.45, 16, 45))
        bx = max(0, apex[0] - finger_radius)
        by = max(0, apex[1] - finger_radius)
        bw = finger_radius * 2
        bh = finger_radius * 2

        fingers.append({
            "center": apex,
            "radius": finger_radius,
            "bbox": (bx, by, bw, bh),
            "aspect": aspect_ratio
        })

    return fingers


def draw_green_centerer(frame: np.ndarray, cx: int, cy: int, r: int, label: str):
    cv2.circle(frame, (cx, cy), r, (16, 185, 129), 2, cv2.LINE_AA)
    cv2.circle(frame, (cx, cy), 3, (16, 185, 129), -1)

    tick = 6
    cv2.line(frame, (cx - tick, cy), (cx + tick, cy), (56, 189, 248), 1, cv2.LINE_AA)
    cv2.line(frame, (cx, cy - tick), (cx, cy + tick), (56, 189, 248), 1, cv2.LINE_AA)

    tag_y = max(20, cy - r - 8)
    cv2.rectangle(frame, (cx - 52, tag_y - 14), (cx + 52, tag_y + 4), (10, 14, 20), -1)
    cv2.rectangle(frame, (cx - 52, tag_y - 14), (cx + 52, tag_y + 4), (16, 185, 129), 1)
    cv2.putText(frame, label, (cx - 48, tag_y), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (240, 240, 240), 1, cv2.LINE_AA)


def apply_blur(frame: np.ndarray, cx: int, cy: int, r: int):
    h, w = frame.shape[:2]
    x1, y1 = max(0, cx - r), max(0, cy - r)
    x2, y2 = min(w, cx + r), min(h, cy + r)
    if x2 <= x1 or y2 <= y1:
        return

    sub = frame[y1:y2, x1:x2]
    k = max(3, int(r * 0.8) | 1)
    blurred = cv2.GaussianBlur(sub, (k, k), 0)

    yy, xx = np.ogrid[y1:y2, x1:x2]
    mask = ((xx - cx) ** 2 + (yy - cy) ** 2) <= (r ** 2)
    sub[mask] = blurred[mask]


def main():
    print("=" * 65)
    print("   RIDGERA — STANDALONE FINGER DETECTOR (CYLINDRICAL APEX)")
    print("=" * 65)
    print("[*] Opening Webcam...")

    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("[ERROR] Could not open webcam.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    window_name = "Ridgera Standalone Finger Tracker"
    cv2.namedWindow(window_name, cv2.WINDOW_AUTOSIZE)

    frame_times = []
    print("[*] Tracking Active! Hold up lone fingers from any edge.")
    print("=" * 65)

    try:
        while True:
            t0 = time.perf_counter()
            ret, frame = cap.read()
            if not ret or frame is None:
                continue

            frame = cv2.flip(frame, 1)

            # 1. Detect lone/standalone fingers
            fingers = detect_standalone_fingers(frame)

            # 2. Protect & Render Green Centerer
            display = frame.copy()
            for f in fingers:
                cx, cy = f["center"]
                r = f["radius"]
                apply_blur(display, cx, cy, r)
                draw_green_centerer(display, cx, cy, r, "LONE FINGER")

            # 3. Telemetry Overlay
            t_end = time.perf_counter()
            frame_times.append(t_end)
            if len(frame_times) > 30:
                frame_times.pop(0)
            fps = (len(frame_times) - 1) / (frame_times[-1] - frame_times[0]) if len(frame_times) > 1 else 0.0

            cv2.rectangle(display, (0, 0), (1280, 40), (10, 14, 20), -1)
            cv2.putText(
                display,
                f"TRACKING: STANDALONE CYLINDER | {fps:.1f} FPS | {len(fingers)} FINGERS",
                (18, 26),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (16, 185, 129),
                2,
                cv2.LINE_AA
            )

            cv2.imshow(window_name, display)

            key = cv2.waitKey(1) & 0xFF
            if key in (ord('q'), ord('Q'), 27):
                break

    finally:
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()