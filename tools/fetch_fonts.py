"""Download Google Fonts into public/fonts/ so renders never depend on the network.

Usage:  python tools/fetch_fonts.py                       (default set below)
        python tools/fetch_fonts.py "Hind Siliguri:500;600;700" "Outfit:500;600;700;800"

Writes public/fonts/<file>.woff2 + public/fonts/fonts.json
([{family, weight, unicodeRange, file}]), which src/components/Fonts.tsx loads.
Only the bengali + latin subsets are kept (latin-ext etc. skipped).
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

DEFAULT = ["Hind Siliguri:500;600;700", "Outfit:500;600;700;800"]
KEEP = {"bengali", "latin"}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
OUT = Path(__file__).resolve().parent.parent / "public" / "fonts"


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def main() -> None:
    specs = sys.argv[1:] or DEFAULT
    fams = "&".join(
        "family=" + name.replace(" ", "+") + ":wght@" + w for name, w in (s.split(":") for s in specs)
    )
    css = get(f"https://fonts.googleapis.com/css2?{fams}&display=block").decode()
    OUT.mkdir(parents=True, exist_ok=True)
    faces, seen = [], {}
    for subset, body in re.findall(r"/\*\s*([\w-]+)\s*\*/\s*@font-face\s*{([^}]*)}", css):
        if subset not in KEEP:
            continue
        fam = re.search(r"font-family:\s*'([^']+)'", body).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", body).group(1)
        url = re.search(r"url\(([^)]+)\)", body).group(1)
        rng = re.search(r"unicode-range:\s*([^;]+);", body).group(1).strip()
        if url not in seen:  # variable fonts reuse one file for every weight
            fname = f"{fam.replace(' ', '')}-{subset}-{weight}.woff2"
            (OUT / fname).write_bytes(get(url))
            seen[url] = fname
        faces.append({"family": fam, "weight": int(weight), "unicodeRange": rng, "file": seen[url]})
    (OUT / "fonts.json").write_text(json.dumps(faces, indent=1), encoding="utf8")
    print(f"{len(faces)} faces, {len(seen)} files -> {OUT}")


if __name__ == "__main__":
    main()
