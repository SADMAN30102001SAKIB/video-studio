// Reusable explainer UI pieces (reference style: white rounded cards, lime badges, NEW stars).
// Pure SVG/CSS — no emoji, no images. Colours come from the brand context.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { useBrand } from "./brand";
import type { Sfx } from "./timing";

// ---------- icons (24×24 stroke icons) ----------
const paths: Record<string, React.ReactNode> = {
  megaphone: (<><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" /><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6.5a8 8 0 0 1 0 11" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  tag: (<><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" /><circle cx="7.5" cy="7.5" r="1.5" /></>),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: (<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>),
  store: (<><path d="M4 9 5.5 4h13L20 9" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5 11v9h14v-9" /><path d="M10 20v-5h4v5" /></>),
  popup: (<><rect x="3" y="4" width="18" height="16" rx="2" /><rect x="7" y="8" width="10" height="8" rx="1.5" /></>),
  banner: (<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></>),
  percent: (<><path d="M19 5 5 19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  box: (<><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>),
  cart: (<><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.5 12h11.5l2-8H6" /></>),
  list: (<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>),
};

export const Icon: React.FC<{ name: keyof typeof paths | string; size?: number; color?: string; stroke?: number }> = ({
  name, size = 32, color = "currentColor", stroke = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {paths[name]}
  </svg>
);

// ---------- NEW star (the spiky lime sticker) ----------
export const NewStar: React.FC<{ size?: number; label?: string }> = ({ size = 92, label = "NEW" }) => {
  const { colors, fonts } = useBrand();
  const spikes = 14;
  const pts = Array.from({ length: spikes * 2 }, (_, i) => {
    const r = i % 2 ? 0.4 : 0.5;
    const a = (Math.PI * i) / spikes;
    return `${50 + r * 100 * Math.sin(a)},${50 - r * 100 * Math.cos(a)}`;
  }).join(" ");
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <polygon points={pts} fill={colors.accent} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: size * 0.24, color: colors.cardText }}>
        {label}
      </div>
    </div>
  );
};

// ---------- tilted badge (lime gradient or white) ----------
export const Badge: React.FC<{
  title: string; sub?: string; variant?: "lime" | "white"; rotate?: number; star?: boolean; icon?: string; fontSize?: number;
  style?: React.CSSProperties;
}> = ({ title, sub, variant = "lime", rotate = 0, star, icon, fontSize = 56, style }) => {
  const { colors, fonts } = useBrand();
  const lime = variant === "lime";
  return (
    <div style={{ position: "relative", transform: `rotate(${rotate}deg)`, ...style }}>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 20, padding: "26px 38px", borderRadius: 26,
          background: lime ? `linear-gradient(120deg, ${colors.accent}, ${colors.accentDeep})` : colors.card,
          boxShadow: `0 24px 60px -18px ${colors.shadow}, 0 0 0 1px rgba(255,255,255,0.1)`,
        }}
      >
        {icon && (
          <div style={{ width: fontSize * 1.25, height: fontSize * 1.25, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", background: lime ? "rgba(255,255,255,0.35)" : colors.accentSoft }}>
            <Icon name={icon} size={fontSize * 0.8} color={colors.cardText} stroke={2.2} />
          </div>
        )}
        <div>
          <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize, lineHeight: 1, letterSpacing: -1, color: colors.cardText, whiteSpace: "nowrap" }}>{title}</div>
          {sub && <div style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: fontSize * 0.42, marginTop: 8, color: lime ? "rgba(14,36,21,0.78)" : colors.cardMuted }}>{sub}</div>}
        </div>
      </div>
      {star && <div style={{ position: "absolute", right: -34, top: -40 }}><NewStar /></div>}
    </div>
  );
};

// ---------- white UI card ----------
export const UiCard: React.FC<{ width: number; children: React.ReactNode; style?: React.CSSProperties; pad?: number }> = ({ width, children, style, pad = 30 }) => {
  const { colors } = useBrand();
  return (
    <div style={{ width, borderRadius: 34, padding: pad, background: colors.card, boxShadow: `0 40px 90px -30px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)`, ...style }}>
      {children}
    </div>
  );
};

export const IconTile: React.FC<{ name: string; size?: number; bg?: string; color?: string }> = ({ name, size = 72, bg, color }) => {
  const { colors } = useBrand();
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.28, background: bg ?? colors.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon name={name} size={size * 0.52} color={color ?? colors.accentDeep} stroke={2.2} />
    </div>
  );
};

