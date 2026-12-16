"""Unit and integration tests for the non-AI OpenCV detection module (T2)."""

import time
from typing import List, Tuple
import cv2
import numpy as np
import pytest

from ridgera.config import DetectionConfig
from ridgera.detection import (
    FingertipDetector,
    FingertipLocator,
    FingertipRegion,
    HandDetector,
    SkinSegmentor,
    detect_fingertips,
)

# Standard synthetic skin tone in BGR format:
# B=140, G=175, R=220
# In HSV: H~12, S~93, V~220 (falls within lower_hsv=(0,30,60), upper_hsv=(25,200,255))
# In YCrCb: Y~183, Cr~154, Cb~98 (falls within lower_ycrcb=(0,133,77), upper_ycrcb=(255,173,127))
SKIN_COLOR_BGR = (140, 175, 220)
BACKGROUND_BGR = (20, 20, 20)


def create_synthetic_hand_image(
    finger_angles: List[float],
    width: int = 500,
    height: int = 500,
    palm_center: Tuple[int, int] = (250, 320),
    palm_radius: int = 70,
    finger_length: int = 110,
    finger_width: int = 28,
) -> np.ndarray:
    """Generate a synthetic hand image with a palm and extended fingers.

    Args:
        finger_angles: List of angles in degrees (0 = straight up, negative = left, positive = right).
        width: Frame width in pixels.
        height: Frame height in pixels.
        palm_center: (cx, cy) of palm circle.
        palm_radius: Radius of palm circle.
        finger_length: Distance from palm center to fingertip.
        finger_width: Width of each finger capsule.

    Returns:
        3-channel BGR numpy array representing a synthetic hand.
    """
    img = np.full((height, width, 3), BACKGROUND_BGR, dtype=np.uint8)
    cx, cy = palm_center

    # 1. Draw palm circle
    cv2.circle(img, (cx, cy), palm_radius, SKIN_COLOR_BGR, -1)

    # 2. Draw each finger as a rotated capsule
    for angle_deg in finger_angles:
        rad = np.radians(angle_deg - 90.0)  # -90 aligns 0 deg with straight up (-y)
        # Tip center
        tip_x = int(cx + finger_length * np.cos(rad))
        tip_y = int(cy + finger_length * np.sin(rad))

        # Base center (at boundary of palm)
        base_dist = palm_radius * 0.7
        base_x = int(cx + base_dist * np.cos(rad))
        base_y = int(cy + base_dist * np.sin(rad))

        # Draw line with thickness of finger_width
        cv2.line(img, (base_x, base_y), (tip_x, tip_y), SKIN_COLOR_BGR, finger_width)
        # Draw rounded tip
        cv2.circle(img, (tip_x, tip_y), finger_width // 2, SKIN_COLOR_BGR, -1)

    return img


# ---------------------------------------------------------------------------
# DT-001: Skin segmentor on synthetic flesh-tone image
# ---------------------------------------------------------------------------
def test_dt_001_skin_segmentor_flesh_tone():
    """DT-001: Skin segmentor produces non-empty mask on flesh-tone image."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    # 100x100 solid skin color image
    flesh_frame = np.full((100, 100, 3), SKIN_COLOR_BGR, dtype=np.uint8)
    mask = segmentor.segment_skin(flesh_frame)

    assert mask.shape == (100, 100)
    assert mask.dtype == np.uint8
    # Majority of pixels should be segmented as skin
    assert cv2.countNonZero(mask) > (100 * 100 * 0.8)


# ---------------------------------------------------------------------------
# DT-002: Skin segmentor on fully black image
# ---------------------------------------------------------------------------
def test_dt_002_skin_segmentor_black_frame(synthetic_blank_frame):
    """DT-002: Skin segmentor produces empty mask on fully black image without crash."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    mask = segmentor.segment_skin(synthetic_blank_frame)
    assert mask.shape == (100, 100)
    assert cv2.countNonZero(mask) == 0


# ---------------------------------------------------------------------------
# DT-003: Skin segmentor on fully white image
# ---------------------------------------------------------------------------
def test_dt_003_skin_segmentor_white_frame(synthetic_white_frame):
    """DT-003: Skin segmentor produces empty/minimal mask on fully white image without crash."""
    config = DetectionConfig()
    segmentor = SkinSegmentor(config)

    mask = segmentor.segment_skin(synthetic_white_frame)
    assert mask.shape == (100, 100)
    assert cv2.countNonZero(mask) == 0


# ---------------------------------------------------------------------------
# DT-004: Fingertip locator with 0 fingers
# ---------------------------------------------------------------------------
def test_dt_004_fingertip_detector_zero_fingers(synthetic_blank_frame):
    """DT-004: Fingertip detector returns empty list (not error) on zero-finger frame."""
    regions = detect_fingertips(synthetic_blank_frame)
    assert isinstance(regions, list)
    assert len(regions) == 0


# ---------------------------------------------------------------------------
# DT-005: Fingertip locator with synthetic 1-finger blob
# ---------------------------------------------------------------------------
def test_dt_005_fingertip_detector_one_finger():
    """DT-005: Fingertip locator detects 1 fingertip on synthetic 1-finger blob."""
    # Synthetic hand with 1 finger extended straight up (0 deg)
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])
    config = DetectionConfig(min_contour_area=3000.0)
    detector = FingertipDetector(config)

    regions = detector.detect(hand_img)
    assert len(regions) == 1

    region = regions[0]
    assert isinstance(region, FingertipRegion)
    # The finger was drawn pointing straight up from (250, 320) to approx y=210
    cx, cy = region.center
    assert abs(cx - 250) < 25
    assert cy < 250  # Must be above palm center


