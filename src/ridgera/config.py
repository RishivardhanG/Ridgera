"""Configuration classes and default settings for Ridgera."""

from dataclasses import dataclass, field
from typing import Tuple


@dataclass
class DetectionConfig:
    """Configuration for conventional OpenCV skin and hand detection."""

    # HSV lower and upper bounds for skin-color segmentation
    lower_hsv: Tuple[int, int, int] = (0, 30, 60)
    upper_hsv: Tuple[int, int, int] = (20, 150, 255)

    # Minimum contour area to be considered a hand
    min_contour_area: float = 5000.0

    # Maximum fingertips to track per hand
    max_fingertips: int = 5


@dataclass
class ProtectionConfig:
    """Configuration for fingertip ridge scrambling."""

    # Scrambling strategy: "blur", "pixelate", "noise"
    strategy: str = "blur"

    # Radius multiplier for expanding the affected fingertip region
    region_padding: float = 1.2

    # Blending feather radius in pixels
    feather_radius: int = 5


@dataclass
class AppConfig:
    """Root configuration for Ridgera."""

    detection: DetectionConfig = field(default_factory=DetectionConfig)
    protection: ProtectionConfig = field(default_factory=ProtectionConfig)
    verbose: bool = False

