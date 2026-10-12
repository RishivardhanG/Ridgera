"""Data structures for protection results."""

from dataclasses import dataclass
from typing import List
from ridgera.detection.types import FingertipRegion


@dataclass
class ProtectionResult:
    """Encapsulates outcome of applying privacy transformation to a frame."""

    # Number of regions modified
    modified_regions_count: int

    # Applied strategy name
    strategy_used: str

    # List of regions that were scrambled
    scrambled_regions: List[FingertipRegion]