# ---------------------------------------------------------------------------
# DT-006: Fingertip locator with synthetic 5-finger blob
# ---------------------------------------------------------------------------
def test_dt_006_fingertip_detector_five_fingers():
    """DT-006: Fingertip locator detects 5 fingertips on synthetic 5-finger hand."""
    # 5 extended fingers spread across -50 to +50 degrees
    hand_img = create_synthetic_hand_image(
        finger_angles=[-50.0, -25.0, 0.0, 25.0, 50.0],
        finger_length=135,
        finger_width=24,
    )
    config = DetectionConfig(min_contour_area=3000.0)
    detector = FingertipDetector(config)

    regions = detector.detect(hand_img)
    assert len(regions) == 5

    # Check that each fingertip is distinct and located above the palm center
    centers = [r.center for r in regions]
    assert len(centers) == 5
    for cx, cy in centers:
        assert cy < 320  # All fingertips extend upward above palm center


# ---------------------------------------------------------------------------
# DT-007: FingertipRegion dataclass field validation
# ---------------------------------------------------------------------------
def test_dt_007_fingertip_region_fields():
    """DT-007: FingertipRegion fields are correctly typed and within valid ranges."""
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])
    regions = detect_fingertips(hand_img, frame_index=42)

    assert len(regions) >= 1
    region = regions[0]

    assert isinstance(region.center, tuple)
    assert len(region.center) == 2
    assert isinstance(region.center[0], int)
    assert isinstance(region.center[1], int)

    assert isinstance(region.radius, int)
    assert region.radius > 0

    assert isinstance(region.bbox, tuple)
    assert len(region.bbox) == 4
    bx, by, bw, bh = region.bbox
    assert bw > 0 and bh > 0

    assert isinstance(region.confidence, float)
    assert 0.0 <= region.confidence <= 1.0

    assert region.frame_index == 42


# ---------------------------------------------------------------------------
# Edge Cases & Robustness
# ---------------------------------------------------------------------------
def test_random_noise_frame():
    """Verify detector handles high-frequency noise frames gracefully without false positives."""
    np.random.seed(42)
    noise_frame = np.random.randint(0, 256, (300, 300, 3), dtype=np.uint8)
    regions = detect_fingertips(noise_frame)
    # High-frequency uniform noise should not form a coherent hand contour meeting min_contour_area
    assert isinstance(regions, list)
    assert len(regions) == 0


