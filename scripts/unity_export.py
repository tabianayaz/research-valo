"""Export data the Unity mini-games need from the research prototype.

Writes into the Unity project (``unity ver/``):

* ``Assets/StreamingAssets/Research/crosshairs.json`` — every crosshair in the
  research database (id, name, role, fidelity + the seven parameters + the shape that is
  actually drawn, see ``app/crosshair/display.py``: candidates from a share code keep their
  centre dot and outer lines), the experiment background colour and px_per_unit. Unity loads
  crosshairs by id from this file, so both versions draw the same crosshair.
* ``Assets/Research/Tests/EditMode/crosshair_golden.json`` — reference
  geometry and pixel maps computed with ``app/crosshair/shape.py`` for every
  database crosshair (its 7-parameter shape and, as ``db_<id>_drawn``, the shape drawn
  from its share code) plus edge cases. The Unity tests compare the C# port
  against it. Before writing, every pixel map is checked against the real Qt
  renderer (``render_pixmap``) so the reference matches what the prototype draws.

Run from the project root (reads the database read-only):

    .venv\\Scripts\\python scripts\\unity_export.py
"""

from __future__ import annotations

import json
import os
import sqlite3
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from PySide6.QtCore import QSize  # noqa: E402
from PySide6.QtGui import QColor, QGuiApplication  # noqa: E402

from app.config.research import load_research_parameters  # noqa: E402
from app.crosshair.config import CrosshairConfig  # noqa: E402
from app.crosshair.display import SHAPE_FROM_CODE, drawn_shape  # noqa: E402
from app.crosshair.renderer import render_pixmap  # noqa: E402
from app.crosshair.shape import CrosshairShape, Dot, LineSet, Outline, compute_geometry  # noqa: E402
from app.data.database import Database  # noqa: E402
from app.data.repository import Repository  # noqa: E402

UNITY = ROOT / "unity ver"
CROSSHAIRS_OUT = UNITY / "Assets" / "StreamingAssets" / "Research" / "crosshairs.json"
GOLDEN_OUT = UNITY / "Assets" / "Research" / "Tests" / "EditMode" / "crosshair_golden.json"
CHECK_BACKGROUND = "#3C4146"


def repository() -> Repository:
    copy = Path(tempfile.mkdtemp()) / "unity_export.db"
    source = sqlite3.connect(f"file:{ROOT / 'data' / 'app.db'}?mode=ro", uri=True)
    target = sqlite3.connect(copy)
    source.backup(target)
    target.close()
    return Repository(Database(copy).open())


def flat(rects) -> list[int]:
    return [int(v) for rect in rects for v in rect]


def pixel_map(shape: CrosshairShape, ppu: float) -> dict:
    """Category per pixel: '.' none, 'O' outline only, or the 1-based index of the
    topmost fill layer covering it (layers are painted in order, later on top)."""
    g = compute_geometry(shape, ppu)
    fill: dict[tuple[int, int], int] = {}
    for index, layer in enumerate(g.fill_layers, start=1):
        for x, y, w, h in layer.rects:
            for px in range(x, x + w):
                for py in range(y, y + h):
                    fill[(px, py)] = index
    outline: set[tuple[int, int]] = set()
    if g.outline_thickness_px > 0:
        for x, y, w, h in g.outline_rects:
            outline.update((px, py) for px in range(x, x + w) for py in range(y, y + h))
    outline -= set(fill)
    covered = set(fill) | outline
    if not covered:
        return {"originX": 0, "originY": 0, "width": 0, "height": 0, "rows": []}
    xs = [p[0] for p in covered]
    ys = [p[1] for p in covered]
    x0, y0 = min(xs), min(ys)
    width, height = max(xs) - x0 + 1, max(ys) - y0 + 1
    rows = []
    for py in range(y0, y0 + height):
        row = []
        for px in range(x0, x0 + width):
            if (px, py) in fill:
                row.append(str(fill[(px, py)]))
            elif (px, py) in outline:
                row.append("O")
            else:
                row.append(".")
        rows.append("".join(row))
    return {"originX": x0, "originY": y0, "width": width, "height": height, "rows": rows}


