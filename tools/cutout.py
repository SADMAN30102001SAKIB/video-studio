"""Remove backgrounds (product/person photos) -> transparent PNGs in public/cutouts/.
Usage: python tools/cutout.py inputs/images/photo.jpg [more files or a folder]
"""
import pathlib, sys
from rembg import remove, new_session

session = new_session("isnet-general-use")
out = pathlib.Path("public/cutouts"); out.mkdir(parents=True, exist_ok=True)
files = []
for arg in sys.argv[1:]:
    p = pathlib.Path(arg)
    files += [f for f in p.iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}] if p.is_dir() else [p]
for f in files:
    (out / (f.stem + ".png")).write_bytes(remove(f.read_bytes(), session=session))
    print("cut:", f.name)
