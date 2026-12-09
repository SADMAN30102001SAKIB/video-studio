// S7 (split): many stores miss the Announcement feature (red cross on মিস) → with us it is
// AVAILABLE (check + stamp on এভেইলেবল).
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix, ramp } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { IconTile, StatusDot, UiCard } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { theme } from "../../../theme";
import { At, FocusGlow, SplitBox } from "./common";

const ROWS = [
  { icon: "box", label: "Product pages" },
  { icon: "cart", label: "Checkout" },
  { icon: "megaphone", label: "Announcement" },
];

export const MissedAvailable: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const cList = cueAt(scene, "listCard");
  const cMiss = cueAt(scene, "missed");
  const cUs = cueAt(scene, "withUs");
  const cAv = cueAt(scene, "available");
  const card = enter(frame, cList, fps, "smooth");
  const miss = enter(frame, cMiss, fps, "snappy");
  const strike = ramp(frame, cMiss + 2, cMiss + 14) * (1 - ramp(frame, cAv, cAv + 10, theme.ease.inOut));
  const flip = ramp(frame, cUs, cUs + 14, theme.ease.inOut);
  const av = enter(frame, cAv, fps, "snappy");
  const stamp = enter(frame, cAv + 4, fps, "bouncy");
  const missOut = ramp(frame, cAv - 2, cAv + 6, theme.ease.in);
  const header = flip < 0.5 ? "MOST E-COMMERCE STORES" : "WITH US";
  const headerScale = Math.abs(Math.cos(flip * Math.PI));
  return (
    <SplitBox>
      <FocusGlow x={540} y={460} t={card * (1 - out)} />
      <At x={540} y={440 + breathe(frame, 2, 3)} style={{ opacity: card * (1 - out), transform: `translateY(${mix(110, 0, card) - out * 40}px) scale(${mix(0.88, 1, card)})` }}>
        <UiCard width={840} pad={34}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 20, borderBottom: "2px solid #EDF1EB", fontFamily: fonts.display, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: flip >= 0.5 ? colors.accentDeep : colors.cardMuted, transform: `scaleY(${headerScale})` }}>
            <IconTile name={flip >= 0.5 ? "store" : "list"} size={50} />
            {header}
          </div>
          {ROWS.map((r, i) => {
            const p = interpolate(frame, [cList + 6 + i * 5, cList + 22 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
            const last = i === ROWS.length - 1;
            return (
              <div key={r.label} style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, padding: "20px 0", borderBottom: last ? "none" : "2px solid #F1F4EF", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                <IconTile name={r.icon} size={68} bg={last && strike > 0.5 ? "#FDE7E5" : undefined} color={last && strike > 0.5 ? colors.bad : undefined} />
                <div style={{ position: "relative", flex: 1, fontFamily: fonts.display, fontWeight: 700, fontSize: 44, color: last ? mix(0, 1, strike) > 0.5 ? colors.cardMuted : colors.cardText : colors.cardText }}>
                  {r.label}
                  {last && <div style={{ position: "absolute", left: -6, top: "54%", height: 5, width: 330, borderRadius: 3, background: colors.bad, transform: `scaleX(${strike})`, transformOrigin: "0 50%" }} />}
                </div>
                {!last && <StatusDot ok t={p} />}
                {last && (
                  <div style={{ position: "relative", width: 52, height: 52 }}>
                    <div style={{ position: "absolute", inset: 0 }}><StatusDot ok={false} t={miss * (1 - missOut)} /></div>
                    <div style={{ position: "absolute", inset: 0 }}><StatusDot ok t={av} /></div>
                  </div>
                )}
              </div>
            );
          })}
        </UiCard>
        {stamp > 0.001 && (
          <div style={{ position: "absolute", right: -30, bottom: -40, opacity: Math.min(1, stamp * 2), transform: `rotate(-9deg) scale(${mix(1.8, 1, stamp)})` }}>
            <div style={{ padding: "14px 30px", borderRadius: 18, border: `5px solid ${colors.accent}`, background: colors.cardText, fontFamily: fonts.display, fontWeight: 800, fontSize: 50, letterSpacing: 3, color: colors.accent, boxShadow: `0 0 50px ${colors.glow}` }}>
              AVAILABLE
            </div>
          </div>
        )}
      </At>
    </SplitBox>
  );
};
