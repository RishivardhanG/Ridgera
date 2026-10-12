"""Data structures for detection results and intermediate representations."""

from dataclasses import dataclass
from typing import Optional, Tuple
import numpy as np


@dataclass
class FingertipRegion:
    """Represents a localized fingertip candidate region in a video or image frame."""

    # Center coordinates (x, y) in pixel space
    center: Tuple[int, int]

    # Radius of estimated fingertip region in pixels
    radius: int

    # Bounding box (x, y, width, height)
    bbox: Tuple[int, int, int, int]

    # Confidence score [0.0, 1.0]
    confidence: float

    # Frame index (0 for still image)
    frame_index: int = 0

    # Finger index (0-4 for thumb to pinky, or detection candidate order)
    finger_index: int = 0

    # Hand index (0 for first hand, 1 for second hand)
    hand_index: int = 0


@dataclass
class HandContour:
    """Represents an extracted hand contour and associated geometric features."""

    # Raw contour points shape (N, 1, 2)
    contour: np.ndarray

    # Convex hull points shape (M, 1, 2)
    hull: np.ndarray

    # Indices of convex hull points in the contour shape (M, 1)
    hull_indices: np.ndarray

    # Convexity defects array shape (D, 1, 4) or None if no defects
    defects: Optional[np.ndarray]

    # Hand contour centroid (cx, cy)
    centroid: Tuple[int, int]

    # Bounding box (x, y, w, h)
    bbox: Tuple[int, int, int, int]

    # Contour area in square pixels
    area: float

    # Estimated palm center (px, py)
    palm_center: Tuple[int, int]

    # Estimated palm radius in pixels (maximum inscribed circle radius)
    palm_radius: float
