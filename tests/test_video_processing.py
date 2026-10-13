"""Unit and integration tests for MP4 video file processing (T5)."""

from pathlib import Path
import pytest
import cv2
import numpy as np

from ridgera.__main__ import main
from ridgera.io.video_io import (
    VideoMetadata,
    get_video_metadata,
    protect_video,
)


@pytest.fixture
def synthetic_video_clip(tmp_path: Path) -> Path:
    """Generate a short synthetic MP4 video clip with 10 frames."""
    video_path = tmp_path / "test_clip.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    fps = 20.0
    width, height = 320, 240
    writer = cv2.VideoWriter(str(video_path), fourcc, fps, (width, height))

    for frame_idx in range(10):
        frame = np.zeros((height, width, 3), dtype=np.uint8)
        # Draw a synthetic finger that moves slightly across frames
        center_x = 120 + frame_idx * 4
        center_y = 120
        cv2.ellipse(frame, (center_x, center_y), (25, 60), 0, 0, 360, (140, 170, 230), -1)
        writer.write(frame)

    writer.release()
    return video_path


@pytest.fixture
def blank_video_clip(tmp_path: Path) -> Path:
    """Generate a short blank video clip with zero hands."""
    video_path = tmp_path / "blank_clip.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(video_path), fourcc, 15.0, (200, 200))
    for _ in range(5):
        frame = np.zeros((200, 200, 3), dtype=np.uint8)
        writer.write(frame)
    writer.release()
    return video_path


def test_t5_001_video_metadata_extraction(synthetic_video_clip: Path):
    """Test extracting video properties (dimensions, fps, frame count)."""
    meta = get_video_metadata(synthetic_video_clip)
    assert isinstance(meta, VideoMetadata)
    assert meta.width == 320
    assert meta.height == 240
    assert meta.fps > 0
    assert meta.total_frames == 10
    assert meta.duration_sec > 0


def test_t5_002_metadata_missing_file_raises_error(tmp_path: Path):
    """Test that missing video raises FileNotFoundError."""
    missing = tmp_path / "ghost.mp4"
    with pytest.raises(FileNotFoundError):
        get_video_metadata(missing)


def test_t5_003_metadata_unsupported_format_raises_error(tmp_path: Path):
    """Test that unsupported video file extension raises ValueError."""
    dummy = tmp_path / "dummy.xyz"
    dummy.write_text("not a video")
    with pytest.raises(ValueError, match="Unsupported video format"):
        get_video_metadata(dummy)


def test_t5_004_identical_paths_prevented(synthetic_video_clip: Path):
    """Test that input and output cannot be the same path."""
    with pytest.raises(ValueError, match="Input and output paths cannot be identical"):
        protect_video(synthetic_video_clip, synthetic_video_clip)


def test_t5_005_overwrite_protection(synthetic_video_clip: Path, tmp_path: Path):
    """Test that output video cannot overwrite existing file without overwrite=True."""
    existing = tmp_path / "existing.mp4"
    existing.write_bytes(synthetic_video_clip.read_bytes())

    with pytest.raises(FileExistsError):
        protect_video(synthetic_video_clip, existing, overwrite=False)


def test_t5_006_protect_video_frame_loop(synthetic_video_clip: Path, tmp_path: Path):
    """Test end-to-end video processing loop with progress reporting and FPS calculation."""
    out_video = tmp_path / "protected_output.mp4"
    progress_records = []

    def progress_tracker(curr, total, fps):
        progress_records.append((curr, total, fps))

    saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
        input_path=synthetic_video_clip,
        output_path=out_video,
        strategy="blur",
        detector_backend="opencv",
        progress_callback=progress_tracker,
    )

    assert saved_path.exists()
    assert total_frames == 10
    assert total_time > 0
    assert avg_fps > 0
    assert len(progress_records) == 10
    assert out_video.stat().st_size > 0


def test_t5_007_blank_video_processes_without_crash(blank_video_clip: Path, tmp_path: Path):
    """Test that processing a video with 0 detected hands runs cleanly."""
    out_video = tmp_path / "protected_blank.mp4"
    saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
        input_path=blank_video_clip,
        output_path=out_video,
        strategy="pixelate",
        detector_backend="opencv",
    )
    assert saved_path.exists()
    assert total_frames == 5
    assert total_fingertips == 0


def test_t5_008_cli_protect_video(synthetic_video_clip: Path, tmp_path: Path):
    """Test CLI protect-video subcommand execution."""
    out_video = tmp_path / "cli_protected_video.mp4"
    cmd = [
        "protect-video",
        "--input",
        str(synthetic_video_clip),
        "--output",
        str(out_video),
        "--strategy",
        "blur",
        "--backend",
        "opencv",
    ]
    exit_code = main(cmd)
    assert exit_code == 0
    assert out_video.exists()


def test_t5_009_cli_protect_video_error_handling(tmp_path: Path):
    """Test CLI error handling on invalid input video."""
    cmd = [
        "protect-video",
        "--input",
        str(tmp_path / "nonexistent.mp4"),
        "--output",
        str(tmp_path / "out.mp4"),
    ]
    exit_code = main(cmd)
    assert exit_code == 1
