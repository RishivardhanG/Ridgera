"""Configuration classes and default settings for Ridgera."""

from dataclasses import dataclass, field
from typing import Optional, Tuple


@dataclass
class DetectionConfig:
    """Configuration for conventional OpenCV skin and hand detection."""

    # HSV lower and upper bounds for skin-color segmentation
    lower_hsv: Tuple[int, int, int] = (0, 30, 60)
    upper_hsv: Tuple[int, int, int] = (25, 200, 255)

    # YCrCb lower and upper bounds for skin-color segmentation
    lower_ycrcb: Tuple[int, int, int] = (0, 133, 77)
    upper_ycrcb: Tuple[int, int, int] = (255, 173, 127)

    # Color space segmentation strategy: "hsv", "ycrcb", or "hybrid"
    color_space: str = "hybrid"

    # Blur kernel size (odd integer >= 1)
    blur_kernel_size: int = 5

    # Morphological kernel size for noise reduction and hole closing
    morph_kernel_size: int = 5

    # Minimum contour area in pixels to be considered a hand
    min_contour_area: float = 5000.0

    # Maximum number of hands to detect per frame (None or <= 0 for unlimited)
    max_hands: Optional[int] = None

    # Maximum fingertips to track per hand (typically 5)
    max_fingertips: int = 5

    # Minimum convexity defect depth in pixels to consider as finger web space
    min_defect_depth: float = 12.0

    # Clustering distance threshold in pixels to merge nearby hull vertices
    cluster_distance: float = 25.0


@dataclass
class ProtectionConfig:
    """Configuration for fingertip ridge scrambling."""

    # Scrambling strategy: "blur", "pixelate", "noise", "disrupt", "smooth"
    strategy: str = "blur"

    # Radius multiplier for expanding the affected fingertip region
    region_padding: float = 1.2

    # Blending feather radius in pixels (0 for hard edge)
    feather_radius: int = 8

    # Gaussian blur kernel size (odd integer >= 3)
    blur_kernel_size: int = 35

    # Gaussian blur standard deviation sigma (0.0 for auto)
    blur_sigma: float = 8.5

    # Pixelation downsampling block size in pixels
    pixelate_block_size: int = 12

    # Noise perturbation standard deviation intensity
    noise_intensity: float = 40.0

    # Adversarial ridge disruption sub-pixel micro-displacement intensity in pixels
    # Calibrated to 0.85 px to visibly disturb and fracture fingerprint ridge whorls
    # while zero-boundary isolation keeps fingertip silhouettes 100% crisp and unwarped
    disrupt_intensity: float = 0.85

    # Ridge disruption spatial wave frequency in cycles/pixel
    disrupt_frequency: float = 0.24

    # Additive micro-ridge amplitude (0.0 keeps pure sub-pixel phase shifts with zero grid lines)
    disrupt_ridge_amp: float = 0.0

    # Natural dermal smoothing micro-pore grain standard deviation (in Lab L* units)
    smooth_grain_sigma: float = 1.6

    # Skin color distance threshold (Lab delta) for edge-aware smoothing mask
    smooth_skin_threshold: float = 34.0


@dataclass
class AppConfig:
    """Root configuration for Ridgera."""

    detection: DetectionConfig = field(default_factory=DetectionConfig)
    protection: ProtectionConfig = field(default_factory=ProtectionConfig)
    verbose: bool = False
