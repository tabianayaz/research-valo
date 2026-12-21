"""The shape that is actually drawn for a stored crosshair.

Decision 2026-12-16 (professor): candidates taken from a VALORANT share code are drawn exactly as
the code describes them, including the centre dot and the outer lines, instead of the 7-parameter
research model (``CrosshairConfig``), which drops those parts. The 7 parameters stay in the database
(they are the research model, the de-duplication key and the input of the current score); this module
only decides what participants see.

* Crosshair with a VALORANT share code as its source -> the code's static primary crosshair
  (``ValorantProfile.to_shape``: inner lines, outer lines, centre dot, outline with its own opacity;
  movement/firing error are dynamic and not drawn).
* Anything else (baseline, custom crosshairs) or a code that no longer parses -> ``CrosshairConfig``.
"""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from app.crosshair.config import CrosshairConfig
from app.crosshair.shape import CrosshairShape
from app.data.models import CrosshairRecord, CrosshairSource
from app.scraper.parsers import VALORANT_FORMAT, CrosshairCodeError, parse_valorant_code, resolve_primary
from app.utils.logging import get_logger

log = get_logger("crosshair.display")

SHAPE_FROM_CODE = "share_code"
SHAPE_FROM_CONFIG = "research_config"


def shape_for(record: CrosshairRecord, source: CrosshairSource | None) -> tuple[CrosshairShape, str]:
    """(shape, origin) for ``record``; origin is SHAPE_FROM_CODE or SHAPE_FROM_CONFIG."""
    if source is not None and source.source_format == VALORANT_FORMAT and source.source_code:
        try:
            return resolve_primary(parse_valorant_code(source.source_code)).to_shape(), SHAPE_FROM_CODE
        except CrosshairCodeError as exc:
            log.warning("share_code_unreadable crosshair_id=%s error=%s", record.crosshair_id, exc)
    return CrosshairConfig.from_record(record).to_shape(), SHAPE_FROM_CONFIG


def drawn_shape(repo: Any, record: CrosshairRecord) -> tuple[CrosshairShape, str]:
    """(shape, origin) drawn for ``record``; ``repo`` is the app's Repository."""
    source = repo.get_source(record.source_id) if record.source_id is not None else None
    return shape_for(record, source)


def display_shape(repo: Any, record: CrosshairRecord) -> CrosshairShape:
    """The shape drawn for ``record`` (``repo`` is the app's Repository)."""
    return drawn_shape(repo, record)[0]


def shape_payload(shape: CrosshairShape, origin: str) -> dict[str, Any]:
    """JSON-ready description of a drawn shape (session exports, Unity export)."""
    return {
        "origin": origin,
        "color": shape.color,
        "line_sets": [asdict(line_set) for line_set in shape.line_sets],
        "dot": asdict(shape.dot) if shape.dot is not None else None,
        "outline": asdict(shape.outline) if shape.outline is not None else None,
    }
