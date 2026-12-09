// S9 (full face overlay): "Book a Meeting" button springs in on মিটিং and is pressed on বুক.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { enter, mix, ramp } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { Cursor, Icon } from "../../../components/ExplainerKit";
import { cueAt, type Scene } from "../../../components/timing";
import { theme } from "../../../theme";
import { At } from "./common";

export const BookMeeting: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors, fonts } = useBrand();
  const cBtn = cueAt(scene, "ctaButton");
  const cPress = cueAt(scene, "ctaPress");
  const b = enter(frame, cBtn, fps, "bouncy");
  const cursorIn = ramp(frame, cBtn + 2, cPress - 1, theme.ease.inOut);
  const press = interpolate(frame, [cPress, cPress + 4, cPress + 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const ring = ramp(frame, cPress, cPress + 30);
  if (b <= 0.001) return null;
  return (
    <At x={540} y={330} style={{ opacity: Math.min(1, b * 2), transform: `translateY(${mix(60, 0, b)}px) scale(${mix(0.6, 1, b)})` }}>
      <div style={{ position: "relative" }}>
        {ring > 0 && ring < 1 && (
          <div style={{ position: "absolute", inset: -10, borderRadius: 80, border: `4px solid ${colors.accent}`, opacity: 1 - ring, transform: `scale(${1 + ring * 0.25})` }} />
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "30px 60px", borderRadius: 70, background: `linear-gradient(120deg, ${colors.accent}, ${colors.accentDeep})`, fontFamily: fonts.display, fontWeight: 800, fontSize: 60, letterSpacing: -1, color: colors.cardText, boxShadow: `0 0 ${50 + press * 50}px ${colors.glow}, 0 30px 60px -20px rgba(0,0,0,0.6)`, transform: `scale(${1 - press * 0.06})` }}>
          <Icon name="calendar" size={58} color={colors.cardText} stroke={2.4} /> Book a Meeting
        </div>
        {cursorIn > 0 && <Cursor x={mix(640, 470, cursorIn)} y={mix(230, 70, cursorIn)} press={press} opacity={Math.min(1, cursorIn * 3)} />}
      </div>
    </At>
  );
};
