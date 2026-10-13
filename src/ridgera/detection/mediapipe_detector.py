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

    def detect(self, frame: np.ndarray, frame_index: int = 0) -> List[FingertipRegion]:
        """Detect visible fingertips in frame.

        Args:
            frame: Input BGR image array.
            frame_index: Current frame index.

        Returns:
            List of detected FingertipRegion instances.
        """
        regions, _ = self.detect_with_hands(frame, frame_index=frame_index)
        return regions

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

        # Multi-Illumination Pass: If no hands detected in raw frame,
        # apply adaptive contrast normalization (CLAHE + Gamma) for low-light or backlit scenes.
        if not results.multi_hand_landmarks:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            mean_b = float(np.mean(gray))
            if mean_b < 85:  # Underexposed / dim lighting / monitor glow
                clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
                enhanced_y = clahe.apply(gray)
                gamma = max(1.2, 2.0 - (mean_b / 60.0))
                inv_gamma = 1.0 / gamma
                table = np.array([((i / 255.0) ** inv_gamma) * 255 for i in range(256)]).astype(np.uint8)
                enhanced_y = cv2.LUT(enhanced_y, table)
                enhanced_rgb = cv2.cvtColor(enhanced_y, cv2.COLOR_GRAY2RGB)
                results = self.hands.process(enhanced_rgb)
            elif mean_b > 180:  # Overexposed / strong backlight
                clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
                enhanced_y = clahe.apply(gray)
                enhanced_rgb = cv2.cvtColor(enhanced_y, cv2.COLOR_GRAY2RGB)
                results = self.hands.process(enhanced_rgb)

        if not results.multi_hand_landmarks:
            return [], []

        regions: List[FingertipRegion] = []
        hand_records: List[Dict[str, Any]] = []
        for h_idx, lms in enumerate(results.multi_hand_landmarks):
            # 1. 3D Palmar normal vector calculation
            # Landmarks: wrist (0), index MCP (5), middle MCP (9), pinky MCP (17)
            p0 = lms.landmark[0]
            p5 = lms.landmark[5]
            p9 = lms.landmark[9]
            p17 = lms.landmark[17]

            # Handedness label from MediaPipe ("Right" or "Left")
            hand_label = "Right"
            if results.multi_handedness and h_idx < len(results.multi_handedness):
                hand_label = results.multi_handedness[h_idx].classification[0].label

            # Axis vector along hand (wrist to middle knuckle)
            ax, ay, az = p9.x - p0.x, p9.y - p0.y, p9.z - p0.z
            # Knuckle span vector (index knuckle to pinky knuckle)
            kx, ky, kz = p17.x - p5.x, p17.y - p5.y, p17.z - p5.z

            # 3D Cross product: v_axis x v_knuckles
            nx = ay * kz - az * ky
            ny = az * kx - ax * kz
            nz = ax * ky - ay * kx
            mag = math.hypot(nx, ny, nz)

            # Palmar normal: points OUT of the palm surface towards the camera
            # For a Right hand, v_axis x v_knuckles points palmar (+Z when facing camera).
            # For a Left hand, knuckle vector is reversed across radial-ulnar axis,
            # so palmar normal is -(v_axis x v_knuckles).
            if hand_label == "Right":
                palmar_nz = (nz / mag) if mag > 0 else 0.0
            else:
                palmar_nz = (-nz / mag) if mag > 0 else 0.0

            # Scale calculation across all ranges (macro close-up to far arm-length)
            hand_scale = math.hypot(ax * w, ay * h)
            dynamic_radius = int(max(8, min(65, hand_scale * 0.11)))

            # Palm center & radius
            palm_x = int(((p0.x + p5.x + p9.x + p17.x) / 4.0) * w)
            palm_y = int(((p0.y + p5.y + p9.y + p17.y) / 4.0) * h)
            palm_r = int(max(10, hand_scale * 0.28))

            # Strict orientation gating:
            # Palm facing camera produces palmar_nz in [+0.20, +1.0].
            # Back of hand (dorsal knuckles/fingernails) produces palmar_nz in [-1.0, -0.10].
            # Fingerprints exist exclusively on the palmar surface.
            is_palm_facing = palmar_nz > 0.15

            # 2. 3D finger extension checks (robust across close-up perspective distortion)
            def d3d(idx1: int, idx2: int) -> float:
                pt1, pt2 = lms.landmark[idx1], lms.landmark[idx2]
                return math.hypot(pt1.x - pt2.x, pt1.y - pt2.y, pt1.z - pt2.z)

            def is_extended(tip: int, pip: int, mcp: int) -> bool:
                d_tip_mcp = d3d(tip, mcp)
                d_pip_mcp = d3d(pip, mcp)
                d_tip_pip = d3d(tip, pip)
                d_mcp_pip = d3d(mcp, pip)
                is_stretched = d_tip_mcp > (d_pip_mcp * 1.18)
                is_not_collapsed = d_tip_pip > (d_mcp_pip * 0.32)
                return is_stretched and is_not_collapsed

            thumb_ext = d3d(4, 2) > (d3d(3, 2) * 1.15)
            finger_states = [
                thumb_ext,
                is_extended(8, 6, 5),
                is_extended(12, 10, 9),
                is_extended(16, 14, 13),
                is_extended(20, 18, 17),
            ]

            # Landmark pairs: (tip_landmark, joint_landmark)
            tip_joint_pairs = [
                (4, 3),   # Thumb: tip (4) and IP joint (3)
                (8, 7),   # Index: tip (8) and DIP joint (7)
                (12, 11), # Middle: tip (12) and DIP joint (11)
                (16, 15), # Ring: tip (16) and DIP joint (15)
                (20, 19), # Pinky: tip (20) and DIP joint (19)
            ]
            finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
            hand_regions: List[FingertipRegion] = []

            # Only generate fingertip protection regions when palm faces camera
            if is_palm_facing:
                for f_idx, ((tip_idx, joint_idx), extended) in enumerate(zip(tip_joint_pairs, finger_states)):
                    if extended:
                        tip_pt = lms.landmark[tip_idx]
                        joint_pt = lms.landmark[joint_idx]

                        tx, ty = tip_pt.x * w, tip_pt.y * h
                        jx, jy = joint_pt.x * w, joint_pt.y * h

                        dist_joint = math.hypot(tx - jx, ty - jy)
                        r = int(max(12, min(95, dist_joint * 0.60)))

                        # Dual-anchor capsule coverage: tip apex (upper part) + volar cushion (lower contact pad)
                        anchors = [
                            (tx, ty),                                       # 1. Tip apex (upper part)
                            (tx * 0.55 + jx * 0.45, ty * 0.55 + jy * 0.45), # 2. Volar cushion (lower contact pad)
                        ]

                        for ax, ay in anchors:
                            px = int(np.clip(ax, 0, w - 1))
                            py = int(np.clip(ay, 0, h - 1))

                            bx = max(0, px - r)
                            by = max(0, py - r)
                            bw = min(w - bx, 2 * r)
                            bh = min(h - by, 2 * r)

                            region = FingertipRegion(
                                center=(px, py),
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
                "cos_angle": palmar_nz,
                "palmar_nz": palmar_nz,
                "hand_scale": hand_scale,
                "hand_label": hand_label,
                "is_palm_facing": is_palm_facing,
                "finger_states": finger_states,
                "finger_names": finger_names,
            })

        return regions, hand_records

    def close(self) -> None:
        """Release underlying MediaPipe graph resources."""
        if hasattr(self, "hands") and self.hands:
            self.hands.close()
