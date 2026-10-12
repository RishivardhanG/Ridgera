"""Fingertip localization from hand geometry and convex hull analysis."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection.types import FingertipRegion, HandContour


def compute_angle(pt1: Tuple[float, float], vertex: Tuple[float, float], pt2: Tuple[float, float]) -> float:
    """Calculate the interior angle at vertex formed by vectors (pt1 - vertex) and (pt2 - vertex) in degrees.

    Args:
        pt1: First endpoint (x, y).
        vertex: Vertex point (x, y) where angle is computed.
        pt2: Second endpoint (x, y).

    Returns:
        Angle in degrees in the range [0.0, 180.0].
    """
    v1 = np.array([pt1[0] - vertex[0], pt1[1] - vertex[1]], dtype=np.float32)
    v2 = np.array([pt2[0] - vertex[0], pt2[1] - vertex[1]], dtype=np.float32)
    norm1 = float(np.linalg.norm(v1))
    norm2 = float(np.linalg.norm(v2))
    if norm1 < 1e-4 or norm2 < 1e-4:
        return 180.0
    cosine = np.dot(v1, v2) / (norm1 * norm2)
    cosine = float(np.clip(cosine, -1.0, 1.0))
    return float(np.degrees(np.arccos(cosine)))


class FingertipLocator:
    """Locates fingertip regions from hand contours using geometric features and convexity analysis."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the fingertip locator.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def locate_fingertips(
        self,
        hand: HandContour,
        frame_shape: Tuple[int, int],
        frame_index: int = 0,
    ) -> List[FingertipRegion]:
        """Estimate fingertip coordinates and regions for a given hand contour.

        Args:
            hand: Extracted HandContour with geometry and hull features.
            frame_shape: Height and width of the source frame (H, W).
            frame_index: Index of the current frame (0 for still image).

        Returns:
            List of FingertipRegion objects representing localized fingertips.
        """
        if hand is None or hand.contour is None or len(hand.contour) < 4:
            return []

        h, w = frame_shape
        palm_center = hand.palm_center
        palm_radius = max(5.0, hand.palm_radius)

        contour_pts = hand.contour.reshape(-1, 2)
        n_contour = len(contour_pts)

        border_margin = 5
        candidates: List[Tuple[Tuple[int, int], float]] = []

        # 1. Inspect convex hull vertices extending outward from palm
        if hand.hull is not None and len(hand.hull) >= 3:
            hull_pts = hand.hull.reshape(-1, 2)
            for pt in hull_pts:
                pt_tuple = (int(pt[0]), int(pt[1]))
                # Ignore points touching image boundaries (wrist/arm frame truncation)
                if (
                    pt_tuple[0] <= border_margin
                    or pt_tuple[0] >= w - border_margin
                    or pt_tuple[1] <= border_margin
                    or pt_tuple[1] >= h - border_margin
                ):
                    continue

                dist = float(np.hypot(pt_tuple[0] - palm_center[0], pt_tuple[1] - palm_center[1]))
                if dist > 1.15 * palm_radius:
                    candidates.append((pt_tuple, dist))

        # 2. Inspect defect endpoints (peaks on either side of finger web valleys)
        if hand.defects is not None and len(hand.defects) > 0:
            defects_mat = hand.defects.reshape(-1, 4)
            for row in defects_mat:
                s_idx, e_idx, f_idx, depth_fixed = row
                depth = depth_fixed / 256.0
                if depth < self.config.min_defect_depth:
                    continue

                start_pt = (int(contour_pts[s_idx][0]), int(contour_pts[s_idx][1]))
                end_pt = (int(contour_pts[e_idx][0]), int(contour_pts[e_idx][1]))

                for pt in (start_pt, end_pt):
                    if (
                        pt[0] <= border_margin
                        or pt[0] >= w - border_margin
                        or pt[1] <= border_margin
                        or pt[1] >= h - border_margin
                    ):
                        continue

                    dist = float(np.hypot(pt[0] - palm_center[0], pt[1] - palm_center[1]))
                    if dist > 1.15 * palm_radius:
                        candidates.append((pt, dist))

        if not candidates:
            return []

        # 3. Cluster nearby candidate points to identify unique finger peaks
        # Sort candidates by radial distance from palm center descending
        candidates.sort(key=lambda c: c[1], reverse=True)
        # Cluster distance scales adaptively with hand size (palm radius)
        cluster_dist = max(self.config.cluster_distance, palm_radius * 0.25)

        clustered: List[Tuple[Tuple[int, int], float]] = []
        for pt, dist in candidates:
            if not any(np.hypot(pt[0] - c_pt[0], pt[1] - c_pt[1]) < cluster_dist for c_pt, _ in clustered):
                clustered.append((pt, dist))

        # 4. Verify candidate shape using macro-contour angle
        step = max(5, int(palm_radius * 0.25))
        verified_candidates: List[Tuple[Tuple[int, int], float, float]] = []

        for pt, dist in clustered:
            dists_to_c = np.hypot(contour_pts[:, 0] - pt[0], contour_pts[:, 1] - pt[1])
            idx = int(np.argmin(dists_to_c))

            prev_pt = (int(contour_pts[(idx - step) % n_contour][0]), int(contour_pts[(idx - step) % n_contour][1]))
            next_pt = (int(contour_pts[(idx + step) % n_contour][0]), int(contour_pts[(idx + step) % n_contour][1]))

            angle = compute_angle(prev_pt, pt, next_pt)

            # Accept if acute/right angle peak or highly extended finger
            if angle < 105.0 or dist > 1.40 * palm_radius:
                verified_candidates.append((pt, dist, angle))

        # Limit to configured maximum fingertips per hand
        selected = verified_candidates[: self.config.max_fingertips]

        # 5. Build FingertipRegion instances
        max_radius = max(45, int(palm_radius * 0.45))
        estimated_radius = int(np.clip(palm_radius * 0.28, 12, max_radius))
        regions: List[FingertipRegion] = []

        for pt, dist, angle in selected:
            dist_ratio = dist / palm_radius
            base_conf = 0.70
            extension_boost = min(0.18, max(0.0, (dist_ratio - 1.15) * 0.15))
            sharpness_boost = min(0.10, max(0.0, (105.0 - angle) / 105.0 * 0.10))
            confidence = float(np.clip(base_conf + extension_boost + sharpness_boost, 0.10, 0.98))

            r = estimated_radius
            bx = max(0, pt[0] - r)
            by = max(0, pt[1] - r)
            bw = min(w - bx, 2 * r)
            bh = min(h - by, 2 * r)

            region = FingertipRegion(
                center=pt,
                radius=r,
                bbox=(bx, by, bw, bh),
                confidence=round(confidence, 3),
                frame_index=frame_index,
            )
            regions.append(region)

        return regions
