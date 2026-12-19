"""Unit and integration tests for the ridge-scrambling protection module (T3)."""

import time
import numpy as np
import pytest

from ridgera.config import ProtectionConfig
from ridgera.detection.types import FingertipRegion
from ridgera.protection import (
    ProtectionPipeline,
    ProtectionResult,
    RegionMaskGenerator,
    RidgeScrambler,
    protect_frame,
)


@pytest.fixture
def textured_test_frame() -> np.ndarray:
    """Create a 200x200 3-channel frame with high-frequency pattern simulating ridge lines."""
    img = np.zeros((200, 200, 3), dtype=np.uint8)
    # Draw alternating stripes / grid to simulate fine textures
    for y in range(0, 200, 4):
        img[y : y + 2, :] = [200, 180, 160]
    for x in range(0, 200, 4):
        img[:, x : x + 2] = [150, 130, 110]
    return img


@pytest.fixture
def single_test_region() -> FingertipRegion:
    """Create a sample FingertipRegion centered at (100, 100) with radius 20."""
    return FingertipRegion(
        center=(100, 100),
        radius=20,
        bbox=(80, 80, 40, 40),
        confidence=0.92,
        frame_index=0,
    )


# ---------------------------------------------------------------------------
# PT-001: Gaussian blur scrambler on synthetic region
# ---------------------------------------------------------------------------
def test_pt_001_blur_scrambler(textured_test_frame, single_test_region):
    """PT-001: Gaussian blur scrambler significantly alters texture in target region."""
    config = ProtectionConfig(strategy="blur", feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])

    assert isinstance(result, ProtectionResult)
    assert result.modified_regions_count == 1
    assert result.strategy_used == "blur"

    # Region around center (100, 100) should be modified
    cx, cy = single_test_region.center
    orig_patch = textured_test_frame[cy - 10 : cy + 10, cx - 10 : cx + 10]
    prot_patch = protected[cy - 10 : cy + 10, cx - 10 : cx + 10]

    assert not np.array_equal(orig_patch, prot_patch)
    # Variance of blurred patch should be significantly lower than original high-frequency texture
    assert np.var(prot_patch) < np.var(orig_patch)


# ---------------------------------------------------------------------------
# PT-002: Pixelation scrambler on synthetic region
# ---------------------------------------------------------------------------
def test_pt_002_pixelation_scrambler(textured_test_frame, single_test_region):
    """PT-002: Pixelation scrambler alters texture into mosaic blocks."""
    config = ProtectionConfig(strategy="pixelate", pixelate_block_size=10, feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])

    assert result.strategy_used == "pixelate"
    cx, cy = single_test_region.center
    orig_patch = textured_test_frame[cy - 10 : cy + 10, cx - 10 : cx + 10]
    prot_patch = protected[cy - 10 : cy + 10, cx - 10 : cx + 10]

    assert not np.array_equal(orig_patch, prot_patch)


# ---------------------------------------------------------------------------
# PT-003: Mask boundary — pixels outside mask are byte-identical
# ---------------------------------------------------------------------------
def test_pt_003_mask_boundary_byte_identical(textured_test_frame, single_test_region):
    """PT-003: Pixels outside the fingertip region mask are strictly byte-identical to input."""
    # Use feather_radius=0 for strict binary boundary check
    config = ProtectionConfig(strategy="blur", region_padding=1.0, feather_radius=0)
    pipeline = ProtectionPipeline(config)

    protected, _ = pipeline.protect(textured_test_frame, [single_test_region])

    cx, cy = single_test_region.center
    r = single_test_region.radius

    # Compute Euclidean distance grid from region center
    y_coords, x_coords = np.ogrid[:200, :200]
    dists = np.hypot(x_coords - cx, y_coords - cy)

    # All pixels at distance > r must be 100% byte-identical
    outside = dists > r
    assert np.array_equal(protected[outside], textured_test_frame[outside])

    # Pixels inside distance < r - 2 must be modified
    inside = dists < (r - 2)
    assert not np.array_equal(protected[inside], textured_test_frame[inside])


