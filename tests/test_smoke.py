"""Smoke tests validating package initialization, CLI entry points, and fixtures."""

import pytest
from ridgera import __version__
from ridgera.__main__ import create_parser, main
from ridgera.config import AppConfig, DetectionConfig, ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection.types import ProtectionResult


def test_package_version():
    """Verify package version is defined and non-empty."""
    assert __version__ is not None
    assert isinstance(__version__, str)
    assert len(__version__) > 0


def test_config_initialization():
    """Verify default configurations initialize with valid fields."""
    config = AppConfig()
    assert isinstance(config.detection, DetectionConfig)
    assert isinstance(config.protection, ProtectionConfig)
    assert config.detection.min_contour_area > 0
    assert config.protection.strategy == "blur"


def test_dataclasses_structure():
    """Verify data structures instantiate correctly."""
    region = FingertipRegion(
        center=(50, 50),
        radius=15,
        bbox=(35, 35, 30, 30),
        confidence=0.95,
        frame_index=1,
    )
    assert region.center == (50, 50)
    assert region.confidence == 0.95

    result = ProtectionResult(
        modified_regions_count=1,
        strategy_used="blur",
        scrambled_regions=[region],
    )
    assert result.modified_regions_count == 1
    assert len(result.scrambled_regions) == 1


def test_cli_parser_creation():
    """Verify CLI parser builds without error."""
    parser = create_parser()
    assert parser.prog == "ridgera"


def test_cli_help(capsys):
    """Verify CLI without arguments displays help and exits 0."""
    exit_code = main([])
    captured = capsys.readouterr()
    assert exit_code == 0
    assert "Ridgera: Fingerprint Privacy Protection System" in captured.out


def test_cli_subcommands(capsys, tmp_path):
    """Verify CLI subcommands execute cleanly."""
    import cv2
    import numpy as np

    in_img = tmp_path / "in.png"
    cv2.imwrite(str(in_img), np.zeros((20, 20, 3), dtype=np.uint8))
    out_img = tmp_path / "out.png"

    assert main(["protect-image", "--input", str(in_img), "--output", str(out_img)]) == 0
    captured = capsys.readouterr()
    assert "Successfully processed image" in captured.out

    in_vid = tmp_path / "in.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(in_vid), fourcc, 10.0, (50, 50))
    writer.write(np.zeros((50, 50, 3), dtype=np.uint8))
    writer.release()
    out_vid = tmp_path / "out.mp4"

    assert main(["protect-video", "--input", str(in_vid), "--output", str(out_vid), "--backend", "opencv"]) == 0
    captured = capsys.readouterr()
    assert "Video protection complete" in captured.out

    assert main(["list-devices"]) == 0
    captured = capsys.readouterr()
    assert "Available devices" in captured.out


def test_fixtures(synthetic_blank_frame, synthetic_white_frame):
    """Verify synthetic fixtures have expected shape and dtype."""
    assert synthetic_blank_frame.shape == (100, 100, 3)
    assert synthetic_blank_frame.sum() == 0
    assert synthetic_white_frame.shape == (100, 100, 3)
    assert synthetic_white_frame.mean() == 255.0
