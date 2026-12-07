"""One numbered folder per video: inputs/<n>/ -> public/<n>/, work/<n>/, out/<n>/.
Tools call video_dir("work", some_input_path) to find where their output belongs."""
import pathlib

ROOTS = ("inputs", "public", "work", "out")


def video_id(path):
    parts = pathlib.Path(path).resolve().parts
    for i, p in enumerate(parts[:-1]):
        if p in ROOTS and parts[i + 1].isdigit():
            return parts[i + 1]
    raise SystemExit(f"{path}: expected a file under inputs/<n>/ or public/<n>/ (n = video number)")


def video_dir(root, path, *sub):
    d = pathlib.Path(root, video_id(path), *sub)
    d.mkdir(parents=True, exist_ok=True)
    return d
