"""Ridgera detection module exports."""

from ridgera.detection.fingertip_locator import FingertipLocator
from ridgera.detection.hand_detector import HandDetector
from ridgera.detection.skin_segmentor import SkinSegmentor
from ridgera.detection.types import FingertipRegion, HandContour

try:
    from ridgera.detection.mediapipe_detector import HAS_MEDIAPIPE, MediaPipeDetector
except (ImportError, RuntimeError):
    HAS_MEDIAPIPE = False
    MediaPipeDetector = None

try:
    from ridgera.detection.yolo_detector import YOLOStandaloneDetector
    HAS_YOLO = True
except (ImportError, RuntimeError):
    HAS_YOLO = False
    YOLOStandaloneDetector = None

__all__ = [
    "FingertipLocator",
    "FingertipRegion",
    "HAS_MEDIAPIPE",
    "HAS_YOLO",
    "HandContour",
    "HandDetector",
    "MediaPipeDetector",
    "SkinSegmentor",
    "YOLOStandaloneDetector",
]

class FingertipDetector:
    """Unified detector coordinating skin segmentation, hand detection, and fingertip localization."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize detector components with configuration.

        Args:
            config: Detection configuration. Uses defaults if None.
        """
        self.config = config or DetectionConfig()
        self.skin_segmentor = SkinSegmentor(self.config)
        self.hand_detector = HandDetector(self.config)
        self.fingertip_locator = FingertipLocator(self.config)

    def detect(self, frame: np.ndarray, frame_index: int = 0) -> List[FingertipRegion]:
        """Detect visible fingertips in an image or video frame.

        Args:
            frame: Input BGR image array of shape (H, W, 3).
            frame_index: Index of the current video frame, or 0 for still images.

        Returns:
            List of FingertipRegion objects found across all detected hands (0 to 10).
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return []

        if len(frame.shape) < 2 or frame.shape[0] == 0 or frame.shape[1] == 0:
            return []

        # 1. Segment skin regions
        skin_mask = self.skin_segmentor.segment_skin(frame)
        if skin_mask.size == 0 or cv2_count_nonzero(skin_mask) == 0:
            return []

        # 2. Extract hand contours and geometry
        hands = self.hand_detector.detect_hands(skin_mask)
        if not hands:
            return []

        # 3. Locate fingertips for each detected hand
        all_regions: List[FingertipRegion] = []
        frame_shape = (frame.shape[0], frame.shape[1])

        for h_idx, hand in enumerate(hands):
            regions = self.fingertip_locator.locate_fingertips(
                hand=hand,
                frame_shape=frame_shape,
                frame_index=frame_index,
            )
            for f_idx, r in enumerate(regions):
                r.hand_index = h_idx
                r.finger_index = f_idx
            all_regions.extend(regions)

        return all_regions

    def detect_with_hands(
        self, frame: np.ndarray, frame_index: int = 0
    ) -> Tuple[List[FingertipRegion], List[HandContour]]:
        """Detect visible fingertips along with extracted hand contours for structural visualization.

        Args:
            frame: Input BGR image array.
            frame_index: Index of current frame.

        Returns:
            Tuple of (List[FingertipRegion], List[HandContour]).
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return [], []

        if len(frame.shape) < 2 or frame.shape[0] == 0 or frame.shape[1] == 0:
            return [], []

        skin_mask = self.skin_segmentor.segment_skin(frame)
        if skin_mask.size == 0 or cv2_count_nonzero(skin_mask) == 0:
            return [], []

        hands = self.hand_detector.detect_hands(skin_mask)
        if not hands:
            return [], []

        all_regions: List[FingertipRegion] = []
        frame_shape = (frame.shape[0], frame.shape[1])

        for h_idx, hand in enumerate(hands):
            regions = self.fingertip_locator.locate_fingertips(
                hand=hand,
                frame_shape=frame_shape,
                frame_index=frame_index,
            )
            for f_idx, r in enumerate(regions):
                r.hand_index = h_idx
                r.finger_index = f_idx
            all_regions.extend(regions)

        return all_regions, hands


def cv2_count_nonzero(arr: np.ndarray) -> int:
    """Safely count non-zero elements in a numpy array."""
    import cv2
    return int(cv2.countNonZero(arr)) if len(arr.shape) == 2 else int(np.count_nonzero(arr))


def detect_fingertips(
    frame: np.ndarray,
    config: Optional[DetectionConfig] = None,
    frame_index: int = 0,
) -> List[FingertipRegion]:
    """Convenience function to detect fingertips on a single frame.

    Args:
        frame: BGR image array.
        config: Optional detection configuration.
        frame_index: Optional frame index.

    Returns:
        List of detected FingertipRegion instances.
    """
    detector = FingertipDetector(config)
    return detector.detect(frame, frame_index=frame_index)


try:
    from ridgera.detection.mediapipe_detector import HAS_MEDIAPIPE, MediaPipeDetector
except ImportError:
    HAS_MEDIAPIPE = False
    MediaPipeDetector = None


__all__ = [
    "FingertipDetector",
    "FingertipLocator",
    "FingertipRegion",
    "HAS_MEDIAPIPE",
    "HandContour",
    "HandDetector",
    "MediaPipeDetector",
    "SkinSegmentor",
    "detect_fingertips",
]
