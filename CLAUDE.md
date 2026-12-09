# Video Studio — social media motion-graphics pipeline

Remotion (React) for animation, ffmpeg for audio/encoding, Python tools for analysis.
**Always load the `remotion-motion-graphics` skill before writing any Remotion code** and
follow its rules (theme object, no linear easing, 5-layer stack, render → inspect frames → fix).

## Fresh-machine setup (run automatically if anything below is missing)
0. **Smart App Control must be off** (Windows Security → App & browser control) — it blocks torchaudio/scikit-image DLLs, venv `pip.exe` and Remotion's headless Chrome ("An Application Control policy has blocked this file", or render timing out connecting to the browser). Only the user can switch it off; explain and ask.
1. System tools (Windows): `winget install -e --id OpenJS.NodeJS.LTS`, `winget install -e --id Python.Python.3.11 --scope user`, `winget install -e --id Gyan.FFmpeg.Essentials`. Skip what is already installed (any recent Node and ffmpeg work; Python must be 3.11 — torch 2.2.2 has no wheels for newer). Open a new shell afterwards so PATH updates.
2. Python (two venvs — `.venv-df` holds the torch tools, DeepFilterNet + `align.py`, because DeepFilterNet needs numpy 1.x; the rest needs numpy 2). Always call pip as `python -m pip` (exe launchers can be blocked):
   `py -3.11 -m venv .venv` → `.venv\Scripts\python -m pip install -r requirements.txt`
   `py -3.11 -m venv .venv-df` → `.venv-df\Scripts\python -m pip install -r requirements-denoise.txt`
