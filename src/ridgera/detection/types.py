"""Data structures for detection results."""

from dataclasses import dataclass
from typing import Tuple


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
