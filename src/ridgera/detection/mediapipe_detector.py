"""MediaPipe-based hand and fingertip detector matching the Ridgera web console reference.

Provides robust, real-time hand detection, palm orientation tracking, 3D finger
extension classification, and fingertip localization under all lighting conditions
(including dark rooms with monitor illumination, extreme close-up, and outdoor daylight).
"""

import math
import os
import sys
from typing import Any, Dict, List, Optional, Tuple
import cv2
import numpy as np

# Suppress verbose TensorFlow / absl logging
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

try:
    import mediapipe as mp
    HAS_MEDIAPIPE = hasattr(mp, "solutions") and hasattr(mp.solutions, "hands")
except ImportError:
    HAS_MEDIAPIPE = False

from ridgera.detection.types import FingertipRegion


class MediaPipeDetector:
    """Detects visible hands, 3D skeletal landmarks, and extended fingertips using MediaPipe."""

    def __init__(
        self,
        static_image_mode: bool = False,
        max_num_hands: int = 2,
        min_detection_confidence: float = 0.15,
        min_tracking_confidence: float = 0.15,
    ) -> None:
        if not HAS_MEDIAPIPE:
            raise RuntimeError(
                "mediapipe is not installed or solutions.hands is unavailable."
            )
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=static_image_mode,
            max_num_hands=max_num_hands,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence,
        )
        self.mp_draw = mp.solutions.drawing_utils
        self.mp_conn = mp.solutions.hands.HAND_CONNECTIONS

    def detect_with_hands(
        self, frame: np.ndarray, frame_index: int = 0
    ) -> Tuple[List[FingertipRegion], List[Dict[str, Any]]]:
        """Detect visible fingertips and return 3D landmarks and skeletal structure.

        Args:
            frame: Input BGR image array.
            frame_index: Current frame index.

        Returns:
            Tuple of (List[FingertipRegion], List[Dict] with landmark metadata).
        """
        if frame is None or frame.size == 0:
            return [], []

        h, w = frame.shape[:2]
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb)

        if not results.multi_hand_landmarks:
            return [], []

        regions: List[FingertipRegion] = []
        hand_records: List[Dict[str, Any]] = []

        for h_idx, lms in enumerate(results.multi_hand_landmarks):
            # 1. 3D Palm normal vector calculation (landmarks 0, 5, 17)
            p0 = lms.landmark[0]
            p5 = lms.landmark[5]
            p17 = lms.landmark[17]

            ax, ay, az = p5.x - p0.x, p5.y - p0.y, p5.z - p0.z
            bx, by, bz = p17.x - p0.x, p17.y - p0.y, p17.z - p0.z

            nx = ay * bz - az * by
            ny = az * bx - ax * bz
            nz = ax * by - ay * bx
            mag = math.hypot(nx, ny, nz)
            cos_angle = nz / mag if mag > 0 else 0.0

            # Scale calculation (distance from wrist 0 to middle MCP 9)
            p9 = lms.landmark[9]
            hand_scale = math.hypot((p0.x - p9.x) * w, (p0.y - p9.y) * h)
            dynamic_radius = int(max(14, min(55, hand_scale * 0.12)))

            # Palm center & radius
            palm_x = int(((p0.x + p5.x + p9.x + p17.x) / 4.0) * w)
            palm_y = int(((p0.y + p5.y + p9.y + p17.y) / 4.0) * h)
            palm_r = int(max(10, hand_scale * 0.28))

            # 2. 3D finger extension checks (matching web console reference)
            def d3d(idx1: int, idx2: int) -> float:
                pt1, pt2 = lms.landmark[idx1], lms.landmark[idx2]
                return math.hypot(pt1.x - pt2.x, pt1.y - pt2.y, pt1.z - pt2.z)

            def is_extended(tip: int, pip: int, mcp: int) -> bool:
                d_tip_mcp = d3d(tip, mcp)
                d_pip_mcp = d3d(pip, mcp)
                d_tip_pip = d3d(tip, pip)
                d_mcp_pip = d3d(mcp, pip)
                is_stretched = d_tip_mcp > (d_pip_mcp * 1.25)
                is_not_collapsed = d_tip_pip > (d_mcp_pip * 0.35)
                return is_stretched and is_not_collapsed

            thumb_ext = d3d(4, 2) > (d3d(3, 2) * 1.15)
            finger_states = [
                thumb_ext,
                is_extended(8, 6, 5),
                is_extended(12, 10, 9),
                is_extended(16, 14, 13),
                is_extended(20, 18, 17),
            ]

            tip_indices = [4, 8, 12, 16, 20]
            finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
            hand_regions: List[FingertipRegion] = []

            for f_idx, (tip_idx, extended) in enumerate(zip(tip_indices, finger_states)):
                if extended:
                    tip_pt = lms.landmark[tip_idx]
                    tx = int(np.clip(tip_pt.x * w, 0, w - 1))
                    ty = int(np.clip(tip_pt.y * h, 0, h - 1))
                    r = dynamic_radius

                    bx = max(0, tx - r)
                    by = max(0, ty - r)
                    bw = min(w - bx, 2 * r)
                    bh = min(h - by, 2 * r)

                    region = FingertipRegion(
                        center=(tx, ty),
                        radius=r,
                        bbox=(bx, by, bw, bh),
                        confidence=0.96,
                        frame_index=frame_index,
                        finger_index=f_idx,
                        hand_index=h_idx,
                    )
                    hand_regions.append(region)

            regions.extend(hand_regions)
            hand_records.append({
                "landmarks": lms,
                "palm_center": (palm_x, palm_y),
                "palm_radius": palm_r,
                "cos_angle": cos_angle,
                "hand_scale": hand_scale,
                "finger_states": finger_states,
                "finger_names": finger_names,
            })

        return regions, hand_records

    def close(self) -> None:
        """Release underlying MediaPipe graph resources."""
        if hasattr(self, "hands") and self.hands:
            self.hands.close()
