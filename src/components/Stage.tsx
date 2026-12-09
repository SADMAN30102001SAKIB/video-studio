// Design once in a 1080×1920 space; Stage scales it to the composition size (e.g. ×2 for native 4K).
// Text and SVG re-rasterise at the final size, so a 2160×3840 render is sharp, not an upscale.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

export const DESIGN_W = 1080;
export const DESIGN_H = 1920;

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: DESIGN_W, height: DESIGN_H, transform: `scale(${width / DESIGN_W})`, transformOrigin: "0 0" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
