"""Unit and integration tests for still image processing (T4)."""

from pathlib import Path
import pytest
import cv2
import numpy as np

from ridgera.__main__ import main
from ridgera.io.image_io import (
    SUPPORTED_IMAGE_EXTENSIONS,
    load_image,
    protect_still_image,
    save_image,
)


@pytest.fixture
def synthetic_hand_image(tmp_path: Path) -> Path:
    """Generate a clean synthetic hand fixture image with flesh-toned finger."""
    img = np.zeros((480, 640, 3), dtype=np.uint8)
    # Synthetic flesh-toned finger ellipse (HSV roughly [10, 100, 200] -> BGR ~ [120, 150, 220])
    cv2.ellipse(img, (320, 240), (45, 120), 0, 0, 360, (140, 170, 230), -1)
    file_path = tmp_path / "test_finger.png"
    cv2.imwrite(str(file_path), img)
    return file_path


@pytest.fixture
def synthetic_blank_image(tmp_path: Path) -> Path:
    """Generate a blank image with zero hands."""
    img = np.zeros((400, 400, 3), dtype=np.uint8)
    file_path = tmp_path / "test_blank.jpg"
    cv2.imwrite(str(file_path), img)
    return file_path


def test_t4_001_load_and_save_formats(tmp_path: Path):
    """Test loading and saving across common formats (PNG, JPG, BMP)."""
    img = np.ones((100, 100, 3), dtype=np.uint8) * 128

    for ext in [".png", ".jpg", ".bmp"]:
        out_file = tmp_path / f"sample{ext}"
        saved_path = save_image(img, out_file)
        assert saved_path.exists()
        loaded = load_image(saved_path)
        assert loaded.shape == (100, 100, 3)


def test_t4_002_load_nonexistent_file_raises_not_found(tmp_path: Path):
    """Test that attempting to load a missing image raises FileNotFoundError."""
    missing = tmp_path / "does_not_exist.png"
    with pytest.raises(FileNotFoundError):
        load_image(missing)


def test_t4_003_unsupported_format_raises_value_error(tmp_path: Path):
    """Test that unsupported image extensions raise ValueError."""
    fake_txt = tmp_path / "file.txt"
    fake_txt.write_text("not an image")
    with pytest.raises(ValueError, match="Unsupported image format"):
        load_image(fake_txt)

    img = np.zeros((50, 50, 3), dtype=np.uint8)
    with pytest.raises(ValueError, match="Unsupported image format"):
        save_image(img, tmp_path / "file.xyz")


def test_t4_004_save_without_overwrite_raises_file_exists(tmp_path: Path):
    """Test that saving to an existing path without overwrite=True raises FileExistsError."""
    existing = tmp_path / "existing.png"
    img = np.zeros((50, 50, 3), dtype=np.uint8)
    save_image(img, existing)

    with pytest.raises(FileExistsError):
        save_image(img, existing, overwrite=False)

    # With overwrite=True, it succeeds
    saved = save_image(img, existing, overwrite=True)
    assert saved.exists()


def test_t4_005_identical_input_and_output_paths_prevented(synthetic_hand_image: Path):
    """Test that input and output cannot be the same path (prevent accidental overwrite)."""
    with pytest.raises(ValueError, match="Input and output paths cannot be identical"):
        protect_still_image(synthetic_hand_image, synthetic_hand_image)


def test_t4_006_zero_fingers_saves_unmodified_copy(synthetic_blank_image: Path, tmp_path: Path):
    """Test that an image with zero detected fingers produces an intact output image."""
    out_file = tmp_path / "protected_blank.jpg"
    saved_path, num_detected, elapsed_ms = protect_still_image(
        input_path=synthetic_blank_image,
        output_path=out_file,
    )
    assert saved_path.exists()
    assert num_detected == 0
    assert elapsed_ms > 0

    original = cv2.imread(str(synthetic_blank_image))
    output = cv2.imread(str(out_file))
    # On blank frames, dimensions match exactly
    assert original.shape == output.shape


def test_t4_007_protect_still_image_end_to_end(synthetic_hand_image: Path, tmp_path: Path):
    """Test end-to-end still image protection with blur and pixelate strategies."""
    for strategy in ["blur", "pixelate", "noise"]:
        out_file = tmp_path / f"protected_{strategy}.png"
        saved_path, num_detected, elapsed_ms = protect_still_image(
            input_path=synthetic_hand_image,
            output_path=out_file,
            strategy=strategy,
            detector_backend="opencv",
        )
        assert saved_path.exists()
        assert out_file.stat().st_size > 0
        assert elapsed_ms > 0


def test_t4_008_cli_protect_image(synthetic_hand_image: Path, tmp_path: Path):
    """Test protect-image CLI subcommand invocation."""
    out_file = tmp_path / "cli_protected.png"
    cmd = [
        "protect-image",
        "--input",
        str(synthetic_hand_image),
        "--output",
        str(out_file),
        "--strategy",
        "blur",
    ]
    exit_code = main(cmd)
    assert exit_code == 0
    assert out_file.exists()


def test_t4_009_cli_protect_image_error_handling(tmp_path: Path):
    """Test CLI error handling on missing input file."""
    cmd = [
        "protect-image",
        "--input",
        str(tmp_path / "nonexistent.png"),
        "--output",
        str(tmp_path / "out.png"),
    ]
    exit_code = main(cmd)
    assert exit_code == 1
