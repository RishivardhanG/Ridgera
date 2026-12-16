"""Video input/output operations and MP4 video protection pipeline."""

from dataclasses import dataclass
import logging
from pathlib import Path
import time
from typing import Callable, Optional, Set, Tuple, Union

import cv2
import numpy as np

from ridgera.config import DetectionConfig, ProtectionConfig
from ridgera.detection import FingertipDetector, HAS_MEDIAPIPE, MediaPipeDetector
from ridgera.protection import protect_frame

logger = logging.getLogger(__name__)

SUPPORTED_VIDEO_EXTENSIONS: Set[str] = {
    ".mp4",
    ".avi",
    ".mov",
    ".mkv",
    ".webm",
}


@dataclass
class VideoMetadata:
    """Container for video file properties."""

    width: int
    height: int
    fps: float
    total_frames: int
    duration_sec: float
    fourcc: str


def get_video_metadata(path: Union[str, Path]) -> VideoMetadata:
    """Retrieve metadata for a video file.

    Args:
        path: Path to video file.

    Returns:
        VideoMetadata instance.

    Raises:
        FileNotFoundError: If video file does not exist.
        ValueError: If video cannot be opened or decoded.
    """
    v_path = Path(path).resolve()
    if not v_path.exists() or not v_path.is_file():
        raise FileNotFoundError(f"Video file not found: {v_path}")

    ext = v_path.suffix.lower()
    if ext not in SUPPORTED_VIDEO_EXTENSIONS:
        raise ValueError(
            f"Unsupported video format '{ext}'. Supported: {sorted(SUPPORTED_VIDEO_EXTENSIONS)}"
        )

    cap = cv2.VideoCapture(str(v_path))
    if not cap.isOpened():
        raise ValueError(f"Could not open video file: {v_path}")

    try:
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = float(cap.get(cv2.CAP_PROP_FPS))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fourcc_int = int(cap.get(cv2.CAP_PROP_FOURCC))
        fourcc_str = "".join([chr((fourcc_int >> 8 * i) & 0xFF) for i in range(4)])
        duration = (total_frames / fps) if fps > 0 else 0.0

        if width <= 0 or height <= 0:
            raise ValueError(f"Invalid video dimensions ({width}x{height}) in {v_path}")

        return VideoMetadata(
            width=width,
            height=height,
            fps=fps if fps > 0 else 30.0,
            total_frames=max(0, total_frames),
            duration_sec=duration,
            fourcc=fourcc_str,
        )
    finally:
        cap.release()


def protect_video(
    input_path: Union[str, Path],
    output_path: Union[str, Path],
    strategy: str = "blur",
    detection_config: Optional[DetectionConfig] = None,
    protection_config: Optional[ProtectionConfig] = None,
    overwrite: bool = False,
    detector_backend: str = "auto",
    progress_callback: Optional[Callable[[int, int, float], None]] = None,
) -> Tuple[Path, int, int, float, float]:
    """Process an MP4 video frame-by-frame, applying fingerprint protection.

    Args:
        input_path: Source video file path.
        output_path: Destination video file path.
        strategy: Scrambling strategy ("blur", "pixelate", "noise").
        detection_config: Optional detection configuration.
        protection_config: Optional protection configuration.
        overwrite: If True, allow overwriting existing output path.
        detector_backend: "auto", "opencv", or "mediapipe".
        progress_callback: Optional callback(current_frame, total_frames, current_fps).

    Returns:
        Tuple of (
            output_path,
            total_frames_processed,
            total_fingertips_protected,
            total_time_sec,
            average_processing_fps
        ).

    Raises:
        ValueError: If input and output paths match, or format unsupported.
        FileNotFoundError: If input video is not found.
        FileExistsError: If output exists and overwrite=False.
        RuntimeError: If video writer cannot be initialized.
    """
    in_p = Path(input_path).resolve()
    out_p = Path(output_path).resolve()

    if in_p == out_p:
        raise ValueError(
            f"Input and output paths cannot be identical ({in_p}). Output must be a new path to prevent data loss."
        )

    if out_p.exists() and not overwrite:
        raise FileExistsError(
            f"Destination video already exists: {out_p}. Specify a new path or set overwrite=True."
        )

    meta = get_video_metadata(in_p)
    out_p.parent.mkdir(parents=True, exist_ok=True)

    # Initialize capture
    cap = cv2.VideoCapture(str(in_p))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open input video stream: {in_p}")

    # Initialize video writer
    # Choose codec appropriate for container
    ext = out_p.suffix.lower()
    if ext == ".mp4":
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    elif ext == ".avi":
        fourcc = cv2.VideoWriter_fourcc(*"MJPG")
    else:
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")

    writer = cv2.VideoWriter(
        str(out_p),
        fourcc,
        meta.fps,
        (meta.width, meta.height),
    )

    if not writer.isOpened():
        # Fallback to alternative fourcc
        fourcc_fallback = cv2.VideoWriter_fourcc(*"XVID")
        writer = cv2.VideoWriter(
            str(out_p),
            fourcc_fallback,
            meta.fps,
            (meta.width, meta.height),
        )
        if not writer.isOpened():
            cap.release()
            raise RuntimeError(f"Failed to initialize VideoWriter for destination: {out_p}")

    # Setup detector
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

    frame_idx = 0
    total_fingertips = 0
    start_time = time.perf_counter()

    try:
        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                # End of stream or unreadable frame
                break

            # Handle corrupt/empty frames without crashing
            if frame.size == 0 or len(frame.shape) < 2:
                logger.warning(f"Skipping corrupt frame at index {frame_idx}")
                frame_idx += 1
                continue

            # Detect and protect
            regions = detector.detect(frame, frame_index=frame_idx)
            if regions:
                total_fingertips += len(regions)
                protected_frame, _ = protect_frame(
                    frame=frame,
                    regions=regions,
                    config=protection_config,
                    strategy=strategy,
                )
                writer.write(protected_frame)
            else:
                writer.write(frame)

            frame_idx += 1

            if progress_callback is not None:
                elapsed_so_far = time.perf_counter() - start_time
                current_fps = frame_idx / elapsed_so_far if elapsed_so_far > 0 else 0.0
                progress_callback(frame_idx, meta.total_frames, current_fps)

    finally:
        cap.release()
        writer.release()

    total_time = time.perf_counter() - start_time
    avg_fps = frame_idx / total_time if total_time > 0 else 0.0

    logger.info(
        f"Protected video created at {out_p.name}: {frame_idx} frames, "
        f"{total_fingertips} protected regions, avg FPS: {avg_fps:.1f}"
    )

    return out_p, frame_idx, total_fingertips, total_time, avg_fps