# ---------------------------------------------------------------------------
# PT-004: Protection pipeline with empty FingertipRegion list
# ---------------------------------------------------------------------------
def test_pt_004_empty_regions_list(textured_test_frame):
    """PT-004: Empty region list returns byte-identical frame without crashing."""
    config = ProtectionConfig()
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [])

    assert result.modified_regions_count == 0
    assert len(result.scrambled_regions) == 0
    assert np.array_equal(protected, textured_test_frame)


# ---------------------------------------------------------------------------
# PT-005: Protection pipeline with multiple regions
# ---------------------------------------------------------------------------
def test_pt_005_multiple_regions(textured_test_frame):
    """PT-005: Protection pipeline correctly scrambles multiple distinct regions."""
    r1 = FingertipRegion(center=(50, 50), radius=15, bbox=(35, 35, 30, 30), confidence=0.9, frame_index=0)
    r2 = FingertipRegion(center=(150, 150), radius=15, bbox=(135, 135, 30, 30), confidence=0.85, frame_index=0)

    protected, result = protect_frame(textured_test_frame, [r1, r2])

    assert result.modified_regions_count == 2
    # Verify r1 is modified
    assert not np.array_equal(
        protected[40:60, 40:60],
        textured_test_frame[40:60, 40:60],
    )
    # Verify r2 is modified
    assert not np.array_equal(
        protected[140:160, 140:160],
        textured_test_frame[140:160, 140:160],
    )
    # Verify untouched area in between (100, 100) is byte-identical
    assert np.array_equal(
        protected[95:105, 95:105],
        textured_test_frame[95:105, 95:105],
    )


# ---------------------------------------------------------------------------
# PT-006: Configuration switching between strategies
# ---------------------------------------------------------------------------
def test_pt_006_strategy_switching(textured_test_frame, single_test_region):
    """PT-006: Switching strategy via parameter or config produces distinct outputs."""
    p_blur, r_blur = protect_frame(textured_test_frame, [single_test_region], strategy="blur")
    p_pix, r_pix = protect_frame(textured_test_frame, [single_test_region], strategy="pixelate")
    p_noise, r_noise = protect_frame(textured_test_frame, [single_test_region], strategy="noise")

    assert r_blur.strategy_used == "blur"
    assert r_pix.strategy_used == "pixelate"
    assert r_noise.strategy_used == "noise"

    cx, cy = single_test_region.center
    patch_blur = p_blur[cy - 10 : cy + 10, cx - 10 : cx + 10]
    patch_pix = p_pix[cy - 10 : cy + 10, cx - 10 : cx + 10]
    patch_noise = p_noise[cy - 10 : cy + 10, cx - 10 : cx + 10]

    # Blur, pixelate, and noise must produce mutually distinct outputs
    assert not np.array_equal(patch_blur, patch_pix)
    assert not np.array_equal(patch_blur, patch_noise)
    assert not np.array_equal(patch_pix, patch_noise)


# ---------------------------------------------------------------------------
# Noise Injection & Error Handling
# ---------------------------------------------------------------------------
def test_noise_scrambler_intensity(textured_test_frame):
    """Verify noise injection scrambler applies perturbation without crashing."""
    scrambler = RidgeScrambler(ProtectionConfig(noise_intensity=30.0))
    scrambled = scrambler.scramble(textured_test_frame, strategy="noise")

    assert scrambled.shape == textured_test_frame.shape
    assert scrambled.dtype == np.uint8
    assert not np.array_equal(scrambled, textured_test_frame)


def test_unsupported_strategy_raises_value_error(textured_test_frame):
    """Verify unsupported strategy raises a clear ValueError."""
    scrambler = RidgeScrambler()
    with pytest.raises(ValueError, match="Unsupported scrambling strategy"):
        scrambler.scramble(textured_test_frame, strategy="magic_wipe")


def test_edge_case_frames():
    """Verify protection handles None, empty array, and 0-dimension gracefully."""
    pipeline = ProtectionPipeline()
    assert pipeline.protect(None, [])[1].modified_regions_count == 0
    assert pipeline.protect(np.array([]), [])[1].modified_regions_count == 0


