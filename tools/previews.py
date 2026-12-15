"""The control panel's pictures of the scenes, taken from the scenes themselves.

    python tools/previews.py path/to/chrome [scene ...]

(the full Chrome or Chromium, not chrome-headless-shell: the shell leaves the
heavier scenes black)
draws every scene in a headless Chrome for a few seconds and saves what it
shows as images/<scene>.jpg (and docs/scenes.jpg, all of them together, for
the README). Run it again after changing a scene. Needs Pillow.
"""
import datetime
import importlib.util
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZE = (480, 300)
#: a day when every scene is in season and the wreath has three candles lit
DAY = datetime.date(2026, 12, 15)
#: Emkay's clock is shown with the weather outside, as it is when the device is online
EXTRA = {"clock": {"weather": {"temp": 3.4, "code": 3, "day": True, "place": "Kvistgård", "unit": "celsius"}}}


def catalogue():
    spec = importlib.util.spec_from_file_location("catalogue", ROOT / "catalogue.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def shoot(chrome, html, out, seconds):
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "scene.html"
        png = Path(tmp) / "shot.png"
        # no fade in: headless Chrome's virtual time doesn't run CSS transitions
        page.write_text(html.replace("opacity: 1; transition", "opacity: 0; transition"), encoding="utf-8")
        # headless Chrome now and then shoots before the first frame is
        # drawn: a black picture is taken again, with a little more time
        for attempt in range(4):
            subprocess.run([chrome, "--headless=new", "--hide-scrollbars", f"--window-size={SIZE[0]},{SIZE[1]}",
                            f"--virtual-time-budget={int((seconds + 2 * attempt) * 1000)}", f"--screenshot={png}",
                            page.as_uri()], check=True, capture_output=True)
            shot = Image.open(png).convert("RGB")
            if max(shot.convert("L").getextrema()) > 40:
                break
        shot.save(out, "JPEG", quality=82, optimize=True)


def main(chrome, only=None):
    c = catalogue()
    (ROOT / "images").mkdir(exist_ok=True)
    shots = []
    for name in c.SCENES:
        out = ROOT / "images" / f"{name}.jpg"
        if only is None or name in only:
            shoot(chrome, c.page([name], DAY, **EXTRA.get(name, {})), out, 6)
            print(name)
        shots.append(Image.open(out))
    # all of them together, four to a row, for the README
    cols, w, h = 4, SIZE[0] // 2, SIZE[1] // 2
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), "#ffffff")
    for i, shot in enumerate(shots):
        sheet.paste(shot.resize((w, h)), ((i % cols) * (w + 6), (i // cols) * (h + 6)))
    (ROOT / "docs").mkdir(exist_ok=True)
    sheet.save(ROOT / "docs" / "scenes.jpg", "JPEG", quality=85, optimize=True)


if __name__ == "__main__":
    # python tools/previews.py CHROME [scene ...]: only those scenes again (the sheet from all)
    main(sys.argv[1], set(sys.argv[2:]) or None)
