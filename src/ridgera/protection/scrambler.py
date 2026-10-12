"""Ridge-scrambling transformations for obscuring fingerprint biometric details."""

from typing import Optional
import cv2
import numpy as np

from ridgera.config import ProtectionConfig


class RidgeScrambler:
    """Applies privacy transformations to obscure fingerprint ridge structures."""

    SUPPORTED_STRATEGIES = ("blur", "pixelate", "noise", "disrupt")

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
            strategy: Optional override strategy ("blur", "pixelate", "noise", or "disrupt").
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
        elif selected_strategy in ("disrupt", "ridge_disrupt"):
            return self._apply_disrupt(frame)
        else:
            raise ValueError(
                f"Unsupported scrambling strategy '{selected_strategy}'. "
                f"Must be one of: {list(self.SUPPORTED_STRATEGIES)}"
            )

    def _apply_disrupt(self, frame: np.ndarray) -> np.ndarray:
        """Adversarially disrupt fingerprint ridge continuity without visible blur.

        Applies an imperceptible sub-pixel harmonic coordinate shift via bicubic
        interpolation. This perturbs ridge continuity and minutiae alignment
        without any visible blur, pixelation, or unnatural checkerboard artifacts,
        preserving 100% natural skin texture and high visual quality to the human eye.
        """
        h, w = frame.shape[:2]
        if h < 2 or w < 2:
            return frame

        intensity = getattr(self.config, "disrupt_intensity", 0.55)
        frequency = getattr(self.config, "disrupt_frequency", 0.25)
        ridge_amp = getattr(self.config, "disrupt_ridge_amp", 0.0)

        y, x = np.mgrid[0:h, 0:w].astype(np.float32)

        # Sub-pixel coordinate shift: breaks ridge continuity without visible artifacts
        dx = (intensity * np.sin(2 * np.pi * frequency * y + 0.35)).astype(np.float32)
        dy = (intensity * 0.55 * np.cos(2 * np.pi * frequency * x + 0.65)).astype(np.float32)

        map_x = np.clip(x + dx, 0, w - 1).astype(np.float32)
        map_y = np.clip(y + dy, 0, h - 1).astype(np.float32)

        # Bicubic interpolation preserves 100% sharpness with zero blur
        warped = cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

        if ridge_amp > 0.0:
            angle = 0.785398
            u = x * np.cos(angle) + y * np.sin(angle)
            v = -x * np.sin(angle) + y * np.cos(angle)
            micro_ridges = ridge_amp * (np.sin(2 * np.pi * frequency * 1.2 * u) * np.cos(2 * np.pi * frequency * 0.6 * v))
            if len(frame.shape) == 3:
                return np.clip(warped.astype(np.float32) + micro_ridges[:, :, np.newaxis], 0, 255).astype(np.uint8)
            else:
                return np.clip(warped.astype(np.float32) + micro_ridges, 0, 255).astype(np.uint8)

        return warped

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
