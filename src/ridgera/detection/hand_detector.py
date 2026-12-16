"""Hand detection and contour feature extraction using OpenCV."""

from typing import List, Optional
import cv2
import numpy as np

from ridgera.config import DetectionConfig
from ridgera.detection.types import HandContour


class HandDetector:
    """Extracts candidate hand contours, convex hulls, convexity defects, and palm geometry."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the hand detector.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def detect_hands(self, skin_mask: np.ndarray) -> List[HandContour]:
        """Detect hand candidates from a binary skin mask.

        Args:
            skin_mask: Binary uint8 mask of shape (H, W).

        Returns:
            List of HandContour objects sorted by contour area descending.
        """
        if skin_mask is None or not isinstance(skin_mask, np.ndarray) or skin_mask.size == 0:
            return []

        contours, _ = cv2.findContours(skin_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            return []

        # Filter contours by minimum area threshold
        valid_contours = [c for c in contours if cv2.contourArea(c) >= self.config.min_contour_area]
        if not valid_contours:
            return []

        # Sort by area descending and select up to max_hands (None or <= 0 means unlimited)
        valid_contours.sort(key=cv2.contourArea, reverse=True)
        if self.config.max_hands is not None and self.config.max_hands > 0:
            selected_contours = valid_contours[: self.config.max_hands]
        else:
            selected_contours = valid_contours

        detected_hands: List[HandContour] = []
        h, w = skin_mask.shape[:2]

        for raw_contour in selected_contours:
            area = float(cv2.contourArea(raw_contour))

            # Light polygon approximation to eliminate minor edge jitter
            perimeter = cv2.arcLength(raw_contour, True)
            approx = cv2.approxPolyDP(raw_contour, 0.001 * perimeter, True)
            contour = approx if len(approx) >= 4 else raw_contour

            # Centroid calculation using spatial moments
            m = cv2.moments(contour)
            if m["m00"] > 0:
                centroid = (int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"]))
            else:
                bx, by, bw, bh = cv2.boundingRect(contour)
                centroid = (bx + bw // 2, by + bh // 2)

            bbox = cv2.boundingRect(contour)

            # Convex hull points and indices
            hull = cv2.convexHull(contour, returnPoints=True)
            hull_indices = cv2.convexHull(contour, returnPoints=False)

            # Convexity defects calculation
            defects: Optional[np.ndarray] = None
            if len(contour) >= 4 and len(hull_indices) >= 3:
                try:
                    defects = cv2.convexityDefects(contour, hull_indices)
                except cv2.error:
                    defects = None

            # Palm center and radius estimation using Euclidean Distance Transform (Maximum Inscribed Circle)
            hand_mask = np.zeros((h, w), dtype=np.uint8)
            cv2.drawContours(hand_mask, [contour], -1, 255, -1)
            dist_map = cv2.distanceTransform(hand_mask, cv2.DIST_L2, 5)
            _, max_val, _, max_loc = cv2.minMaxLoc(dist_map)

            if max_val > 5.0:
                palm_center = (int(max_loc[0]), int(max_loc[1]))
                palm_radius = float(max_val)
            else:
                palm_center = centroid
                palm_radius = float(np.sqrt(area / np.pi) * 0.4)

            hand = HandContour(
                contour=contour,
                hull=hull,
                hull_indices=hull_indices,
                defects=defects,
                centroid=centroid,
                bbox=(int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])),
                area=area,
                palm_center=palm_center,
                palm_radius=palm_radius,
            )
            detected_hands.append(hand)

        return detected_hands
