"""Trial calculation for the revised recommendation score (proposal for the 12/16 report).

Not used by the app. Compares the current score parts (engine.py: V, P, O on the 2D experiment
background, 7-parameter research crosshair) with the proposed ones, computed from the pixels of
the crosshair exactly as the share code draws it (centre dot and outer lines included) on the
Unity mini-games' walls:

    V  見えやすさ   S / (S + S_std),  S = sum over crosshair pixels of (contrast ratio - 1)
                    against the wall colour; S_std = S of the standard crosshair (so standard = 0.5).
    O  隠しにくさ   1 - (share of the target disk covered by crosshair pixels, opacity-weighted),
                    averaged over the three games' target sizes.
    P  中心の分かりやすさ  1 - (distance from the centre to the nearest line + half its thickness) / 12;
                    a centre dot counts as distance 0 with its own half size.

Weights come from the player's weakness in the game that stresses each part:
    wV = min(e_A, 1)  (game A, L corner),  wO = 1 - h_B  (game B, T junction),  wP = 1 - r_C  (game C).
g(x) shapes: linear x, convex x^2, concave 1 - (1 - x)^2.

Run:  .venv\\Scripts\\python scripts\\score_revision_trial.py
"""

from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.crosshair.config import CrosshairConfig  # noqa: E402
from app.crosshair.shape import compute_geometry  # noqa: E402
from app.recommendation.engine import (  # noqa: E402
    RecommendationConfig, _luminance, _rgb, component_scores)
from app.scraper.parsers import parse_valorant_code, resolve_primary  # noqa: E402

WALL = "#BDB8AE"                      # Unity SceneKit wall colour (floor #B5B0A6 is almost the same)
TARGET_DIAMETERS_PX = {"A": 21.2, "B": 12.0, "C": 32.0}   # measured in the 12/6 play test (1080p)
P_FULL_PX = 12.0
HALF = 60                              # raster half size (px); every candidate fits


def raster(shape) -> tuple[np.ndarray, np.ndarray]:
    """Per-pixel colour (RGB 0-1) and alpha of the crosshair, centre at pixel boundary (HALF, HALF)."""
    geo = compute_geometry(shape, 1.0)
    n = 2 * HALF
    rgb = np.zeros((n, n, 3))
    alpha = np.zeros((n, n))

    def paint(rects, colour, opacity, mask_out=None):
        m = np.zeros((n, n), bool)
        for x, y, w, h in rects:
            m[HALF + y:HALF + y + h, HALF + x:HALF + x + w] = True
        if mask_out is not None:
            m &= ~mask_out
        c = np.array(_rgb(colour))
        rgb[m] = opacity * c + (1 - opacity) * rgb[m] * alpha[m, None] / np.maximum(alpha[m, None], 1e-9)
        alpha[m] = opacity + (1 - opacity) * alpha[m]
        return m

    fill = np.zeros((n, n), bool)
    for layer in geo.fill_layers:
        for x, y, w, h in layer.rects:
            fill[HALF + y:HALF + y + h, HALF + x:HALF + x + w] = True
    if geo.outline_thickness_px > 0:
        paint(geo.outline_rects, "#000000", geo.outline_opacity, mask_out=fill)
    for layer in geo.fill_layers:
        paint(layer.rects, shape.color, layer.opacity)
    return rgb, alpha


def contrast_sum(rgb: np.ndarray, alpha: np.ndarray, background: str) -> float:
    bg = np.array(_rgb(background))
    mixed = alpha[..., None] * rgb + (1 - alpha[..., None]) * bg
    lum = 0.2126 * lin(mixed[..., 0]) + 0.7152 * lin(mixed[..., 1]) + 0.0722 * lin(mixed[..., 2])
    lb = _luminance(tuple(bg))
    hi, lo = np.maximum(lum, lb), np.minimum(lum, lb)
    return float(((hi + 0.05) / (lo + 0.05) - 1)[alpha > 0].sum())


def lin(c):
    return np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def coverage(alpha: np.ndarray, diameter: float) -> float:
    ys, xs = np.mgrid[0:2 * HALF, 0:2 * HALF]
    d = np.hypot(xs + 0.5 - HALF, ys + 0.5 - HALF)
    disk = d <= diameter / 2
    return float(alpha[disk].sum() / disk.sum())


def precision(shape) -> float:
    best = None
    for ls in shape.line_sets:
        if ls.thickness > 0 and ls.opacity > 0 and (ls.length_h > 0 or ls.length_v > 0):
            v = ls.offset + ls.thickness / 2
            best = v if best is None else min(best, v)
    if shape.dot is not None and shape.dot.opacity > 0 and shape.dot.size > 0:
        v = shape.dot.size / 2
        best = v if best is None else min(best, v)
    return max(0.0, 1 - best / P_FULL_PX)


