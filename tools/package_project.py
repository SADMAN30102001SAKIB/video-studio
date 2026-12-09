"""Package one video as a standalone, double-click-friendly Remotion project ZIP (no node_modules).

Usage:
  python tools/package_project.py 1 --preview V1-Preview --final V1-Final4K [--title "..."]

Collects src/videos/v<n>/ plus every shared file it imports (followed transitively), the theme,
public/fonts, public/sfx and public/<n>/, writes package.json (exact versions, scripts
studio / preview / render:4k), package-lock.json (npm --package-lock-only), .bat launchers,
START_HERE.txt (Bangla) and README.md, copies work/<n> deliverable docs into docs/,
then zips to out/<n>/v<n>_project.zip. Staging folder: work/<n>/package/v<n>_project/.
"""
import argparse
import json
import re
import shutil
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ["synced.srt", "scene_plan.md", "subtitle_sync_report.md", "motion_sync_report.md", "verification.md"]
DEPS = ["remotion", "@remotion/cli", "react", "react-dom"]
IMPORT_RE = re.compile(r"""(?:from|import)\s*["'](\.{1,2}/[^"']+)["']""")


def resolve(base: Path, spec: str) -> Path:
    p = (base.parent / spec).resolve()
    for cand in (p, *(p.with_name(p.name + ext) for ext in (".tsx", ".ts", ".json")), p / "index.ts", p / "index.tsx"):
        if cand.is_file():
            return cand
    raise SystemExit(f"Cannot resolve import {spec} from {base}")


def collect(entry_dir: Path) -> set[Path]:
    todo = [p for p in entry_dir.rglob("*") if p.is_file()]
    seen: set[Path] = set()
    while todo:
        f = todo.pop()
        if f in seen:
            continue
        seen.add(f)
        if f.suffix in (".ts", ".tsx"):
            for spec in IMPORT_RE.findall(f.read_text(encoding="utf8")):
                todo.append(resolve(f, spec))
    return seen


