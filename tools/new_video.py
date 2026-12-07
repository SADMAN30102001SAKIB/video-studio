"""Start a new video: creates inputs/<next number>/{script,voice,refs,images,brand,music}.
Usage: python tools/new_video.py   (prints the new number)
"""
import pathlib

inputs = pathlib.Path("inputs")
taken = [int(p.name) for p in inputs.glob("*") if p.is_dir() and p.name.isdigit()]
n = max(taken, default=0) + 1
for sub in ("script", "voice", "refs", "images", "brand", "music"):
    (inputs / str(n) / sub).mkdir(parents=True, exist_ok=True)
print(n)
