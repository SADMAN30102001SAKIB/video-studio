// The speaker's footage inside a panel whose top edge moves with the layout (split / full face / hidden).
// Design space is 1080×1920; the source is assumed 9:16 and drawn 1080 wide.
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { useBrand } from "./brand";

export const TalkingHead: React.FC<{
  src: string;
  /** y of the panel's top edge: 0 = full frame, 960 = bottom half, 1920 = hidden */
  panelTop: number;
  /** face centre in the source, as fractions of width/height (from tools/face_track.py) */
  faceX?: number;
  faceY?: number;
  /** face position inside the panel when in the bottom half (fraction of 960) */
  splitFaceAt?: number;
  /** extra push-in scale (around the face) */
  zoom?: number;
}> = ({ src, panelTop, faceX = 0.5, faceY = 0.45, splitFaceAt = 0.5, zoom = 1 }) => {
  const { colors } = useBrand();
  if (panelTop >= 1919) return null;
  const faceSrcY = faceY * 1920;
  // video top when split (face lands at splitFaceAt of the bottom half, clamped so the frame always
  // covers the panel) and when full (natural framing); in between it follows the panel edge linearly
  const splitTop = Math.min(960, Math.max(0, 960 + splitFaceAt * 960 - faceSrcY));
  const videoTop = panelTop <= 960 ? (panelTop / 960) * splitTop : splitTop + (panelTop - 960);
  const split = Math.min(1, panelTop / 960);
  return (
    <div style={{ position: "absolute", left: 0, top: panelTop, width: 1080, height: 1920 - panelTop, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", left: 0, top: videoTop - panelTop, width: 1080, height: 1920,
          transform: `scale(${zoom})`, transformOrigin: `${faceX * 1080}px ${faceSrcY}px`,
        }}
      >
        <OffthreadVideo src={staticFile(src)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </div>
      {/* bottom falloff keeps lower-third captions readable */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 700, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.42))" }} />
      {/* top edge of the panel in split mode: soft shadow + thin accent line */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: 0, height: 3, opacity: split,
          background: `linear-gradient(90deg, transparent, ${colors.accent}, transparent)`,
          boxShadow: `0 0 24px ${colors.glow}`,
        }}
      />
    </div>
  );
};