def test_invalid_input_frames():
    """Verify detector handles None, empty array, and invalid shapes without throwing uncaught exceptions."""
    detector = FingertipDetector()
    assert detector.detect(None) == []
    assert detector.detect(np.array([])) == []
    assert detector.detect(np.zeros((0, 0, 3), dtype=np.uint8)) == []


def test_grayscale_and_rgba_frames():
    """Verify detector handles grayscale and 4-channel BGRA frames gracefully."""
    detector = FingertipDetector()
    gray_frame = np.zeros((100, 100), dtype=np.uint8)
    bgra_frame = np.zeros((100, 100, 4), dtype=np.uint8)

    assert detector.detect(gray_frame) == []
    assert detector.detect(bgra_frame) == []


def test_two_hands_detection():
    """Verify detector can detect fingertips on two distinct hands in the same frame."""
    # Create two hands side by side: one at (150, 300), one at (450, 300)
    frame = np.full((500, 600, 3), BACKGROUND_BGR, dtype=np.uint8)

    # Hand 1: 1 finger
    h1 = create_synthetic_hand_image(
        finger_angles=[0.0],
        width=300,
        height=500,
        palm_center=(150, 320),
    )
    # Hand 2: 2 fingers
    h2 = create_synthetic_hand_image(
        finger_angles=[-25.0, 25.0],
        width=300,
        height=500,
        palm_center=(150, 320),
    )
    frame[:, :300] = h1
    frame[:, 300:] = h2

    config = DetectionConfig(min_contour_area=3000.0, max_hands=2)
    detector = FingertipDetector(config)
    regions = detector.detect(frame)

    # Hand 1 has 1 finger, Hand 2 has 2 fingers -> Total 3 fingertips
    assert len(regions) == 3


def test_streaming_video_sequence():
    """Verify detection on simulated video frame sequence propagates frame indices."""
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))
    hand_img = create_synthetic_hand_image(finger_angles=[0.0])

    for f_idx in range(5):
        regions = detector.detect(hand_img, frame_index=f_idx)
        assert len(regions) == 1
        assert regions[0].frame_index == f_idx


def test_detection_latency_benchmark():
    """Benchmark per-frame processing latency and ensure reasonable speed."""
    hand_img = create_synthetic_hand_image(
        finger_angles=[-30.0, 0.0, 30.0],
        width=640,
        height=480,
        palm_center=(320, 300),
    )
    detector = FingertipDetector()

    # Warm-up run
    detector.detect(hand_img)

    latencies = []
    iterations = 20
    for _ in range(iterations):
        t0 = time.perf_counter()
        regions = detector.detect(hand_img)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)

    avg_ms = float(np.mean(latencies))
    fps = 1000.0 / avg_ms if avg_ms > 0 else 0.0

    assert len(regions) > 0
    assert avg_ms > 0
    # Log measured performance
    print(f"\nMeasured per-frame detection latency: {avg_ms:.2f} ms (~{fps:.1f} FPS on 640x480)")


def test_video_capture_integration(tmp_path):
    """Verify detection on a decoded video file using OpenCV VideoCapture (T2.11)."""
    video_path = str(tmp_path / "synthetic_test.mp4")
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(video_path, fourcc, 10.0, (500, 500))

    try:
        # Write 5 frames of a synthetic 1-finger hand
        for _ in range(5):
            frame = create_synthetic_hand_image([0.0])
            out.write(frame)
    finally:
        out.release()

    cap = cv2.VideoCapture(video_path)
    read_frames = 0
    frame_detections = []
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        regions = detector.detect(frame, frame_index=read_frames)
        frame_detections.append(len(regions))
        read_frames += 1

    cap.release()

    assert read_frames == 5
    assert all(count == 1 for count in frame_detections)


