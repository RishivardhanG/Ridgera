"""Skin-color segmentation module using conventional OpenCV color-space thresholding."""

from typing import Optional
import cv2
import numpy as np

from ridgera.config import DetectionConfig


class SkinSegmentor:
    """Segments skin regions from images using HSV and YCrCb color spaces without AI models."""

    def __init__(self, config: Optional[DetectionConfig] = None) -> None:
        """Initialize the skin segmentor with configuration.

        Args:
            config: Detection configuration settings. If None, default settings are used.
        """
        self.config = config or DetectionConfig()

    def segment_skin(self, frame: np.ndarray) -> np.ndarray:
        """Generate a binary skin mask from an input image frame.

        Args:
            frame: Input BGR image array of shape (H, W, 3).

        Returns:
            Binary uint8 mask of shape (H, W) where 255 indicates skin pixels
            and 0 indicates background.
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return np.zeros((0, 0), dtype=np.uint8)

        # Handle grayscale or 4-channel frames gracefully
        if len(frame.shape) == 2:
            frame_bgr = cv2.cvtColor(frame, cv2.COLOR_GRAY2BGR)
            h, w = frame.shape
        elif len(frame.shape) == 3 and frame.shape[2] == 4:
            frame_bgr = cv2.cvtColor(frame, cv2.COLOR_BGRA2BGR)
            h, w = frame.shape[:2]
        elif len(frame.shape) == 3 and frame.shape[2] == 3:
            frame_bgr = frame
            h, w = frame.shape[:2]
        else:
            return np.zeros((frame.shape[0], frame.shape[1]), dtype=np.uint8)

        # Preprocessing: Gaussian blur to reduce high-frequency sensor noise
        k_blur = max(1, self.config.blur_kernel_size)
        if k_blur % 2 == 0:
            k_blur += 1
        blurred = cv2.GaussianBlur(frame_bgr, (k_blur, k_blur), 0)

        mode = self.config.color_space.lower()
        masks = []

        if mode in ("hsv", "hybrid"):
            hsv = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)
            lower_hsv = np.array(self.config.lower_hsv, dtype=np.uint8)
            upper_hsv = np.array(self.config.upper_hsv, dtype=np.uint8)
            mask_hsv = cv2.inRange(hsv, lower_hsv, upper_hsv)
            masks.append(("hsv", mask_hsv))

        if mode in ("ycrcb", "hybrid"):
            ycrcb = cv2.cvtColor(blurred, cv2.COLOR_BGR2YCrCb)
            lower_ycrcb = np.array(self.config.lower_ycrcb, dtype=np.uint8)
            upper_ycrcb = np.array(self.config.upper_ycrcb, dtype=np.uint8)
            mask_ycrcb = cv2.inRange(ycrcb, lower_ycrcb, upper_ycrcb)
            masks.append(("ycrcb", mask_ycrcb))

        # Combine color masks according to mode
        if mode == "hybrid" and len(masks) == 2:
            raw_mask = cv2.bitwise_and(masks[0][1], masks[1][1])
        elif len(masks) > 0:
            raw_mask = masks[0][1]
        else:
            raw_mask = np.zeros((h, w), dtype=np.uint8)

        # Morphological post-processing: open to remove isolated noise, close to fill holes
        k_morph = max(1, self.config.morph_kernel_size)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k_morph, k_morph))

        opened = cv2.morphologyEx(raw_mask, cv2.MORPH_OPEN, kernel, iterations=1)
        closed = cv2.morphologyEx(opened, cv2.MORPH_CLOSE, kernel, iterations=2)

        return closed
