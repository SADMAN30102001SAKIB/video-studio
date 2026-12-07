"""Study a reference reel: shot cuts, pacing stats, one still per shot.
Usage: python tools/analyze_ref.py inputs/<n>/refs/reel.mp4 [--threshold 27]
Writes work/<n>/refs/<name>/{shots.json, shot_###.jpg}
"""
import argparse, json, pathlib, subprocess
from scenedetect import detect, ContentDetector
from video_paths import video_dir

p = argparse.ArgumentParser(); p.add_argument("video"); p.add_argument("--threshold", type=float, default=27.0)
a = p.parse_args()
src = pathlib.Path(a.video); out = video_dir("work", src, "refs", src.stem)
scenes = detect(str(src), ContentDetector(threshold=a.threshold))
shots = [{"start": round(s.get_seconds(), 3), "end": round(e.get_seconds(), 3)} for s, e in scenes]
if not shots:  # single continuous shot
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                               capture_output=True, text=True).stdout)
    shots = [{"start": 0.0, "end": round(dur, 3)}]
for i, s in enumerate(shots):
    mid = (s["start"] + s["end"]) / 2
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{mid:.3f}", "-i", str(src), "-frames:v", "1",
                    "-vf", "scale=540:-2", str(out / f"shot_{i:03d}.jpg")], check=True)
lens = [s["end"] - s["start"] for s in shots]
total = shots[-1]["end"]
stats = {"shots": len(shots), "duration": total, "avg_shot_s": round(sum(lens) / len(lens), 2),
         "min_shot_s": round(min(lens), 2), "max_shot_s": round(max(lens), 2), "cuts_per_10s": round(len(shots) / total * 10, 1)}
(out / "shots.json").write_text(json.dumps({"stats": stats, "shots": shots}, indent=1))
print(stats, "->", out)
