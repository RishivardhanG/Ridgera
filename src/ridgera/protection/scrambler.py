"""Ridge-scrambling transformations for obscuring fingerprint biometric details."""

from typing import Any, Optional, Sequence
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

    def scramble(
        self,
        frame: np.ndarray,
        strategy: Optional[str] = None,
        regions: Optional[Sequence[Any]] = None,
    ) -> np.ndarray:
        """Apply the selected scrambling strategy to an image.

        Args:
            frame: Input BGR image array.
            strategy: Optional override strategy ("blur", "pixelate", "noise", or "disrupt").
                      Defaults to self.config.strategy if None.
            regions: Optional list of FingertipRegion instances to localize micro-disruption
                     strictly inside the inner fingerprint core cushion with 0.0 boundary warp.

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
            return self._apply_disrupt(frame, regions=regions)
        else:
            raise ValueError(
                f"Unsupported scrambling strategy '{selected_strategy}'. "
                f"Must be one of: {list(self.SUPPORTED_STRATEGIES)}"
            )

    def _apply_disrupt(
        self, frame: np.ndarray, regions: Optional[Sequence[Any]] = None
    ) -> np.ndarray:
        """Adversarially disrupt fingerprint ridge continuity without visible blur.

        When fingertip regions are provided, micro-displacements are strictly confined
        to the inner central 65% core cushion of the finger pad, with a smooth quartic
        envelope ensuring exactly 0.000 displacement at the fingertip perimeter and
        outer background silhouette.
        """
        h, w = frame.shape[:2]
        if h < 2 or w < 2:
            return frame

        intensity = getattr(self.config, "disrupt_intensity", 0.85)
        frequency = getattr(self.config, "disrupt_frequency", 0.24)
        ridge_amp = getattr(self.config, "disrupt_ridge_amp", 0.0)

        if regions:
            dx = np.zeros((h, w), dtype=np.float32)
            dy = np.zeros((h, w), dtype=np.float32)

            for region in regions:
                if hasattr(region, "center"):
                    cx, cy = region.center
                elif hasattr(region, "center_x"):
                    cx, cy = region.center_x, region.center_y
                elif isinstance(region, (tuple, list)) and len(region) >= 2:
                    cx, cy = region[0], region[1]
                else:
                    continue

                r = getattr(region, "radius", 15)
                # Confine micro-shifts to the inner 72% core cushion of the fingerprint
                r_core = max(2.0, float(r) * 0.72)

                x0 = max(0, int(np.floor(cx - r_core)))
                x1 = min(w, int(np.ceil(cx + r_core + 1)))
                y0 = max(0, int(np.floor(cy - r_core)))
                y1 = min(h, int(np.ceil(cy + r_core + 1)))

                if x1 <= x0 or y1 <= y0:
                    continue

                yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
                dist_sq = (xx - cx) ** 2 + (yy - cy) ** 2
                mask_core = dist_sq < (r_core**2)

                if np.any(mask_core):
                    d_ratio = np.sqrt(dist_sq[mask_core]) / r_core
                    # Smooth quartic C1-continuous envelope: 1.0 at center, 0.0 at r_core with zero slope
                    weight = (1.0 - d_ratio**2) ** 2

                    sx = weight * intensity * (
                        0.75 * np.sin(2 * np.pi * frequency * yy[mask_core] + 0.35)
                        + 0.25 * np.cos(2 * np.pi * frequency * 1.5 * xx[mask_core] + 0.65)
                    )
                    sy = weight * intensity * (
                        0.70 * np.cos(2 * np.pi * frequency * xx[mask_core] + 0.65)
                        + 0.30 * np.sin(2 * np.pi * frequency * 1.5 * yy[mask_core] + 0.35)
                    )

                    y_idx = yy[mask_core].astype(int)
                    x_idx = xx[mask_core].astype(int)
                    dx[y_idx, x_idx] += sx.astype(np.float32)
                    dy[y_idx, x_idx] += sy.astype(np.float32)

            y_grid, x_grid = np.mgrid[0:h, 0:w].astype(np.float32)
            map_x = np.clip(x_grid + dx, 0, w - 1).astype(np.float32)
            map_y = np.clip(y_grid + dy, 0, h - 1).astype(np.float32)

            warped = cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

            # Mathematically guarantee 100% byte-identical precision at the finger silhouette boundary
            zero_mask = (dx == 0) & (dy == 0)
            warped[zero_mask] = frame[zero_mask]

            if ridge_amp > 0.0:
                angle = 0.785398
                u = x_grid * np.cos(angle) + y_grid * np.sin(angle)
                v = -x_grid * np.sin(angle) + y_grid * np.cos(angle)
                micro_ridges = ridge_amp * (
                    np.sin(2 * np.pi * frequency * 1.2 * u)
                    * np.cos(2 * np.pi * frequency * 0.6 * v)
                )
                active_core = ~zero_mask
                if len(frame.shape) == 3:
                    warped[active_core] = np.clip(
                        warped[active_core].astype(np.float32)
                        + micro_ridges[active_core, np.newaxis],
                        0,
                        255,
                    ).astype(np.uint8)
                else:
                    warped[active_core] = np.clip(
                        warped[active_core].astype(np.float32) + micro_ridges[active_core],
                        0,
                        255,
                    ).astype(np.uint8)

            return warped
        else:
            y, x = np.mgrid[0:h, 0:w].astype(np.float32)
            dx = (
                intensity
                * (
                    0.75 * np.sin(2 * np.pi * frequency * y + 0.35)
                    + 0.25 * np.cos(2 * np.pi * frequency * 1.5 * x + 0.65)
                )
            ).astype(np.float32)
            dy = (
                intensity
                * (
                    0.70 * np.cos(2 * np.pi * frequency * x + 0.65)
                    + 0.30 * np.sin(2 * np.pi * frequency * 1.5 * y + 0.35)
                )
            ).astype(np.float32)

            map_x = np.clip(x + dx, 0, w - 1).astype(np.float32)
            map_y = np.clip(y + dy, 0, h - 1).astype(np.float32)

            warped = cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

            if ridge_amp > 0.0:
                angle = 0.785398
                u = x * np.cos(angle) + y * np.sin(angle)
                v = -x * np.sin(angle) + y * np.cos(angle)
                micro_ridges = ridge_amp * (
                    np.sin(2 * np.pi * frequency * 1.2 * u)
                    * np.cos(2 * np.pi * frequency * 0.6 * v)
                )
                if len(frame.shape) == 3:
                    return np.clip(
                        warped.astype(np.float32) + micro_ridges[:, :, np.newaxis], 0, 255
                    ).astype(np.uint8)
                else:
                    return np.clip(warped.astype(np.float32) + micro_ridges, 0, 255).astype(
                        np.uint8
                    )

            return warped

    def _apply_blur(self, frame: np.ndarray) -> np.ndarray:
        """Obscure fine ridge details via Gaussian smoothing."""
        k = max(3, self.config.blur_kernel_size)
        if k % 2 == 0:
            k += 1
        sigma = float(getattr(self.config, "blur_sigma", 0.0))
        return cv2.GaussianBlur(frame, (k, k), sigma)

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
