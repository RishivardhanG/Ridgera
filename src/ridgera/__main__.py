"""Command-line interface entry point for Ridgera."""

import argparse
import sys
from ridgera import __version__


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
    img_parser.add_argument("--input", "-i", required=True, help="Path to input image file (JPEG/PNG)")
    img_parser.add_argument("--output", "-o", required=True, help="Path to write protected output image")
    img_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise"],
        default="blur",
        help="Ridge scrambling strategy (default: blur)",
    )

    # protect-video subcommand
    vid_parser = subparsers.add_parser("protect-video", help="Protect fingertips in an MP4 video")
    vid_parser.add_argument("--input", "-i", required=True, help="Path to input video file (MP4)")
    vid_parser.add_argument("--output", "-o", required=True, help="Path to write protected output video")
    vid_parser.add_argument(
        "--strategy",
        "-s",
        choices=["blur", "pixelate", "noise"],
        default="blur",
        help="Ridge scrambling strategy (default: blur)",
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
        sys.stdout.write(f"Ridgera protect-image stub: {parsed_args.input} -> {parsed_args.output}\n")
        return 0
    elif parsed_args.command == "protect-video":
        sys.stdout.write(f"Ridgera protect-video stub: {parsed_args.input} -> {parsed_args.output}\n")
        return 0
    elif parsed_args.command == "list-devices":
        sys.stdout.write("Available devices: No physical or virtual cameras registered yet (stub).\n")
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())