3. Node: `npm ci` (exact versions from package-lock.json). An esbuild "allow-scripts" warning is harmless.
4. Verify: `npx remotion render src/index.ts SmokeTest out/smoketest.mp4`, then pre-download the models (outside this folder): `.venv-df\Scripts\python -c "from torchaudio.pipelines import MMS_FA as b; b.get_model()"` (MMS aligner ~1.2 GB), `.venv-df\Scripts\python -c "from df.enhance import init_df; init_df()"` (DeepFilterNet ~8 MB), `.venv\Scripts\python -c "from rembg import new_session; new_session('isnet-general-use')"` (rembg ~170 MB). The first render downloads Remotion's headless Chrome (~131 MB).
- `.venv/`, `.venv-df/` and `node_modules/` never travel between PCs — always rebuild them. Full rebuild verified end to end on the second PC (2026-12-07): ~2.3 GB download in total.
- When adding a Python package: install it, run `python -m pip check`, then pin it in the matching requirements file.
- Git on a new PC: if `git commit` says "Author identity unknown", set `user.name`/`user.email` for this repo to the identity of earlier commits (`git log -1 --format="%an <%ae>"`). If push gets 403 because the PC is signed in to a different GitHub account (often via `gh` as credential helper), the simplest fix is for the repo owner to add that account as a collaborator (done for `mohaimin2103001`, the second PC's account). Otherwise give this repo its own login: `git config --local credential.https://github.com.helper ""`, `--add … manager`, `credential.https://github.com.username <owner>`; the user then runs `git push` once in their own terminal to sign in (Claude's shell can't show the sign-in window).
- The `remotion-motion-graphics` skill comes from the user's Claude account (plugin), not this folder. If it's missing, ask the user to sign in with that account; meanwhile follow the rules summarized at the top.

## Folders — one numbered folder per video
Every new video gets the next number `<n>` (1, 2, 3 …) and keeps all its files under that number, so videos never mix.
`python tools/new_video.py` creates `inputs/<next>/` with the six subfolders and prints the number (the user may also create them by hand).
| Path | What goes there |
|---|---|
| `inputs/<n>/script/` | The ad script |
| `inputs/<n>/voice/` | Raw voiceover recordings (never edit in place) |
| `inputs/<n>/refs/` | Reference reels + style screenshots (NOT bundled — keep out of `public/`) |
| `inputs/<n>/images/` | Raw photos / graphics |
| `inputs/<n>/brand/` | Logo, fonts, colour notes |
| `inputs/<n>/music/` | Music beds, SFX |
| `public/<n>/` | Only processed assets that video actually uses (`staticFile("<n>/vo.wav")`) |
| `work/<n>/` | Generated analysis: captions JSON, beat grids, reference shot stills, test frames |
| `out/<n>/` | Renders |
| `src/` | Remotion: `theme.ts` → `Root.tsx` (auto-loads every `videos/v<n>/index.tsx` — never edit it per video) → `videos/v<n>/` (that video's scenes; `index.tsx` default-exports a component returning its `<Composition>`s, IDs prefixed `V<n>-`, e.g. `V2-Reel`) → shared `components/` |
- Tools find the video number from the path they are given (`inputs/<n>/…` or `public/<n>/…`, via `tools/video_paths.py`) and write to `work/<n>/` or `public/<n>/` on their own; they refuse a path without a number.
- When the user says "video 2" or "folder 2", that means `inputs/2/`. Reusable pieces built for one video go to shared `src/components/` / `tools/`, never inside `videos/v<n>/`.
- **Parallel chats** (one chat per video; ~3 active at once on 8 GB RAM). Chats can't see each other, so **always assume others are running** and check yourself — never rely on the user saying so:
  - Touch only your video's `inputs/<n>`, `public/<n>`, `work/<n>`, `out/<n>`, `src/videos/v<n>/` and `history/` file.
  - Before alignment or a render, check none is already running: `Get-CimInstance Win32_Process | ? { $_.CommandLine -match 'remotion(.js)? render|align\.py' }`. If one is, wait for it.
  - Studio: read the URL `npm run studio` prints — it moves to the next free port when 3000 is taken.
  - Before editing a shared file (`src/components/`, `tools/`, `theme.ts`, `CLAUDE.md`), run `git status`: changes you didn't make mean another chat is working — build the piece inside `videos/v<n>/` and move it to shared folders after delivery, re-reading the shared file first.
  - Commit only your own paths (`git add <paths>`, never `-A`).
| `tools/` | Python helpers — run from the repo root with `.venv\Scripts\python`, except `align.py` → `.venv-df\Scripts\python` |
| `history/` | One notes file per finished video (committed to git) — see "Video history" |

## Pipeline
All paths below are for video `<n>`.
1. **Study references** — `python tools/analyze_ref.py inputs/<n>/refs/<reel>.mp4` → pacing stats + one still per shot in `work/<n>/refs/<reel>/`. Look at the stills; note type, colour, transitions, shot length.
2. **Clean voice** — `.venv-df\Scripts\deepFilter inputs/<n>/voice/vo.wav -o work/<n>/` (or ffmpeg `afftdn`), then loudness: `ffmpeg -i in.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 public/<n>/vo.wav`.
3. **Word timing** — `.venv-df\Scripts\python tools/align.py public/<n>/vo.wav inputs/<n>/script/script.txt` → `work/<n>/vo.captions.json` (feeds `@remotion/captions`; align scenes to word `startMs`).
   - Forced alignment (Meta MMS via torchaudio): caption text = the script verbatim; on Bangla 87% of words within 1 frame, 95% within 2; ~1× real time on CPU.
   - Script = plain UTF-8 text of exactly what is spoken (remove stage directions). Scripts always arrive as **UTF-8 Unicode .txt** (the user's format is verified to work). If text ever looks like `Avgvi †mvbvi`, it was typed in Bijoy (non-Unicode) — ask the user for a Unicode version. Mixed Bangla+English works (English words score lower, 0.25–0.75 — normal). Digits take the gap between neighbours; write numbers as Bangla words if they must land exactly.
   - **Mismatch check — always read it.** It prints "Recording matches the script." or writes `work/<n>/<audio>.mismatch.txt` with timestamps of changed/skipped words or unscripted speech. Ask the user what they actually said there, fix the script, re-align until it matches — captions must never show words that weren't spoken. Verified on 8 real Bengali voices (0 false alarms, skips/ad-libs/changed words caught); misses a 1-word ad-lib or filler by design. First use on the user's own voice (video 1, fast speech heavy with English loanwords): 9 spots flagged in 30 s, all at English words / fast stretches with normal word timings — probably false alarms, awaiting the user's ear check. If confirmed, raise the thresholds for English-heavy lines in align.py and note it here.
4. **Beat grid** — `python tools/beats.py inputs/<n>/music/<track>.mp3` → `work/<n>/<track>.beats.json`: BPM, frames/beat, beat frames for cuts. It always returns a BPM, even for ambient/beatless or tempo-changing music — listen-check: if the track has no clear steady beat, ignore the grid and time cuts to the voice (word timings) instead.
5. **Cutouts** — `python tools/cutout.py inputs/<n>/images/` → transparent PNGs in `public/<n>/cutouts/`. No upscaler: if an image is smaller than its on-screen size, ask the user for a larger version.
   **Video clips** — normalise every phone/camera clip before use (fixes variable frame rate and HEVC; verified): `ffmpeg -i in.mov -r 30 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac public/<n>/clip.mp4`. HDR clips (iPhone default) are NOT handled: zscale tone-mapping failed ("no path between colorspaces") on the installed ffmpeg in a synthetic test. Best fix: user records with HDR off (iPhone: Settings → Camera → Formats → HDR Video off). If an HDR clip arrives, solve tone-mapping on that real file and update this line.
6. **Scratch VO (optional)** — `.venv\Scripts\edge-tts --voice bn-BD-PradeepNeural --file inputs/<n>/script/script.txt --write-media work/<n>/scratch.mp3` (or `bn-BD-NabanitaNeural`) to lock timing before the real recording.
7. **Build** in `src/`. **Review with the user in Remotion Studio** (`npm run studio` in the background, then open `http://localhost:3000` in the app's browser pane): it hot-reloads on every code change and shows time + frame number, so the user gives feedback as "at 0:12 / frame 360, …". Fix, let it reload, repeat; render the final MP4 only after approval.
8. **Render + verify** — `npx remotion render src/index.ts V<n>-<Id> out/<n>/<name>.mp4 --codec h264 --crf 16`, extract frames with ffmpeg, inspect, fix, re-render. The user wants **fastest renders**: full speed, never lower process priority or concurrency to keep the PC responsive.
9. **Deliver** one master per aspect ratio: 1080×1920 (Reels/TikTok/Shorts), 1080×1080 (feed), 1920×1080 (YouTube). Social loudness target −14 LUFS.

## User's edit style — talking-head explainer (video 1 onwards, the default unless told otherwise)
Full brief the user wrote: `docs/talking-head-explainer-brief.md` — re-read it when a video arrives with the same file set.
- **Inputs the user drops** (their own folder names, e.g. video 1: `Main video/`, `audio/`, `audio SRT/`, `Refarence video/`, `Promt/`): talking-head MP4, master MP3 (same narration as the MP4 — verify offset by cross-correlation, video 1 was 0 ms), SRT, reference reel, brief. Identify files by type, not folder name. Optional avatar PNG (top-left, 4K canvas x150 y180 w280, 8–12-frame fade, no animation) — video 1 had none.
- **Priorities, in order:** original voice untouched (only loudnorm/denoise; MP3 is the master clock; never cut/rearrange) → **SRT wording verbatim** (punctuation, English terms) with **timing from the audio** (the SRT's 2-second blocks are fake — always re-time with `align.py` on the SRT text) → graphics synced to the spoken word → smart layouts → reference look.
- **Three layouts, switched by meaning (never randomly):** A = 50/50 split (default): graphics top, speaker bottom, caption just above the divider. B = full-frame speaker for hook/opinion/personal line/CTA. C = full-frame graphics for website/software/workflow/system explanations. Video 1 mix: 4 split, 2 face, 3 graphics scenes in 30 s. Layout moves = 18-frame panel slide (ease in-out); the reference's lime full-screen wipe at most once per video.
- **Captions:** Hind Siliguri 700 ~66 px, phrases ≤5 words / ≤26 chars (balanced, break before conjunctions, keep word pairs), spoken words white, upcoming words dim, keywords in the accent colour, per-word animation only (never split Bangla letters). Shown from first-word onset to last-word end +150 ms.
- **Graphics:** custom SVG/CSS only — no stock footage, no emoji, no screenshots, no invented numbers/results; UI demos are labelled illustrative. Each visual lands on its trigger word (cue = word onset −50 ms), exits before the topic changes. Subtle synthesised SFX only (no music unless supplied).
- **Specs:** 9:16, true 60 fps. Phase 1 = 1080×1920 preview; Phase 2 = native 2160×3840 **only after the user writes exactly "Render the final video."** H.264 yuv420p bt709, AAC 320 kbps.
- **Deliverables (Phase 1):** preview MP4, standalone project ZIP (`tools/package_project.py`: .bat launchers 1_INSTALL / 2_OPEN_STUDIO / 3_RENDER_PREVIEW / 4_RENDER_FINAL_4K, Bangla START_HERE.txt, README, scripts `studio`/`preview`/`render:4k`, tested by rendering from the unzipped copy), synced SRT, `speechTiming.json`, scene plan, subtitle sync report, motion-graphics sync report, honest verification notes. Final message: short Bangla summary, list of things to check, the four run commands with their .bat names, ending with "When you're happy with the preview, write 'Render the final video.'"
- **How it is built (reuse for the next one):** `src/videos/v1/` is the template — copy it to `v<n>/`, rewrite `data/plan.json` (scenes, modes, trigger words) and the scene files. `tools/build_timing.py <plan.json>` → `speechTiming.json` + `work/<n>/` synced SRT + 3 reports. `tools/face_track.py public/<n>/main_1080.mp4 --out src/videos/v<n>/data/faceTrack.json` keeps the face centred in split mode (the user films close to the lens: face is ~⅓ of frame height).
- **Video 1 reference look** (green tech reel): deep green radial backdrop (#0F4A1F → #030D06), lime accent #B5F04F, white rounded UI cards with green check / red cross dots, tilted lime/white badges with spiky "NEW" stars, Outfit 800 English headlines with one lime word, browser/dashboard mock-ups, hub-and-node diagrams, step pills (1 → 2 → 3).

## Installed extras
- **Explainer toolkit (built for video 1, reuse it):**
  - `tools/build_timing.py src/videos/v<n>/data/plan.json` — word alignment + scene plan → `speechTiming.json` (words, caption phrases, scenes/modes, cue frames, SFX frames) + `work/<n>/synced.srt`, `scene_plan.md`, `subtitle_sync_report.md`, `motion_sync_report.md`. Asserts the SRT words equal the aligned words.
  - `tools/face_track.py <clip> --out …/faceTrack.json` — YuNet face centre per frame, smoothed (model 230 KB in `~/.cache/video-studio/`).
  - `tools/check_frames.py <render.mp4> <speechTiming.json>` — contact sheets in `work/<n>/check/` (overview, every phrase start/end, layout changes, cues). Look at all of them before delivering.
  - `tools/package_project.py <n> --preview V<n>-Preview --final V<n>-Final4K` — standalone ZIP in `out/<n>/` (copies only the files the video imports; templates in `tools/package_templates/`). Test: unzip to `work/_test/`, `npm ci --prefer-offline`, `npm run preview`.
  - `tools/fetch_fonts.py` → `public/fonts/` (Hind Siliguri + Outfit woff2, loaded by `src/components/Fonts.ts`; no network at render time). `node tools/make_sfx.js` → `public/sfx/` (whoosh, pop, click, tick, chime, thump; mix at 0.2–0.45). Both folders are git-ignored: re-run these on a new PC.
  - Components: `Stage` (1080×1920 design scaled to any size — native 4K), `TalkingHead` (panel that slides between split/full/hidden), `SpeechCaptions`, `Backdrop` (glow, grade, grain, vignette), `ExplainerKit` (icons, badges, NEW star, UI cards, browser frame, cursor, headline, accent wipe, SFX track), `timing.ts` (`layoutValue`, `cueAt`), `brand.tsx` (per-video colours via context).
  - Render time on the second PC (user ZARGON): 1080×1920 60 fps, 30 s explainer ≈ 3.5 min.
- `src/components/GsapTimeline.tsx` — `useGsapTimeline()` drives GSAP from the frame clock (deterministic). Never let GSAP/CSS animations run on wall-clock time.
- `@remotion/three` + three.js (3D), `@remotion/lottie` (Lottie JSON from LottieFiles → `public/lottie/`), `@remotion/google-fonts`, `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/captions`, `@remotion/media-utils` (audio-reactive).
- All `@remotion/*` packages must stay on the **same version** as `remotion`.

## Working with the user
- Solo creator making eye-catching, varied social ad campaigns. Wants decisive recommendations (no "it depends") and lean setups (no bloat). Chose Remotion over HyperFrames.
- **Every video is Bangla (bn-BD) and always comes with a script.** Captions, fonts (Bengali glyph support, e.g. Hind Siliguri / Noto Sans Bengali via Google Fonts) and timing tools must handle Bangla.
- Internet is slow (~0.5 MB/s at times): state download sizes before big installs and avoid unnecessary ones.
- The user only touches `inputs/<n>/` (drops assets for that video) and reads `out/<n>/`. Everything else is Claude's to manage — never ask them to install anything; install it yourself (venv / npm).
- Show an early style test (a few seconds) before building a full video.

## Maintaining this pipeline (do this every session)
- When something new gets solved (SFX kit, caption style, export preset, effect component), save it as a reusable piece in `tools/` or `src/components/` and document it here.
- Record user style preferences and feedback in this file (memory is tied to one PC; this folder travels).
- Don't edit the installed skill (its updates would overwrite changes) — extend the pipeline here instead.
- Known gaps, fill when a real video first needs them:
  - **3D**: no guidance yet → build a reusable `src/components/` 3D piece with `@remotion/three` and note its usage here.
  - **GPU rendering**: nothing uses the GPU yet. On the first render with heavy effects (blur, glow, 3D), time it with and without `--gl=angle` and keep the faster setting in `remotion.config.ts`.

## Video history
- When a video is delivered, write `history/YYYY-MM-DD-v<n>-<short-name>.md` (5–15 lines): brief (product, goal, platforms/lengths) · style (refs, palette, fonts, pacing) · effects/components used or built (with `src/` paths and composition IDs) · user feedback and what changed · what to reuse or avoid next time.
- Before starting a new video, skim `history/` — when the user says "like the X video", open that file first.
- Durable preferences that apply to every video go in "Working with the user" above, not only in history.

## Voice options (licensing matters for ads)
- Final ads: the user's own voice > Azure TTS free tier (bn-BD Nabanita/Pradeep, commercially licensed) > ElevenLabs paid (v3 has Bengali, test first).
- edge-tts: scratch VO only (unofficial service, commercial use unclear, can fail or return empty files — check size and retry).
- OmniVoice: model weights are CC-BY-NC → personal/non-monetised use only, never ads.

## Lessons (verified on this setup)
- Whisper was tested and removed: unusable for Bangla (`small` writes Hindi script; `large-v3-turbo` 11–27% word accuracy, drops ~⅓ of words, even on GPU). Don't reinstall it — `align.py` covers timing since every video has a script.
- Something on this PC deleted `%LOCALAPPDATA%\Microsoft\WinGet\Packages` mid-session. If ffmpeg "cannot find the path", reinstall it with winget.
- An interrupted pip uninstall leaves `~name` folders in site-packages (e.g. `~umpy`) that crash later installs with "BadMetadata" — delete them.
- The session scratchpad can be wiped mid-task: keep test files in `work/_test/` and delete afterwards.
- Original PC: i5-11400H, 8 GB RAM, RTX 3050 Ti Laptop (4 GB VRAM, currently unused — all tools run on CPU). Close other apps for heavy models.

## Notes
- Windows + PowerShell.
- Git/GitHub holds the pipeline only. `inputs/`, `public/`, `out/`, `work/` contents, venvs and `node_modules` are git-ignored (large, private or rebuilt) — user media is NOT backed up by GitHub. New PC: clone, then run Fresh-machine setup. Commit pipeline changes (tools, components, CLAUDE.md) when the user asks — **directly to `main` and push; no branches, no PRs.**
- `SmokeTest` composition only verifies the toolchain; delete it once real work starts.
- Remotion licence: free for this solo creator; recheck if the team grows past 3.
