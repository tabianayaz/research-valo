"""Render crosshair figures for the progress-report slides with the app's own renderer.

Writes PNGs into docs/slides/figures/ and prints the annotation geometry (JSON) used by
the anatomy slide. Run from the project root:

    set QT_QPA_PLATFORM=offscreen
    .venv\\Scripts\\python docs\\slides\\src\\render_crosshair_figures.py

Crosshair parameters come from the research database (read-only copy) so the figures
match what participants see. Background = experiment background colour.
"""

from __future__ import annotations

import json
import os
import sqlite3
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))

from PySide6.QtCore import QSize  # noqa: E402
from PySide6.QtGui import QGuiApplication  # noqa: E402

from app.config.research import load_research_parameters  # noqa: E402
from app.crosshair.config import CrosshairConfig  # noqa: E402
from app.crosshair.renderer import render_pixmap  # noqa: E402
from app.crosshair.shape import compute_geometry  # noqa: E402
from app.data.database import Database  # noqa: E402
from app.data.repository import Repository  # noqa: E402

OUT = ROOT / "docs" / "slides" / "figures"
ZOOM_ANATOMY = 16
ZOOM_EXAMPLE = 6


def repository() -> Repository:
    copy = Path(tempfile.mkdtemp()) / "figures.db"
    source = sqlite3.connect(f"file:{ROOT / 'data' / 'app.db'}?mode=ro", uri=True)
    target = sqlite3.connect(copy)
    source.backup(target)
    target.close()
    return Repository(Database(copy).open())


def main() -> None:
    QGuiApplication(sys.argv)
    research = load_research_parameters()
    background = research.experiment_background_color
    repo = repository()
    OUT.mkdir(parents=True, exist_ok=True)
    by_id = {c.crosshair_id: c for c in repo.list_crosshairs()}

    # Anatomy figure: the standard (baseline) crosshair, which has a gap and an outline.
    standard = next(c for c in by_id.values() if c.role == "baseline")
    config = CrosshairConfig.from_record(standard)
    size = 40
    pix = render_pixmap(config.to_shape(), QSize(size * ZOOM_ANATOMY, size * ZOOM_ANATOMY),
                        background, research.px_per_unit, zoom=ZOOM_ANATOMY)
    pix.save(str(OUT / "anatomy.png"))
    geometry = compute_geometry(config.to_shape(), research.px_per_unit)
    info = {
        "image_px": size * ZOOM_ANATOMY, "zoom": ZOOM_ANATOMY, "crosshair_id": standard.crosshair_id,
        "gap": config.gap, "size": config.size, "thickness": config.thickness,
        "outline_thickness": config.outline_thickness, "opacity": config.opacity, "color": config.color,
        "fill_rects": geometry.all_fill_rects(), "outline_rects": list(geometry.outline_rects),
    }

    # High/low examples for V, P and O (candidate ids chosen from the 15 candidates).
    for cid in (2, 6, 8, 5, 18, 11):
        record = by_id[cid]
        cfg = CrosshairConfig.from_record(record)
        side = 48
        render_pixmap(cfg.to_shape(), QSize(side * ZOOM_EXAMPLE, side * ZOOM_EXAMPLE), background,
                      research.px_per_unit, zoom=ZOOM_EXAMPLE).save(str(OUT / f"candidate_{cid}.png"))
    print(json.dumps(info))


if __name__ == "__main__":
    main()
