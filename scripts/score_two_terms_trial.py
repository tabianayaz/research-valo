"""Trial calculation for the 12/23 report: score with two terms (V and O), P removed.

Follows the professor's 12/16 comments: separate "can the player see the crosshair" (V, colour and
amount, computed on game A's light wall) from "can the player see the enemy" (O, share of game B's
12 px head covered, opacity-weighted). Weights from the player's miss rate in the game that stresses
each term: wV = 1 - h_A, wO = 1 - h_B (h = hits / trials, timeouts count as misses, as in the prototype).
Candidates covering more than half of B's head are excluded. Compared with last week's three-term score.

Also prints the numbers for the manipulation-check pairs (same shape white vs black; same lines gap 0 vs 6)
on game A's wall and on a mid-grey wall proposed for game B.

Run:  .venv\\Scripts\\python scripts\\score_two_terms_trial.py
"""

from __future__ import annotations

import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))

from app.crosshair.config import CrosshairConfig  # noqa: E402
from app.crosshair.shape import CrosshairShape, LineSet  # noqa: E402
from app.scraper.parsers import parse_valorant_code, resolve_primary  # noqa: E402
from score_revision_trial import WALL, contrast_sum, coverage, precision, raster  # noqa: E402

MID_GREY = "#777777"          # proposed game B wall: white and black equally visible
HEAD_B = 12.0


def shapes():
    db = sqlite3.connect(f"file:{ROOT / 'data' / 'app.db'}?mode=ro", uri=True)
    rows = db.execute(
        "select x.crosshair_id, x.color, x.size, x.thickness, x.gap, x.outline_enabled, x.outline_thickness, "
        "x.opacity, s.source_code from crosshairs x left join crosshair_sources s on s.source_id = x.source_id "
        "where x.role in ('candidate', 'baseline') order by x.crosshair_id").fetchall()
    for cid, color, size, th, gap, ol, olt, op, code in rows:
        cfg = CrosshairConfig(color, size, th, gap, bool(ol), olt, op)
        yield cid, code is None, (resolve_primary(parse_valorant_code(code)).to_shape() if code else cfg.to_shape())


def main() -> None:
    items = []
    for cid, is_std, shape in shapes():
        rgb, alpha = raster(shape)
        items.append(dict(id=cid, std=is_std, S=contrast_sum(rgb, alpha, WALL), coverB=coverage(alpha, HEAD_B),
                          P=precision(shape)))
    s_std = next(i["S"] for i in items if i["std"])
    for i in items:
        i["V"] = i["S"] / (i["S"] + s_std)
        i["O"] = 1 - i["coverB"]
    print("id   V(A wall)  O(B head)  P")
    for i in items:
        print(f"{i['id']:>2}{'*' if i['std'] else ' '}  {i['V']:.2f}       {i['O']:.2f}       {i['P']:.2f}")

    cands = [i for i in items if not i["std"]]
    kept = [i for i in cands if i["coverB"] <= 0.5]
    print("excluded (> 50 % of B head):", [i["id"] for i in cands if i["coverB"] > 0.5])

    def top(wV, wO, wP=0.0, pool=kept):
        key = lambda i: (wV * i["V"] + wO * i["O"] + wP * i["P"]) / (wV + wO + wP)
        return [(i["id"], round(key(i), 3)) for i in sorted(pool, key=key, reverse=True)[:3]]

    print("\nTwo terms (V, O):")
    for name, w in (("V heavy 1:0.1", (1, .1)), ("O heavy 0.1:1", (.1, 1)), ("equal", (1, 1)),
                    ("play test wV=1-h_A=0.80, wO=1-h_B=0.62", (.80, .62))):
        print(f"  {name:40} {top(*w)}")
    print("With P (equal weights, for comparison):", top(1, 1, 1))

    print("\nManipulation-check pairs (V relative to the standard on that wall; O on B's head):")
    for wall in (WALL, MID_GREY):
        std_rgb, std_a = raster(next(s for c, st, s in shapes() if st))
        ref = contrast_sum(std_rgb, std_a, wall)
        for name, colour in (("white", "#FFFFFF"), ("black", "#000000")):
            r, a = raster(CrosshairShape(colour, (LineSet(3, 6, 6, 2, 1.0),)))
            s = contrast_sum(r, a, wall)
            print(f"  wall {wall}  V pair {name}: V = {s / (s + ref):.2f}   cover B {coverage(a, HEAD_B):.2f}")
    for gap in (0, 6):
        r, a = raster(CrosshairShape("#000000", (LineSet(gap, 6, 6, 2, 1.0),)))
        print(f"  O pair gap {gap}: contrast sum on A wall {contrast_sum(r, a, WALL):.0f}, "
              f"cover A chest {coverage(a, 21.2):.2f}, cover B head {coverage(a, HEAD_B):.2f}")


if __name__ == "__main__":
    main()
