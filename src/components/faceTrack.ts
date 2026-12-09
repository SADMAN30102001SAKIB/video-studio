// Reads a face track written by tools/face_track.py (smoothed face centre per sampled frame).
export type FaceTrack = { fps: number; step: number; cx: number[]; cy: number[]; h: number[] };

/** Face centre at a composition frame (linear between samples). `offset` = source frame − comp frame. */
export const faceAt = (t: FaceTrack, frame: number, offset = 0) => {
  const pos = Math.max(0, (frame + offset) / t.step);
  const i = Math.min(t.cx.length - 1, Math.floor(pos));
  const j = Math.min(t.cx.length - 1, i + 1);
  const k = pos - Math.floor(pos);
  return { x: t.cx[i] + (t.cx[j] - t.cx[i]) * k, y: t.cy[i] + (t.cy[j] - t.cy[i]) * k, h: t.h[i] };
};