def main() -> None:
    params = json.loads((ROOT / "app/config/research_parameters.json").read_text(encoding="utf-8"))
    rec = RecommendationConfig.from_dict(params["recommendation"])
    bg_2d = params["experiment_background_color"]
    db = sqlite3.connect(ROOT / "data/app.db")
    rows = db.execute(
        "select x.crosshair_id, x.color, x.size, x.thickness, x.gap, x.outline_enabled, x.outline_thickness, "
        "x.opacity, x.fidelity, s.source_code from crosshairs x left join crosshair_sources s "
        "on s.source_id = x.source_id where x.role in ('candidate', 'baseline') order by x.crosshair_id").fetchall()

    items = []
    for cid, color, size, th, gap, ol, olt, op, fid, code in rows:
        cfg = CrosshairConfig(color, size, th, gap, bool(ol), olt, op)
        shape = resolve_primary(parse_valorant_code(code)).to_shape() if code else cfg.to_shape()
        old = component_scores(cfg, fid, rec, bg_2d, 1.0)
        rgb, alpha = raster(shape)
        items.append(dict(id=cid, old=old, S=contrast_sum(rgb, alpha, WALL),
                          cover={g: coverage(alpha, d) for g, d in TARGET_DIAMETERS_PX.items()},
                          P=precision(shape), baseline=code is None))
    s_std = next(i["S"] for i in items if i["baseline"])
    for i in items:
        i["V"] = i["S"] / (i["S"] + s_std)
        i["O"] = 1 - sum(i["cover"].values()) / len(i["cover"])

    print("id | old V   P   O   F  | new V   O   P  | S(contrast px) cover A/B/C")
    for i in items:
        o = i["old"]
        print(f"{i['id']:>2}{'*' if i['baseline'] else ' '}| {o['visibility']:.2f} {o['center_precision']:.2f} "
              f"{o['low_occlusion']:.2f} {o['source_fidelity']:.1f} | {i['V']:.2f} {i['O']:.2f} {i['P']:.2f} | "
              f"{i['S']:7.0f}  " + " ".join(f"{i['cover'][g]:.2f}" for g in "ABC"))

    cands = [i for i in items if not i["baseline"]]

    def top(wV, wO, wP, n=3, max_cover_b=None):
        pool = [i for i in cands if max_cover_b is None or i["cover"]["B"] <= max_cover_b]
        ranked = sorted(pool, key=lambda i: -(wV * i["V"] + wO * i["O"] + wP * i["P"]) / (wV + wO + wP))
        return [(i["id"], round((wV * i["V"] + wO * i["O"] + wP * i["P"]) / (wV + wO + wP), 3)) for i in ranked[:n]]

    def top_old(wV, wP, wO, n=3):
        ranked = sorted(cands, key=lambda i: -(wV * i["old"]["visibility"] + wP * i["old"]["center_precision"]
                                               + wO * i["old"]["low_occlusion"]) / (wV + wP + wO))
        return [i["id"] for i in ranked[:n]]

    print("\nOne part weighted most (1 : 0.1 : 0.1)")
    for name, w in (("V", (1, .1, .1)), ("O", (.1, 1, .1)), ("P", (.1, .1, 1))):
        print(f"  {name}: new {top(*w)}   old {top_old(w[0], w[2], w[1])}")

    play = {"e_A": 1.31, "h_B": 0.38, "r_C": 0.54}   # 12/6 play test, standard crosshair
    x = {"V": min(play["e_A"], 1), "O": 1 - play["h_B"], "P": 1 - play["r_C"]}
    print("\nPlay-test weakness", x)
    for name, g in (("linear x", lambda v: v), ("convex x^2", lambda v: v * v),
                    ("concave 1-(1-x)^2", lambda v: 1 - (1 - v) ** 2)):
        w = {k: g(v) for k, v in x.items()}
        print(f"  {name:18} w={{V {w['V']:.2f}, O {w['O']:.2f}, P {w['P']:.2f}}} top {top(w['V'], w['O'], w['P'])}"
              f"   excluding >50% of B head covered: {top(w['V'], w['O'], w['P'], max_cover_b=0.5)}")
    print("\nExcluded by the 50% rule:", [i["id"] for i in cands if i["cover"]["B"] > 0.5])
    for name, w in (("V", (1, .1, .1)), ("O", (.1, 1, .1)), ("P", (.1, .1, 1))):
        print(f"  {name} most, with the rule: {top(*w, max_cover_b=0.5)}")


if __name__ == "__main__":
    main()
