import { useMemo } from "react";
import gsap from "gsap";
import { useCurrentFrame, useVideoConfig } from "remotion";

// Drive a paused GSAP timeline from Remotion's frame clock, so GSAP effects
// render deterministically. Build the timeline once; it is seeked every frame.
export const useGsapTimeline = (build: (tl: gsap.core.Timeline) => void, deps: unknown[] = []) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tl = useMemo(() => { const t = gsap.timeline({ paused: true }); build(t); return t; }, deps);
  tl.seek(frame / fps, false);
  return tl;
};
