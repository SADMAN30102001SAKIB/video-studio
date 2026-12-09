// S2 (full graphics): headline "Show it to Every Visitor", store website builds, visitors stream in.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix, ramp } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { BrowserFrame, Headline, Icon } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { theme } from "../../../theme";
import { At, FocusGlow, StorePage, Visitor } from "./common";

const VISITORS = [
  { from: [-140, 1500], to: [190, 1215] },
  { from: [1220, 1560], to: [890, 1215] },
  { from: [-140, 1900], to: [330, 1265] },
  { from: [1220, 1950], to: [750, 1265] },
  { from: [300, 2100], to: [470, 1290] },
  { from: [800, 2100], to: [610, 1290] },
];

export const WebsiteVisitors: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const hl = cueAt(scene, "headline");
  const br = cueAt(scene, "browser");
  const vi = cueAt(scene, "visitors");
  // the "NEW OFFER" pill carries over from S1, then drops into the site's hero block
  const pillIn = enter(frame, 10, fps, "snappy");
  const pillMove = ramp(frame, br, br + 16, theme.ease.inOut);
  const b = enter(frame, br, fps, "smooth");
  const content = ramp(frame, br + 4, br + 34);
  return (
    <>
      <FocusGlow x={540} y={820} size={1100} t={ramp(frame, 0, 30) * (1 - out)} />
      <At x={540} y={290}>
        <Headline at={hl} out={out} lines={[[{ text: "Show" }, { text: "it" }, { text: "to" }], [{ text: "Every", accent: true }, { text: "Visitor", accent: true }]]} />
      </At>
      <At x={540} y={790 + breathe(frame, 1, 3)} style={{ opacity: b * (1 - out), transform: `translateY(${mix(120, 0, b) - out * 40}px) scale(${mix(0.86, 1, b)})` }}>
        <BrowserFrame width={860} height={600}>
          <StorePage t={content} />
        </BrowserFrame>
      </At>
      {pillMove < 1 && (
        <At x={540} y={mix(900, 610, pillMove)} style={{ opacity: pillIn * (1 - pillMove), transform: `scale(${mix(0.7, 1, pillIn) * mix(1, 0.6, pillMove)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 36px", borderRadius: 60, background: colors.accent, fontFamily: fonts.display, fontWeight: 800, fontSize: 52, color: colors.cardText, boxShadow: `0 0 60px ${colors.glow}` }}>
            <Icon name="tag" size={46} color={colors.cardText} stroke={2.4} /> NEW OFFER
          </div>
        </At>
      )}
      {VISITORS.map((v, i) => {
        const p = enter(frame, vi + i * 5, fps, "smooth");
        if (p <= 0.001) return null;
        return (
          <At key={i} x={mix(v.from[0], v.to[0], p)} y={mix(v.from[1], v.to[1], p) + breathe(frame, i, 4) * p}
            style={{ opacity: Math.min(1, p * 2) * (1 - out), transform: `scale(${mix(0.6, 1, p)})` }}>
            <Visitor />
          </At>
        );
      })}
    </>
  );
};
