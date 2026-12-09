# Video {n} — Remotion project

{title}

## Commands

```
npm ci              # install exact pinned versions (1_INSTALL.bat)
npm run studio      # edit / preview in Remotion Studio (2_OPEN_STUDIO.bat)
npm run preview     # 1080×1920 60 fps render (3_RENDER_PREVIEW.bat)  -> out/
npm run render:4k   # native 2160×3840 60 fps render (4_RENDER_FINAL_4K.bat) -> out/
```

Compositions: `{preview}` (1080×1920, uses the 1080p proxy) and `{final}` (2160×3840, uses the original camera file).
Both draw the same 1080×1920 design scaled by `src/components/Stage.tsx`; text, SVG and graphics are rasterised
at the output size (native 4K, not an upscale). The camera footage itself is 1440×2560.

## Folder structure

```
public/
  {n}/vo.wav            master narration (original MP3, loudness-normalised to −14 LUFS, timing untouched)
  {n}/main.mp4          original talking-head footage (final render)
  {n}/main_1080.mp4     1080p proxy (Studio + preview)
  fonts/                Hind Siliguri (Bangla) + Outfit (UI), loaded locally — no network needed
  sfx/                  synthesised UI sound effects (whoosh, pop, click, tick, chime, thump)
src/
  theme.ts              easing curves + spring presets (no linear motion anywhere)
  components/           reusable pieces: Stage, TalkingHead, SpeechCaptions, Backdrop, ExplainerKit (icons,
                        badges, cards, browser frame, cursor, accent wipe, SFX track), timing helpers
  videos/v{n}/
    V{n}Explainer.tsx    the edit: layers, layout controller, captions, audio, SFX
    compositions.tsx     Composition registrations
    brand.ts             colours + fonts for this video
    scenes/              one file per motion-graphics scene
    data/plan.json       the scene plan: layout per scene, which spoken word triggers each visual
    data/speechTiming.json  central timing (generated from plan.json + word alignment)
    data/faceTrack.json  smoothed face position per frame (keeps the face framed in split mode)
docs/                   synced SRT, scene plan, subtitle + motion-graphics sync reports
```

## Where to change things

- **Timing / which word triggers a visual / layout of a scene:** `src/videos/v{n}/data/speechTiming.json`
  (`scenes[].mode` = `split` | `face` | `graphics`, `scenes[].cues[].frame`). Every component reads from this file.
  In the original pipeline it is regenerated from `plan.json` with `tools/build_timing.py`; if you edit the JSON by
  hand, keep `frame` and `localFrame` (= frame − scene startFrame) consistent.
- **Subtitle text:** `speechTiming.json` → `words[].text` (wording is verbatim from the supplied SRT).
  Keyword highlight: `words[].keyword`.
- **Colours / fonts:** `src/videos/v{n}/brand.ts`.
- **Caption size / position per layout:** `CAPTION_Y` in `V{n}Explainer.tsx`, `fontSize` in `SpeechCaptions.tsx`.
- **Scene graphics text and look:** `src/videos/v{n}/scenes/*.tsx`.
- **SFX volume:** `speechTiming.json` → `sfx[].volume`.