def test_diverse_lighting_and_skin_tones():
    """Evaluate detection across 5 distinct skin tone and lighting scenarios (T2.12).

    Records and verifies empirical capabilities and limitations of conventional OpenCV:
    - Cases 1-3 (Fair, olive, deep skin against contrasting background): Succeeds.
    - Case 4 (Skin-like background / low color contrast): Documented failure (0 detected).
    - Case 5 (Underexposed / very low lighting): Documented failure (0 detected).
    """
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))

    cases = [
        # (Name, skin_bgr, bg_bgr, finger_angles, expected_detected)
        ("Case 1: Fair skin tone, dark background", (170, 200, 240), (20, 20, 20), [0.0], 1),
        ("Case 2: Olive/medium skin tone, dark background", (110, 160, 210), (30, 30, 30), [-25.0, 25.0], 2),
        ("Case 3: Deep skin tone, dark background", (50, 75, 120), (15, 15, 15), [0.0], 1),
        ("Case 4: Fair skin, warm skin-like background", (140, 175, 220), (120, 150, 200), [0.0], 0),
        ("Case 5: Very low lighting / underexposed", (30, 40, 50), (10, 10, 10), [0.0], 0),
    ]

    for name, skin_bgr, bg_bgr, angles, expected_count in cases:
        img = np.full((500, 500, 3), bg_bgr, dtype=np.uint8)
        cx, cy = 250, 320
        r_palm = 70
        cv2.circle(img, (cx, cy), r_palm, skin_bgr, -1)
        for a in angles:
            rad = np.radians(a - 90.0)
            tx = int(cx + 110 * np.cos(rad))
            ty = int(cy + 110 * np.sin(rad))
            cv2.line(img, (cx, cy), (tx, ty), skin_bgr, 28)
            cv2.circle(img, (tx, ty), 14, skin_bgr, -1)

        regs = detector.detect(img)
        assert len(regs) == expected_count, f"Failed for {name}: got {len(regs)}, expected {expected_count}"


def test_high_res_adaptive_clustering():
    """Regression test: verify scale-adaptive clustering avoids duplicate tips on large hand blobs."""
    # Scale up hand to 1000x1000 with palm radius 140 and finger length 220
    large_hand = create_synthetic_hand_image(
        finger_angles=[0.0],
        width=1000,
        height=1000,
        palm_center=(500, 640),
        palm_radius=140,
        finger_length=220,
        finger_width=56,
    )
    detector = FingertipDetector(DetectionConfig(min_contour_area=5000.0))
    regions = detector.detect(large_hand)

    # Exactly 1 fingertip should be detected without duplicate clusters along the wide tip cap
    assert len(regions) == 1
    assert abs(regions[0].center[0] - 500) < 40
    # Radius should be scale-adaptive and properly cover the larger finger
    assert regions[0].radius >= 35


def test_frame_boundary_exclusion():
    """Regression test: verify points touching image borders (wrist/arm cutoff) are excluded."""
    # Draw hand with an arm rectangle extending to the bottom border (y=500)
    img = create_synthetic_hand_image(finger_angles=[0.0], width=500, height=500, palm_center=(250, 300))
    # Add arm extending to bottom edge
    cv2.rectangle(img, (220, 300), (280, 500), (140, 175, 220), -1)

    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))
    regions = detector.detect(img)

    # Fingertips detected should only be the extended finger, not the arm corners at y=499
    assert len(regions) == 1
    assert regions[0].center[1] < 250  # Must be fingertip at the top, not wrist at bottom


