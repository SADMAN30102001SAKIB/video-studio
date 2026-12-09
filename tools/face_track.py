"""Track the speaker's face in a talking-head clip so layouts can keep it framed.

Usage:  python tools/face_track.py public/<n>/main_1080.mp4 [--out src/videos/v<n>/data/faceTrack.json]

Uses OpenCV's YuNet detector (model ~230 KB, downloaded once to ~/.cache/video-studio/).
Samples every 2nd frame, keeps the largest face, fills gaps, then smooths with a ~0.8 s window
so the crop glides instead of jittering. Output (fractions of the frame):
  {"fps": 60, "step": 2, "cx": [...], "cy": [...], "h": [...]}   one entry per sampled frame
Default output: work/<n>/face_track.json.
"""
import argparse
import json
import urllib.request
from pathlib import Path

import cv2
import numpy as np

from video_paths import video_id

MODEL_URL = "https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx"
MODEL = Path.home() / ".cache" / "video-studio" / "face_detection_yunet_2023mar.onnx"
ROOT = Path(__file__).resolve().parent.parent


def smooth(x: np.ndarray, win: int) -> np.ndarray:
    if win < 2:
        return x
    pad = np.pad(x, (win, win), mode="edge")
    k = np.hanning(win * 2 + 1)
    return np.convolve(pad, k / k.sum(), mode="same")[win:-win]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out")
    ap.add_argument("--step", type=int, default=2)
    ap.add_argument("--smooth-s", type=float, default=0.8)
    a = ap.parse_args()
    if not MODEL.exists():
        MODEL.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(MODEL_URL, MODEL)
    cap = cv2.VideoCapture(a.video)
    fps = cap.get(cv2.CAP_PROP_FPS)
    W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    scale = 360 / W
    sw, sh = int(W * scale), int(H * scale)
    det = cv2.FaceDetectorYN.create(str(MODEL), "", (sw, sh), 0.6)
    cx, cy, hh = [], [], []
    i = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if i % a.step == 0:
            small = cv2.resize(frame, (sw, sh))
            _, faces = det.detect(small)
            if faces is not None and len(faces):
                x, y, w, h = max(faces, key=lambda f: f[2] * f[3])[:4]
                cx.append((x + w / 2) / sw)
                cy.append((y + h / 2) / sh)
                hh.append(h / sh)
            else:
                cx.append(np.nan); cy.append(np.nan); hh.append(np.nan)
        i += 1
    arr = [np.array(v, dtype=float) for v in (cx, cy, hh)]
    found = ~np.isnan(arr[0])
    if not found.any():
        raise SystemExit("No face found in the clip.")
    idx = np.arange(len(arr[0]))
    win = max(1, int(a.smooth_s * fps / a.step / 2))
    out = [smooth(np.interp(idx, idx[found], v[found]), win) for v in arr]
    n = video_id(a.video)
    dest = Path(a.out) if a.out else ROOT / "work" / str(n) / "face_track.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps({"fps": round(fps, 3), "step": a.step,
                                **{k: [round(float(x), 4) for x in v] for k, v in zip(("cx", "cy", "h"), out)}}))
    print(f"{found.sum()}/{len(found)} samples with a face; cy range {out[1].min():.2f}-{out[1].max():.2f}, "
          f"face height {out[2].min():.2f}-{out[2].max():.2f} -> {dest}")


if __name__ == "__main__":
    main()

