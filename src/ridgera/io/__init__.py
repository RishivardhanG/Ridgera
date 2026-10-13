"""Input/Output operations for Ridgera media files."""

from ridgera.io.image_io import (
    SUPPORTED_IMAGE_EXTENSIONS,
    load_image,
    protect_still_image,
    save_image,
)
from ridgera.io.video_io import (
    SUPPORTED_VIDEO_EXTENSIONS,
    VideoMetadata,
    get_video_metadata,
    protect_video,
)

__all__ = [
    "SUPPORTED_IMAGE_EXTENSIONS",
    "SUPPORTED_VIDEO_EXTENSIONS",
    "VideoMetadata",
    "get_video_metadata",
    "load_image",
    "protect_still_image",
    "protect_video",
    "save_image",
]