def _draw_oriented_hand(
    img: np.ndarray,
    palm_center: Tuple[int, int],
    palm_radius: int,
    finger_length: int,
    finger_width: int,
    base_angle_deg: float,
    finger_offsets: List[float],
) -> None:
    """Draw a synthetic hand at any position, scale, and orientation onto an existing frame."""
    cx, cy = palm_center
    cv2.circle(img, (cx, cy), palm_radius, SKIN_COLOR_BGR, -1)
    for offset in finger_offsets:
        rad = np.radians(base_angle_deg + offset)
        tip_x = int(cx + finger_length * np.cos(rad))
        tip_y = int(cy + finger_length * np.sin(rad))
        base_dist = palm_radius * 0.65
        base_x = int(cx + base_dist * np.cos(rad))
        base_y = int(cy + base_dist * np.sin(rad))
        cv2.line(img, (base_x, base_y), (tip_x, tip_y), SKIN_COLOR_BGR, finger_width)
        cv2.circle(img, (tip_x, tip_y), finger_width // 2, SKIN_COLOR_BGR, -1)


@pytest.mark.parametrize("num_hands", [1, 2, 3, 4, 6])
def test_multi_hand_simultaneous_detection_counts(num_hands: int):
    """Regression test: default detector identifies 1, 2, 3, 4, and 6 hands independently."""
    cols = 3
    rows = 2 if num_hands > 3 else 1
    cell_w, cell_h = 420, 420
    frame = np.full((rows * cell_h, cols * cell_w, 3), BACKGROUND_BGR, dtype=np.uint8)

    expected_fingers_per_hand = [1, 2, 3, 1, 2, 3][:num_hands]
    finger_angle_presets = {
        1: [0.0],
        2: [-25.0, 25.0],
        3: [-35.0, 0.0, 35.0],
    }

    for idx, f_count in enumerate(expected_fingers_per_hand):
        r = idx // cols
        c = idx % cols
        cx = c * cell_w + cell_w // 2
        cy = r * cell_h + int(cell_h * 0.62)
        _draw_oriented_hand(
            frame,
            palm_center=(cx, cy),
            palm_radius=50,
            finger_length=95,
            finger_width=20,
            base_angle_deg=-90.0,
            finger_offsets=finger_angle_presets[f_count],
        )

    config = DetectionConfig(min_contour_area=3000.0)
    assert config.max_hands is None
    detector = FingertipDetector(config)

    regions, hands = detector.detect_with_hands(frame)

    assert len(hands) == num_hands
    assert len(regions) == sum(expected_fingers_per_hand)
    assert {r.hand_index for r in regions} == set(range(num_hands))

    # Verify no duplicate hand detections: every palm center matches a unique hand
    palm_centers = [h.palm_center for h in hands]
    for i in range(len(palm_centers)):
        for j in range(i + 1, len(palm_centers)):
            dist = np.hypot(palm_centers[i][0] - palm_centers[j][0], palm_centers[i][1] - palm_centers[j][1])
            assert dist > 150.0


def test_multi_hand_orientations_distances_and_partial_occlusion():
    """Regression test: 4 simultaneous hands across orientations, distances, overlapping bboxes, and edge cutoffs."""
    frame = np.full((760, 1280, 3), BACKGROUND_BGR, dtype=np.uint8)

    # Hand A: pointing up, left side (2 fingers)
    _draw_oriented_hand(frame, (220, 560), 60, 110, 22, -90.0, [-25.0, 25.0])
    # Hand B: pointing down, overlapping bbox region near Hand A vertically/horizontally (1 finger)
    _draw_oriented_hand(frame, (370, 190), 55, 100, 20, 90.0, [0.0])
    # Hand C: partially truncated at right frame edge, pointing left (3 fingers)
    _draw_oriented_hand(frame, (1235, 380), 68, 125, 24, 180.0, [-25.0, 0.0, 25.0])
    # Hand D: smaller distant hand angled diagonally (2 fingers)
    _draw_oriented_hand(frame, (860, 500), 38, 72, 16, -45.0, [-22.0, 22.0])

    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))
    regions, hands = detector.detect_with_hands(frame)

    assert len(hands) == 4
    assert len(regions) == 8
    assert {r.hand_index for r in regions} == {0, 1, 2, 3}


def test_multi_hand_explicit_max_hands_limit_still_honored():
    """Verify explicit max_hands caps remain backward-compatible while 0/None allows all hands."""
    frame = np.full((500, 1200, 3), BACKGROUND_BGR, dtype=np.uint8)
    for i in range(4):
        _draw_oriented_hand(frame, (150 + i * 300, 320), 50, 95, 20, -90.0, [0.0])

    cap_2 = FingertipDetector(DetectionConfig(min_contour_area=3000.0, max_hands=2))
    assert len(cap_2.detect(frame)) == 2

    cap_3 = FingertipDetector(DetectionConfig(min_contour_area=3000.0, max_hands=3))
    assert len(cap_3.detect(frame)) == 3

    unlimited_zero = FingertipDetector(DetectionConfig(min_contour_area=3000.0, max_hands=0))
    assert len(unlimited_zero.detect(frame)) == 4

    unlimited_none = FingertipDetector(DetectionConfig(min_contour_area=3000.0, max_hands=None))
    assert len(unlimited_none.detect(frame)) == 4


