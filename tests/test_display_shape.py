"""Candidates are drawn exactly as their share code describes them (decision 2026-12-16).

The 7-parameter research model drops the centre dot and the outer lines; what participants see must not.
"""

from __future__ import annotations

import json

from app.crosshair.config import CrosshairConfig
from app.crosshair.display import (
    SHAPE_FROM_CODE,
    SHAPE_FROM_CONFIG,
    display_shape,
    drawn_shape,
    shape_for,
    shape_payload,
)
from app.crosshair.mapping import map_valorant_profile
from app.crosshair.shape import Dot, LineSet
from app.data.models import CrosshairRecord, CrosshairRole, CrosshairSource, ImportMethod
from app.scraper.parsers import VALORANT_FORMAT, parse_valorant_code, resolve_primary

# Candidate #19 of the study: centre dot 5, outer lines (vertical 8), inner lines thickness 3.
CODE_19 = ("0;P;c;8;b;1;t;1;o;0.5;z;5;a;1;0t;3;0l;2;0v;2;0o;2;0a;1;0s;1;0e;1;1t;1;1l;5;1v;8;1o;3;1a;1;1s;1;"
           "1e;1;u;FFFFFF;d;1;h;0;0g;0;1g;1;0f;0;1f;0;0m;0;1m;0;0b;1;1b;1;m;0")


def _record_from_code(code: str) -> tuple[CrosshairSource, CrosshairRecord]:
    parsed = parse_valorant_code(code)
    mapped = map_valorant_profile(parsed, resolve_primary(parsed))
    cfg = mapped.config
    record = CrosshairRecord(name="#19", role=CrosshairRole.CANDIDATE, color=cfg.color, size=cfg.size,
                             thickness=cfg.thickness, gap=cfg.gap, outline_enabled=cfg.outline_enabled,
                             outline_thickness=cfg.outline_thickness, opacity=cfg.opacity,
                             fidelity=str(mapped.fidelity))
    source = CrosshairSource(source_name="test", import_method=ImportMethod.MANUAL,
                             source_format=VALORANT_FORMAT, source_code=code)
    return source, record


def test_share_code_candidate_keeps_centre_dot_and_outer_lines() -> None:
    source, record = _record_from_code(CODE_19)
    shape, origin = shape_for(record, source)
    assert origin == SHAPE_FROM_CODE
    assert shape.dot == Dot(5, 1)
    assert shape.line_sets == (LineSet(2, 2, 2, 3, 1), LineSet(3, 5, 8, 1, 1))
    # The research model alone would lose both.
    research = CrosshairConfig.from_record(record).to_shape()
    assert research.dot is None and len(research.line_sets) == 1


def test_crosshair_without_a_code_uses_the_research_model() -> None:
    record = CrosshairRecord(name="std", role=CrosshairRole.BASELINE, color="#FFFFFF", size=6, thickness=2,
                             gap=3, outline_enabled=True, outline_thickness=1, opacity=0.8)
    shape, origin = shape_for(record, None)
    assert origin == SHAPE_FROM_CONFIG
    assert shape == CrosshairConfig.from_record(record).to_shape()


def test_unreadable_code_falls_back_to_the_research_model() -> None:
    source, record = _record_from_code(CODE_19)
    source.source_code = "not a code"
    shape, origin = shape_for(record, source)
    assert origin == SHAPE_FROM_CONFIG
    assert shape == CrosshairConfig.from_record(record).to_shape()


def test_stored_candidate_is_drawn_from_its_source(repo) -> None:
    source, record = _record_from_code(CODE_19)
    _, stored = repo.add_source_with_crosshair(source, record)
    assert repo.get_source(stored.source_id).source_code == CODE_19
    shape, origin = drawn_shape(repo, stored)
    assert origin == SHAPE_FROM_CODE and shape.dot == Dot(5, 1)
    assert display_shape(repo, stored) == shape


def test_baseline_in_the_database_is_drawn_from_its_parameters(repo, crosshair) -> None:
    assert display_shape(repo, crosshair) == CrosshairConfig.from_record(crosshair).to_shape()


def test_shape_payload_is_json_and_complete() -> None:
    source, record = _record_from_code(CODE_19)
    payload = shape_payload(*shape_for(record, source))
    again = json.loads(json.dumps(payload))
    assert again["origin"] == SHAPE_FROM_CODE
    assert again["dot"] == {"size": 5, "opacity": 1}
    assert [ls["length_v"] for ls in again["line_sets"]] == [2, 8]
    assert again["outline"] is None
