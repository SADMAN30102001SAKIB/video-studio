# Video Studio — social media motion-graphics pipeline

Remotion (React) for animation, ffmpeg for audio/encoding, Python tools for analysis.
**Always load the `remotion-motion-graphics` skill before writing any Remotion code** and
follow its rules (theme object, no linear easing, 5-layer stack, render → inspect frames → fix).

## Fresh-machine setup (run automatically if anything below is missing)
1. System tools (Windows): `winget install -e --id OpenJS.NodeJS.LTS`, `winget install -e --id Python.Python.3.11`, `winget install -e --id Gyan.FFmpeg.Essentials`. Open a new shell afterwards so PATH updates.
2. Python (two venvs — `.venv-df` holds the torch tools, DeepFilterNet + `align.py`, because DeepFilterNet needs numpy 1.x; the rest needs numpy 2):
   `py -3.11 -m venv .venv` → `.venv\Scripts\pip install -r requirements.txt`
   `py -3.11 -m venv .venv-df` → `.venv-df\Scripts\pip install -r requirements-denoise.txt`
3. Node: `npm ci` (exact versions from package-lock.json). An esbuild "allow-scripts" warning is harmless.
4. Verify: `npx remotion render src/index.ts SmokeTest out/smoketest.mp4`. First use downloads models once, outside this folder (Remotion browser, MMS aligner ~1.2 GB, rembg ~170 MB, DeepFilterNet ~8 MB).
- `.venv/`, `.venv-df/` and `node_modules/` never travel between PCs — always rebuild them. (A full rebuild from a clean copy has not been tested end to end yet — each piece was verified separately; on the first new PC, run all four steps and fix anything that breaks.)
- When adding a Python package: install it, run `pip check`, then pin it in the matching requirements file.
- The `remotion-motion-graphics` skill comes from the user's Claude account (plugin), not this folder. If it's missing, ask the user to sign in with that account; meanwhile follow the rules summarized at the top.

## Folders
| Path | What goes there |
|---|---|
| `inputs/script/` | The ad script |
| `inputs/voice/` | Raw voiceover recordings (never edit in place) |
| `inputs/refs/` | Reference reels + style screenshots (NOT bundled — keep out of `public/`) |
| `inputs/images/` | Raw photos / graphics |
| `inputs/brand/` | Logo, fonts, colour notes |
| `inputs/music/` | Music beds, SFX |
| `public/` | Only processed assets the video actually uses (load with `staticFile()`) |
| `work/` | Generated analysis: captions JSON, beat grids, reference shot stills, test frames |
| `out/` | Renders |
| `src/` | Remotion: `theme.ts` → `Root.tsx` (one `<Composition>` per video/cutdown) → `scenes/` → `components/` |
| `tools/` | Python helpers — run from the repo root with `.venv\Scripts\python`, except `align.py` → `.venv-df\Scripts\python` |

## Pipeline
1. **Study references** — `python tools/analyze_ref.py inputs/refs/<reel>.mp4` → pacing stats + one still per shot in `work/refs/<reel>/`. Look at the stills; note type, colour, transitions, shot length.
2. **Clean voice** — `.venv-df\Scripts\deepFilter inputs/voice/vo.wav -o work/` (or ffmpeg `afftdn`), then loudness: `ffmpeg -i in.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 public/vo.wav`.
3. **Word timing** — `.venv-df\Scripts\python tools/align.py public/vo.wav inputs/script/script.txt` → `work/vo.captions.json` (feeds `@remotion/captions`; align scenes to word `startMs`).
   - Forced alignment (Meta MMS via torchaudio): caption text = the script verbatim; on Bangla 87% of words within 1 frame, 95% within 2; ~1× real time on CPU.
   - Script = plain UTF-8 text of exactly what is spoken (remove stage directions). The user sends **.txt (Unicode) — preferred — or PDF**. Bangla text extracted from PDFs is often scrambled (vowel signs reordered, conjuncts broken): show the extracted text to the user and get it confirmed before aligning, or ask for the .txt. If text looks like `Avgvi †mvbvi` it was typed in Bijoy (non-Unicode) — needs a Bijoy→Unicode conversion first (not built yet). Mixed Bangla+English works (English words score lower, 0.25–0.75 — normal). Digits take the gap between neighbours; write numbers as Bangla words if they must land exactly.
   - **Mismatch check — always read it.** It prints "Recording matches the script." or writes `work/<audio>.mismatch.txt` with timestamps of changed/skipped words or unscripted speech. Ask the user what they actually said there, fix the script, re-align until it matches — captions must never show words that weren't spoken. Verified on TTS tests only; if real recordings give false alarms, tune the thresholds in align.py and note it here.
