"""Shared pytest fixtures for Ridgera test suite."""

import os
import sys

# Ensure src directory is always on sys.path for test runners and language servers
_SRC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src"))
if _SRC_DIR not in sys.path:
    sys.path.insert(0, _SRC_DIR)

import numpy as np
import pytest
from ridgera.config import AppConfig, DetectionConfig, ProtectionConfig


@pytest.fixture
def default_app_config() -> AppConfig:
    """Fixture returning default application configuration."""
    return AppConfig()


@pytest.fixture
def default_detection_config() -> DetectionConfig:
    """Fixture returning default detection configuration."""
    return DetectionConfig()


@pytest.fixture
def default_protection_config() -> ProtectionConfig:
    """Fixture returning default protection configuration."""
    return ProtectionConfig()


@pytest.fixture
def synthetic_blank_frame() -> np.ndarray:
    """Fixture returning a 100x100 3-channel black image."""
    return np.zeros((100, 100, 3), dtype=np.uint8)


@pytest.fixture
def synthetic_white_frame() -> np.ndarray:
    """Fixture returning a 100x100 3-channel white image."""
    return np.full((100, 100, 3), 255, dtype=np.uint8)
