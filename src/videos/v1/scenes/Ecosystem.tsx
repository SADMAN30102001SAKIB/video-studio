// S8 (full graphics): hub + six nodes named in the video, linked as one ecosystem.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix, ramp } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { Headline, Icon } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { theme } from "../../../theme";
import { At, FocusGlow } from "./common";

const NODES = [
  { icon: "globe", label: "Website" },
  { icon: "tag", label: "Offers" },
  { icon: "percent", label: "Discounts" },
  { icon: "megaphone", label: "Announcement" },
  { icon: "popup", label: "Pop-up" },
  { icon: "banner", label: "Banner" },
];
const CX = 540;
const CY = 840;
const R = 330;

export const Ecosystem: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const cHub = cueAt(scene, "hub");
  const cNodes = cueAt(scene, "nodes");
  const cHead = cueAt(scene, "headline");
  const cLinks = cueAt(scene, "links");
  const ring = ramp(frame, 8, 40, theme.ease.inOut);
  const hub = enter(frame, cHub, fps, "bouncy");
  const spin = interpolate(frame, [0, dur], [-8, 8]);
  const lit = ramp(frame, cLinks, cLinks + 20);
  const pos = NODES.map((_, i) => {
    const a = ((-90 + i * 60 + spin) * Math.PI) / 180;
    return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
  });
  return (
    <>
      <FocusGlow x={CX} y={CY} size={1200} t={ring * (1 - out)} />
      <At x={540} y={250}>
        <Headline at={cHead} out={out} size={96} lines={[[{ text: "E-commerce" }], [{ text: "Ecosystem", accent: true }]]} />
      </At>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={3} strokeDasharray="6 14" pathLength={1000} strokeDashoffset={1000 * (1 - ring)} />
        {pos.map(([x, y], i) => {
          const p = enter(frame, cNodes + i * 5, fps, "smooth");
          return (
            <line key={i} x1={CX} y1={CY} x2={mix(CX, x, p)} y2={mix(CY, y, p)} stroke={lit > 0 ? colors.accent : "rgba(255,255,255,0.22)"} strokeOpacity={lit > 0 ? 0.35 + 0.65 * lit : 1} strokeWidth={lit > 0 ? 3 + 2 * lit : 3} style={{ filter: lit > 0 ? `drop-shadow(0 0 ${10 * lit}px ${colors.accent})` : "none" }} />
          );
        })}
      </svg>
      {pos.map(([x, y], i) => {
        const p = enter(frame, cNodes + i * 5, fps, "smooth");
        if (p <= 0.001) return null;
        return (
          <At key={NODES[i].label} x={mix(CX, x, p)} y={mix(CY, y, p) + breathe(frame, i, 4)} style={{ opacity: Math.min(1, p * 2) * (1 - out), transform: `scale(${mix(0.4, 1, p)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 24px 14px 14px", borderRadius: 50, background: colors.card, boxShadow: `0 18px 40px -12px rgba(0,0,0,0.6)${lit > 0.5 ? `, 0 0 0 3px ${colors.accent}` : ""}`, fontFamily: fonts.display, fontWeight: 700, fontSize: 34, color: colors.cardText, whiteSpace: "nowrap" }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, background: colors.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={NODES[i].icon} size={30} color={colors.accentDeep} stroke={2.3} />
              </div>
              {NODES[i].label}
            </div>
          </At>
        );
      })}
      {hub > 0.001 && (
        <At x={CX} y={CY + breathe(frame, 0, 3)} style={{ opacity: Math.min(1, hub * 2) * (1 - out), transform: `scale(${mix(0.3, 1, hub) * (1 + 0.04 * lit)})` }}>
          <div style={{ width: 230, height: 230, borderRadius: "50%", background: `linear-gradient(140deg, ${colors.accent}, ${colors.accentDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${60 + 50 * lit}px ${colors.glow}, 0 0 0 14px rgba(181,240,79,0.12)` }}>
            <Icon name="store" size={110} color={colors.cardText} stroke={2} />
          </div>
        </At>
      )}
    </>
  );
};
