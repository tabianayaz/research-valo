"""Figures for the 12/16 report (score revision), drawn with the app's own renderer.

* shape_original_<id>.png / shape_ours_<id>.png: the candidate as its share code draws it
  (centre dot and outer lines included) and as the 7-parameter research model drew it until now.
  Experiment background colour, 6x.
* wall_<id>.png: the crosshair on the Unity games' wall colour over a 12 px "head" (game B's
  target size at 1080p, drawn as the pixels within 6 px of the centre), 6x.

Run from the project root:  .venv\\Scripts\\python docs\\slides\\src\\render_score_revision_figures.py
"""

from __future__ import annotations

import math
import os
import sqlite3
import sys
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))

from PySide6.QtCore import QPoint, QRect, QSize  # noqa: E402
from PySide6.QtGui import QColor, QGuiApplication, QPainter, QPixmap  # noqa: E402

from app.crosshair.config import CrosshairConfig  # noqa: E402
from app.crosshair.renderer import paint_shape, render_pixmap  # noqa: E402
from app.scraper.parsers import parse_valorant_code, resolve_primary  # noqa: E402

OUT = ROOT / "docs" / "slides" / "figures"
BACKGROUND_2D = "#3C4146"
WALL = "#BDB8AE"
HEAD = "#3F6FB5"          # close to the blue dummy's colour in the game B screenshots
ZOOM = 6


def load():
    db = sqlite3.connect(f"file:{ROOT / 'data' / 'app.db'}?mode=ro", uri=True)
    rows = db.execute(
        "select x.crosshair_id, x.color, x.size, x.thickness, x.gap, x.outline_enabled, x.outline_thickness, "
        "x.opacity, s.source_code from crosshairs x left join crosshair_sources s on s.source_id = x.source_id "
        "where x.role in ('candidate', 'baseline')").fetchall()
    out = {}
    for cid, color, size, th, gap, ol, olt, op, code in rows:
        cfg = CrosshairConfig(color, size, th, gap, bool(ol), olt, op)
        full = resolve_primary(parse_valorant_code(code)).to_shape() if code else cfg.to_shape()
        out[cid] = (cfg.to_shape(), full)
    return out


def on_wall_with_head(shape, side_px: int, head_diameter_px: float) -> QPixmap:
    pix = QPixmap(side_px * ZOOM, side_px * ZOOM)
    pix.fill(QColor(WALL))
    painter = QPainter(pix)
    centre = QPoint(pix.width() // 2, pix.height() // 2)
    r = head_diameter_px / 2
    n = math.ceil(r) + 1
    for y in range(-n, n):
        for x in range(-n, n):
            if math.hypot(x + 0.5, y + 0.5) <= r:
                painter.fillRect(QRect(centre.x() + x * ZOOM, centre.y() + y * ZOOM, ZOOM, ZOOM), QColor(HEAD))
    paint_shape(painter, shape, centre, 1.0, zoom=ZOOM)
    painter.end()
    return pix


def main() -> None:
    QGuiApplication(sys.argv)
    shapes = load()
    OUT.mkdir(parents=True, exist_ok=True)
    for cid in (20, 8, 19):
        ours, full = shapes[cid]
        for name, shape in (("ours", ours), ("original", full)):
            render_pixmap(shape, QSize(48 * ZOOM, 48 * ZOOM), BACKGROUND_2D, 1.0, zoom=ZOOM).save(
                str(OUT / f"shape_{name}_{cid}.png"))
    for cid in (13, 2, 8, 18, 11, 10):
        on_wall_with_head(shapes[cid][1], 40, 12.0).save(str(OUT / f"wall_{cid}.png"))
    print("written to", OUT)


if __name__ == "__main__":
    main()
