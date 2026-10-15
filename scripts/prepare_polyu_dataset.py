r"""PolyU Contactless 2D Dataset Preparation & Inspection Tool (Task T14).

Parses 1400x900 contactless fingerprint images from:
(N):\Cross_Fingerprint_Images_Database\contactless_2d_fingerprint_images\
Extracts standalone finger bounding boxes and high-resolution fingertip crops
for AI detector training and generative ridge replacement.
15-10-26 - ClutxhGOD!

"""

import argparse
import glob
import json
import logging
import os
from pathlib import Path
import cv2
import numpy as np

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")
logger = logging.getLogger("prepare_polyu")


def find_finger_roi(image: np.ndarray) -> tuple[tuple[int, int, int, int], tuple[int, int], int]:
    """Segment standalone finger from PolyU contactless image and localize the fingertip pad.

    Returns:
        (bbox_xywh, center_xy, radius)
    """
    h, w = image.shape[:2]
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image

    # PolyU contactless images have LED illumination on the finger with darker backdrop
    blurred = cv2.GaussianBlur(gray, (9, 9), 0)
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Clean morphological operations
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    clean = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel, iterations=2)
    clean = cv2.morphologyEx(clean, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        # Fallback to center crop
        cx, cy = w // 2, int(h * 0.40)
        r = 180
        return (cx - r, cy - r, r * 2, r * 2), (cx, cy), r

    largest = max(contours, key=cv2.contourArea)
    bx, by, bw, bh = cv2.boundingRect(largest)

    # In PolyU images, finger points vertically from bottom to top
    # The fingertip cushion (distal phalanx) is in the upper 45% of the bounding box
    cx = bx + bw // 2
    cy = by + int(bh * 0.28)
    radius = int(min(bw * 0.45, 220))

    pad_box = (
        max(0, cx - radius),
        max(0, cy - radius),
        min(w - max(0, cx - radius), radius * 2),
        min(h - max(0, cy - radius), radius * 2)
    )

    return pad_box, (cx, cy), radius


def process_dataset(
    dataset_root: Path,
    output_dir: Path,
    max_samples: int = 100,
    crop_size: int = 256
):
    """Scan PolyU contactless database, extract fingertip crops, and generate detection labels."""
    contactless_dir = dataset_root / "contactless_2d_fingerprint_images"
    if not contactless_dir.exists():
        # Check direct folder
        contactless_dir = dataset_root

    logger.info(f"Scanning directory: {contactless_dir}")

    # Search for all bmp files recursively (handles p1/1.bmp, session1/p1/1.bmp, etc.)
    bmp_pattern = str(contactless_dir / "**" / "*.bmp")
    bmp_files = glob.glob(bmp_pattern, recursive=True)

    if not bmp_files:
        # Try jpg/png if converted
        bmp_files = glob.glob(str(contactless_dir / "**" / "*.jpg"), recursive=True)

    logger.info(f"Discovered {len(bmp_files)} total contactless finger images.")
    if len(bmp_files) == 0:
        logger.error("No images found. Please check folder path!")
        return

    # Directories for training assets
    crops_dir = output_dir / "generative_training_patches"
    preview_dir = output_dir / "inspection_previews"
    yolo_labels_dir = output_dir / "yolo_annotations"

    for d in [crops_dir, preview_dir, yolo_labels_dir]:
        d.mkdir(parents=True, exist_ok=True)

    manifest = []
    logger.info(f"Processing and extracting high-res fingertip regions (saving {max_samples} previews)...")

    for idx, img_path_str in enumerate(bmp_files):
        img_path = Path(img_path_str)
        img = cv2.imread(img_path_str)
        if img is None:
            continue

        h, w = img.shape[:2]
        pad_box, center, radius = find_finger_roi(img)
        bx, by, bw, bh = pad_box

        # 1. High-Resolution Fingerprint Patch Crop for Generative Replacement
        crop = img[by : by + bh, bx : bx + bw]
        if crop.size > 0:
            resized_crop = cv2.resize(crop, (crop_size, crop_size), interpolation=cv2.INTER_LANCZOS4)
            crop_name = f"print_{img_path.parent.name}_{img_path.stem}.png"
            cv2.imwrite(str(crops_dir / crop_name), resized_crop)

        # 2. YOLO Normalized Annotation for Standalone Finger Detector Training
        # Class 0: 'fingertip'
        x_center_norm = (bx + bw / 2.0) / w
        y_center_norm = (by + bh / 2.0) / h
        w_norm = bw / float(w)
        h_norm = bh / float(h)

        label_name = f"print_{img_path.parent.name}_{img_path.stem}.txt"
        with open(yolo_labels_dir / label_name, "w") as f:
            f.write(f"0 {x_center_norm:.6f} {y_center_norm:.6f} {w_norm:.6f} {h_norm:.6f}\n")

        manifest.append({
            "source_file": str(img_path),
            "client_id": img_path.parent.name,
            "sample_id": img_path.stem,
            "resolution": [w, h],
            "fingertip_bbox_xywh": [bx, by, bw, bh],
            "crop_path": str(crops_dir / crop_name)
        })

        # 3. Visual Verification Overlay for first N samples
        if idx < max_samples:
            vis = img.copy()
            # Draw detected finger cushion box and green centerer
            cv2.rectangle(vis, (bx, by), (bx + bw, by + bh), (16, 185, 129), 3)
            cv2.circle(vis, center, radius, (56, 189, 248), 2)
            cv2.circle(vis, center, 6, (16, 185, 129), -1)

            cv2.putText(
                vis,
                f"POLYU STANDALONE FINGER [{img_path.parent.name}]",
                (bx, max(35, by - 15)),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (16, 185, 129),
                2,
                cv2.LINE_AA
            )

            # Draw small inset preview of the 4K extracted cushion in the corner
            if crop.size > 0:
                thumb = cv2.resize(crop, (200, 200))
                vis[20:220, 20:220] = thumb
                cv2.rectangle(vis, (20, 20), (220, 220), (56, 189, 248), 2)
                cv2.putText(vis, "256x256 CROP", (25, 45), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (240, 240, 240), 2)

            preview_path = preview_dir / f"inspect_{idx:03d}_{img_path.parent.name}_{img_path.stem}.jpg"
            cv2.imwrite(str(preview_path), vis)

        if (idx + 1) % 250 == 0 or (idx + 1) == len(bmp_files):
            logger.info(f"Processed {idx + 1}/{len(bmp_files)} images...")

    # Save manifest
    manifest_path = output_dir / "polyu_training_manifest.json"
    with open(manifest_path, "w") as f:
        json.dump(manifest, f, indent=2)

    logger.info("=" * 65)
    logger.info("DATASET PREPARATION COMPLETE!")
    logger.info(f"Total Images Processed:     {len(manifest)}")
    logger.info(f"Generative Ridge Patches:   {crops_dir}")
    logger.info(f"YOLO Detector Annotations:  {yolo_labels_dir}")
    logger.info(f"Visual Previews Saved to:   {preview_dir}")
    logger.info(f"Training Manifest:          {manifest_path}")
    logger.info("=" * 65)


def main():
    parser = argparse.ArgumentParser(description="Prepare PolyU Contactless Fingerprint Dataset for AI Models.")
    parser.add_argument(
        "--dataset-root",
        "-d",
        type=Path,
        default=Path(r"D:\Cross_Fingerprint_Images_Database"),
        help="Root directory of the extracted PolyU dataset"
    )
    parser.add_argument(
        "--output-dir",
        "-o",
        type=Path,
        default=Path("local_test_output/polyu_ai_dataset"),
        help="Destination directory for processed patches & annotations"
    )
    parser.add_argument(
        "--preview-count",
        type=int,
        default=50,
        help="Number of visual overlay inspection images to save"
    )
    args = parser.parse_args()

    process_dataset(args.dataset_root, args.output_dir, max_samples=args.preview_count)


if __name__ == "__main__":
    main()