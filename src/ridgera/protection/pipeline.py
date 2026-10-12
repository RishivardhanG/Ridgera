"""Protection pipeline applying privacy transformations to detected fingertip regions."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.region_mask import RegionMaskGenerator
from ridgera.protection.scrambler import RidgeScrambler
from ridgera.protection.types import ProtectionResult


class ProtectionPipeline:
    """Coordinates mask generation and ridge-scrambling transformations."""

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize the protection pipeline with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()
        self.scrambler = RidgeScrambler(self.config)
        self.mask_generator = RegionMaskGenerator(self.config)

    def protect(
        self,
        frame: np.ndarray,
        regions: List[FingertipRegion],
        strategy: Optional[str] = None,
    ) -> Tuple[np.ndarray, ProtectionResult]:
        """Apply ridge scrambling to the specified fingertip regions in an image frame.

        Args:
            frame: Input image array of shape (H, W, C) or (H, W).
            regions: List of FingertipRegion instances to scramble.
            strategy: Optional scrambling strategy override ("blur", "pixelate", "noise").

        Returns:
            Tuple of:
                - Protected frame array where only the masked fingertip regions are scrambled
                  and all pixels outside the regions are byte-identical to the input.
                - ProtectionResult summary object.
        """
        active_strategy = strategy or self.config.strategy

        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return frame, ProtectionResult(
                modified_regions_count=0,
                strategy_used=active_strategy,
                scrambled_regions=[],
            )

        # If no regions detected, return byte-identical copy immediately
        if not regions:
            return frame.copy(), ProtectionResult(
                modified_regions_count=0,
                strategy_used=active_strategy,
                scrambled_regions=[],
            )

        # 1. Generate spatial alpha mask covering detected fingertips
        alpha = self.mask_generator.generate_mask(frame.shape, regions)

        # 2. Produce scrambled transformation
        scrambled = self.scrambler.scramble(frame, strategy=active_strategy, regions=regions)

        # 3. Alpha-blend scrambled pixels into the frame strictly inside the mask
        output = frame.copy()
        active = alpha > 0.0

        if np.any(active):
            if len(frame.shape) == 3:
                alpha_weights = alpha[active, np.newaxis]
                orig_vals = frame[active].astype(np.float32)
                scram_vals = scrambled[active].astype(np.float32)
                blended = (1.0 - alpha_weights) * orig_vals + alpha_weights * scram_vals
                output[active] = np.clip(np.round(blended), 0, 255).astype(np.uint8)
            else:
                alpha_weights = alpha[active]
                orig_vals = frame[active].astype(np.float32)
                scram_vals = scrambled[active].astype(np.float32)
                blended = (1.0 - alpha_weights) * orig_vals + alpha_weights * scram_vals
                output[active] = np.clip(np.round(blended), 0, 255).astype(np.uint8)

        result = ProtectionResult(
            modified_regions_count=len(regions),
            strategy_used=active_strategy,
            scrambled_regions=list(regions),
        )

        return output, result