def expected_rgb(shape: CrosshairShape, ppu: float, category: str, background: QColor) -> tuple[int, int, int]:
    """Colour of a background ('.') or outline ('O') pixel over ``background`` (C# rasterizer model).

    Fill pixels are composited per covering layer in ``check_against_qt``.
    """
    bg = (background.red(), background.green(), background.blue())
    if category == ".":
        return bg
    alpha = compute_geometry(shape, ppu).outline_opacity
    return tuple(round(alpha * 0 + (1 - alpha) * b) for b in bg)


def check_against_qt(shape: CrosshairShape, ppu: float, mapping: dict) -> None:
    """Paint with the prototype's renderer and compare every pixel with the map."""
    side = 2 * max(abs(mapping["originX"]), abs(mapping["originY"]),
                   mapping["originX"] + mapping["width"], mapping["originY"] + mapping["height"]) + 8
    image = render_pixmap(shape, QSize(side, side), CHECK_BACKGROUND, ppu).toImage()
    center = side // 2
    background = QColor(CHECK_BACKGROUND)
    layers_by_pixel = {}
    g = compute_geometry(shape, ppu)
    for index, layer in enumerate(g.fill_layers, start=1):
        for x, y, w, h in layer.rects:
            for px in range(x, x + w):
                for py in range(y, y + h):
                    layers_by_pixel.setdefault((px, py), set()).add(index)
    for py in range(-center, side - center):
        for px in range(-center, side - center):
            row = py - mapping["originY"]
            col = px - mapping["originX"]
            inside = 0 <= row < mapping["height"] and 0 <= col < mapping["width"]
            category = mapping["rows"][row][col] if inside else "."
            if category in ".O":
                want = expected_rgb(shape, ppu, category, background)
            else:
                want = (background.red(), background.green(), background.blue())
                color = QColor(shape.color)
                for index, layer in enumerate(g.fill_layers, start=1):
                    if index in layers_by_pixel.get((px, py), ()):
                        a = layer.opacity
                        want = tuple(round(a * c + (1 - a) * w) for c, w in
                                     zip((color.red(), color.green(), color.blue()), want))
            got = QColor(image.pixel(center + px, center + py))
            diff = max(abs(got.red() - want[0]), abs(got.green() - want[1]), abs(got.blue() - want[2]))
            if diff > 2:
                raise AssertionError(f"Qt pixel ({px},{py}) {got.name()} != expected {want} (category {category})")


def shape_json(shape: CrosshairShape) -> dict:
    """CrosshairShapeData in Unity (same keys in crosshairs.json and crosshair_golden.json)."""
    return {
        "color": shape.color,
        "lineSets": [{"offset": float(s.offset), "lengthH": float(s.length_h), "lengthV": float(s.length_v),
                      "thickness": float(s.thickness), "opacity": float(s.opacity)} for s in shape.line_sets],
        "hasDot": shape.dot is not None,
        "dotSize": float(shape.dot.size) if shape.dot else 0.0,
        "dotOpacity": float(shape.dot.opacity) if shape.dot else 0.0,
        "hasOutline": shape.outline is not None,
        "outlineThickness": float(shape.outline.thickness) if shape.outline else 0.0,
        "outlineOpacity": float(shape.outline.opacity) if shape.outline else 0.0,
    }


def case(name: str, shape: CrosshairShape, ppu: float, config: CrosshairConfig | None = None) -> dict:
    g = compute_geometry(shape, ppu)
    mapping = pixel_map(shape, ppu)
    check_against_qt(shape, ppu, mapping)
    return {
        "name": name,
        "pxPerUnit": ppu,
        "hasConfig": config is not None,
        "config": config.to_dict() if config else {
            "color": "#FFFFFF", "size": 0.0, "thickness": 0.0, "gap": 0.0,
            "outline_enabled": False, "outline_thickness": 0.0, "opacity": 0.0},
        "shape": shape_json(shape),
        "expected": {
            "fillLayers": [{"rects": flat(layer.rects), "opacity": layer.opacity} for layer in g.fill_layers],
            "outlineRects": flat(g.outline_rects),
            "outlineThicknessPx": g.outline_thickness_px,
            "outlineOpacity": g.outline_opacity,
            "pixels": mapping,
        },
    }


