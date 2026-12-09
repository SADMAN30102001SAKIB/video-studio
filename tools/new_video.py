"""Start a new video: creates inputs/<next number>/{script,voice,refs,images,brand,music}.
Usage: python tools/new_video.py   (prints the new number)
"""
import pathlib

inputs = pathlib.Path("inputs")
n = max((int(p.name) for p in inputs.glob("*") if p.is_dir() and p.name.isdigit()), default=0) + 1
while True:  # claim the number atomically so parallel chats never share one
    try:
        (inputs / str(n)).mkdir()
        break
    except FileExistsError:
        n += 1
for sub in ("script", "voice", "refs", "images", "brand", "music"):
    (inputs / str(n) / sub).mkdir()
print(n)
