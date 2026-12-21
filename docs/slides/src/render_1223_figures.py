"""Figures for the 12/23 report, drawn with the app's own renderer.

* code_short_4.png / code_long_4.png: candidate #4 from its long share code and from a short code
  (the same crosshair), 6x on the 2D background.
* pair_<name>.png: manipulation-check pairs, 6x.
  - colour pair (same shape, white vs black, no outline) on game A's light wall and on the mid-grey wall
    proposed for game B, with B's 12 px head behind;
  - gap pair (same black lines, gap 0 vs 6) over B's head on the mid-grey wall.

Run from the project root:  .venv\\Scripts\\python docs\\slides\\src\\render_1223_figures.py
"""

from __future__ import annotations

import math
import os
import sys
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))

from PySide6.QtCore import QPoint, QRect, QSize  # noqa: E402
from PySide6.QtGui import QColor, QGuiApplication, QPainter, QPixmap  # noqa: E402

from app.crosshair.renderer import paint_shape, render_pixmap  # noqa: E402
from app.crosshair.shape import CrosshairShape, LineSet  # noqa: E402
from app.scraper.parsers import parse_valorant_code, resolve_primary  # noqa: E402

OUT = ROOT / "docs" / "slides" / "figures"
BACKGROUND_2D = "#3C4146"
WALL_A = "#BDB8AE"
WALL_B = "#777777"
HEAD = "#3F6FB5"
ZOOM = 6
LONG_4 = ("0;P;c;8;b;1;t;1;o;0.5;z;2;a;1;0t;2;0l;3;0v;3;0o;4;0a;1;0s;1;0e;1;1t;2;1l;2;1v;2;1o;10;1a;0.35;"
          "1s;1;1e;1;u;FFFFFF;d;0;h;0;0g;0;1g;0;0f;0;1f;1;0m;0;1m;1;0b;1;1b;0;m;0")
SHORT_4 = "0;P;h;0;0l;3;0o;4;0a;1;0f;0;1b;0"


def with_head(shape, wall: str, side_px: int = 32) -> QPixmap:
    pix = QPixmap(side_px * ZOOM, side_px * ZOOM)
    pix.fill(QColor(wall))
    painter = QPainter(pix)
    centre = QPoint(pix.width() // 2, pix.height() // 2)
    for y in range(-7, 7):
        for x in range(-7, 7):
            if math.hypot(x + 0.5, y + 0.5) <= 6.0:
                painter.fillRect(QRect(centre.x() + x * ZOOM, centre.y() + y * ZOOM, ZOOM, ZOOM), QColor(HEAD))
    paint_shape(painter, shape, centre, 1.0, zoom=ZOOM)
    painter.end()
    return pix


def main() -> None:
    QGuiApplication(sys.argv)
    OUT.mkdir(parents=True, exist_ok=True)
    for name, code in (("long", LONG_4), ("short", SHORT_4)):
        shape = resolve_primary(parse_valorant_code(code)).to_shape()
        render_pixmap(shape, QSize(32 * ZOOM, 32 * ZOOM), BACKGROUND_2D, 1.0, zoom=ZOOM).save(
            str(OUT / f"code_{name}_4.png"))
    white = CrosshairShape("#FFFFFF", (LineSet(3, 6, 6, 2, 1.0),))
    black = CrosshairShape("#000000", (LineSet(3, 6, 6, 2, 1.0),))
    with_head(white, WALL_A).save(str(OUT / "pair_white_wallA.png"))
    with_head(black, WALL_A).save(str(OUT / "pair_black_wallA.png"))
    with_head(white, WALL_B).save(str(OUT / "pair_white_wallB.png"))
    with_head(black, WALL_B).save(str(OUT / "pair_black_wallB.png"))
    for gap in (0, 6):
        with_head(CrosshairShape("#000000", (LineSet(gap, 6, 6, 2, 1.0),)), WALL_B).save(
            str(OUT / f"pair_gap{gap}_wallB.png"))
    print("written to", OUT)


if __name__ == "__main__":
    main()