def main() -> None:
    QGuiApplication(sys.argv)
    research = load_research_parameters()
    repo = repository()
    crosshairs = sorted(repo.list_crosshairs(), key=lambda c: c.crosshair_id)
    drawn = {c.crosshair_id: drawn_shape(repo, c) for c in crosshairs}

    CROSSHAIRS_OUT.parent.mkdir(parents=True, exist_ok=True)
    CROSSHAIRS_OUT.write_text(json.dumps({
        "source": "research prototype database (scripts/unity_export.py)",
        "pxPerUnit": research.px_per_unit,
        "background": research.experiment_background_color,
        "crosshairs": [
            {"id": c.crosshair_id, "name": c.name, "role": str(c.role), "fidelity": c.fidelity or "",
             **CrosshairConfig.from_record(c).to_dict(),
             "shapeOrigin": drawn[c.crosshair_id][1], "shape": shape_json(drawn[c.crosshair_id][0])}
            for c in crosshairs
        ],
    }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    cases = []
    for c in crosshairs:
        config = CrosshairConfig.from_record(c)
        cases.append(case(f"db_{c.crosshair_id}", config.to_shape(), research.px_per_unit, config))
        cases.append(case(f"db_{c.crosshair_id}_ppu1.5", config.to_shape(), 1.5, config))
        shape, origin = drawn[c.crosshair_id]
        if origin == SHAPE_FROM_CODE:   # what participants see (centre dot, outer lines)
            cases.append(case(f"db_{c.crosshair_id}_drawn", shape, research.px_per_unit))
    # Edge cases at shape level (not reachable from a single config).
    cases += [
        case("odd_thickness_gap0", CrosshairShape("#00FF00", (LineSet(0, 5, 5, 3, 1.0),), None, Outline(2, 1.0)), 1.0),
        case("fractional_rounding", CrosshairShape("#FF0000", (LineSet(1.5, 2.5, 3.5, 1.5, 0.5),), None, Outline(0.5, 0.5)), 1.0),
        case("dot_and_lines", CrosshairShape("#FFFF00", (LineSet(4, 3, 3, 2, 0.6),), Dot(4, 1.0), Outline(1, 0.8)), 1.0),
        case("two_line_sets", CrosshairShape("#00FFFF", (LineSet(2, 3, 3, 1, 1.0), LineSet(8, 2, 6, 2, 0.35)), None, None), 1.0),
        case("zero_opacity_lines", CrosshairShape("#FFFFFF", (LineSet(2, 3, 3, 1, 0.0),), Dot(2, 1.0), Outline(1, 1.0)), 1.0),
        case("no_outline_opacity", CrosshairShape("#FFFFFF", (LineSet(2, 3, 3, 1, 1.0),), None, Outline(1, 0.0)), 1.0),
        case("horizontal_only", CrosshairShape("#FFFFFF", (LineSet(2, 4, 0, 2, 1.0),), None, Outline(1, 1.0)), 1.0),
    ]
    GOLDEN_OUT.parent.mkdir(parents=True, exist_ok=True)
    GOLDEN_OUT.write_text(json.dumps({
        "source": "app/crosshair/shape.py via scripts/unity_export.py; pixel maps checked against render_pixmap",
        "cases": cases,
    }, indent=1) + "\n", encoding="utf-8")
    from_code = sum(origin == SHAPE_FROM_CODE for _, origin in drawn.values())
    print(f"{len(crosshairs)} crosshairs ({from_code} drawn from their share code) -> {CROSSHAIRS_OUT.relative_to(ROOT)}")
    print(f"{len(cases)} golden cases (all match the Qt renderer) -> {GOLDEN_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
