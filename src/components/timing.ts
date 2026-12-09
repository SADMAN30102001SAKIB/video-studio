// Types + helpers for the central timing file written by tools/build_timing.py (speechTiming.json).
import { interpolate } from "remotion";
import { theme } from "../theme";

export type Mode = "split" | "face" | "graphics";
export type Word = {
  i: number; text: string; startMs: number; endMs: number; startFrame: number; endFrame: number;
  confidence: number; keyword: boolean;
};
export type Phrase = {
  id: string; text: string; words: number[]; startMs: number; endMs: number; showUntilMs: number;
  startFrame: number; showUntilFrame: number;
};
export type Cue = { id: string; word: number; wordText: string; ms: number; frame: number; localFrame: number; desc: string };
export type Scene = {
  id: string; mode: Mode; graphic: string; transition: "cut" | "layout" | "wipe" | "swap";
  startFrame: number; endFrame: number; startMs: number; endMs: number; narration: string; cues: Cue[];
};
export type Sfx = { file: string; frame: number; volume: number; cue: string };
export type SpeechTiming = {
  fps: number; durationMs: number; durationInFrames: number; transitionFrames: number; audio: string;
  words: Word[]; phrases: Phrase[]; scenes: Scene[]; sfx: Sfx[];
};

/** Local frame of a named cue inside a scene (throws if the plan lacks it, so typos fail loudly). */
export const cueAt = (scene: Scene, id: string) => {
  const c = scene.cues.find((x) => x.id === id);
  if (!c) throw new Error(`Cue "${id}" missing in scene ${scene.id}`);
  return c.localFrame;
};

export const sceneAt = (scenes: Scene[], frame: number) => {
  const i = scenes.findIndex((s) => frame >= s.startFrame && frame < s.endFrame);
  return i < 0 ? scenes.length - 1 : i;
};

/**
 * Value of a per-mode layout parameter at `frame`, easing from the previous scene's mode over
 * `transitionFrames`. Wipe transitions switch instantly (the wipe hides the cut).
 */
export const layoutValue = (
  frame: number, scenes: Scene[], transitionFrames: number, values: Record<Mode, number>,
) => {
  const i = sceneAt(scenes, frame);
  const s = scenes[i];
  const prev = scenes[i - 1];
  if (!prev || prev.mode === s.mode) return values[s.mode];
  if (s.transition === "wipe") return values[s.mode];
  const p = interpolate(frame, [s.startFrame, s.startFrame + transitionFrames], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut,
  });
  return values[prev.mode] + (values[s.mode] - values[prev.mode]) * p;
};
