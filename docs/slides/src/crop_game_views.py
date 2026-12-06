"""Crop the in-game preview images to the area around the crosshair for the progress-report slide.

Input : docs/slides/figures/game{A,B,C}_view_crosshair13.png (1920x1080, written by the Unity menu
        Research > Build All Games and Previews)
Output: docs/slides/figures/game{A,B,C}_slide.png (640x360 around the screen centre, so the crosshair
        and the enemy stay readable at slide size)

Run from the repo root:  .venv\\Scripts\\python docs\\slides\\src\\crop_game_views.py
"""
from pathlib import Path

from PIL import Image

FIG = Path("docs/slides/figures")
BOX = (640, 360, 1280, 720)  # left, top, right, bottom

for game in "ABC":
    src = FIG / f"game{game}_view_crosshair13.png"
    dst = FIG / f"game{game}_slide.png"
    with Image.open(src) as im:
        im.crop(BOX).save(dst)
    print("wrote", dst)
