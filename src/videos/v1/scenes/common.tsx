// Pieces shared by several video-1 scenes.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../../../theme";
import { breathe } from "../../../components/anim";
import { useBrand } from "../../../components/brand";
import { Icon, IconTile, Skel, UiCard } from "../../../components/ExplainerKit";

/** Top half (1080×960) container used in split mode. */
export const SplitBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960 }}>{children}</div>
);

/** Soft accent glow that blooms behind a scene's focal point. */
export const FocusGlow: React.FC<{ x: number; y: number; size?: number; t?: number }> = ({ x, y, size = 760, t = 1 }) => {
  const { colors } = useBrand();
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${colors.accent}2A, transparent 64%)`, opacity: t, transform: `scale(${0.7 + 0.3 * t})` }} />
  );
};

/** Absolute-positioned wrapper centred on (x, y). */
export const At: React.FC<{ x: number; y: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}>
    <div style={{ width: "max-content", ...style }}>{children}</div>
  </div>
);

export const Toggle: React.FC<{ on?: number }> = ({ on = 1 }) => {
  const { colors } = useBrand();
  return (
    <div style={{ width: 92, height: 52, borderRadius: 26, background: on > 0.5 ? colors.good : "#D5DDD2", position: "relative", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 6, left: 6 + 40 * on, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }} />
    </div>
  );
};

/** The "Announcement" feature card (S4, S6). */
export const AnnouncementCardUI: React.FC<{ width?: number }> = ({ width = 800 }) => {
  const { colors, fonts } = useBrand();
  return (
    <UiCard width={width} pad={34}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <IconTile name="megaphone" size={124} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: colors.cardMuted }}>FEATURE</div>
          <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 66, letterSpacing: -1.5, color: colors.cardText, lineHeight: 1.05 }}>Announcement</div>
        </div>
        <Toggle on={1} />
      </div>
    </UiCard>
  );
};

/** Generic store page inside a BrowserFrame (skeleton blocks — no fake data). */
export const StorePage: React.FC<{ t?: number; heroLabel?: boolean }> = ({ t = 1, heroLabel = true }) => {
  const { colors, fonts } = useBrand();
  const frame = useCurrentFrame();
  const row = (d: number) => {
    const p = interpolate(t, [d, d + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
    return { opacity: p, transform: `translateY(${(1 - p) * 24}px)` };
  };
  return (
    <AbsoluteFill style={{ padding: 30, display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, ...row(0) }}>
        <Icon name="store" size={40} color={colors.accentDeep} />
        <Skel w={150} h={22} c="#CFD8CB" />
        <div style={{ flex: 1 }} />
        <Skel w={80} h={18} /><Skel w={80} h={18} /><Skel w={80} h={18} />
      </div>
      <div style={{ height: 210, borderRadius: 22, background: `linear-gradient(120deg, ${colors.bgTop}, #1D6B30)`, position: "relative", overflow: "hidden", padding: 30, ...row(0.15) }}>
        {heroLabel && (
          <>
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: -1 }}>NEW OFFER</div>
            <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 30, background: colors.accent, fontFamily: fonts.display, fontWeight: 700, fontSize: 26, color: colors.cardText }}>
              <Icon name="percent" size={24} color={colors.cardText} /> DISCOUNT
            </div>
          </>
        )}
        <div style={{ position: "absolute", right: 30, top: 30 + breathe(frame, 2, 4), width: 150, height: 150, borderRadius: 75, background: "rgba(181,240,79,0.25)" }} />
      </div>
      <div style={{ display: "flex", gap: 22, ...row(0.3) }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ flex: 1, background: "#fff", borderRadius: 18, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            <Skel w="100%" h={110} r={12} c="#E5ECE2" />
            <Skel w="80%" h={16} />
            <Skel w="45%" h={16} c={colors.accentSoft} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** A visitor avatar (person icon in a white disc with accent ring). */
export const Visitor: React.FC<{ size?: number }> = ({ size = 92 }) => {
  const { colors } = useBrand();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#fff", border: `5px solid ${colors.accent}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px -10px rgba(0,0,0,0.6)" }}>
      <Icon name="user" size={size * 0.5} color={colors.accentDeep} stroke={2.4} />
    </div>
  );
};
