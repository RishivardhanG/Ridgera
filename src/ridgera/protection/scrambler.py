"""Ridge-scrambling transformations for obscuring fingerprint biometric details."""

from typing import Any, Optional, Sequence
import cv2
import numpy as np

from ridgera.config import ProtectionConfig


class RidgeScrambler:
    """Applies privacy transformations to obscure fingerprint ridge structures."""

    SUPPORTED_STRATEGIES = ("blur", "pixelate", "noise", "disrupt", "smooth", "synthetic")

    def __init__(self, config: Optional[ProtectionConfig] = None) -> None:
        self.config = config or ProtectionConfig()
        self._replacer = None

    def _get_replacer(self):
        if self._replacer is None:
            try:
                from ridgera.protection.ai.ridge_replacer import SyntheticRidgeReplacer
                self._replacer = SyntheticRidgeReplacer()
            except (ImportError, RuntimeError, FileNotFoundError) as e:
                raise RuntimeError(
                    f"AI Ridge Replacement requires onnxruntime/torch and weights: {e}"
                )
        return self._replacer

    def scramble(
        self,
        frame: np.ndarray,
        strategy: Optional[str] = None,
        regions: Optional[Sequence[Any]] = None,
    ) -> np.ndarray:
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
        elif selected_strategy in ("smooth", "natural_smooth", "dermal_smooth"):
            return self._apply_smooth(frame, regions=regions)
        elif selected_strategy in ("synthetic", "ai", "replace"):
            return self._apply_synthetic(frame, regions=regions)
        else:
            raise ValueError(
                f"Unsupported scrambling strategy '{selected_strategy}'. "
                f"Must be one of: {list(self.SUPPORTED_STRATEGIES)}"
            )

    def _apply_synthetic(self, frame: np.ndarray, regions: Optional[Sequence[Any]] = None) -> np.ndarray:
        if not regions:
            return frame

        replacer = self._get_replacer()
        output = frame.copy()
        h, w = frame.shape[:2]

        for r in regions:
            cx, cy = getattr(r, "center", (0, 0))
            radius = getattr(r, "radius", 25)

            x1 = max(0, cx - radius)
            y1 = max(0, cy - radius)
            x2 = min(w, cx + radius)
            y2 = min(h, cy + radius)

            if x2 <= x1 or y2 <= y1:
                continue

            crop = frame[y1:y2, x1:x2]
            synth_crop = replacer.replace_crop(crop)

            yy, xx = np.ogrid[y1:y2, x1:x2]
            dists = np.hypot(xx - cx, yy - cy)
            mask = dists <= radius
            output[y1:y2, x1:x2][mask] = synth_crop[mask]

        return output

    def _apply_disrupt(
        self, frame: np.ndarray, regions: Optional[Sequence[Any]] = None
    ) -> np.ndarray:
        """Adversarially disrupt fingerprint ridge continuity with strict zero boundary displacement."""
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
                # Confine micro-shifts strictly to the inner 72% core cushion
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
                    # Smooth C1-continuous quartic envelope: 1.0 at center, exactly 0.0 at r_core with 0 slope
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

            # Mathematically guarantee 100% byte-identical precision at the finger boundary
            zero_mask = (dx == 0) & (dy == 0)
            warped[zero_mask] = frame[zero_mask]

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
            return cv2.remap(frame, map_x, map_y, cv2.INTER_CUBIC)

    def _apply_smooth(
        self, frame: np.ndarray, regions: Optional[Sequence[Any]] = None
    ) -> np.ndarray:
        """Apply skin-aware natural dermal smoothing with preserved chroma, edges, and micro-grain."""
        h, w = frame.shape[:2]
        if h < 4 or w < 4:
            return frame

        is_color = frame.ndim == 3 and frame.shape[2] >= 3
        grain_cap = max(0.4, float(getattr(self.config, "smooth_grain_sigma", 1.6)))
        skin_thresh = max(12.0, float(getattr(self.config, "smooth_skin_threshold", 34.0)))
        padding = max(1.0, float(getattr(self.config, "region_padding", 1.2)))
        rng = np.random.default_rng(42)

        def _smooth_roi(roi: np.ndarray, lcx: float, lcy: float, rad: float) -> np.ndarray:
            rh, rw = roi.shape[:2]
            if rh < 4 or rw < 4:
                return roi

            if is_color:
                bgr = roi[:, :, :3]
                lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
                L_orig = lab[:, :, 0]
                rc = max(2, int(round(rad * 0.25)))
                cy_i = int(np.clip(round(lcy), 0, rh - 1))
                cx_i = int(np.clip(round(lcx), 0, rw - 1))
                core_patch = lab[
                    max(0, cy_i - rc) : min(rh, cy_i + rc + 1),
                    max(0, cx_i - rc) : min(rw, cx_i + rc + 1),
                ]
                ref_lab = np.median(core_patch.reshape(-1, 3), axis=0)
                dl = (lab[:, :, 0] - ref_lab[0]) * 0.40
                da = (lab[:, :, 1] - ref_lab[1]) * 1.50
                db = (lab[:, :, 2] - ref_lab[2]) * 1.50
                color_dist = np.sqrt(dl * dl + da * da + db * db)
                skin_sim = np.clip((skin_thresh - color_dist) / 10.0, 0.0, 1.0)
            else:
                L_orig = roi.astype(np.float32)
                skin_sim = np.ones((rh, rw), dtype=np.float32)

            # Strict skin-only normalized convolution prevents background bleed and chroma ridge leakage
            w_mask = (skin_sim > 0.15).astype(np.float32)
            sigma_shade = max(2.8, rad * 0.11)
            den = np.maximum(1e-4, cv2.GaussianBlur(w_mask, (0, 0), sigma_shade))
            L_shading = cv2.GaussianBlur(L_orig * w_mask, (0, 0), sigma_shade) / den

            # Calibrate non-periodic micro-grain from skin texture so output avoids plastic sheen
            hp = L_orig - cv2.GaussianBlur(L_orig, (3, 3), 0.8)
            skin_vals = hp[w_mask > 0.5]
            sigma_est = (
                float(np.clip(np.std(skin_vals) * 0.65, max(1.1, grain_cap * 0.7), grain_cap * 1.5))
                if skin_vals.size > 16
                else grain_cap
            )
            fine_grain = cv2.GaussianBlur(rng.normal(0.0, sigma_est, (rh, rw)).astype(np.float32), (3, 3), 0.7)
            med_pores = cv2.GaussianBlur(rng.normal(0.0, sigma_est * 0.45, (rh, rw)).astype(np.float32), (5, 5), 1.3)
            L_new = np.clip(L_shading + fine_grain + med_pores, 0.0, 255.0)

            if is_color:
                sigma_chroma = max(2.2, rad * 0.075)
                den_c = np.maximum(1e-4, cv2.GaussianBlur(w_mask, (0, 0), sigma_chroma))
                lab_out = np.empty_like(lab)
                lab_out[:, :, 0] = L_new
                lab_out[:, :, 1] = cv2.GaussianBlur(lab[:, :, 1] * w_mask, (0, 0), sigma_chroma) / den_c
                lab_out[:, :, 2] = cv2.GaussianBlur(lab[:, :, 2] * w_mask, (0, 0), sigma_chroma) / den_c
                smoothed = cv2.cvtColor(np.clip(lab_out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
            else:
                smoothed = L_new.astype(np.uint8)

            # Blend back strictly inside skin_sim so non-skin background stays untouched
            s_alpha = skin_sim[:, :, None] if is_color else skin_sim
            blended = (1.0 - s_alpha) * roi[:, :, :3].astype(np.float32) if (is_color and roi.shape[2] > 3) else (1.0 - s_alpha) * roi.astype(np.float32)
            smoothed_f = smoothed.astype(np.float32)
            out_rgb = np.clip(blended + s_alpha * smoothed_f, 0, 255).astype(np.uint8)
            if is_color and roi.shape[2] > 3:
                out_roi = roi.copy()
                out_roi[:, :, :3] = out_rgb
                return out_roi
            return out_rgb

        if not regions:
            return _smooth_roi(frame, w * 0.5, h * 0.5, min(w, h) * 0.45)

        output = frame.copy()
        for region in regions:
            if hasattr(region, "center"):
                cx, cy = region.center
            elif isinstance(region, (tuple, list)) and len(region) >= 2:
                cx, cy = region[0], region[1]
            else:
                continue
            r = float(getattr(region, "radius", 15))
            pad = int(np.ceil(max(6.0, r * padding * 1.25)))
            x0, y0 = max(0, int(cx) - pad), max(0, int(cy) - pad)
            x1, y1 = min(w, int(cx) + pad + 1), min(h, int(cy) + pad + 1)
            if x1 <= x0 + 4 or y1 <= y0 + 4:
                continue
            output[y0:y1, x0:x1] = _smooth_roi(output[y0:y1, x0:x1], cx - x0, cy - y0, r * padding)
        return output

    def _apply_blur(self, frame: np.ndarray) -> np.ndarray:
        k = max(3, self.config.blur_kernel_size)
        if k % 2 == 0:
            k += 1
        sigma = float(getattr(self.config, "blur_sigma", 0.0))
        return cv2.GaussianBlur(frame, (k, k), sigma)

    def _apply_pixelate(self, frame: np.ndarray) -> np.ndarray:
        h, w = frame.shape[:2]
        block_size = max(2, self.config.pixelate_block_size)
        small_w = max(1, w // block_size)
        small_h = max(1, h // block_size)
        downsampled = cv2.resize(frame, (small_w, small_h), interpolation=cv2.INTER_LINEAR)
        return cv2.resize(downsampled, (w, h), interpolation=cv2.INTER_NEAREST)

    def _apply_noise(self, frame: np.ndarray) -> np.ndarray:
        sigma = max(1.0, float(self.config.noise_intensity))
        noise = np.random.normal(0, sigma, frame.shape).astype(np.float32)
        noisy = frame.astype(np.float32) + noise
        return np.clip(noisy, 0, 255).astype(np.uint8)