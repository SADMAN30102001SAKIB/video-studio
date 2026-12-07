"""Music tempo + beat grid for cut placement.
Usage: python tools/beats.py inputs/<n>/music/track.mp3 [--fps 30]
Writes work/<n>/<name>.beats.json  ({bpm, framesPerBeat, beats_s, beats_frame, downbeats_frame})
"""
import argparse, json, pathlib
import librosa
from video_paths import video_dir

p = argparse.ArgumentParser(); p.add_argument("audio"); p.add_argument("--fps", type=int, default=30)
a = p.parse_args()
y, sr = librosa.load(a.audio, sr=None, mono=True)
tempo, frames = librosa.beat.beat_track(y=y, sr=sr)
bpm = float(tempo if not hasattr(tempo, "__len__") else tempo[0])
beats = librosa.frames_to_time(frames, sr=sr).tolist()
bf = [round(t * a.fps) for t in beats]
res = {"bpm": round(bpm, 2), "framesPerBeat": round(a.fps * 60 / bpm, 2), "beats_s": [round(t, 3) for t in beats],
       "beats_frame": bf, "downbeats_frame": bf[::4]}
out = video_dir("work", a.audio) / (pathlib.Path(a.audio).stem + ".beats.json")
out.write_text(json.dumps(res, indent=1))
print(f"BPM {res['bpm']}, {len(beats)} beats, {res['framesPerBeat']} frames/beat -> {out}")