def test_multi_hand_consecutive_frames_stability():
    """Verify multi-hand detection remains stable across consecutive moving frames."""
    detector = FingertipDetector(DetectionConfig(min_contour_area=3000.0))

    for f_idx in range(6):
        frame = np.full((720, 1280, 3), BACKGROUND_BGR, dtype=np.uint8)
        shift = f_idx * 10
        _draw_oriented_hand(frame, (200 + shift, 420), 50, 95, 20, -90.0, [0.0])
        _draw_oriented_hand(frame, (500 + shift, 380), 50, 95, 20, -90.0, [-25.0, 25.0])
        _draw_oriented_hand(frame, (820 - shift, 440), 50, 95, 20, -90.0, [0.0])
        _draw_oriented_hand(frame, (1080 - shift, 400), 50, 95, 20, -90.0, [-20.0, 20.0])

        regions, hands = detector.detect_with_hands(frame, frame_index=f_idx)
        assert len(hands) == 4
        assert len(regions) == 6
        assert all(r.frame_index == f_idx for r in regions)
        assert {r.hand_index for r in regions} == {0, 1, 2, 3}


def test_mediapipe_detector_multi_hand_support(monkeypatch):
    """Verify MediaPipeDetector defaults beyond 2 hands and processes 4 simultaneous hands."""
    import types
    from ridgera.detection import mediapipe_detector as mp_mod

    captured_kwargs = {}

    class FakeLandmark:
        def __init__(self, x: float, y: float, z: float = 0.0):
            self.x = x
            self.y = y
            self.z = z

    class FakeLandmarks:
        def __init__(self, x_offset: float):
            pts = [FakeLandmark(x_offset, 0.5, 0.0) for _ in range(21)]
            # Construct a palm-facing right-hand skeleton with extended index finger
            pts[0] = FakeLandmark(x_offset + 0.00, 0.80, 0.00)  # wrist
            pts[5] = FakeLandmark(x_offset - 0.03, 0.60, 0.00)  # index MCP
            pts[6] = FakeLandmark(x_offset - 0.03, 0.50, 0.00)  # index PIP
            pts[7] = FakeLandmark(x_offset - 0.03, 0.42, 0.00)  # index DIP
            pts[8] = FakeLandmark(x_offset - 0.03, 0.34, 0.00)  # index TIP
            pts[9] = FakeLandmark(x_offset + 0.00, 0.58, 0.00)  # middle MCP
            pts[17] = FakeLandmark(x_offset + 0.03, 0.60, 0.00) # pinky MCP
            self.landmark = pts

    class FakeClassification:
        def __init__(self, label: str):
            self.label = label

    class FakeHandedness:
        def __init__(self, label: str):
            self.classification = [FakeClassification(label)]

    class FakeHands:
        def __init__(self, **kwargs):
            captured_kwargs.update(kwargs)

        def process(self, rgb):
            return types.SimpleNamespace(
                multi_hand_landmarks=[
                    FakeLandmarks(0.15),
                    FakeLandmarks(0.38),
                    FakeLandmarks(0.62),
                    FakeLandmarks(0.85),
                ],
                multi_handedness=[
                    FakeHandedness("Right"),
                    FakeHandedness("Right"),
                    FakeHandedness("Right"),
                    FakeHandedness("Right"),
                ],
            )

        def close(self):
            pass

    fake_mp = types.SimpleNamespace(
        solutions=types.SimpleNamespace(hands=types.SimpleNamespace(Hands=FakeHands))
    )
    monkeypatch.setattr(mp_mod, "mp", fake_mp, raising=False)
    monkeypatch.setattr(mp_mod, "HAS_MEDIAPIPE", True)

    detector = mp_mod.MediaPipeDetector()
    assert captured_kwargs["max_num_hands"] > 2

    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    regions, hand_records = detector.detect_with_hands(frame, frame_index=3)

    assert len(hand_records) == 4
    assert {r.hand_index for r in regions} == {0, 1, 2, 3}
    assert all(r.frame_index == 3 for r in regions)
    detector.close()



