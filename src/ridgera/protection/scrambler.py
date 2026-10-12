"""Ridge-scrambling transformations for obscuring fingerprint biometric details."""

from typing import Optional
import cv2
import numpy as np

from ridgera.config import ProtectionConfig


class RidgeScrambler:
    """Applies privacy transformations to obscure fingerprint ridge structures."""

    SUPPORTED_STRATEGIES = ("blur", "pixelate", "noise")

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        """Initialize scrambler with configuration.

        Args:
            config: Protection configuration settings.
        """
        self.config = config or ProtectionConfig()

    def scramble(self, frame: np.ndarray, strategy: Optional[str] = None) -> np.ndarray:
        """Apply the selected scrambling strategy to an image.

        Args:
            frame: Input BGR image array.
            strategy: Optional override strategy ("blur", "pixelate", or "noise").
                      Defaults to self.config.strategy if None.

        Returns:
            Scrambled image array with fingerprint ridge detail obscured.

        Raises:
            ValueError: If an unsupported strategy name is provided.
        """
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            return frame

        selected_strategy = (strategy or self.config.strategy).lower()

        if selected_strategy == "blur":
            return self._apply_blur(frame)
        elif selected_strategy == "pixelate":
            return self._apply_pixelate(frame)
        elif selected_strategy == "noise":
            return self._apply_noise(frame)
        else:
            raise ValueError(
                f"Unsupported scrambling strategy '{selected_strategy}'. "
                f"Must be one of: {list(self.SUPPORTED_STRATEGIES)}"
            )

    def _apply_blur(self, frame: np.ndarray) -> np.ndarray:
        """Obscure fine ridge details via Gaussian smoothing."""
        k = max(3, self.config.blur_kernel_size)
        if k % 2 == 0:
            k += 1
        return cv2.GaussianBlur(frame, (k, k), 0)

    def _apply_pixelate(self, frame: np.ndarray) -> np.ndarray:
        """Obscure ridge patterns via mosaic downsampling and nearest-neighbor upscaling."""
        h, w = frame.shape[:2]
        block_size = max(2, self.config.pixelate_block_size)
        small_w = max(1, w // block_size)
        small_h = max(1, h // block_size)

        downsampled = cv2.resize(frame, (small_w, small_h), interpolation=cv2.INTER_LINEAR)
        return cv2.resize(downsampled, (w, h), interpolation=cv2.INTER_NEAREST)

    def _apply_noise(self, frame: np.ndarray) -> np.ndarray:
        """Obscure ridge directionality via high-frequency Gaussian noise perturbation."""
        sigma = max(1.0, float(self.config.noise_intensity))
        noise = np.random.normal(0, sigma, frame.shape).astype(np.float32)
        noisy = frame.astype(np.float32) + noise
        return np.clip(noisy, 0, 255).astype(np.uint8)