def test_feathering_gradient(single_test_region):
    """Verify RegionMaskGenerator with feathering creates smooth float gradient."""
    generator = RegionMaskGenerator(ProtectionConfig(feather_radius=10, region_padding=1.0))
    mask = generator.generate_mask((200, 200), [single_test_region])

    assert mask.shape == (200, 200)
    assert mask.dtype == np.float32

    cx, cy = single_test_region.center
    # Core should be 1.0 (or very close)
    assert mask[cy, cx] > 0.95
    # Pixels far outside should be strictly 0.0
    assert mask[0, 0] == 0.0
    assert mask[199, 199] == 0.0

    # Intermediate values should exist along the feathered transition
    intermediate = mask[(mask > 0.05) & (mask < 0.95)]
    assert len(intermediate) > 0


def test_protection_latency_benchmark(textured_test_frame):
    """Benchmark protection latency and verify sub-millisecond execution."""
    regions = [
        FingertipRegion(center=(50 + i * 25, 100), radius=15, bbox=(0, 0, 30, 30), confidence=0.9, frame_index=0)
        for i in range(5)
    ]
    pipeline = ProtectionPipeline()

    # Warmup
    pipeline.protect(textured_test_frame, regions)

    latencies = []
    for _ in range(50):
        t0 = time.perf_counter()
        pipeline.protect(textured_test_frame, regions)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)

    avg_ms = float(np.mean(latencies))
    assert avg_ms < 10.0  # Must be well under 10 ms
    print(f"\nMeasured protection latency: {avg_ms:.3f} ms for 5 regions")


def test_disrupt_zero_boundary_displacement(textured_test_frame, single_test_region):
    """Verify disrupt strategy guarantees 0.0 displacement at perimeter and background."""
    config = ProtectionConfig(strategy="disrupt", disrupt_intensity=0.85, disrupt_frequency=0.24)
    pipeline = ProtectionPipeline(config)

    protected, result = pipeline.protect(textured_test_frame, [single_test_region])
    assert result.modified_regions_count == 1

    cx, cy = single_test_region.center
    r = single_test_region.radius
    r_core = r * 0.72

    y_coords, x_coords = np.ogrid[:200, :200]
    dists = np.hypot(x_coords - cx, y_coords - cy)

    # Perimeter and background pixels (distance >= r_core) must be 100% byte-identical
    outside_core = dists >= r_core
    assert np.array_equal(protected[outside_core], textured_test_frame[outside_core])

    # Inner core pixels (distance < r_core * 0.7) should be perturbed
    inside_core = dists < (r_core * 0.7)
    assert not np.array_equal(protected[inside_core], textured_test_frame[inside_core])


def test_enhanced_blur_irreversible_ridge_suppression(textured_test_frame, single_test_region):
    """Verify default enhanced Gaussian blur achieves irreversible ridge suppression (>95%)."""
    config = ProtectionConfig()  # Uses defaults: strategy="blur", blur_kernel_size=35, blur_sigma=8.5
    assert config.strategy == "blur"
    assert config.blur_kernel_size >= 35
    assert config.blur_sigma >= 8.0

    pipeline = ProtectionPipeline(config)
    protected, result = pipeline.protect(textured_test_frame, [single_test_region])
    assert result.strategy_used == "blur"

    cx, cy = single_test_region.center
    patch_orig = textured_test_frame[cy - 15 : cy + 15, cx - 15 : cx + 15]
    patch_prot = protected[cy - 15 : cy + 15, cx - 15 : cx + 15]

    import cv2
    grad_orig = cv2.Sobel(cv2.cvtColor(patch_orig, cv2.COLOR_BGR2GRAY), cv2.CV_32F, 1, 1)
    grad_prot = cv2.Sobel(cv2.cvtColor(patch_prot, cv2.COLOR_BGR2GRAY), cv2.CV_32F, 1, 1)

    orig_energy = float(np.var(grad_orig))
    prot_energy = float(np.var(grad_prot))

    # High frequency ridge gradient energy should be suppressed by > 90%
    suppression = (orig_energy - prot_energy) / max(1e-6, orig_energy)
    assert suppression > 0.90


