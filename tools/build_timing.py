"""Build the central timing file for a talking-head explainer from word alignment + a scene plan.

Usage:
  python tools/build_timing.py src/videos/v<n>/data/plan.json
The plan names its inputs (captions JSON from align.py, original SRT) and output paths.

Writes:
  src/videos/v<n>/data/speechTiming.json  - words, phrases, scenes, layout modes, cues, SFX (ms + frames)
  work/<n>/synced.srt                      - subtitles grouped into phrases, original wording, audio timing
  work/<n>/scene_plan.md                   - scene-by-scene plan (mode, narration, graphics, cues, reason)
  work/<n>/subtitle_sync_report.md         - original vs corrected timestamps per SRT line + confidence
  work/<n>/motion_sync_report.md           - every visual cue -> frame -> time -> trigger word

Plan format (word numbers are 1-based positions in the aligned word list):
  {"fps":60, "captions":"work/1/vo.captions.json", "srt":"inputs/1/audio SRT/audio.srt",
   "mismatch":"work/1/vo.mismatch.txt", "leadFrames":8, "transitionFrames":18,
   "maxWordsPerPhrase":4, "pauseBreakMs":220, "tailMs":150, "keywords":["অফার", ...],
   "scenes":[{"id":"S1", "mode":"split|face|graphics", "fromWord":1, "graphic":"OfferBadges",
              "transition":"layout|wipe|swap", "graphicsDesc":"...", "reason":"...",
              "sfx":[{"file":"whoosh.wav","atScene":true,"volume":0.3}],
              "cues":[{"id":"badgeOffer","word":4,"offsetMs":-60,"sfx":"pop.wav","volume":0.4,"desc":"..."}]}]}
"""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUNCT_BREAK = ("।", "?", "!", ".", ",", ";", ":")


def ms_to_srt(ms: float) -> str:
    ms = max(0, int(round(ms)))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def mmss(ms: float) -> str:
    return f"{int(ms // 60000)}:{(ms % 60000) / 1000:06.3f}"


def parse_srt(path: Path):
    blocks = re.split(r"\r?\n\s*\r?\n", path.read_text(encoding="utf-8-sig").strip())
    out = []
    for b in blocks:
        lines = [l for l in b.splitlines() if l.strip()]
        if len(lines) < 3:
            continue
        a, z = [t.strip() for t in lines[1].split("-->")]
        conv = lambda t: (lambda h, m, s: (int(h) * 3600 + int(m) * 60) * 1000 + float(s.replace(",", ".")) * 1000)(*t.split(":"))
        out.append({"n": int(lines[0]), "startMs": conv(a), "endMs": conv(z), "text": " ".join(lines[2:])})
    return out


def parse_mismatch(path: Path):
    spans = []
    if path.exists():
        for m in re.finditer(r"(\d+):(\d+(?:\.\d+)?)[–-](\d+):(\d+(?:\.\d+)?)", path.read_text(encoding="utf8")):
            a = (int(m.group(1)) * 60 + float(m.group(2))) * 1000
            z = (int(m.group(3)) * 60 + float(m.group(4))) * 1000
            spans.append((a, z))
    return spans


