"""Contact sheets for verifying a rendered explainer against its timing file.

Usage:  python tools/check_frames.py out/<n>/<render>.mp4 src/videos/v<n>/data/speechTiming.json

Writes to work/<n>/check/:
  overview.jpg   one frame per second (whole video)
  phrases_*.jpg  for every caption phrase: 1 frame before it appears, 3 frames after, its last shown frame
                 and 1 frame after it is hidden (labels show frame + spoken text)
  layouts.jpg    every layout change: −6, 0, +9, +20 frames
  cues.jpg       every visual cue: its frame and +12 frames
Frames are read sequentially (exact frame numbers, no seek drift).
"""
import json
import sys
from pathlib import Path

import cv2
from PIL import Image, ImageDraw, ImageFont

from video_paths import video_dir

THUMB_W = 270


def font(size: int):
    for f in ("C:/Windows/Fonts/Nirmala.ttc", "C:/Windows/Fonts/arial.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def sheet(items, frames, cols, path, f):
    th = int(THUMB_W * 16 / 9)
    rows = (len(items) + cols - 1) // cols
    img = Image.new("RGB", (cols * THUMB_W, rows * (th + 44)), "white")
    d = ImageDraw.Draw(img)
    for k, (fr, label) in enumerate(items):
        x, y = (k % cols) * THUMB_W, (k // cols) * (th + 44)
        if fr in frames:
            img.paste(frames[fr].resize((THUMB_W, th)), (x, y))
        d.text((x + 4, y + th + 2), label[:40], fill="black", font=f)
    img.save(path, quality=85)


def main() -> None:
    video, timing_path = sys.argv[1], sys.argv[2]
    t = json.loads(Path(timing_path).read_text(encoding="utf8"))
    out = video_dir("work", video, "check")
    groups = {}
    for p in t["phrases"]:
        groups.setdefault("phrases", []).extend([
            (p["startFrame"] - 1, f"{p['id']} f{p['startFrame'] - 1} before"),
            (p["startFrame"] + 3, f"{p['id']} f{p['startFrame'] + 3} {p['text']}"),
            (p["showUntilFrame"] - 1, f"{p['id']} f{p['showUntilFrame'] - 1} last"),
            (p["showUntilFrame"], f"{p['id']} f{p['showUntilFrame']} after"),
        ])
    for s in t["scenes"][1:]:
        for d in (-6, 0, 9, 20):
            groups.setdefault("layouts", []).append((s["startFrame"] + d, f"{s['id']} {s['mode']} {d:+d}"))
    for s in t["scenes"]:
        for c in s["cues"]:
            groups.setdefault("cues", []).extend([(c["frame"], f"{s['id']}.{c['id']} f{c['frame']}"), (c["frame"] + 12, f"  +12")])
    groups["overview"] = [(i * t["fps"], f"{i}s") for i in range(int(t["durationInFrames"] / t["fps"]) + 1)]
    need = {fr for items in groups.values() for fr, _ in items}
    cap = cv2.VideoCapture(video)
    frames, i = {}, 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if i in need:
            frames[i] = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        i += 1
    f = font(15)
    sheet(groups["overview"], frames, 10, out / "overview.jpg", f)
    sheet(groups["layouts"], frames, 8, out / "layouts.jpg", f)
    sheet(groups["cues"], frames, 8, out / "cues.jpg", f)
    ph = groups["phrases"]
    for k in range(0, len(ph), 48):
        sheet(ph[k:k + 48], frames, 8, out / f"phrases_{k // 48 + 1}.jpg", f)
    print(f"{i} frames read; sheets -> {out}")


if __name__ == "__main__":
    main()
