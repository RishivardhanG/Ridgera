"""MediaPipe-based hand and fingertip detector with robust 3D finger curl gating and wireframe telemetry."""

import math
import os
import sys
from typing import Any, Dict, List, Optional, Tuple
import cv2
import numpy as np

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

try:
    import mediapipe as mp
    HAS_MEDIAPIPE = hasattr(mp, "solutions") and hasattr(mp.solutions, "hands")
except ImportError:
    HAS_MEDIAPIPE = False

from ridgera.detection.types import FingertipRegion


class MediaPipeDetector:
    """Detects visible hands, 3D skeletal landmarks, and extended fingertips using MediaPipe."""

    DEFAULT_MAX_HANDS = 64

    def __init__(
        self,
        static_image_mode: bool = False,
        max_num_hands: Optional[int] = None,
        min_detection_confidence: float = 0.50,
        min_tracking_confidence: float = 0.50,
    ) -> None:
        if not HAS_MEDIAPIPE:
            raise RuntimeError(
                "mediapipe is not installed or solutions.hands is unavailable."
            )
        resolved_max_hands = (
            max_num_hands
            if (max_num_hands is not None and max_num_hands > 0)
            else self.DEFAULT_MAX_HANDS
        )
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=static_image_mode,
            max_num_hands=resolved_max_hands,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence,
        )

    def detect(self, frame: np.ndarray, frame_index: int = 0) -> List[FingertipRegion]:
        regions, _ = self.detect_with_hands(frame, frame_index=frame_index)
        return regions

    def detect_with_hands(
        self, frame: np.ndarray, frame_index: int = 0
    ) -> Tuple[List[FingertipRegion], List[Dict[str, Any]]]:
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
            p0 = lms.landmark[0]   # Wrist
            p5 = lms.landmark[5]   # Index MCP
            p9 = lms.landmark[9]   # Middle MCP
            p17 = lms.landmark[17] # Pinky MCP

            hand_label = "Right"
            if results.multi_handedness and h_idx < len(results.multi_handedness):
                classification = results.multi_handedness[h_idx].classification
                if classification:
                    hand_label = classification[0].label

            # 3D Palmar normal vector
            ax, ay, az = p9.x - p0.x, p9.y - p0.y, p9.z - p0.z
            kx, ky, kz = p17.x - p5.x, p17.y - p5.y, p17.z - p5.z

            nx = ay * kz - az * ky
            ny = az * kx - ax * kz
            nz = ax * ky - ay * kx
            mag = math.hypot(nx, ny, nz)

            palmar_nz = (nz / mag) if mag > 0 else 0.0
            if hand_label == "Left":
                palmar_nz = -palmar_nz

            hand_scale = math.hypot(ax * w, ay * h)
            palm_x = int(((p0.x + p5.x + p9.x + p17.x) / 4.0) * w)
            palm_y = int(((p0.y + p5.y + p9.y + p17.y) / 4.0) * h)
            palm_r = int(max(10, hand_scale * 0.28))

            # Orientation gating: Palm must face camera
            is_palm_facing = palmar_nz > 0.25

            # 3D Distance helper
            def d3d(idx1: int, idx2: int) -> float:
                pt1, pt2 = lms.landmark[idx1], lms.landmark[idx2]
                return math.hypot(pt1.x - pt2.x, pt1.y - pt2.y, (pt1.z or 0) - (pt2.z or 0))

            # Robust Finger Extension Engine
            def is_finger_extended(tip_idx: int, dip_idx: int, pip_idx: int, mcp_idx: int) -> bool:
                # 1. Wrist test: when curled, tip is closer to wrist than PIP
                dist_tip_wrist = d3d(tip_idx, 0)
                dist_pip_wrist = d3d(pip_idx, 0)
                dist_dip_wrist = d3d(dip_idx, 0)
                wrist_ok = (dist_tip_wrist > dist_pip_wrist * 1.08) and (dist_tip_wrist > dist_dip_wrist)

                # 2. MCP test: tip must be stretched away from MCP
                dist_tip_mcp = d3d(tip_idx, mcp_idx)
                dist_pip_mcp = d3d(pip_idx, mcp_idx)
                dist_dip_mcp = d3d(dip_idx, mcp_idx)
                mcp_ok = (dist_tip_mcp > dist_pip_mcp * 1.45) and (dist_tip_mcp > dist_dip_mcp * 1.05)

                return wrist_ok and mcp_ok

            # Thumb Invariant Check
            def is_thumb_extended() -> bool:
                # 1. When folded across palm towards pinky, Tip(4) is closer to 17 than IP(3)
                dist_tip_pinky = d3d(4, 17)
                dist_ip_pinky = d3d(3, 17)
                not_folded = dist_tip_pinky > (dist_ip_pinky * 1.06)

                # 2. When tucked into index knuckle, Tip(4) collapses near base of index (5)
                dist_tip_index = d3d(4, 5)
                dist_mcp_index = d3d(2, 5)
                not_tucked = dist_tip_index > (dist_mcp_index * 1.15)

                # 3. Tip must project away from wrist
                dist_tip_wrist = d3d(4, 0)
                dist_mcp_wrist = d3d(2, 0)
                wrist_clear = dist_tip_wrist > (dist_mcp_wrist * 1.20)

                return not_folded and not_tucked and wrist_clear

            finger_states = [
                is_thumb_extended(),
                is_finger_extended(8, 7, 6, 5),    # Index
                is_finger_extended(12, 11, 10, 9), # Middle
                is_finger_extended(16, 15, 14, 13),# Ring
                is_finger_extended(20, 19, 18, 17) # Pinky
            ]

            tip_joint_pairs = [(4, 3), (8, 7), (12, 11), (16, 15), (20, 19)]
            finger_names = ["THUMB", "INDEX", "MIDDLE", "RING", "PINKY"]
            hand_regions: List[FingertipRegion] = []

            if is_palm_facing:
                for f_idx, ((tip_idx, joint_idx), extended) in enumerate(zip(tip_joint_pairs, finger_states)):
                    if extended:
                        tx, ty = lms.landmark[tip_idx].x * w, lms.landmark[tip_idx].y * h
                        jx, jy = lms.landmark[joint_idx].x * w, lms.landmark[joint_idx].y * h
                        dist_joint = math.hypot(tx - jx, ty - jy)
                        r = int(max(14, min(95, dist_joint * 0.65)))

                        anchors = [
                            (tx, ty),
                            (tx * 0.60 + jx * 0.40, ty * 0.60 + jy * 0.40),
                            (tx * 0.25 + jx * 0.75, ty * 0.25 + jy * 0.75),
                        ]

                        for ax, ay in anchors:
                            px = int(np.clip(ax, 0, w - 1))
                            py = int(np.clip(ay, 0, h - 1))
                            bx = max(0, px - r)
                            by = max(0, py - r)
                            bw = min(w - bx, 2 * r)
                            bh = min(h - by, 2 * r)

                            hand_regions.append(
                                FingertipRegion(
                                    center=(px, py),
                                    radius=r,
                                    bbox=(bx, by, bw, bh),
                                    confidence=0.96,
                                    frame_index=frame_index,
                                    finger_index=f_idx,
                                    hand_index=h_idx,
                                )
                            )

            regions.extend(hand_regions)
            hand_records.append({
                "landmarks": lms,
                "palm_center": (palm_x, palm_y),
                "palm_radius": palm_r,
                "palmar_nz": palmar_nz,
                "hand_scale": hand_scale,
                "hand_label": hand_label,
                "is_palm_facing": is_palm_facing,
                "finger_states": finger_states,
                "finger_names": finger_names,
            })

        return regions, hand_records

    def close(self) -> None:
        if hasattr(self, "hands") and self.hands:
            self.hands.close()