"""Forced alignment: exact script text + voiceover -> per-word timings (any language, incl. Bangla + English).
Caption text comes from the script (perfect spelling), timings from Meta's MMS aligner (torchaudio MMS_FA).
Also checks whether the recording actually matches the script and reports suspect spots.
Usage (runs in .venv-df):  .venv-df\\Scripts\\python tools/align.py public/<n>/vo.wav inputs/<n>/script/script.txt
Writes work/<n>/<audio name>.captions.json  ([{text, startMs, endMs, timestampMs, confidence}])
   and work/<n>/<audio name>.mismatch.txt   (only if suspect spots were found)
"""
import json, pathlib, re, sys
from video_paths import video_dir

import torch, torchaudio
import uroman as ur
from torchaudio.pipelines import MMS_FA as bundle

audio_path, script_path = sys.argv[1], sys.argv[2]
words = pathlib.Path(script_path).read_text(encoding="utf-8").split()

# Romanize each word separately so every script word keeps its own timing.
uro = ur.Uroman()
roman = [re.sub(r"[^a-z']", "", uro.romanize_string(w).lower()) for w in words]
latin = [bool(re.search(r"[A-Za-z]", w)) for w in words]  # English words score lower by nature

# Token sequence: script words + a "*" wildcard at the start, end and after every sentence.
# Unscripted speech (ad-libs, retakes) gets absorbed by a "*" instead of stretching real words.
seq, seq_word = ["*"], [None]
for i, r in enumerate(roman):
    if r:
        seq.append(r); seq_word.append(i)
    if re.search(r"[।.!?]$", words[i]):
        seq.append("*"); seq_word.append(None)
if seq[-1] != "*":
    seq.append("*"); seq_word.append(None)

wave, sr = torchaudio.load(audio_path)
wave = torchaudio.functional.resample(wave.mean(0, keepdim=True), sr, bundle.sample_rate)

model, tokenizer, aligner = bundle.get_model(), bundle.get_tokenizer(), bundle.get_aligner()
with torch.inference_mode():
    emission, _ = model(wave)
spans = aligner(emission[0], tokenizer(seq))
spf = wave.size(1) / emission.size(1) / bundle.sample_rate  # seconds per emission frame

# Frames where the model hears a letter (wildcard excluded). Breaths, lip smacks and room noise
# score 0 here; loudness-based detection mistook them for speech on real recordings.
labels = bundle.get_dict()
em = emission[0].clone()
em[:, labels["*"]] = float("-inf")
heard = em.argmax(-1) != labels["-"]


def letter_secs(a, b):  # seconds of letter frames between two times
    return heard[int(a / spf): int(b / spf)].sum().item() * spf


times, stars = [None] * len(words), []
for tok_word, sp in zip(seq_word, spans):
    s, e = sp[0].start * spf, sp[-1].end * spf
    if tok_word is None:
        stars.append((s, e))
    else:
        score = sum(x.score * len(x) for x in sp) / sum(len(x) for x in sp)
        times[tok_word] = (s, e, float(score))
for i in range(len(words)):  # unalignable tokens (digits, symbols) span the gap between neighbours
    if times[i] is None:
        prev_end = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
        next_start = next((times[j][0] for j in range(i + 1, len(words)) if times[j]), prev_end)
        times[i] = (prev_end, max(prev_end, next_start), None)

caps = []
for w, (s, e, sc) in zip(words, times):
    s, e = round(s * 1000), round(e * 1000)
    caps.append({"text": " " + w, "startMs": s, "endMs": e, "timestampMs": (s + e) // 2,
                 "confidence": round(sc, 3) if sc is not None else 0.0})
stem = pathlib.Path(audio_path).stem
out = video_dir("work", audio_path) / f"{stem}.captions.json"
out.write_text(json.dumps(caps, indent=1, ensure_ascii=False), encoding="utf-8")

# ---- Mismatch check -------------------------------------------------------
issues = []  # (start_s, end_s, kind, word index or None)
# 1) Unscripted speech absorbed by a wildcard (ad-lib / extra phrase / retake).
for s, e in stars:
    if letter_secs(s, e) >= 0.12:  # ~6 letters; real tests: noise 0.00 s, a spoken sentence 3.9 s
        issues.append((s, e, "speech that is not in the script (ad-lib / extra words / retake)", None))
# 2) Words squeezed far below the normal speaking rate (line skipped in the recording).
rate = sorted((t[1] - t[0]) / len(roman[i]) for i, t in enumerate(times) if roman[i] and t[2] and t[2] > 0.5)
med = rate[len(rate) // 2] if rate else 0.06
for i, (s, e, sc) in enumerate(times):
    if roman[i] and (e - s) < 0.35 * med * len(roman[i]):
        issues.append((s, e, "recording differs from the script (words changed, skipped or cut)", i))
    # Word stretched far beyond normal pace: extra words spoken mid-sentence got absorbed into it.
    # Real voices (FLEURS, 5 speakers): clean words had ≤0.6 s extra time (a spelled-out acronym),
    # a hidden 3-word ad-lib gave its neighbour 1.8 s extra. Threshold sits between.
    elif roman[i] and (e - s) > 2.5 * med * len(roman[i]) and (e - s) - med * len(roman[i]) > 1.0:
        issues.append((s, e, "speech that is not in the script (ad-lib / extra words / retake)", i))
# 3) Low match confidence (word said differently / replaced).
for i, (s, e, sc) in enumerate(times):
    if sc is not None and sc < (0.12 if latin[i] else 0.45):
        issues.append((s, e, "recording differs from the script (words changed, skipped or cut)", i))

# Merge nearby flags into one region per problem.
issues.sort()
regions = []
for s, e, kind, wi in issues:
    if regions and s - regions[-1]["end"] < 1.0:
        r = regions[-1]; r["end"] = max(r["end"], e); r["kinds"].add(kind)
        if wi is not None: r["words"].add(wi)
    else:
        regions.append({"start": s, "end": e, "kinds": {kind}, "words": {wi} if wi is not None else set()})

fmt = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
lines = []
for n, r in enumerate(regions, 1):
    near = [i for i, t in enumerate(times) if t[1] >= r["start"] - 0.5 and t[0] <= r["end"] + 0.5]
    lo, hi = (min(near), max(near)) if near else (0, 0)
    ctx = " ".join(words[max(0, lo - 2): hi + 3])
    lines.append(f"{n}. {fmt(r['start'])}–{fmt(r['end'])}: {'; '.join(sorted(r['kinds']))}\n   script there: \"{ctx}\"")
report = out.parent / f"{stem}.mismatch.txt"
if lines:
    report.write_text("Recording vs script — check these spots:\n\n" + "\n".join(lines) + "\n", encoding="utf-8")
elif report.exists():
    report.unlink()
print(f"{len(caps)} words aligned, {wave.size(1) / bundle.sample_rate:.1f}s -> {out}")
print(f"MISMATCH: {len(lines)} suspect spot(s) -> {report}" if lines else "Recording matches the script.")
