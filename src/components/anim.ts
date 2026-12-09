// Small animation helpers shared by scenes. All easing comes from the theme — never linear.
import { interpolate, spring } from "remotion";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 spring that starts at `at` (local frame). */
export const enter = (frame: number, at: number, fps: number, cfg: keyof typeof theme.spring = "snappy") =>
  spring({ frame: frame - at, fps, config: theme.spring[cfg] });

/** 0→1 over the last `dur` frames before `end` (use for exits; faster than entrances). */
export const exitP = (frame: number, end: number, dur = 10) =>
  interpolate(frame, [end - dur, end], [0, 1], { ...clamp, easing: theme.ease.in });

/** Eased 0→1 between two frames. */
export const ramp = (frame: number, a: number, b: number, easing = theme.ease.out) =>
  interpolate(frame, [a, b], [0, 1], { ...clamp, easing });

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Standard premium entrance: opacity + rise + scale (3 properties), with an exit. */
export const pop = (p: number, out = 0, rise = 40) => ({
  opacity: p * (1 - out),
  transform: `translateY(${mix(rise, 0, p) - out * 30}px) scale(${mix(0.9, 1, p) - out * 0.04})`,
});

/** Idle breathing for anything on screen > 2 s. */
export const breathe = (frame: number, seed = 0, amp = 4) => Math.sin((frame + seed * 17) / 28) * amp;