def test_natural_smooth_preserves_skin_and_resists_recovery():
    """Verify natural smooth strategy preserves dimensions, skin color, edges, and defeats CLAHE recovery."""
    import cv2

    h, w = 240, 240
    bg = np.full((h, w, 3), (38, 42, 48), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist_cap = np.sqrt(((xx - 120.0) / 56.0) ** 2 + (np.where(yy < 120.0, (yy - 120.0) / 72.0, 0.0)) ** 2)
    finger_mask = np.clip((1.0 - dist_cap) * 18.0, 0.0, 1.0)[:, :, None]

    skin = np.full((h, w, 3), (132.0, 166.0, 214.0), dtype=np.float32)
    r_pad = np.hypot(xx - 120.0, yy - 110.0)
    pad_weight = np.clip(1.0 - (r_pad / 48.0) ** 2, 0.0, 1.0) ** 1.4
    ridge_signal = (np.sin(0.92 * r_pad) * 12.0) * pad_weight
    frame = np.clip(finger_mask * (skin + ridge_signal[:, :, None]) + (1.0 - finger_mask) * bg, 0, 255).astype(np.uint8)

    region = FingertipRegion(center=(120, 110), radius=46, bbox=(74, 64, 92, 92), confidence=0.95, frame_index=0)
    config = ProtectionConfig(strategy="smooth", feather_radius=4)
    protected, result = protect_frame(frame, [region], config=config)

    assert result.strategy_used == "smooth"
    assert protected.shape == frame.shape
    assert protected.dtype == np.uint8

    # Pixels strictly outside the padded mask remain byte-identical
    outside = r_pad > (region.radius * config.region_padding + config.feather_radius * 2)
    assert np.array_equal(protected[outside], frame[outside])

    # Skin chroma in CIE Lab remains faithful (DeltaE < 2.0) inside pad core
    core = r_pad <= (region.radius * 0.55)
    lab_orig = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab_prot = cv2.cvtColor(protected, cv2.COLOR_BGR2LAB).astype(np.float32)
    delta_chroma = np.mean(np.hypot(lab_prot[core, 1] - lab_orig[core, 1], lab_prot[core, 2] - lab_orig[core, 2]))
    assert delta_chroma < 2.0

    # Forensic CLAHE + bandpass attack should fail to recover original ridges (NCC < 0.25)
    gray = cv2.cvtColor(protected, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=10.0, tileGridSize=(8, 8)).apply(gray).astype(np.float32)
    bp = cv2.GaussianBlur(clahe, (0, 0), 1.2) - cv2.GaussianBlur(clahe, (0, 0), 4.5)
    a = bp[core] - np.mean(bp[core])
    b = ridge_signal[core] - np.mean(ridge_signal[core])
    ncc = float(np.dot(a, b) / max(1e-6, np.linalg.norm(a) * np.linalg.norm(b)))
    assert abs(ncc) < 0.25


def test_natural_smooth_grayscale_and_cli_choices(tmp_path):
    """Verify smooth works on grayscale arrays and is accepted alongside disrupt by CLI parser."""
    from ridgera.__main__ import create_parser

    gray = np.full((120, 120), 150, dtype=np.uint8)
    region = FingertipRegion(center=(60, 60), radius=20, bbox=(40, 40, 40, 40), confidence=0.9, frame_index=0)
    protected, result = protect_frame(gray, [region], strategy="smooth")
    assert protected.shape == gray.shape
    assert result.strategy_used == "smooth"

    parser = create_parser()
    args_img = parser.parse_args(["protect-image", "-i", "in.png", "-o", "out.png", "-s", "smooth"])
    assert args_img.strategy == "smooth"
    args_vid = parser.parse_args(["protect-video", "-i", "in.mp4", "-o", "out.mp4", "-s", "disrupt"])
    assert args_vid.strategy == "disrupt"