def main() -> None:
    plan_path = Path(sys.argv[1]).resolve()
    plan = json.loads(plan_path.read_text(encoding="utf8"))
    fps = plan["fps"]
    f = lambda ms: int(math.floor(ms * fps / 1000 + 1e-6))  # frame containing that instant
    caps_raw = json.loads((ROOT / plan["captions"]).read_text(encoding="utf8"))
    caps = caps_raw if isinstance(caps_raw, list) else caps_raw["captions"]
    n = re.search(r"v(\d+)", plan_path.parent.parent.name).group(1)
    work = ROOT / "work" / n
    duration_ms = plan["durationMs"]
    total_frames = math.ceil(duration_ms * fps / 1000)
    kw = set(plan.get("keywords", []))
    mism = parse_mismatch(ROOT / plan["mismatch"]) if plan.get("mismatch") else []

    words = []
    for i, c in enumerate(caps, start=1):
        text = c["text"].strip()
        bare = text.strip("।,?!.;: ")
        words.append({
            "i": i, "text": text, "startMs": c["startMs"], "endMs": c["endMs"],
            "startFrame": f(c["startMs"]), "endFrame": f(c["endMs"]),
            "confidence": round(c.get("confidence") or 0, 2), "keyword": bare in kw,
        })

    # --- phrases ---------------------------------------------------------------------------
    # 1) hard breaks at sentence punctuation and real pauses; 2) inside each segment, a DP picks
    # the fewest, most even chunks within maxWords/maxChars, preferring to break before conjunctions.
    max_w, max_c = plan["maxWordsPerPhrase"], plan.get("maxCharsPerPhrase", 26)
    conj = set(plan.get("breakBefore", []))
    keep = set(plan.get("keepTogether", []))  # word pairs never split across two phrases
    segments, cur = [], []
    for k, w in enumerate(words):
        cur.append(w)
        nxt = words[k + 1] if k + 1 < len(words) else None
        if nxt is None or w["text"].endswith(PUNCT_BREAK) or nxt["startMs"] - w["endMs"] >= plan["pauseBreakMs"]:
            segments.append(cur)
            cur = []
    phrases = []
    for seg in segments:
        L = len(seg)
        chars = lambda i, j: sum(len(x["text"]) for x in seg[i:j]) + (j - i - 1)
        target = chars(0, L) / max(1, math.ceil(chars(0, L) / max_c))
        best = [0.0] + [math.inf] * L
        back = [0] * (L + 1)
        for j in range(1, L + 1):
            for i in range(max(0, j - max_w), j):
                c = chars(i, j)
                if c > max_c and j - i > 1:
                    continue
                cost = best[i] + 10 + (c - target) ** 2 / 40 + (6 if j - i == 1 and L > 1 else 0)
                if j < L and seg[j]["text"].strip("।,?!.;: ") in conj:
                    cost -= 3
                if j < L and f"{seg[j - 1]['text']} {seg[j]['text']}".strip("।,?!.;: ") in keep:
                    cost += 12
                if cost < best[j]:
                    best[j], back[j] = cost, i
        cuts, j = [], L
        while j > 0:
            cuts.append((back[j], j))
            j = back[j]
        phrases += [seg[a:b] for a, b in reversed(cuts)]
    ph_out = []
    for p_i, p in enumerate(phrases):
        nxt_start = phrases[p_i + 1][0]["startMs"] if p_i + 1 < len(phrases) else duration_ms
        show_end = min(nxt_start, p[-1]["endMs"] + plan["tailMs"], duration_ms)
        ph_out.append({
            "id": f"P{p_i + 1:02d}", "text": " ".join(w["text"] for w in p),
            "words": [w["i"] for w in p],
            "startMs": p[0]["startMs"], "endMs": p[-1]["endMs"], "showUntilMs": show_end,
            "startFrame": f(p[0]["startMs"]), "showUntilFrame": f(show_end),
        })

    # --- scenes ---------------------------------------------------------------------------
    lead = plan["leadFrames"]
    scenes = []
    for s_i, s in enumerate(plan["scenes"]):
        w0 = words[s["fromWord"] - 1]
        start_f = 0 if s_i == 0 else max(0, w0["startFrame"] - lead)
        scenes.append({**{k: v for k, v in s.items() if k not in ("cues", "sfx")}, "startFrame": start_f})
    for s_i, s in enumerate(scenes):
        s["endFrame"] = scenes[s_i + 1]["startFrame"] if s_i + 1 < len(scenes) else total_frames
        s["startMs"] = round(s["startFrame"] * 1000 / fps, 1)
        s["endMs"] = round(s["endFrame"] * 1000 / fps, 1)
        last_word = (plan["scenes"][s_i + 1]["fromWord"] - 1) if s_i + 1 < len(scenes) else len(words)
        s["words"] = [s["fromWord"], last_word]
        s["narration"] = " ".join(w["text"] for w in words[s["fromWord"] - 1:last_word])

    sfx, cues_all = [], []
    for s_i, (s, src) in enumerate(zip(scenes, plan["scenes"])):
        s["cues"] = []
        for c in src.get("cues", []):
            w = words[c["word"] - 1]
            ms = w["startMs"] + c.get("offsetMs", 0)
            cue = {"id": c["id"], "word": c["word"], "wordText": w["text"], "wordMs": w["startMs"],
                   "ms": round(ms, 1), "frame": f(ms), "localFrame": f(ms) - s["startFrame"],
                   "desc": c.get("desc", "")}
            s["cues"].append(cue)
            cues_all.append((s, cue))
            if c.get("sfx"):
                # SFX lands 2 frames before the visual hit
                sfx.append({"file": c["sfx"], "frame": max(0, cue["frame"] - 2), "volume": c.get("volume", 0.4), "cue": c["id"]})
        for x in src.get("sfx", []):
            if x.get("atScene"):
                sfx.append({"file": x["file"], "frame": max(0, s["startFrame"] - x.get("preFrames", 4)),
                            "volume": x.get("volume", 0.3), "cue": f"{s['id']}-transition"})
    sfx.sort(key=lambda x: x["frame"])
    for x in sfx:
        x["ms"] = round(x["frame"] * 1000 / fps, 1)

    layout_changes = []
    for a, b in zip(scenes, scenes[1:]):
        if a["mode"] != b["mode"] or b.get("transition") == "wipe":
            layout_changes.append({"frame": b["startFrame"], "ms": b["startMs"], "from": a["mode"], "to": b["mode"],
                                   "type": b.get("transition", "layout"), "frames": plan["transitionFrames"]})

    out = {
        "fps": fps, "durationMs": duration_ms, "durationInFrames": total_frames,
        "transitionFrames": plan["transitionFrames"], "audio": plan["audio"],
        "words": words, "phrases": ph_out, "scenes": scenes, "layoutChanges": layout_changes, "sfx": sfx,
    }
    out_path = plan_path.parent / "speechTiming.json"
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")

    # --- synced SRT ------------------------------------------------------------------------
    work.mkdir(parents=True, exist_ok=True)
    srt = [f"{k}\n{ms_to_srt(p['startMs'])} --> {ms_to_srt(p['showUntilMs'])}\n{p['text']}\n" for k, p in enumerate(ph_out, 1)]
    (work / "synced.srt").write_text("\n".join(srt), encoding="utf-8")

    # --- subtitle sync report ----------------------------------------------------------------
    orig = parse_srt(ROOT / plan["srt"])
    tokens = [t for line in orig for t in line["text"].split()]
    assert len(tokens) == len(words) and all(a == b["text"] for a, b in zip(tokens, words)), \
        "SRT wording and aligned words differ - re-run align.py on the SRT text"
    in_mism = lambda w: any(a - 100 <= w["startMs"] <= z + 100 for a, z in mism)
    rep = ["# Subtitle sync report", "",
           f"Method: Meta MMS forced alignment (torchaudio, `tools/align.py`) of the master MP3 against the SRT text verbatim; "
           f"words regrouped into phrases of <= {plan['maxWordsPerPhrase']} words, breaking at punctuation and pauses >= {plan['pauseBreakMs']} ms; "
           f"each phrase shows from its first word onset to its last word end + {plan['tailMs']} ms (never past the next phrase).",
           f"Audio length: {duration_ms / 1000:.3f} s. Original SRT ends at {orig[-1]['endMs'] / 1000:.1f} s, i.e. its fixed 2-second blocks "
           "do not follow the voice; every line was re-timed from the audio.", "",
           "## Per original SRT line", "",
           "| # | Text | Original | Corrected (from audio) | Shift (start) | Line-break confidence |",
           "|---|---|---|---|---|---|"]
    pos = 0
    for line in orig:
        cnt = len(line["text"].split())
        ws = words[pos:pos + cnt]
        pos += cnt
        last, nxt = ws[-1], (words[pos] if pos < len(words) else None)
        gap = (nxt["startMs"] - last["endMs"]) if nxt else 999
        confs = [last["confidence"]] + ([nxt["confidence"]] if nxt else [])
        flagged = in_mism(last) or (nxt is not None and in_mism(nxt))
        if min(confs) >= 0.6 and gap >= 60 and not flagged:
            level = "High"
        elif min(confs) >= 0.3 and not flagged:
            level = "Medium"
        else:
            level = "Low" + (" (mismatch-check spot)" if flagged else "")
        rep.append(f"| {line['n']} | {line['text']} | {ms_to_srt(line['startMs'])} → {ms_to_srt(line['endMs'])} | "
                   f"{ms_to_srt(ws[0]['startMs'])} → {ms_to_srt(last['endMs'])} | {(ws[0]['startMs'] - line['startMs']) / 1000:+.2f} s | {level} (gap {gap:.0f} ms) |")
    rep += ["", "## Phrases shown on screen", "", "| Phrase | Text | Start | Hidden at | Frames |", "|---|---|---|---|---|"]
    rep += [f"| {p['id']} | {p['text']} | {mmss(p['startMs'])} | {mmss(p['showUntilMs'])} | {p['startFrame']}–{p['showUntilFrame']} |" for p in ph_out]
    low = [w for w in words if w["confidence"] < 0.3]
    rep += ["", "## Words to check by ear", "",
            "Low alignment score (< 0.3). Mostly English loanwords, which score lower by design:", ""]
    rep += [f"- {mmss(w['startMs'])} — {w['text']} (score {w['confidence']})" for w in low]
    if mism:
        rep += ["", "Mismatch-check spots (the checker compares the letters it hears with the script; fast speech and "
                "English words can trigger it):", ""]
        rep += [f"- {mmss(a)}–{mmss(z)}" for a, z in mism]
    (work / "subtitle_sync_report.md").write_text("\n".join(rep) + "\n", encoding="utf8")

    # --- scene plan ------------------------------------------------------------------------
    mode_name = {"split": "A — 50/50 split", "face": "B — full-screen face", "graphics": "C — full-screen motion graphics"}
    sp = ["# Scene-by-scene plan", "", f"{fps} fps · {total_frames} frames · {duration_ms / 1000:.3f} s · 1080×1920 design space (scaled ×2 for 4K)", ""]
    for s in scenes:
        sp += [f"## {s['id']} · {mmss(s['startMs'])} → {mmss(s['endMs'])} (frames {s['startFrame']}–{s['endFrame']})", "",
               f"- **Layout:** {mode_name[s['mode']]}",
               f"- **Narration:** {s['narration']}",
               f"- **Graphics:** {s.get('graphicsDesc', '—')}",
               f"- **Transition in:** {s.get('transitionDesc', s.get('transition', '—'))}",
               f"- **Cues:** " + ("; ".join(f"{c['id']} @ {mmss(c['ms'])} (f{c['frame']}, “{c['wordText']}”)" for c in s["cues"]) or "—"),
               f"- **SFX:** " + (", ".join(f"{x['file']} f{x['frame']}" for x in sfx if x["frame"] >= s["startFrame"] - 6 and x["frame"] < s["endFrame"] - 6) or "none"),
               f"- **Why this layout:** {s.get('reason', '')}", ""]
    (work / "scene_plan.md").write_text("\n".join(sp), encoding="utf8")

    # --- motion graphics sync report ----------------------------------------------------------
    mg = ["# Motion graphics sync report", "",
          "Each visual cue is anchored to the onset of a spoken word (from forced alignment). The entrance starts at the cue frame; "
          "SFX fire 2 frames before it. Layout changes start a few frames before the first word of the new scene.", "",
          "| Scene | Cue | Frame | Time | Trigger word (onset) | What happens |", "|---|---|---|---|---|---|"]
    mg += [f"| {s['id']} | {c['id']} | {c['frame']} | {mmss(c['ms'])} | {c['wordText']} ({mmss(c['wordMs'])}) | {c['desc']} |" for s, c in cues_all]
    mg += ["", "## Layout changes", "", "| Frame | Time | From → To | Type |", "|---|---|---|---|"]
    mg += [f"| {l['frame']} | {mmss(l['ms'])} | {l['from']} → {l['to']} | {l['type']} ({l['frames']} frames) |" for l in layout_changes]
    mg += ["", "## SFX", "", "| Frame | Time | File | Volume | Cue |", "|---|---|---|---|---|"]
    mg += [f"| {x['frame']} | {mmss(x['ms'])} | {x['file']} | {x['volume']} | {x['cue']} |" for x in sfx]
    (work / "motion_sync_report.md").write_text("\n".join(mg) + "\n", encoding="utf8")

    print(f"{len(words)} words, {len(ph_out)} phrases, {len(scenes)} scenes, {len(sfx)} sfx -> {out_path}")


if __name__ == "__main__":
    main()
