"""Protection module applying ridge scrambling to detected fingertip regions."""

from typing import List, Optional, Tuple
import numpy as np

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.pipeline import ProtectionPipeline
from ridgera.protection.region_mask import RegionMaskGenerator
from ridgera.protection.scrambler import RidgeScrambler
from ridgera.protection.types import ProtectionResult


def protect_frame(
    frame: np.ndarray,
    regions: List[FingertipRegion],
    config: Optional[ProtectionConfig] = None,
    strategy: Optional[str] = None,
) -> Tuple[np.ndarray, ProtectionResult]:
    """Convenience function to apply ridge scrambling to an image frame.

    Args:
        frame: Input image array.
        regions: List of detected FingertipRegion instances.
        config: Optional protection configuration.
        strategy: Optional strategy override ("blur", "pixelate", "noise").

    Returns:
        Tuple of (protected_frame, ProtectionResult).
    """
    pipeline = ProtectionPipeline(config)
    return pipeline.protect(frame, regions, strategy=strategy)


__all__ = [
    "ProtectionPipeline",
    "ProtectionResult",
    "RegionMaskGenerator",
    "RidgeScrambler",
    "protect_frame",
]
