"""Image input/output operations and still-image protection pipeline."""

import logging
from pathlib import Path
from typing import Optional, Set, Tuple, Union
import time

import cv2
import numpy as np

from ridgera.config import DetectionConfig, ProtectionConfig
from ridgera.detection import FingertipDetector, HAS_MEDIAPIPE, MediaPipeDetector
from ridgera.protection import protect_frame

logger = logging.getLogger(__name__)

SUPPORTED_IMAGE_EXTENSIONS: Set[str] = {
    ".jpg",
    ".jpeg",
    ".png",
    ".bmp",
    ".webp",
    ".tiff",
    ".tif",
}


def load_image(path: Union[str, Path]) -> np.ndarray:
    """Load an image file from disk as a BGR numpy array.

    Args:
        path: Path to the image file.

    Returns:
        BGR image array of shape (H, W, 3) or grayscale (H, W).

    Raises:
        FileNotFoundError: If the specified file does not exist.
        ValueError: If the file extension is unsupported or data cannot be decoded.
    """
    input_path = Path(path).resolve()
    if not input_path.exists() or not input_path.is_file():
        raise FileNotFoundError(f"Image file not found: {input_path}")

    ext = input_path.suffix.lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        raise ValueError(
            f"Unsupported image format '{ext}'. Supported formats: {sorted(SUPPORTED_IMAGE_EXTENSIONS)}"
        )

    # Read image via cv2.imdecode to support cross-platform and non-ASCII paths
    try:
        data = np.fromfile(str(input_path), dtype=np.uint8)
        img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    except Exception as e:
        raise ValueError(f"Failed to read image file {input_path}: {e}") from e

    if img is None:
        raise ValueError(f"Corrupt or unreadable image file: {input_path}")

    return img


def save_image(
    image: np.ndarray,
    path: Union[str, Path],
    overwrite: bool = False,
) -> Path:
    """Save an image array to disk.

    Args:
        image: Numpy array of the image to save.
        path: Destination file path.
        overwrite: If True, allow overwriting an existing destination file.

    Returns:
        Resolved Path where the image was written.

    Raises:
        ValueError: If image is invalid or format is unsupported.
        FileExistsError: If output path already exists and overwrite is False.
        IOError: If writing to disk fails.
    """
    if image is None or not isinstance(image, np.ndarray) or image.size == 0:
        raise ValueError("Invalid image array provided for saving")

    output_path = Path(path).resolve()

    if output_path.exists() and not overwrite:
        raise FileExistsError(
            f"Destination file already exists: {output_path}. Use overwrite=True or specify a new path."
        )

    ext = output_path.suffix.lower()
    if ext not in SUPPORTED_IMAGE_EXTENSIONS:
        raise ValueError(
            f"Unsupported image format '{ext}'. Supported formats: {sorted(SUPPORTED_IMAGE_EXTENSIONS)}"
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)

    try:
        success, encoded = cv2.imencode(ext, image)
        if not success:
            raise IOError(f"Encoding failed for image extension {ext}")
        encoded.tofile(str(output_path))
    except Exception as e:
        raise IOError(f"Failed to write image to {output_path}: {e}") from e

    return output_path


def protect_still_image(
    input_path: Union[str, Path],
    output_path: Union[str, Path],
    strategy: str = "blur",
    detection_config: Optional[DetectionConfig] = None,
    protection_config: Optional[ProtectionConfig] = None,
    overwrite: bool = False,
    detector_backend: str = "auto",
) -> Tuple[Path, int, float]:
    """End-to-end still image protection pipeline.

    Reads input image, detects fingertips, applies ridge protection,
    and writes protected image to a new path.

    Args:
        input_path: Source image file path.
        output_path: Destination image file path.
        strategy: Scrambling strategy ("blur", "pixelate", "noise").
        detection_config: Optional detection configuration.
        protection_config: Optional protection configuration.
        overwrite: If True, allow overwriting existing output path.
        detector_backend: "auto", "opencv", or "mediapipe".

    Returns:
        Tuple of (output_path, detected_fingertips_count, elapsed_time_ms).

    Raises:
        ValueError: If input and output paths resolve to the same location,
                    or unsupported strategy / format is provided.
        FileNotFoundError: If input image is missing.
        FileExistsError: If output path exists and overwrite=False.
    """
    in_p = Path(input_path).resolve()
    out_p = Path(output_path).resolve()

    if in_p == out_p:
        raise ValueError(
            f"Input and output paths cannot be identical ({in_p}). Output must be a new path to prevent data loss."
        )

    t0 = time.perf_counter()
    image = load_image(in_p)

    # Select detector backend
    use_mp = False
    if detector_backend == "mediapipe":
        if not HAS_MEDIAPIPE:
            raise ValueError("MediaPipe detector requested but mediapipe is not installed.")
        use_mp = True
    elif detector_backend == "auto":
        use_mp = HAS_MEDIAPIPE

    if use_mp and HAS_MEDIAPIPE:
        max_num_hands = detection_config.max_hands if detection_config is not None else None
        detector = MediaPipeDetector(
            max_num_hands=max_num_hands,
            min_detection_confidence=0.25,
            min_tracking_confidence=0.25,
        )
    else:
        detector = FingertipDetector(detection_config)

    regions = detector.detect(image, frame_index=0)
    num_detected = len(regions)

    if num_detected == 0:
        logger.info(
            f"No fingertips detected in {in_p.name}. Saving untouched copy to {out_p.name}."
        )
        saved_path = save_image(image, out_p, overwrite=overwrite)
    else:
        protected_img, _ = protect_frame(
            frame=image,
            regions=regions,
            config=protection_config,
            strategy=strategy,
        )
        saved_path = save_image(protected_img, out_p, overwrite=overwrite)
        logger.info(
            f"Protected {num_detected} fingertip(s) using '{strategy}' strategy in {out_p.name}."
        )

    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    return saved_path, num_detected, elapsed_ms
