"""Command-line interface entry point for Ridgera."""

import argparse
import sys
import time

from ridgera import __version__
from ridgera.io.image_io import protect_still_image
from ridgera.io.video_io import protect_video


def create_parser() -> argparse.ArgumentParser:
    """Construct argument parser for CLI commands."""
    parser = argparse.ArgumentParser(
        prog="ridgera",
        description="Ridgera: Fingerprint Privacy Protection System",
    )
    parser.add_argument(
        "--version",
        action="version",
        version=f"%(prog)s {__version__}",
    )

    subparsers = parser.add_subparsers(dest="command", help="Available subcommands")

    # protect-image subcommand
    img_parser = subparsers.add_parser("protect-image", help="Protect fingertips in a still image")
    img_parser.add_argument("--input", "-i", required=True, help="Path to input image file (JPEG/PNG/WebP)")
    img_parser.add_argument("--output", "-o", required=True, help="Path to write protected output image")
    img_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise", "disrupt", "smooth"],
        default="blur",
        help="Ridge protection strategy (default: blur)",
    )
    img_parser.add_argument(
        "--backend",
        "-b",
        choices=["auto", "opencv", "mediapipe"],
        default="auto",
        help="Detection backend (default: auto)",
    )
    img_parser.add_argument(
        "--overwrite",
        "-f",
        action="store_true",
        help="Allow overwriting existing output file",
    )

    # protect-video subcommand
    vid_parser = subparsers.add_parser("protect-video", help="Protect fingertips in an MP4 video")
    vid_parser.add_argument("--input", "-i", required=True, help="Path to input video file (MP4)")
    vid_parser.add_argument("--output", "-o", required=True, help="Path to write protected output video")
    vid_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise", "disrupt", "smooth"],
        default="blur",
        help="Ridge protection strategy (default: blur)",
    )
    vid_parser.add_argument(
        "--backend",
        "-b",
        choices=["auto", "opencv", "mediapipe"],
        default="auto",
        help="Detection backend (default: auto)",
    )
    vid_parser.add_argument(
        "--overwrite",
        "-f",
        action="store_true",
        help="Allow overwriting existing output file",
    )

    # list-devices subcommand
    subparsers.add_parser("list-devices", help="List available physical and virtual cameras")

    return parser


def main(args=None) -> int:
    """CLI execution entry point."""
    parser = create_parser()
    parsed_args = parser.parse_args(args)

    if parsed_args.command is None:
        parser.print_help()
        return 0

    if parsed_args.command == "protect-image":
        try:
            saved_path, num_detected, elapsed_ms = protect_still_image(
                input_path=parsed_args.input,
                output_path=parsed_args.output,
                strategy=parsed_args.strategy,
                overwrite=parsed_args.overwrite,
                detector_backend=parsed_args.backend,
            )
            sys.stdout.write(
                f"[RIDGERA] Successfully processed image in {elapsed_ms:.1f}ms\n"
                f"  Input:     {parsed_args.input}\n"
                f"  Output:    {saved_path}\n"
                f"  Protected: {num_detected} fingertip region(s) (strategy: {parsed_args.strategy})\n"
            )
            return 0
        except Exception as e:
            sys.stderr.write(f"[ERROR] protect-image failed: {e}\n")
            return 1

    elif parsed_args.command == "protect-video":
        try:
            sys.stdout.write(f"[RIDGERA] Processing video '{parsed_args.input}'...\n")
            last_report = [0.0]

            def progress_cb(current: int, total: int, fps: float):
                now = time.perf_counter()
                if now - last_report[0] > 1.0 or current == total:
                    pct = (current / total * 100.0) if total > 0 else 0.0
                    sys.stdout.write(
                        f"\r  Progress: {current}/{total} frames ({pct:.1f}%) • {fps:.1f} FPS"
                    )
                    sys.stdout.flush()
                    last_report[0] = now

            saved_path, total_frames, total_fingertips, total_time, avg_fps = protect_video(
                input_path=parsed_args.input,
                output_path=parsed_args.output,
                strategy=parsed_args.strategy,
                overwrite=parsed_args.overwrite,
                detector_backend=parsed_args.backend,
                progress_callback=progress_cb,
            )
            sys.stdout.write(
                f"\n[RIDGERA] Video protection complete in {total_time:.2f}s (Avg {avg_fps:.1f} FPS)\n"
                f"  Output:    {saved_path}\n"
                f"  Processed: {total_frames} frames\n"
                f"  Protected: {total_fingertips} total fingertip occurrences\n"
            )
            return 0
        except Exception as e:
            sys.stderr.write(f"\n[ERROR] protect-video failed: {e}\n")
            return 1

    elif parsed_args.command == "list-devices":
        sys.stdout.write("Available devices: Physical camera 0 (DirectShow). Virtual camera pipeline pending Phase 4.\n")
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())
