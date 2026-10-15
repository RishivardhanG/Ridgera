"""Ridgera detection module exports."""

from ridgera.detection.fingertip_locator import FingertipLocator
from ridgera.detection.hand_detector import HandDetector
from ridgera.detection.skin_segmentor import SkinSegmentor
from ridgera.detection.types import FingertipRegion, HandContour
from ridgera.detection.yolo_detector import YOLOStandaloneDetector

try:
    from ridgera.detection.mediapipe_detector import HAS_MEDIAPIPE, MediaPipeDetector
except ImportError:
    HAS_MEDIAPIPE = False
    MediaPipeDetector = None

__all__ = [
    "FingertipLocator",
    "FingertipRegion",
    "HAS_MEDIAPIPE",
    "HandContour",
    "HandDetector",
    "MediaPipeDetector",
    "SkinSegmentor",
    "YOLOStandaloneDetector",
]