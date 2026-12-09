import React from "react";
import { Composition } from "remotion";
import { V1Explainer, timing, type V1Props } from "./V1Explainer";

// Preview: 1080×1920 with the 1080p proxy. Final: native 2160×3840 (graphics and text drawn at 4K)
// with the original 1440×2560 camera file.
export const V1Compositions: React.FC = () => (
  <>
    <Composition<V1Props> id="V1-Preview" component={V1Explainer} durationInFrames={timing.durationInFrames} fps={timing.fps}
      width={1080} height={1920} defaultProps={{ videoSrc: "1/main_1080.mp4" }} />
    <Composition<V1Props> id="V1-Final4K" component={V1Explainer} durationInFrames={timing.durationInFrames} fps={timing.fps}
      width={2160} height={3840} defaultProps={{ videoSrc: "1/main.mp4" }} />
  </>
);