def bat(lines: list[str]) -> str:
    return "\r\n".join(["@echo off", "chcp 65001 >nul", "cd /d \"%~dp0\"", *lines, "echo.", "pause", ""])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("n", type=int)
    ap.add_argument("--preview", required=True)
    ap.add_argument("--final", required=True)
    ap.add_argument("--title", default="")
    a = ap.parse_args()
    n = a.n
    name = f"v{n}_project"
    stage = ROOT / "work" / str(n) / "package" / name
    if stage.exists():
        shutil.rmtree(stage)
    stage.mkdir(parents=True)

    # --- source ---------------------------------------------------------------------------
    vid_dir = ROOT / "src" / "videos" / f"v{n}"
    files = collect(vid_dir) | {ROOT / "src" / "theme.ts"}
    for f in files:
        dest = stage / f.relative_to(ROOT)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)
    (stage / "src" / "index.ts").write_text(
        'import { registerRoot } from "remotion";\nimport { RemotionRoot } from "./Root";\n\nregisterRoot(RemotionRoot);\n', encoding="utf8")
    (stage / "src" / "Root.tsx").write_text(
        f'import Video from "./videos/v{n}";\n\n'
        f"export const RemotionRoot: React.FC = () => <Video />;\n", encoding="utf8")
    for f in ("remotion.config.ts", "tsconfig.json"):
        shutil.copy2(ROOT / f, stage / f)

    # --- assets ---------------------------------------------------------------------------
    for sub in ("fonts", "sfx", str(n)):
        shutil.copytree(ROOT / "public" / sub, stage / "public" / sub)

    # --- docs -----------------------------------------------------------------------------
    (stage / "docs").mkdir()
    for d in DOCS:
        src = ROOT / "work" / str(n) / d
        if src.exists():
            shutil.copy2(src, stage / "docs" / d)
    shutil.copy2(vid_dir / "data" / "speechTiming.json", stage / "docs" / "speechTiming.json")

    # --- package.json + lock ----------------------------------------------------------------
    versions = {d: json.loads((ROOT / "node_modules" / d / "package.json").read_text())["version"] for d in DEPS}
    common = "--codec h264 --crf 16 --pixel-format yuv420p --color-space bt709 --audio-codec aac --audio-bitrate 320k"
    pkg = {
        "name": f"video-{n}", "private": True,
        "scripts": {
            "studio": "remotion studio src/index.ts",
            "preview": f"remotion render src/index.ts {a.preview} out/v{n}_preview_1080x1920_60fps.mp4 {common}",
            "render:4k": f"remotion render src/index.ts {a.final} out/v{n}_final_2160x3840_60fps.mp4 {common}",
        },
        "dependencies": versions,
    }
    (stage / "package.json").write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf8")
    subprocess.run("npm install --package-lock-only --ignore-scripts --no-audit --no-fund", cwd=stage, shell=True, check=True)

    # --- launchers --------------------------------------------------------------------------
    (stage / "1_INSTALL.bat").write_text(bat([
        "echo [1/2] Checking Node.js ...",
        "where node >nul 2>nul",
        "if errorlevel 1 (",
        "  echo Node.js is not installed.",
        "  echo Download the LTS version from https://nodejs.org , install it, then double-click this file again.",
        "  echo.", "  pause", "  exit /b 1", ")",
        "node -v",
        "echo [2/2] Installing project packages (npm ci) - first time needs internet, about 300 MB ...",
        "call npm ci",
        "if errorlevel 1 ( echo. & echo INSTALL FAILED - read the error above. ) else ( echo. & echo DONE. Next: double-click 2_OPEN_STUDIO.bat )",
    ]), encoding="utf8")
    (stage / "2_OPEN_STUDIO.bat").write_text(bat([
        "echo Opening Remotion Studio at http://localhost:3000 ... (close this window to stop it)",
        "call npm run studio",
    ]), encoding="utf8")
    (stage / "3_RENDER_PREVIEW.bat").write_text(bat([
        "echo Rendering the 1080x1920 60 fps preview ... this takes a few minutes.",
        "call npm run preview",
        f"if errorlevel 1 ( echo. & echo RENDER FAILED - read the error above. ) else ( echo. & echo DONE. File saved to: %~dp0out\\v{n}_preview_1080x1920_60fps.mp4 )",
    ]), encoding="utf8")
    (stage / "4_RENDER_FINAL_4K.bat").write_text(bat([
        "echo Rendering the native 2160x3840 60 fps final ... this takes much longer than the preview.",
        "call npm run render:4k",
        f"if errorlevel 1 ( echo. & echo RENDER FAILED - read the error above. ) else ( echo. & echo DONE. File saved to: %~dp0out\\v{n}_final_2160x3840_60fps.mp4 )",
    ]), encoding="utf8")

    tmpl = ROOT / "tools" / "package_templates"
    for t in ("START_HERE.txt", "README.md"):
        text = (tmpl / t).read_text(encoding="utf8").replace("{n}", str(n)).replace("{title}", a.title)
        text = text.replace("{preview}", a.preview).replace("{final}", a.final)
        (stage / t).write_text(text, encoding="utf-8-sig" if t.endswith(".txt") else "utf8")

    # --- zip ------------------------------------------------------------------------------
    out = ROOT / "out" / str(n) / f"{name}.zip"
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w") as z:
        for f in sorted(stage.rglob("*")):
            if f.is_file() and "node_modules" not in f.parts and f.parent.name != "out":
                method = zipfile.ZIP_STORED if f.suffix in (".mp4", ".woff2") else zipfile.ZIP_DEFLATED
                z.write(f, Path(name) / f.relative_to(stage), compress_type=method)
    print(f"{len(files)} source files; zip {out.stat().st_size / 1e6:.1f} MB -> {out}")


if __name__ == "__main__":
    main()
