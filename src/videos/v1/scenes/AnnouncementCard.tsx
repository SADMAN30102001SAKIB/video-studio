// S4 (split): "Announcement" feature card on অ্যানাউন্সমেন্ট, "Works great" pill on ভালো.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { breathe, enter, exitP, mix } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { Icon } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { AnnouncementCardUI, At, FocusGlow, SplitBox } from "./common";

export const AnnouncementCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const dur = scene.endFrame - scene.startFrame;
  const out = exitP(frame, dur, 10);
  const c = enter(frame, cueAt(scene, "announceCard"), fps, "smooth");
  const g = enter(frame, cueAt(scene, "worksGreat"), fps, "bouncy");
  return (
    <SplitBox>
      <FocusGlow x={540} y={430} t={c * (1 - out)} />
      <At x={540} y={400 + breathe(frame, 2, 4)} style={{ opacity: c * (1 - out), transform: `translateY(${mix(90, 0, c) - out * 40}px) scale(${mix(0.85, 1, c)})` }}>
        <AnnouncementCardUI />
      </At>
      <At x={540} y={640} style={{ opacity: g * (1 - out), transform: `translateY(${mix(40, 0, g) - out * 30}px) scale(${mix(0.5, 1, g)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 38px 18px 22px", borderRadius: 60, background: colors.accent, boxShadow: `0 0 50px ${colors.glow}`, fontFamily: fonts.display, fontWeight: 800, fontSize: 48, color: colors.cardText }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: colors.cardText, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="check" size={32} color={colors.accent} stroke={3} />
          </div>
          Works great
        </div>
      </At>
    </SplitBox>
  );
};
