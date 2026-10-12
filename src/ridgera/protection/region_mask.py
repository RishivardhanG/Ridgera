"""Fingertip region mask generation and boundary feathering."""

from typing import List, Optional, Tuple
import cv2
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion


class RegionMaskGenerator:
    """Generates per-fingertip spatial masks with smooth boundary blending."""

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize mask generator with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()

    def generate_mask(
        self,
        frame_shape: Tuple[int, int],
        regions: List[FingertipRegion],
    ) -> np.ndarray:
        """Generate a 2D float32 alpha mask covering detected fingertip regions.

        Args:
            frame_shape: (H, W) or (H, W, C) of the target image frame.
            regions: List of localized FingertipRegion instances.

        Returns:
            Float32 array of shape (H, W) with values in [0.0, 1.0], where 1.0
            indicates full scrambling effect, 0.0 indicates untouched original pixel,
            and intermediate values provide feathered boundary blending.
        """
        h, w = frame_shape[:2]
        if h == 0 or w == 0 or not regions:
            return np.zeros((h, w), dtype=np.float32)

        # Draw discrete region masks on uint8 canvas
        binary_mask = np.zeros((h, w), dtype=np.uint8)
        padding = max(0.5, self.config.region_padding)

        for region in regions:
            cx, cy = region.center
            # Clamp center to frame bounds
            cx = max(0, min(w - 1, cx))
            cy = max(0, min(h - 1, cy))
            r = max(4, int(round(region.radius * padding)))
            cv2.circle(binary_mask, (cx, cy), r, 255, -1)

        # Apply boundary feathering if configured
        feather_r = max(0, self.config.feather_radius)
        if feather_r > 0:
            k = 2 * feather_r + 1
            float_mask = binary_mask.astype(np.float32) / 255.0
            feathered = cv2.GaussianBlur(float_mask, (k, k), 0)
            # Clip numerical noise and clamp to [0.0, 1.0]
            feathered[feathered < 0.005] = 0.0
            return np.clip(feathered, 0.0, 1.0)
        else:
            return (binary_mask > 0).astype(np.float32)