/** Round status dot with a check or cross. `t` 0→1 pops it in. */
export const StatusDot: React.FC<{ ok: boolean; size?: number; t?: number }> = ({ ok, size = 52, t = 1 }) => {
  const { colors } = useBrand();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: ok ? colors.good : colors.bad, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t})`, opacity: Math.min(1, t * 1.5) }}>
      <Icon name={ok ? "check" : "x"} size={size * 0.56} color="#fff" stroke={3} />
    </div>
  );
};

// ---------- browser window ----------
export const BrowserFrame: React.FC<{ width: number; height: number; url?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  width, height, url = "yourstore.com", children, style,
}) => {
  const { colors, fonts } = useBrand();
  return (
    <div style={{ width, height, borderRadius: 30, overflow: "hidden", background: "#F4F7F3", boxShadow: `0 50px 110px -30px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.1)`, display: "flex", flexDirection: "column", ...style }}>
      <div style={{ height: 70, background: colors.card, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "1px solid #E3E8E1", flexShrink: 0 }}>
        {["#F26B5B", "#F5BF4F", "#5CC23F"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ marginLeft: 18, flex: 1, height: 38, borderRadius: 19, background: "#EEF2EC", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: fonts.display, fontWeight: 500, fontSize: 22, color: colors.cardMuted }}>
          <Icon name="globe" size={20} color={colors.cardMuted} /> {url}
        </div>
      </div>
      <div style={{ position: "relative", flex: 1 }}>{children}</div>
    </div>
  );
};

/** Grey placeholder block (skeleton UI). */
export const Skel: React.FC<{ w: number | string; h: number; r?: number; c?: string; style?: React.CSSProperties }> = ({ w, h, r = 10, c = "#DFE6DC", style }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: c, ...style }} />
);

// ---------- mouse cursor ----------
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number }> = ({ x, y, press = 0, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${1 - press * 0.15})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.4))" }}>
    <svg width="54" height="54" viewBox="0 0 24 24"><path d="M4 2.5v17l4.6-4.4 3 6.4 3-1.4-3-6.3H18L4 2.5Z" fill="#fff" stroke="#0E2415" strokeWidth="1.4" strokeLinejoin="round" /></svg>
  </div>
);

// ---------- headline: white words + one accent word, word-staggered ----------
export const Headline: React.FC<{ lines: { text: string; accent?: boolean }[][]; at: number; size?: number; out?: number }> = ({ lines, at, size = 104, out = 0 }) => {
  const frame = useCurrentFrame();
  const { colors, fonts } = useBrand();
  let k = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, fontFamily: fonts.display, fontWeight: 800, fontSize: size, letterSpacing: -2.5, lineHeight: 1.04, opacity: 1 - out, transform: `translateY(${-out * 30}px)` }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", gap: size * 0.26 }}>
          {line.map((w) => {
            const d = at + k++ * 4;
            const p = interpolate(frame, [d, d + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
            return (
              <span key={w.text} style={{ display: "inline-block", color: w.accent ? colors.accent : colors.text, opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.92 + 0.08 * p})`, textShadow: w.accent ? `0 0 40px ${colors.glow}` : "none" }}>
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- transitions ----------
/** Accent panel sweeps up over the frame and off the top, centred on `at` (absolute frame). */
export const AccentWipe: React.FC<{ at: number; half?: number }> = ({ at, half = 11 }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  if (frame < at - half || frame > at + half) return null;
  const inP = interpolate(frame, [at - half, at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const outP = interpolate(frame, [at, at + half], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const y = (1 - inP) * 2300 - outP * 2300;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: -200, width: 1480, height: 2300, top: y - 190, transform: "skewY(-8deg)", background: `linear-gradient(180deg, ${colors.accent}, ${colors.accentDeep})`, boxShadow: `0 0 120px ${colors.glow}` }} />
    </AbsoluteFill>
  );
};

// ---------- SFX ----------
export const SfxTrack: React.FC<{ sfx: Sfx[]; dir?: string }> = ({ sfx, dir = "sfx" }) => (
  <>
    {sfx.map((s, i) => (
      <Sequence key={`${s.cue}-${i}`} from={s.frame} durationInFrames={90} layout="none">
        <Audio src={staticFile(`${dir}/${s.file}`)} volume={s.volume} />
      </Sequence>
    ))}
  </>
);