4. **Beat grid** — `python tools/beats.py inputs/music/<track>.mp3` → BPM, frames/beat, beat frames for cuts.
5. **Cutouts** — `python tools/cutout.py inputs/images/` → transparent PNGs in `public/cutouts/`.
6. **Scratch VO (optional)** — `.venv\Scripts\edge-tts --voice bn-BD-PradeepNeural --file inputs/script/script.txt --write-media work/scratch.mp3` (or `bn-BD-NabanitaNeural`) to lock timing before the real recording.
7. **Build** in `src/`, preview with `npm run studio`.
8. **Render + verify** — `npx remotion render src/index.ts <Id> out/<name>.mp4 --codec h264 --crf 16`, extract frames with ffmpeg, inspect, fix, re-render.
9. **Deliver** one master per aspect ratio: 1080×1920 (Reels/TikTok/Shorts), 1080×1080 (feed), 1920×1080 (YouTube). Social loudness target −14 LUFS.

## Installed extras
- `src/components/GsapTimeline.tsx` — `useGsapTimeline()` drives GSAP from the frame clock (deterministic). Never let GSAP/CSS animations run on wall-clock time.
- `@remotion/three` + three.js (3D), `@remotion/lottie` (Lottie JSON from LottieFiles → `public/lottie/`), `@remotion/google-fonts`, `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/captions`, `@remotion/media-utils` (audio-reactive).
- All `@remotion/*` packages must stay on the **same version** as `remotion`.

## Working with the user
- Solo creator making eye-catching, varied social ad campaigns. Wants decisive recommendations (no "it depends") and lean setups (no bloat). Chose Remotion over HyperFrames.
- **Every video is Bangla (bn-BD) and always comes with a script.** Captions, fonts (Bengali glyph support, e.g. Hind Siliguri / Noto Sans Bengali via Google Fonts) and timing tools must handle Bangla.
- Internet is slow (~0.5 MB/s at times): state download sizes before big installs and avoid unnecessary ones.
- The user only touches `inputs/` (drops assets) and reads `out/`. Everything else is Claude's to manage — never ask them to install anything; install it yourself (venv / npm).
- Show an early style test (a few seconds) before building a full video.

## Maintaining this pipeline (do this every session)
- When something new gets solved (SFX kit, caption style, export preset, effect component), save it as a reusable piece in `tools/` or `src/components/` and document it here.
- Record user style preferences and feedback in this file (memory is tied to one PC; this folder travels).
- Don't edit the installed skill (its updates would overwrite changes) — extend the pipeline here instead.
- Known gaps, fill when a real video first needs them:
  - **SFX kit**: the skill mentions SFX synth scripts that aren't shipped → write `tools/make_sfx.js` (Node, 16-bit WAVs into `public/sfx/`) if the user provides no SFX.
  - **3D**: no guidance yet → build a reusable `src/components/` 3D piece with `@remotion/three` and note its usage here.
  - **GPU rendering**: nothing uses the GPU yet. On the first render with heavy effects (blur, glow, 3D), time it with and without `--gl=angle` and keep the faster setting in `remotion.config.ts`.

## Voice options (licensing matters for ads)
- Final ads: the user's own voice > Azure TTS free tier (bn-BD Nabanita/Pradeep, commercially licensed) > ElevenLabs paid (v3 has Bengali, test first).
- edge-tts: scratch VO only (unofficial service, commercial use unclear, can fail or return empty files — check size and retry).
- OmniVoice: model weights are CC-BY-NC → personal/non-monetised use only, never ads.

## Lessons (verified on this setup)
- Whisper was tested and removed: unusable for Bangla (`small` writes Hindi script; `large-v3-turbo` 11–27% word accuracy, drops ~⅓ of words, even on GPU). Don't reinstall it — `align.py` covers timing since every video has a script.
- edge-tts WordBoundary offsets run ~100 ms early vs the decoded MP3 (they ignore MP3 padding) — don't use them as timing ground truth.
- Something on this PC deleted `%LOCALAPPDATA%\Microsoft\WinGet\Packages` mid-session. If ffmpeg "cannot find the path", reinstall it with winget.
- An interrupted pip uninstall leaves `~name` folders in site-packages (e.g. `~umpy`) that crash later installs with "BadMetadata" — delete them.
- The session scratchpad can be wiped mid-task: keep test files in `work/_test/` and delete afterwards.
- Original PC: i5-11400H, 8 GB RAM, RTX 3050 Ti Laptop (4 GB VRAM, currently unused — all tools run on CPU). Close other apps for heavy models.

## Notes
- Windows + PowerShell.
- Git/GitHub holds the pipeline only. `inputs/`, `public/`, `out/`, `work/` contents, venvs and `node_modules` are git-ignored (large, private or rebuilt) — user media is NOT backed up by GitHub. New PC: clone, then run Fresh-machine setup. Commit pipeline changes (tools, components, CLAUDE.md) when the user asks — **directly to `main` and push; no branches, no PRs.**
- `SmokeTest` composition only verifies the toolchain; delete it once real work starts.
- Remotion licence: free for this solo creator; recheck if the team grows past 3.
